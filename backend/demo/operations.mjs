/*
 * SAMS · Nhóm 8 · Ghi dữ liệu sân bay, máy bay và lịch bay
 * Phân tích F01–F03 — Bùi Trần Thanh Tùng
 * Thiết kế F01 và F02 — Nguyễn Duy Hoàng
 * Thiết kế F03 — Nguyễn Anh Trường
 * Lập trình backend F03 — Hoàng Phúc Vũ Trụ
 * Rà soát mã nguồn F03 — Vũ Hải Dương
 */
import { applyAction, DomainError } from './domain.mjs';
import { core } from './model.mjs';
import { audit, deny, validate } from './auth.mjs';
import { now, uid, fillSeats } from './db.mjs';
const terminal = ['DA_HUY', 'DA_HA_CANH', 'DANG_BAY'];
const time = (s) => s?.replace('T', ' ') || null;
export const findFlight = (s, id, a) => {
  const f = s.flights.find((t) => t.maChuyenBay === id);
  if (!f) deny('Không tìm thấy chuyến bay', 404);
  if (f.sanBayDi !== a) deny('Cần thao tác tại sân bay đi', 403);
  return f;
};
export function available(s, id, a) {
  const f = findFlight(s, id, a),
    pairs = [];
  for (const ac of s.aircraft.filter((x) => x.maSanBayHienTai === 'SB_' + a))
    for (const g of s.gates) {
      try {
        applyAction(s, 'assignFlightResources', [id, ac.maMayBay, g.maCong], 'ROLE_NVVP', a);
        pairs.push([ac.maMayBay, g.maCong]);
      } catch (e) {
        if (!(e instanceof DomainError)) throw e;
      }
    }
  return {
    pairs,
    dsMayBaySanSang: s.aircraft.filter((x) => pairs.some(([v]) => v === x.maMayBay)),
    dsCongTrong: s.gates.filter((g) => pairs.some(([, v]) => v === g.maCong)),
  };
}
export async function operations(db, user, airport, action, args) {
  const s = await core(db),
    [id, b, c] = args,
    role = 'ROLE_' + user.role;
  const { one, run, query } = db;
  const allowed = (...roles) => {
    if (user.role !== 'QTHT' && !roles.includes(user.role)) deny('Không đủ quyền thực hiện', 403);
  };
  const log = (table, ref, msg) => audit(db, user, action, table, ref, msg, airport);
  const finish = async (table, ref, msg) => {
    await log(table, ref, msg);
    return { id: ref, message: msg };
  };
  // F01 · Hạ tầng sân bay và các điều kiện khai thác.
  if (['addAirport', 'addTerminal', 'addGate', 'addStand', 'addRunway'].includes(action)) {
    allowed('NVVP');
    const code = validate(id.code, 1, 12).toUpperCase();
    if (!/^[A-Z0-9-]+$/.test(code)) deny('Mã chỉ gồm chữ, số và dấu gạch ngang');
    const ap = 'SB_' + airport;
    const ref = airport + '_' + code;
    const number = (v, max) =>
      Number.isInteger(+v) && +v > 0 && +v <= max ? +v : deny('Kiểm tra lại thông số');
    const wing = () =>
      ['CODE_C', 'CODE_E', 'CODE_F'].includes(id.wing) ? id.wing : deny('Mã sải cánh không hợp lệ');
    if (action === 'addAirport') {
      allowed();
      if (!/^[A-Z]{3}$/.test(code)) deny('Nhập ba chữ cái IATA');
      await run(
        "INSERT INTO san_bay(ma_san_bay,ma_iata,ten_san_bay,thanh_pho,quoc_gia) VALUES(?,?,?,?,'Việt Nam')",
        'SB_' + code,
        code,
        validate(id.name, 3, 120),
        validate(id.city, 2, 80),
      );
      return finish('san_bay', code, 'Đã thêm sân bay ' + code);
    }
    if (action === 'addTerminal') {
      await run(
        'INSERT INTO nha_ga(ma_nha_ga,ma_san_bay,ten_nha_ga,loai_nha_ga,suc_chua) VALUES(?,?,?,?,?)',
        ref,
        ap,
        validate(id.name, 2, 80),
        id.kind === 'QUOC_TE' ? 'QUOC_TE' : 'NOI_DIA',
        number(id.size, 1000000),
      );
      return finish('nha_ga', ref, 'Đã thêm nhà ga');
    }
    if (action === 'addGate') {
      if (!s.terminals.some((t) => t.maNhaGa === id.terminal && t.maSanBay === ap))
        deny('Chọn nhà ga trong phạm vi');
      await run(
        'INSERT INTO cong_ra_may_bay(ma_cong,ma_nha_ga,ten_cong,loai_cong,code_canh) VALUES(?,?,?,?,?)',
        ref,
        id.terminal,
        validate(id.name, 2, 50),
        id.kind === 'XE_BUYT' ? 'XE_BUYT' : 'CAU_ONG_LONG',
        wing(),
      );
      return finish('cong_ra_may_bay', ref, 'Đã thêm cổng');
    }
    if (action === 'addStand') {
      await run('INSERT INTO bai_do(ma_bai_do,ma_san_bay,ma_code_sai_canh) VALUES(?,?,?)', ref, ap, wing());
      return finish('bai_do', ref, 'Đã thêm bãi đỗ');
    }
    await run(
      'INSERT INTO duong_bang(ma_duong_bang,ma_san_bay,ky_hieu,chieu_dai_m,chieu_rong_m,nang_luc_slot_gio) VALUES(?,?,?,?,?,?)',
      ref,
      ap,
      validate(id.name, 2, 20),
      number(id.length, 20000),
      number(id.width, 1000),
      number(id.slots, 1000),
    );
    return finish('duong_bang', ref, 'Đã thêm đường băng');
  }
  // F02 · Tạo máy bay cùng danh sách ghế theo sức chứa.
  if (action === 'addAircraft') {
    allowed('NVKT');
    const reg = validate(id.reg, 4, 14).toUpperCase(),
      size = Number(id.size),
      ref = uid('MB_');
    if (
      !/^[A-Z0-9-]+$/.test(reg) ||
      !Number.isInteger(size) ||
      size < 1 ||
      size > 600 ||
      !['CODE_C', 'CODE_E', 'CODE_F'].includes(id.code)
    )
      deny('Kiểm tra số đăng ký, sải cánh và sức chứa');
    if (await one('SELECT 1 FROM may_bay WHERE so_hieu_dang_ky=?', reg)) deny('Số đăng ký đã tồn tại', 409);
    await run(
      "INSERT INTO may_bay(ma_may_bay,ma_san_bay_hien_tai,so_hieu_dang_ky,dong_may_bay,tong_so_ghe,code_canh,trang_thai_ky_thuat,so_seri_msn,nam_san_xuat) VALUES(?,?,?,?,?,?,'SAN_SANG',?,?)",
      ref,
      'SB_' + airport,
      reg,
      validate(id.model, 2, 60),
      size,
      id.code,
      validate(id.msn, 2, 35),
      Number.isInteger(+id.year) && +id.year >= 1950 && +id.year <= new Date().getFullYear() + 1
        ? +id.year
        : deny('Năm sản xuất không hợp lệ'),
    );
    await fillSeats(db, ref, size);
    return finish('may_bay', ref, 'Đã thêm ' + reg + ' và ' + size + ' ghế');
  }
  if (action === 'addRoute') {
    allowed('NVVP');
    const dest = s.airports.find((x) => x.maIATA === id.dest && x.maIATA !== airport);
    if (!dest || ![+id.km, +id.minutes].every((x) => Number.isInteger(x) && x > 0 && x < 50000))
      deny('Kiểm tra sân bay, khoảng cách và thời gian');
    if (s.routes.some((r) => r.maSanBayDi === 'SB_' + airport && r.maSanBayDen === dest.maSanBay))
      deny('Đã có đường bay này', 409);
    const ref = airport + '-' + id.dest;
    await run(
      'INSERT INTO duong_bay(ma_duong_bay,ma_san_bay_di,ma_san_bay_den,khoang_cach_km,thoi_gian_bay_phut) VALUES(?,?,?,?,?)',
      ref,
      'SB_' + airport,
      dest.maSanBay,
      +id.km,
      +id.minutes,
    );
    return finish('duong_bay', ref, 'Đã thêm đường bay ' + ref);
  }
  if (action === 'gateService') {
    allowed('NVVP', 'NVKT');
    const gate = s.gates.find(
      (g) =>
        g.maCong === id &&
        s.terminals.some((t) => t.maNhaGa === g.maNhaGa && t.maSanBay === 'SB_' + airport),
    );
    if (!gate || s.flights.some((f) => f.maCong === id && !terminal.includes(f.trangThai)))
      deny('Cổng đang có lịch hoặc ngoài phạm vi', 409);
    await run(
      'UPDATE cong_ra_may_bay SET trang_thai=?,version=version+1 WHERE ma_cong=?',
      gate.trangThai === 'BAO_TRI' ? 'TRONG' : 'BAO_TRI',
      id,
    );
    return finish('cong_ra_may_bay', id, 'Đã đổi trạng thái cổng');
  }
  // F03 · UC-010 · Lập lịch một chuyến hoặc lặp theo tuần.
  if (action === 'createFlight') {
    allowed('NVVP');
    const first = applyAction(s, action, args, role, airport).state.flights[0];
    if (Date.parse(first.gioHaCanhDuKien + 'Z') - Date.parse(first.gioKhoiHanhDuKien + 'Z') > 86400000)
      deny('Thời lượng tối đa 24 giờ');
    const days = id.chuKyLapTuan || [],
      all = [first],
      labels = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    if (!Array.isArray(days) || days.some((d) => !labels.includes(d))) deny('Thứ lặp không hợp lệ');
    const until = id.denNgay
      ? Date.parse(id.denNgay + 'T00:00:00Z')
      : Date.parse(first.ngayBay) + 27 * 86400000;
    if (days.length) {
      const n = (until - Date.parse(first.ngayBay)) / 86400000;
      if (!Number.isInteger(n) || n < 0 || n > 90) deny('Khoảng lặp tối đa 90 ngày');
      for (let i = 1; i <= n; i++) {
        const add = (t) => new Date(Date.parse(t + 'Z') + i * 86400000);
        if (!days.includes(labels[add(first.gioKhoiHanhDuKien).getUTCDay()])) continue;
        const next = {
          ...id,
          gioKhoiHanhDuKien: add(first.gioKhoiHanhDuKien).toISOString().slice(0, 19),
          gioHaCanhDuKien: add(first.gioHaCanhDuKien).toISOString().slice(0, 19),
        };
        next.ngayBay = next.gioKhoiHanhDuKien.slice(0, 10);
        all.push(applyAction(s, action, [next], role, airport).state.flights[0]);
      }
    }
    for (const f of all) {
      await run(
        'INSERT INTO chuyen_bay(ma_chuyen_bay,ma_duong_bay,so_hieu_chuyen_bay,ngay_bay,gio_khoi_hanh_du_kien,gio_ha_canh_du_kien,std_goc,created_by) VALUES(?,?,?,?,?,?,?,?)',
        f.maChuyenBay,
        f.maDuongBay,
        f.soHieuChuyenBay,
        f.ngayBay,
        time(f.gioKhoiHanhDuKien),
        time(f.gioHaCanhDuKien),
        time(f.gioKhoiHanhDuKien),
        user.id,
      );
      await log('chuyen_bay', f.maChuyenBay, 'Tạo ' + f.soHieuChuyenBay + ' ngày ' + f.ngayBay);
    }
    return {
      id: first.maChuyenBay,
      message: 'Đã tạo ' + all.length + ' lịch bay ' + first.soHieuChuyenBay,
    };
  }
  if (action === 'deleteFlight') {
    allowed('NVVP');
    const f = findFlight(s, id, airport);
    if (
      f.trangThai !== 'DA_LEN_LICH' ||
      f.maMayBay ||
      f.maCong ||
      (await one('SELECT 1 FROM ve_may_bay WHERE ma_chuyen_bay=?', id)) ||
      (await one('SELECT 1 FROM phan_cong_to_bay WHERE ma_chuyen_bay=?', id)) ||
      (await one('SELECT 1 FROM su_co WHERE ma_chuyen_bay=?', id))
    )
      deny('Chỉ xóa được bản nháp chưa phân bổ và chưa có dữ liệu liên quan', 409);
    await run('DELETE FROM chuyen_bay WHERE ma_chuyen_bay=?', id);
    return finish('chuyen_bay', id, 'Đã xóa dự thảo ' + f.soHieuChuyenBay);
  }
  if (action === 'toggleIoTFallback') {
    allowed('BGD', 'NVKT');
    if (id !== airport || !(await one('SELECT 1 FROM thiet_bi_iot WHERE ma_san_bay=?', 'SB_' + airport)))
      deny('Không có trạm mẫu tại đây');
    await run(
      "UPDATE thiet_bi_iot SET trang_thai_ket_noi=CASE WHEN trang_thai_ket_noi='TRUC_TUYEN' THEN 'NGAT_KET_NOI' ELSE 'TRUC_TUYEN' END WHERE ma_san_bay=?",
      'SB_' + airport,
    );
    return finish('thiet_bi_iot', airport, 'Đã chuyển trạng thái trạm mô phỏng');
  }
  if (['assignFlightResources', 'adjustFlight', 'updateActualTimes'].includes(action)) {
    const f = findFlight(s, id, airport);
    if (
      action === 'adjustFlight' &&
      b?.newTime &&
      b.newTime !== f.gioKhoiHanhDuKien &&
      !b.isCancel &&
      (await one('SELECT 1 FROM phan_cong_to_bay WHERE ma_chuyen_bay=?', id))
    ) {
      const minutes = Date.parse(f.gioHaCanhDuKien + 'Z') - Date.parse(f.gioKhoiHanhDuKien + 'Z');
      const start = Date.parse(b.newTime + 'Z');
      if (!Number.isFinite(start) || start + minutes > 253402300799999) deny('Giờ điều chỉnh không hợp lệ');
      const duties = await query(
        "SELECT c.gio_khoi_hanh_du_kien AS dep,c.gio_ha_canh_du_kien AS arr FROM phan_cong_to_bay pc JOIN chuyen_bay c ON c.ma_chuyen_bay=pc.ma_chuyen_bay WHERE pc.ma_chuyen_bay<>? AND c.trang_thai<>'DA_HUY' AND pc.ma_nhan_vien IN (SELECT ma_nhan_vien FROM phan_cong_to_bay WHERE ma_chuyen_bay=?)",
        id,
        id,
      );
      if (
        duties.some(
          (t) =>
            Date.parse(t.dep.slice(0, 19).replace(' ', 'T') + 'Z') < start + minutes &&
            Date.parse(t.arr.slice(0, 19).replace(' ', 'T') + 'Z') > start,
        )
      )
        deny('Giờ mới bị trùng lịch tổ bay', 409);
    }
    if (action === 'updateActualTimes' && !f.gioCatCanhThucTe) {
      if (!b || typeof b !== 'string' || b.slice(0, 10) !== f.ngayBay) deny('Nhập ATOT trong ngày bay');
      if (s.aircraft.find((a) => a.maMayBay === f.maMayBay)?.maSanBayHienTai !== 'SB_' + airport)
        deny('Tàu bay chưa có mặt ở sân bay đi', 409);
      if (
        await one(
          "SELECT 1 FROM hanh_ly h JOIN ve_may_bay v ON h.ma_ve=v.ma_ve LEFT JOIN the_len_may_bay t ON t.ma_ve=v.ma_ve WHERE v.ma_chuyen_bay=? AND h.trang_thai_hien_tai='LEN_MAY_BAY' AND t.thoi_gian_qua_cua IS NULL",
          id,
        )
      )
        deny('Cần đối soát hành lý trước khi cập nhật', 409);
    }
    if (
      action === 'updateActualTimes' &&
      c &&
      Date.parse(c + 'Z') - Date.parse((b || f.gioCatCanhThucTe) + 'Z') > 86400000
    )
      deny('Thời lượng vượt 24 giờ');
    const newAc =
      action === 'assignFlightResources' ? b : action === 'adjustFlight' ? b?.newAircraft : null;
    if (
      newAc &&
      newAc !== f.maMayBay &&
      (await one("SELECT 1 FROM ve_may_bay WHERE ma_chuyen_bay=? AND trang_thai_ve='DA_XUAT'", id))
    )
      deny('Phải xử lý các vé đang giữ ghế trước khi đổi tàu bay', 409);
  }
  if (action === 'toggleSeatLock') {
    if (typeof b !== 'string') deny('Chọn ghế hợp lệ');
    if (
      await one(
        "SELECT 1 FROM ve_may_bay v JOIN chuyen_bay c ON c.ma_chuyen_bay=v.ma_chuyen_bay WHERE v.ghe_giu=? AND c.trang_thai NOT IN ('DA_HUY','DA_HA_CANH')",
        b,
      )
    )
      deny('Ghế đã có khách trên chuyến đang khai thác', 409);
    if (s.aircraft.find((a) => a.maMayBay === id)?.trangThaiKyThuat === 'DANG_BAY')
      deny('Tàu bay đang bay', 409);
  }
  if (
    action === 'updateAircraftStatus' &&
    b === 'SAN_SANG' &&
    (await one(
      "SELECT 1 FROM phieu_bao_duong p JOIN lich_bao_duong l ON p.ma_lich_bao_duong=l.ma_lich_bao_duong WHERE l.ma_may_bay=? AND p.trang_thai<>'HOAN_THANH'",
      id,
    ))
  )
    deny('Còn phiếu bảo dưỡng chưa đóng', 409);
  if (
    ![
      'assignFlightResources',
      'adjustFlight',
      'updateActualTimes',
      'toggleSeatLock',
      'updateRunwayStatus',
      'updateAircraftStatus',
    ].includes(action)
  )
    deny('Thao tác không được hỗ trợ');
  const result = applyAction(s, action, args, role, airport),
    n = result.state;
  for (const f of n.flights.filter((f, i) => s.flights[i].version !== f.version)) {
    await run(
      'UPDATE chuyen_bay SET ma_may_bay=?,ma_cong_di=?,ngay_bay=?,gio_khoi_hanh_du_kien=?,gio_ha_canh_du_kien=?,gio_cat_canh_thuc_te=?,gio_ha_canh_thuc_te=?,trang_thai=?,version=?,ly_do=? WHERE ma_chuyen_bay=?',
      f.maMayBay,
      f.maCong,
      f.ngayBay,
      time(f.gioKhoiHanhDuKien),
      time(f.gioHaCanhDuKien),
      time(f.gioCatCanhThucTe),
      time(f.gioHaCanhThucTe),
      f.trangThai,
      f.version,
      f.lyDoDieuChinh || null,
      id,
    );
    if (f.trangThai === 'DA_HUY') {
      await run(
        "UPDATE ve_may_bay SET trang_thai_ve='CHO_HOAN',ghe_giu=NULL WHERE ma_chuyen_bay=? AND trang_thai_ve='DA_XUAT'",
        id,
      );
      await run(
        "UPDATE dat_cho SET trang_thai='CHO_HOAN' WHERE ma_dat_cho IN (SELECT ma_dat_cho FROM ve_may_bay WHERE ma_chuyen_bay=? AND trang_thai_ve='CHO_HOAN')",
        id,
      );
    }
    if (['assignFlightResources', 'adjustFlight'].includes(action)) {
      const recipients = await query(
        'SELECT DISTINCT k.ma_nguoi_dung AS id FROM khach_hang k JOIN dat_cho d ON d.ma_khach_hang=k.ma_khach_hang JOIN ve_may_bay v ON v.ma_dat_cho=d.ma_dat_cho WHERE v.ma_chuyen_bay=? AND k.ma_nguoi_dung IS NOT NULL',
        id,
      );
      for (const recipient of recipients)
        await run(
          "INSERT INTO thong_bao(ma_nguoi_nhan,tieu_de,noi_dung,loai_thong_bao,thoi_gian_gui) VALUES(?,?,?,'LICH_BAY',?)",
          recipient.id,
          'Cập nhật ' + f.soHieuChuyenBay,
          f.trangThai === 'DA_HUY'
            ? 'Chuyến bay đã hủy, vui lòng kiểm tra tình trạng hoàn vé.'
            : f.ngayBay + ' · ' + f.gioKhoiHanhDuKien.slice(11, 16) + ' · ' + (f.maCong || 'Chưa có cổng'),
          now(),
        );
    }
    if (f.trangThai === 'DA_HA_CANH') {
      for (const task of ['VE_SINH', 'HANH_LY', 'KIEM_TRA', 'TIEP_NUOC', 'DICH_VU'])
        await run(
          "INSERT INTO tac_vu_mat_dat(ma_tac_vu,ma_chuyen_bay,loai_dich_vu,dinh_muc_phut,trang_thai) VALUES(?,?,?,15,'CHUA_BAT_DAU')",
          uid('TV_'),
          id,
          task,
        );
      const km = s.routes.find((t) => t.maDuongBay === f.maDuongBay).khoangCachKm;
      for (const r of await query(
        "SELECT d.ma_khach_hang FROM dat_cho d JOIN ve_may_bay v ON v.ma_dat_cho=d.ma_dat_cho JOIN the_len_may_bay t ON v.ma_ve=t.ma_ve WHERE v.ma_chuyen_bay=? AND t.thoi_gian_qua_cua IS NOT NULL AND v.trang_thai_ve='DA_XUAT'",
        id,
      )) {
        await run(
          'UPDATE khach_hang SET diem_dam_bay=diem_dam_bay+? WHERE ma_khach_hang=?',
          Math.round(km * 0.621371),
          r.ma_khach_hang,
        );
        await run(
          "UPDATE khach_hang SET hang_the_hoi_vien=CASE WHEN diem_dam_bay>=50000 THEN 'BACH_KIM' WHEN diem_dam_bay>=20000 THEN 'VANG' WHEN diem_dam_bay>=3000 THEN 'BAC' ELSE 'DONG' END WHERE ma_khach_hang=?",
          r.ma_khach_hang,
        );
      }
    }
  }
  for (const a of n.aircraft.filter((v, i) => s.aircraft[i].version !== v.version))
    await run(
      'UPDATE may_bay SET trang_thai_ky_thuat=?,ma_san_bay_hien_tai=?,tong_gio_bay_fh=?,tong_chu_ky_fc=?,version=?,ly_do_aog=? WHERE ma_may_bay=?',
      a.trangThaiKyThuat,
      a.maSanBayHienTai,
      a.tongGioBayFH,
      a.tongChuKyFC,
      a.version,
      a.lyDoAOG || null,
      a.maMayBay,
    );
  for (const g of n.gates.filter((v, i) => s.gates[i].version !== v.version))
    await run(
      'UPDATE cong_ra_may_bay SET trang_thai=?,version=? WHERE ma_cong=?',
      g.trangThai,
      g.version,
      g.maCong,
    );
  if (action === 'toggleSeatLock')
    await run(
      'UPDATE ghe_ngoi SET trang_thai=?,version=version+1 WHERE ma_ghe=?',
      n.seats[id].find((x) => x.maGhe === b).trangThai,
      b,
    );
  if (action === 'updateRunwayStatus')
    await run('UPDATE duong_bang SET trang_thai=?,version=version+1 WHERE ma_duong_bang=?', b, id);
  const l = n.auditLogs[0];
  await log(l.entity, l.entityId, l.details);
  return { id, message: result.message };
}
