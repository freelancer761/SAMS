/*
 * SAMS · Nhóm 8 · Phân quyền và chuyển thao tác F01–F03 sang operations.mjs
 * Kiến trúc và công nghệ — Nguyễn Anh Trường
 * Lập trình backend F03 — Hoàng Phúc Vũ Trụ
 */
import { now, uid } from './db.mjs';
import { audit, deny, manageUser, validate as str } from './auth.mjs';
import { operations } from './operations.mjs';
import { snapshot } from './model.mjs';
const rules = {
  addCert: ['QLNS', 'NVVP'],
  clock: ['NVMD', 'NVTB', 'NVKT', 'NVVP', 'NVKTTC', 'QLNS'],
  sampleWeather: ['NVKT'],
  readNotice: ['NVVP', 'NVKT', 'NVMD', 'NVTB', 'QLNS', 'NVKTTC', 'KH', 'BGD'],
  issueReceipt: ['NVKTTC'],
  book: ['KH', 'NVMD', 'NVVP'],
  checkin: ['KH', 'NVMD'],
  refund: ['KH', 'NVMD', 'NVVP'],
  review: ['KH', 'NVMD'],
  scanBoardingPass: ['NVMD'],
  addBag: ['NVMD'],
  advanceBaggageStage: ['NVMD'],
  lostBag: ['NVMD'],
  toggleTurnaroundTask: ['NVMD'],
  openOrder: ['NVKT'],
  closeOrder: ['NVKT'],
  usePart: ['NVKT'],
  incident: ['NVKT', 'NVMD', 'NVVP', 'NVTB'],
  resolve: ['NVKT', 'NVVP'],
  addShift: ['QLNS', 'NVVP'],
  assignCrew: ['QLNS', 'NVVP'],
  confirmShift: ['NVTB', 'NVMD', 'NVKT', 'NVVP', 'NVKTTC', 'QLNS'],
  reconcile: ['NVKTTC'],
  expense: ['NVKTTC'],
  settleRefund: ['NVKTTC'],
  toggleUser: [],
  resetUser: [],
  addUser: [],
};
const validDate = (d) =>
  typeof d === 'string' &&
  /^\d{4}-\d\d-\d\d$/.test(d) &&
  !isNaN(Date.parse(d)) &&
  new Date(d).toISOString().slice(0, 10) === d
    ? d
    : deny('Ngày không hợp lệ');
const pos = (v, max) =>
  Number.isFinite(+v) && +v > 0 && +v <= max ? +v : deny('Số nhập vào ngoài giới hạn');
const same = (v, values) => (values.includes(v) ? v : deny('Lựa chọn không hợp lệ'));
const find = (rows, fn) => rows.find(fn) || deny('Không tìm thấy dữ liệu trong phạm vi được cấp', 404);
const ended = (f) => ['DA_HUY', 'DANG_BAY', 'DA_HA_CANH'].includes(f.trangThai);
export async function act(db, user, airport, action, args) {
  if (typeof action !== 'string' || !Array.isArray(args) || !args.length || args[0] == null)
    deny('Thiếu tham số');
  if (!Object.hasOwn(rules, action)) return operations(db, user, airport, action, args);
  if (user.role !== 'QTHT' && !rules[action].includes(user.role))
    deny('Vai trò không có quyền thực hiện', 403);
  const { state: s } = await snapshot(db, user, airport, 0),
    { one, query, run } = db;
  if (args[0] === null || !['object', 'string'].includes(typeof args[0])) deny('Kiểm tra dữ liệu gửi lên');
  const x = args[0],
    id = typeof x === 'string' ? x : x.id || '',
    stamp = now();
  const flight = (ref) => find(s.flights, (f) => f.maChuyenBay === ref);
  const employee = s.staff.find((t) => t.ma_nguoi_dung === user.id);
  const emp = async (type) =>
    employee?.ma_nhan_vien ||
    (await one('SELECT ma_nhan_vien FROM nhan_vien WHERE airport=? AND loai_nhan_vien=?', airport, type))
      ?.ma_nhan_vien ||
    deny('Chưa có nhân viên phụ trách tại sân bay này');
  const done = async (table, ref, message) => {
    await audit(db, user, action, table, ref, message, airport);
    return { message, id: ref };
  };
  const origin = (f) => {
    if (f.sanBayDi !== airport) deny('Cần chọn sân bay đi', 403);
  };
  if (['addUser', 'toggleUser', 'resetUser'].includes(action))
    return done('nguoi_dung', await manageUser(db, user, action, x), 'Đã cập nhật tài khoản');
  if (action === 'readNotice') {
    await run('UPDATE thong_bao SET da_doc=1 WHERE ma_nguoi_nhan=?', user.id);
    return done('thong_bao', user.id, 'Đã đánh dấu đã đọc');
  }
  if (action === 'sampleWeather') {
    const station = await one('SELECT * FROM thiet_bi_iot WHERE ma_san_bay=?', 'SB_' + airport);
    if (!station || station.trang_thai_ket_noi !== 'TRUC_TUYEN') deny('Trạm chưa kết nối', 409);
    const valid = (v, min, max) => (v !== '' && +v >= min && +v <= max ? +v : deny('Số đo không hợp lệ'));
    const vals = {
      nhiet_do_c: valid(x.temp, -80, 70),
      toc_do_gio_kt: valid(x.wind, 0, 500),
      tam_nhin_rvr_m: valid(x.rvr, 0, 100000),
    };
    const level =
      vals.toc_do_gio_kt >= station.nguong_canh_bao_do
        ? 'DO'
        : vals.toc_do_gio_kt >= station.nguong_canh_bao_vang
          ? 'VANG'
          : 'BINH_THUONG';
    await run(
      'INSERT INTO du_lieu_cam_bien_iot(ma_thiet_bi_iot,du_lieu_json,muc_canh_bao,thoi_gian_nhan,created_by) VALUES(?,?,?,?,?)',
      station.ma_thiet_bi_iot,
      JSON.stringify(vals),
      level,
      stamp,
      user.id,
    );
    return done('du_lieu_cam_bien_iot', station.ma_thiet_bi_iot, 'Đã nhận số liệu mẫu · ' + level);
  }
  if (action === 'addCert') {
    find(s.staff, (t) => t.ma_nhan_vien === x.staff);
    if (validDate(x.start) >= validDate(x.end)) deny('Ngày hết hạn phải sau ngày cấp');
    await run(
      "INSERT INTO chung_chi_nhan_vien(ma_chung_chi,ma_nhan_vien,ten_chung_chi,loai_chung_chi,ngay_cap,ngay_het_han) VALUES(?,?,?,'DEMO',?,?)",
      uid('CC_'),
      x.staff,
      str(x.title, 2, 100),
      x.start,
      x.end,
    );
    return done('chung_chi_nhan_vien', x.staff, 'Đã thêm chứng chỉ');
  }
  if (action === 'clock') {
    const t = find(s.shifts, (t) => t.ma_ca_truc === id);
    if (user.role !== 'QTHT' && t.ma_nhan_vien !== employee?.ma_nhan_vien)
      deny('Chỉ được chấm công cho lịch của mình', 403);
    if (t.gio_ra || t.trang_thai_xac_nhan !== 'DA_XAC_NHAN') deny('Ca đã kết thúc hoặc chưa xác nhận', 409);
    await run(
      'UPDATE lich_ca_truc SET ' + (t.gio_vao ? 'gio_ra' : 'gio_vao') + '=? WHERE ma_ca_truc=?',
      stamp,
      id,
    );
    return done('lich_ca_truc', id, t.gio_vao ? 'Đã ra ca' : 'Đã vào ca');
  }
  if (action === 'book') {
    const f = flight(x.flight);
    origin(f);
    if (ended(f) || !f.maCong || !f.maMayBay) deny('Chuyến chưa mở bán hoặc đã kết thúc', 409);
    const a = await one('SELECT * FROM may_bay WHERE ma_may_bay=?', f.maMayBay);
    if (a.trang_thai_ky_thuat !== 'SAN_SANG' || a.ma_san_bay_hien_tai !== 'SB_' + airport)
      deny('Tàu bay chưa sẵn sàng', 409);
    const seat = find(s.seats[f.maMayBay] || [], (t) => t.maGhe === x.seat);
    if (seat.trangThai !== 'HOAT_DONG' || s.booked.some((t) => t.flight === x.flight && t.seat === x.seat))
      deny('Ghế đã bán hoặc bị khóa', 409);
    const name = str(x.name, 2, 80);
    let kh =
      user.role === 'KH' ? await one('SELECT * FROM khach_hang WHERE ma_nguoi_dung=?', user.id) : null;
    if (!kh) {
      kh = { ma_khach_hang: uid('KH_') };
      await run(
        'INSERT INTO khach_hang(ma_khach_hang,ma_nguoi_dung,ho_ten,so_giay_to) VALUES(?,?,?,?)',
        kh.ma_khach_hang,
        user.role === 'KH' ? user.id : null,
        name,
        uid('DEMO_'),
      );
    }
    let promo = null;
    if (x.voucher) {
      promo = await one(
        'SELECT * FROM khuyen_mai WHERE ma_voucher=? AND ngay_bat_dau<=? AND ngay_ket_thuc>=? AND so_luot_con_lai>0',
        str(x.voucher, 1, 40).toUpperCase(),
        f.ngayBay,
        f.ngayBay,
      );
      if (!promo) deny('Mã giảm giá không có hiệu lực vào ngày bay', 409);
      await run(
        'UPDATE khuyen_mai SET so_luot_con_lai=so_luot_con_lai-1 WHERE ma_khuyen_mai=?',
        promo.ma_khuyen_mai,
      );
    }
    const ref = uid('DC_'),
      ticket = uid('VE_'),
      pnr = uid().slice(0, 8),
      base = seat.hangKhoang === 'THUONG_GIA' ? 2200000 : 1450000,
      total = Math.round(((base + 400000) * (100 - (promo?.ty_le_giam || 0))) / 100);
    await run(
      "INSERT INTO dat_cho(ma_dat_cho,ma_khach_hang,ma_khuyen_mai,ma_pnr,ngay_dat,tong_tien,trang_thai,created_by) VALUES(?,?,?,?,?,?,'DA_THANH_TOAN',?)",
      ref,
      kh.ma_khach_hang,
      promo?.ma_khuyen_mai || null,
      pnr,
      stamp,
      total,
      user.id,
    );
    await run(
      'INSERT INTO ve_may_bay(ma_ve,ma_dat_cho,ma_chuyen_bay,ma_ghe,ghe_giu,so_ve_dien_tu,hang_ve,gia_ve_co_ban,thue_va_phi,ma_qr_ve) VALUES(?,?,?,?,?,?,?,?,?,?)',
      ticket,
      ref,
      x.flight,
      x.seat,
      x.seat,
      uid('738-'),
      seat.hangKhoang,
      base,
      400000,
      uid('TKT-'),
    );
    await run(
      "INSERT INTO giao_dich_thanh_toan(ma_giao_dich,ma_dat_cho,kenh_thanh_toan,so_tien,thoi_gian_giao_dich) VALUES(?,?,'DEMO',?,?)",
      uid('GD_'),
      ref,
      total,
      stamp,
    );
    return done(
      'dat_cho',
      ref,
      'Đã xuất vé mẫu · PNR ' + pnr + ' · ' + total.toLocaleString('vi-VN') + ' đ',
    );
  }
  if (['checkin', 'refund', 'review', 'addBag', 'scanBoardingPass'].includes(action)) {
    const t = find(s.tickets, (t) =>
        action === 'scanBoardingPass' ? t.ma_the === id || t.ma_qr_boarding === id : t.ma_ve === id,
      ),
      f = flight(t.ma_chuyen_bay);
    if (t.trang_thai_ve !== 'DA_XUAT') deny('Vé đã hủy', 409);
    if (action === 'review') {
      if (f.trangThai !== 'DA_HA_CANH' || !t.thoi_gian_qua_cua) deny('Chỉ đánh giá sau khi bay', 409);
      const r = await one('SELECT ma_khach_hang FROM dat_cho WHERE ma_pnr=?', t.ma_pnr);
      if (
        await one(
          'SELECT 1 FROM phan_hoi_danh_gia WHERE ma_khach_hang=? AND ma_chuyen_bay=?',
          r.ma_khach_hang,
          f.maChuyenBay,
        )
      )
        deny('Đã gửi phản hồi', 409);
      await run(
        'INSERT INTO phan_hoi_danh_gia(ma_phan_hoi,ma_khach_hang,ma_chuyen_bay,diem_danh_gia,noi_dung,ngay_gui) VALUES(?,?,?,?,?,?)',
        uid('PH_'),
        r.ma_khach_hang,
        f.maChuyenBay,
        same(+x.score, [1, 2, 3, 4, 5]),
        str(x.note),
        stamp,
      );
      return done('phan_hoi_danh_gia', id, 'Đã nhận đánh giá');
    }
    origin(f);
    if (ended(f)) deny('Chuyến đã đóng', 409);
    if (action === 'refund') {
      if (t.ma_the) deny('Vé đã check-in, không thể tự hủy', 409);
      await run("UPDATE ve_may_bay SET trang_thai_ve='CHO_HOAN',ghe_giu=NULL WHERE ma_ve=?", id);
      await run("UPDATE dat_cho SET trang_thai='CHO_HOAN' WHERE ma_pnr=?", t.ma_pnr);
      return done('ve_may_bay', id, 'Đã giải phóng ghế, chờ kế toán hoàn tiền mẫu');
    }
    if (
      !(await one(
        "SELECT 1 FROM may_bay WHERE ma_may_bay=? AND trang_thai_ky_thuat='SAN_SANG' AND ma_san_bay_hien_tai=?",
        f.maMayBay,
        'SB_' + airport,
      ))
    )
      deny('Tàu bay chưa sẵn sàng', 409);
    if (action === 'checkin') {
      if (t.ma_the) deny('Vé đã check-in', 409);
      await run(
        'INSERT INTO the_len_may_bay(ma_the,ma_ve,ma_qr_boarding,thoi_gian_check_in) VALUES(?,?,?,?)',
        uid('BP_'),
        id,
        uid('SAMS-BP-') + uid(),
        stamp,
      );
      return done('the_len_may_bay', id, 'Đã phát hành thẻ lên máy bay');
    }
    if (!t.ma_the || t.thoi_gian_qua_cua) deny('Chưa check-in hoặc đã qua cửa', 409);
    if (action === 'scanBoardingPass') {
      await run(
        "UPDATE the_len_may_bay SET thoi_gian_qua_cua=?,trang_thai_len_may_bay='DA_LEN_MAY_BAY' WHERE ma_the=?",
        stamp,
        t.ma_the,
      );
      await run(
        "UPDATE chuyen_bay SET trang_thai='BOARDING',version=version+1 WHERE ma_chuyen_bay=? AND trang_thai='SAN_SANG_KHAI_THAC'",
        t.ma_chuyen_bay,
      );
      return done('the_len_may_bay', t.ma_the, 'Đã ghi nhận lên chuyến ' + t.soHieu);
    }
    const kg = Math.round(pos(x.kg, 50) * 100) / 100;
    if (kg <= 0) deny('Khối lượng không hợp lệ');
    const fee = Math.ceil(Math.max(0, kg - 23)) * 100000,
      bag = uid('HL_');
    await run(
      "INSERT INTO hanh_ly(ma_hanh_ly,ma_ve,ma_the_qr_hanh_ly,trong_luong_kg,cuoc_qua_can,trang_thai_hien_tai) VALUES(?,?,?,?,?,'TIEP_NHAN')",
      bag,
      id,
      uid('SAMS-BAG-'),
      kg,
      fee,
    );
    await run(
      "INSERT INTO lich_su_quet_hanh_ly(ma_hanh_ly,chang_quet,vi_tri_quet,thoi_gian_quet) VALUES(?,'TIEP_NHAN',?,?)",
      bag,
      airport + ' · Quầy ký gửi',
      stamp,
    );
    return done(
      'hanh_ly',
      bag,
      'Đã nhận ' + kg + ' kg · Phụ thu mẫu ' + fee.toLocaleString('vi-VN') + ' đ',
    );
  }
  if (action === 'advanceBaggageStage' || action === 'lostBag') {
    const bag = find(s.baggages, (t) => t.maHanhLy === id || t.maTheQR === id),
      f = flight(bag.maChuyenBay);
    const stages = ['TIEP_NHAN', 'SOI_CHIEU', 'PHAN_LOAI', 'LEN_MAY_BAY', 'BANG_CHUYEN', 'DA_TRA'];
    const i = stages.indexOf(bag.trangThai);
    if (i < 0 || i >= 5) deny('Hành lý đã trả hoặc đang có hồ sơ thất lạc', 409);
    let stage = stages[i + 1],
      pir = null;
    if (action === 'lostBag') {
      stage = 'THAT_LAC';
      pir = uid('PIR_');
    } else if (i < 3) {
      origin(f);
      if (ended(f)) deny('Chuyến đã đóng', 409);
    } else if (f.sanBayDen !== airport || f.trangThai !== 'DA_HA_CANH')
      deny('Chỉ xử lý tại cảng đến sau khi hạ cánh', 409);
    await run(
      'UPDATE hanh_ly SET trang_thai_hien_tai=?,ma_ho_so_that_lac=? WHERE ma_hanh_ly=?',
      stage,
      pir,
      bag.maHanhLy,
    );
    await run(
      'INSERT INTO lich_su_quet_hanh_ly(ma_hanh_ly,chang_quet,vi_tri_quet,thoi_gian_quet,ma_nhan_vien_quet) VALUES(?,?,?,?,?)',
      bag.maHanhLy,
      stage,
      airport + ' · ' + stage,
      stamp,
      employee?.ma_nhan_vien || null,
    );
    return done('hanh_ly', bag.maHanhLy, pir || stage);
  }
  if (action === 'toggleTurnaroundTask') {
    const t = find(s.turnaroundTasks, (r) => r.id === id),
      f = flight(t.maChuyenBay);
    if (
      t.status === 'COMPLETED' ||
      ['DA_HUY', 'DANG_BAY'].includes(f.trangThai) ||
      (f.trangThai === 'DA_HA_CANH' ? f.sanBayDen : f.sanBayDi) !== airport
    )
      deny('Không thể thay đổi nhiệm vụ này tại sân bay đang chọn', 409);
    const start = t.status === 'PENDING';
    await run(
      'UPDATE tac_vu_mat_dat SET trang_thai=?,' +
        (start ? 'thoi_gian_bat_dau' : 'thoi_gian_ket_thuc') +
        '=? WHERE ma_tac_vu=?',
      start ? 'DANG_THUC_HIEN' : 'HOAN_THANH',
      stamp,
      id,
    );
    return done('tac_vu_mat_dat', id, start ? 'Đã bắt đầu' : 'Đã hoàn tất');
  }
  if (action === 'openOrder') {
    const a = find(s.aircraft, (a) => a.maMayBay === id);
    if (
      a.trangThaiKyThuat === 'DANG_BAY' ||
      s.orders.some((r) => r.ma_may_bay === id && r.trang_thai !== 'HOAN_THANH')
    )
      deny('Máy bay đang bay hoặc còn phiếu mở', 409);
    const ref = uid('L_'),
      order = uid('P_');
    await run(
      "INSERT INTO lich_bao_duong(ma_lich_bao_duong,ma_may_bay,cap_bao_duong,ngay_du_kien,trang_thai) VALUES(?,?,'DEMO',?,'DANG_THUC_HIEN')",
      ref,
      id,
      stamp.slice(0, 10),
    );
    await run(
      'INSERT INTO phieu_bao_duong(ma_phieu,ma_lich_bao_duong,ma_ky_su_phu_trach,ngay_bat_dau,noi_dung_techlog) VALUES(?,?,?,?,?)',
      order,
      ref,
      await emp('KY_THUAT'),
      stamp,
      str(x.note, 5),
    );
    await run(
      "UPDATE may_bay SET trang_thai_ky_thuat='BAO_DUONG',version=version+1 WHERE ma_may_bay=?",
      id,
    );
    return done('phieu_bao_duong', order, 'Đã mở phiếu và tạm khóa phân bổ');
  }
  if (action === 'closeOrder' || action === 'usePart') {
    const p = find(s.orders, (r) => r.ma_phieu === id && r.trang_thai !== 'HOAN_THANH');
    if (action === 'usePart') {
      const part = find(s.parts, (r) => r.ma_vat_tu === x.part),
        qty = pos(x.qty, 100000);
      if (!Number.isInteger(qty) || qty > part.so_luong_ton)
        deny('Số lượng không hợp lệ hoặc thiếu tồn kho', 409);
      await run('UPDATE vat_tu_phu_tung SET so_luong_ton=so_luong_ton-? WHERE ma_vat_tu=?', qty, x.part);
      await run(
        'INSERT INTO chi_tiet_vat_tu_bao_duong(ma_phieu,ma_vat_tu,so_luong_su_dung,thanh_tien) VALUES(?,?,?,?)',
        id,
        x.part,
        qty,
        qty * part.don_gia,
      );
      await run(
        "INSERT INTO chi_phi_khai_thac(ma_chi_phi,ma_phieu_bao_duong,loai_chi_phi,so_tien,ngay_ghi_nhan) VALUES(?,?,'BAO_DUONG',?,?)",
        uid('CP_'),
        id,
        qty * part.don_gia,
        stamp.slice(0, 10),
      );
      return done('vat_tu_phu_tung', x.part, 'Đã xuất kho và ghi chi phí');
    }
    await run(
      "UPDATE phieu_bao_duong SET ngay_hoan_thanh=?,trang_thai='HOAN_THANH' WHERE ma_phieu=?",
      stamp,
      id,
    );
    await run(
      "UPDATE lich_bao_duong SET trang_thai='HOAN_THANH' WHERE ma_lich_bao_duong=?",
      p.ma_lich_bao_duong,
    );
    return done('phieu_bao_duong', id, 'Đã đóng phiếu mẫu. Trạng thái tàu bay cần được cập nhật riêng.');
  }
  if (action === 'incident') {
    const f = flight(x.flight),
      ref = uid('SC_');
    await run(
      "INSERT INTO su_co(ma_su_co,ma_chuyen_bay,ma_nguoi_bao_cao,loai_su_co,muc_do_nghiem_trong,mo_ta,thoi_gian_bao_cao,trang_thai,airport) VALUES(?,?,?,'VAN_HANH',?,?,?,'MOI',?)",
      ref,
      f.maChuyenBay,
      await emp('HANG_KHONG'),
      same(x.level, ['THAP', 'TRUNG_BINH', 'CAO']),
      str(x.note, 4),
      stamp,
      airport,
    );
    return done('su_co', ref, 'Đã ghi nhận sự cố');
  }
  if (action === 'resolve') {
    find(s.incidents, (r) => r.ma_su_co === id && r.trang_thai !== 'DA_DONG');
    await run(
      "UPDATE su_co SET ket_qua_khac_phuc=?,trang_thai='DA_DONG',ma_nguoi_xu_ly=? WHERE ma_su_co=?",
      str(x.note, 4),
      await emp('HANG_KHONG'),
      id,
    );
    return done('su_co', id, 'Đã đóng sự cố');
  }
  if (action === 'addShift' || action === 'assignCrew') {
    const person = find(s.staff, (t) => t.ma_nhan_vien === x.staff);
    if (action === 'addShift') {
      const day = validDate(x.date),
        shift = same(x.shift, ['CA_SANG', 'CA_CHIEU', 'CA_TOI']);
      if (
        s.shifts.some((t) => t.ma_nhan_vien === x.staff && t.ngay_truc === day && t.khung_gio_ca === shift)
      )
        deny('Ca trùng', 409);
      await run(
        'INSERT INTO lich_ca_truc(ma_ca_truc,ma_nhan_vien,ngay_truc,khung_gio_ca,khu_vuc_truc) VALUES(?,?,?,?,?)',
        uid('CA_'),
        x.staff,
        day,
        shift,
        str(x.location, 2, 90),
      );
      return done('lich_ca_truc', x.staff, 'Đã xếp ca');
    }
    const f = flight(x.flight);
    origin(f);
    if (
      person.loai_nhan_vien !== 'TO_BAY' ||
      ended(f) ||
      !s.certificates.some(
        (t) => t.ma_nhan_vien === x.staff && t.ngay_cap <= f.ngayBay && t.ngay_het_han >= f.ngayBay,
      )
    )
      deny('Kiểm tra tổ bay, ngày hiệu lực chứng chỉ và tình trạng chuyến', 409);
    const duration =
      (Date.parse(f.gioHaCanhDuKien + 'Z') - Date.parse(f.gioKhoiHanhDuKien + 'Z')) / 3600000;
    const duties = await query(
      "SELECT p.*,c.* FROM phan_cong_to_bay p JOIN chuyen_bay c ON p.ma_chuyen_bay=c.ma_chuyen_bay WHERE p.ma_nhan_vien=? AND c.trang_thai<>'DA_HUY'",
      x.staff,
    );
    if (
      duties.some(
        (t) =>
          t.gio_khoi_hanh_du_kien < timeSQL(f.gioHaCanhDuKien) &&
          t.gio_ha_canh_du_kien > timeSQL(f.gioKhoiHanhDuKien),
      ) ||
      duties
        .filter((t) => t.ngay_bay === f.ngayBay)
        .reduce((v, t) => v + Number(t.so_gio_nhiem_vu), duration) > 8
    )
      deny('Trùng lịch hoặc vượt giới hạn minh họa 8 giờ/ngày', 409);
    await run(
      'INSERT INTO phan_cong_to_bay(ma_phan_cong,ma_chuyen_bay,ma_nhan_vien,vai_tro_chuyen_bay,so_gio_nhiem_vu) VALUES(?,?,?,?,?)',
      uid('PC_'),
      x.flight,
      x.staff,
      str(x.position, 2, 35),
      duration,
    );
    return done('phan_cong_to_bay', x.staff, 'Đã phân công');
  }
  if (action === 'confirmShift') {
    const crew = s.crew.find((t) => t.ma_phan_cong === id);
    const t = crew || find(s.shifts, (t) => t.ma_ca_truc === id);
    if (user.role !== 'QTHT' && t.ma_nhan_vien !== employee?.ma_nhan_vien)
      deny('Không phải lịch cá nhân', 403);
    if (t.trang_thai_xac_nhan === 'DA_XAC_NHAN') deny('Lịch đã xác nhận', 409);
    await run(
      'UPDATE ' +
        (crew ? 'phan_cong_to_bay' : 'lich_ca_truc') +
        " SET trang_thai_xac_nhan='DA_XAC_NHAN' WHERE " +
        (crew ? 'ma_phan_cong' : 'ma_ca_truc') +
        '=?',
      id,
    );
    return done('lich_ca_truc', id, 'Đã xác nhận lịch');
  }
  if (action === 'expense') {
    const f = flight(x.flight);
    origin(f);
    const amount = pos(x.amount, 1e12);
    if (!Number.isInteger(amount)) deny('Nhập số tiền nguyên');
    await run(
      'INSERT INTO chi_phi_khai_thac(ma_chi_phi,ma_chuyen_bay,loai_chi_phi,so_tien,ngay_ghi_nhan) VALUES(?,?,?,?,?)',
      uid('CP_'),
      x.flight,
      str(x.category, 2, 45),
      amount,
      stamp.slice(0, 10),
    );
    return done('chi_phi_khai_thac', x.flight, 'Đã ghi chi phí');
  }
  const payment = find(s.payments, (p) => p.ma_giao_dich === id);
  if (action === 'issueReceipt') {
    if (
      payment.reservation !== 'DA_THANH_TOAN' ||
      payment.trang_thai_doi_soat !== 'DA_KHOP' ||
      payment.invoice
    )
      deny('Cần giao dịch đã khớp và chưa có phiếu', 409);
    const no = uid('DEMO-');
    await run(
      'INSERT INTO hoa_don_dien_tu(ma_hoa_don,ma_dat_cho,so_hoa_don,tong_tien_truoc_thue,tien_thue_vat,ngay_phat_hanh) VALUES(?,?,?,?,0,?)',
      uid('HD_'),
      payment.ma_dat_cho,
      no,
      payment.so_tien,
      stamp,
    );
    return done('hoa_don_dien_tu', id, 'Đã lập phiếu thu mẫu ' + no);
  }
  if (action === 'settleRefund') {
    if (
      !(await one("SELECT 1 FROM dat_cho WHERE ma_dat_cho=? AND trang_thai='CHO_HOAN'", payment.ma_dat_cho))
    )
      deny('Không có yêu cầu hoàn', 409);
    await run("UPDATE dat_cho SET trang_thai='DA_HOAN' WHERE ma_dat_cho=?", payment.ma_dat_cho);
    await run("UPDATE ve_may_bay SET trang_thai_ve='DA_HOAN' WHERE ma_dat_cho=?", payment.ma_dat_cho);
    await run("UPDATE giao_dich_thanh_toan SET trang_thai_doi_soat='DA_HOAN' WHERE ma_giao_dich=?", id);
    return done('giao_dich_thanh_toan', id, 'Đã hoàn tiền mô phỏng');
  }
  if (['DA_HOAN', 'DA_KHOP'].includes(payment.trang_thai_doi_soat)) deny('Giao dịch đã chốt', 409);
  const state = pos(x.amount, 1e12) === payment.so_tien ? 'DA_KHOP' : 'LECH';
  await run('UPDATE giao_dich_thanh_toan SET trang_thai_doi_soat=? WHERE ma_giao_dich=?', state, id);
  return done('giao_dich_thanh_toan', id, 'Kết quả đối soát · ' + state);
}
function timeSQL(x) {
  return x.replace('T', ' ') + '.000000';
}
