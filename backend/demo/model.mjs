/*
 * SAMS · Nhóm 8 · Dữ liệu theo quyền và truy vấn bảng chuyến bay (UC-014)
 * Thiết kế CSDL — Bùi Trần Thanh Tùng
 * Thiết kế F03 — Nguyễn Anh Trường
 * Lập trình backend F03 — Hoàng Phúc Vũ Trụ
 */
import { deny } from './auth.mjs';
const dt = (v) => v?.slice(0, 19).replace(' ', 'T') || null;
const json = (x) => (typeof x === 'string' ? JSON.parse(x) : x || {});
const keyName = (x) =>
  x
    .replace(/_([a-z])/g, (_, c) => c.toUpperCase())
    .replace('maIata', 'maIATA')
    .replace('SeriMsn', 'SeriMSN')
    .replace('BayFh', 'BayFH')
    .replace('KyFc', 'KyFC');
const map = (row) =>
  Object.fromEntries(
    Object.entries(row)
      .filter(([k]) => !['created_by', 'created_at', 'archived_at', 'updated_at'].includes(k))
      .map(([k, v]) => [keyName(k), v]),
  );
export async function flights(db) {
  return (
    await db.query(
      'SELECT c.*,v.san_bay_di,v.san_bay_den,v.may_bay FROM chuyen_bay c JOIN vw_bang_thong_tin_chuyen_bay_fids v ON v.ma_chuyen_bay=c.ma_chuyen_bay ORDER BY c.ngay_bay,c.gio_khoi_hanh_du_kien',
    )
  ).map((r) => ({
    ...map(r),
    maCong: r.ma_cong_di,
    soHieuMayBay: r.may_bay,
    lyDoDieuChinh: r.ly_do,
    stdGoc: dt(r.std_goc),
    gioKhoiHanhDuKien: dt(r.gio_khoi_hanh_du_kien),
    gioHaCanhDuKien: dt(r.gio_ha_canh_du_kien),
    gioCatCanhThucTe: dt(r.gio_cat_canh_thuc_te),
    gioHaCanhThucTe: dt(r.gio_ha_canh_thuc_te),
  }));
}
export async function core(db) {
  const rows = async (table) => (await db.query('SELECT * FROM ' + table)).map(map);
  const f = await flights(db),
    gates = await rows('cong_ra_may_bay');
  for (const g of gates) {
    g.maxWingspan = g.codeCanh || 'CODE_C';
    g.chuyenBayHienTai = f.find(
      (x) => x.maCong === g.maCong && !['DANG_BAY', 'DA_HUY', 'DA_HA_CANH'].includes(x.trangThai),
    )?.soHieuChuyenBay;
  }
  const seats = {};
  for (const r of await rows('ghe_ngoi'))
    (seats[r.maMayBay] ??= []).push({ ...r, cuaThoatHiem: !!r.cuaThoatHiem });
  for (const a of Object.values(seats))
    a.sort((x, y) => x.soGhe.localeCompare(y.soGhe, 'en', { numeric: true }));
  return {
    airports: await rows('san_bay'),
    terminals: await rows('nha_ga'),
    runways: await rows('duong_bang'),
    stands: await rows('bai_do'),
    gates,
    routes: await rows('duong_bay'),
    aircraft: (await rows('may_bay')).map((a) => ({ ...a, wingspanCode: a.codeCanh, lyDoAOG: a.lyDoAog })),
    flights: f,
    seats,
    auditLogs: [],
  };
}
export async function snapshot(db, user, airport, revision) {
  const s = await core(db),
    ap = s.airports.find((x) => x.maIATA === airport);
  if (!ap) deny('Sân bay không hợp lệ');
  const can = (...roles) => user.role === 'QTHT' || roles.includes(user.role);
  const id = ap.maSanBay;
  s.flights = s.flights.filter((f) => [f.sanBayDi, f.sanBayDen].includes(airport));
  const byFlight = new Map(s.flights.map((f) => [f.maChuyenBay, f]));
  s.terminals = s.terminals.filter((t) => t.maSanBay === id);
  s.gates = s.gates.filter((g) => s.terminals.some((t) => t.maNhaGa === g.maNhaGa));
  s.routes = s.routes.filter((r) => r.maSanBayDi === id || r.maSanBayDen === id);
  s.aircraft = s.aircraft.filter((a) => a.maSanBayHienTai === id);
  for (const k of ['stands', 'runways']) s[k] = s[k].filter((r) => r.maSanBay === id);
  s.seats = Object.fromEntries(
    Object.entries(s.seats).filter(([k]) => s.aircraft.some((a) => a.maMayBay === k)),
  );
  s.weather = {};
  s.engineTelemetry = {};
  s.aiPredictions = {};
  for (const r of await db.query(
    'SELECT t.*,d.du_lieu_json,d.thoi_gian_nhan,d.muc_canh_bao FROM thiet_bi_iot t JOIN du_lieu_cam_bien_iot d ON t.ma_thiet_bi_iot=d.ma_thiet_bi_iot ORDER BY d.ma_ban_ghi',
  )) {
    const val = json(r.du_lieu_json),
      a = s.aircraft.find((a) => a.maMayBay === r.ma_may_bay);
    if (r.ma_san_bay === id)
      s.weather[airport] = {
        airportId: airport,
        nhietDoC: val.nhiet_do_c,
        tocDoGioKt: val.toc_do_gio_kt,
        huongGio: '—',
        tamNhinRvrM: val.tam_nhin_rvr_m,
        mucCanhBao: r.muc_canh_bao,
        iotStatus: r.trang_thai_ket_noi === 'TRUC_TUYEN' ? 'ONLINE' : 'STALE_DATA',
        capNhatLuc: r.thoi_gian_nhan.slice(0, 19),
      };
    if (a && can('NVKT', 'NVVP', 'BGD'))
      s.engineTelemetry[a.soHieuDangKy] = {
        maMayBay: a.soHieuDangKy,
        egtNhietDoKhiXa: val.egt_c,
        tocDoQuayN1: val.n1_pct,
        apSuatDauPsi: val.oil_pressure_psi,
        mucCanhBao: r.muc_canh_bao,
        capNhatLuc: r.thoi_gian_nhan.slice(0, 19),
      };
  }
  if (can('NVKT', 'NVVP', 'BGD'))
    for (const r of await db.query('SELECT * FROM du_bao_ai WHERE ma_chuyen_bay IS NOT NULL')) {
      const f = byFlight.get(r.ma_chuyen_bay);
      if (f) s.aiPredictions[f.soHieuChuyenBay] = { ...map(r), goiYDieuPhoi: [r.goi_y_dieu_phoi] };
    }
  const tickets = await db.query(
    'SELECT v.ma_ve,v.ma_chuyen_bay,v.ma_ghe,g.so_ghe,v.trang_thai_ve,k.ho_ten,k.ma_nguoi_dung,k.diem_dam_bay,k.hang_the_hoi_vien,d.ma_pnr,d.tong_tien,b.ma_the,b.ma_qr_boarding,b.thoi_gian_qua_cua FROM ve_may_bay v JOIN dat_cho d ON v.ma_dat_cho=d.ma_dat_cho JOIN khach_hang k ON d.ma_khach_hang=k.ma_khach_hang LEFT JOIN ghe_ngoi g ON g.ma_ghe=v.ma_ghe LEFT JOIN the_len_may_bay b ON b.ma_ve=v.ma_ve ORDER BY d.ngay_dat DESC',
  );
  const local = tickets.filter((t) => byFlight.has(t.ma_chuyen_bay));
  s.booked = local
    .filter((t) => t.trang_thai_ve === 'DA_XUAT')
    .map((t) => ({ flight: t.ma_chuyen_bay, seat: t.ma_ghe }));
  s.tickets = local
    .filter((t) => can('NVMD', 'NVVP') || t.ma_nguoi_dung === user.id)
    .map((t) => ({ ...t, soHieu: byFlight.get(t.ma_chuyen_bay).soHieuChuyenBay }));
  s.boardingPasses = s.tickets
    .filter((t) => t.ma_the && t.trang_thai_ve === 'DA_XUAT')
    .map((t) => {
      const f = byFlight.get(t.ma_chuyen_bay);
      return {
        maThe: t.ma_the,
        maChuyenBay: t.ma_chuyen_bay,
        maVe: t.ma_ve,
        soHieuChuyenBay: t.soHieu,
        tenHanhKhach: t.ho_ten,
        soGhe: t.so_ghe,
        cuaKhoiHanh: f.maCong,
        gioLenMayBay: new Date(Date.parse(f.gioKhoiHanhDuKien + 'Z') - 1800000).toISOString().slice(11, 16),
        maQR: t.ma_qr_boarding,
        daLenMayBay: !!t.thoi_gian_qua_cua,
        thoiGianQuet: t.thoi_gian_qua_cua?.slice(11, 19),
      };
    });
  s.baggages = [];
  const scans = await db.query('SELECT * FROM lich_su_quet_hanh_ly ORDER BY ma_lich_su_quet DESC');
  for (const b of await db.query('SELECT * FROM hanh_ly')) {
    const p = s.boardingPasses.find((t) => t.maVe === b.ma_ve);
    if (!p) continue;
    const history = scans.filter((r) => r.ma_hanh_ly === b.ma_hanh_ly);
    s.baggages.push({
      maHanhLy: b.ma_hanh_ly,
      maVe: b.ma_ve,
      maChuyenBay: p.maChuyenBay,
      soHieuChuyenBay: p.soHieuChuyenBay,
      tenHanhKhach: p.tenHanhKhach,
      maTheQR: b.ma_the_qr_hanh_ly,
      trongLuongKg: b.trong_luong_kg,
      cuocQuaCan: b.cuoc_qua_can,
      trangThai: b.trang_thai_hien_tai,
      viTriHienTai: history[0]?.vi_tri_quet || '—',
      thoiGianQuetCuoi: history[0]?.thoi_gian_quet.slice(11, 19) || '—',
      history,
      pir: b.ma_ho_so_that_lac,
    });
  }
  s.turnaroundTasks = (await db.query('SELECT * FROM tac_vu_mat_dat'))
    .filter((t) => byFlight.has(t.ma_chuyen_bay))
    .map((t) => ({
      id: t.ma_tac_vu,
      maChuyenBay: t.ma_chuyen_bay,
      taskName: byFlight.get(t.ma_chuyen_bay).soHieuChuyenBay + ' · ' + t.loai_dich_vu.replaceAll('_', ' '),
      serviceType: t.loai_dich_vu,
      allocatedMinutes: t.dinh_muc_phut,
      status:
        { CHUA_BAT_DAU: 'PENDING', DANG_THUC_HIEN: 'IN_PROGRESS', HOAN_THANH: 'COMPLETED' }[t.trang_thai] ||
        t.trang_thai,
    }));
  const staff = await db.query('SELECT * FROM nhan_vien WHERE airport=?', airport);
  s.staff = staff.filter((r) => can('QLNS', 'NVVP') || r.ma_nguoi_dung === user.id);
  const mine = (r) => s.staff.some((t) => t.ma_nhan_vien === r.ma_nhan_vien);
  s.certificates = (await db.query('SELECT * FROM chung_chi_nhan_vien')).filter(mine);
  s.shifts = (await db.query('SELECT * FROM lich_ca_truc')).filter(mine);
  s.crew = (await db.query('SELECT * FROM phan_cong_to_bay')).filter(mine);
  s.incidents = can('NVKT', 'NVMD', 'NVVP', 'BGD', 'NVTB')
    ? await db.query('SELECT * FROM su_co WHERE airport=? ORDER BY thoi_gian_bao_cao DESC', airport)
    : [];
  s.orders = can('NVKT', 'BGD')
    ? await db.query(
        'SELECT p.*,l.ma_may_bay,l.ngay_du_kien FROM phieu_bao_duong p JOIN lich_bao_duong l ON p.ma_lich_bao_duong=l.ma_lich_bao_duong JOIN may_bay a ON l.ma_may_bay=a.ma_may_bay WHERE a.ma_san_bay_hien_tai=?',
        id,
      )
    : [];
  s.parts = can('NVKT') && airport === 'HAN' ? await db.query('SELECT * FROM vat_tu_phu_tung') : [];
  s.payments = can('BGD', 'NVKTTC')
    ? (
        await db.query(
          'SELECT g.*,d.ma_pnr,(SELECT MAX(h.so_hoa_don) FROM hoa_don_dien_tu h WHERE h.ma_dat_cho=d.ma_dat_cho) AS invoice,d.trang_thai AS reservation,v.ma_chuyen_bay FROM giao_dich_thanh_toan g JOIN dat_cho d ON d.ma_dat_cho=g.ma_dat_cho JOIN ve_may_bay v ON d.ma_dat_cho=v.ma_dat_cho',
        )
      ).filter((p) => byFlight.get(p.ma_chuyen_bay)?.sanBayDi === airport)
    : [];
  s.costs = can('BGD', 'NVKTTC')
    ? (await db.query('SELECT * FROM chi_phi_khai_thac')).filter((p) =>
        p.ma_chuyen_bay ? byFlight.get(p.ma_chuyen_bay)?.sanBayDi === airport : airport === 'HAN',
      )
    : [];
  s.notices = await db.query(
    'SELECT tieu_de,noi_dung,da_doc,thoi_gian_gui FROM thong_bao WHERE ma_nguoi_nhan=? ORDER BY ma_thong_bao DESC LIMIT 20',
    user.id,
  );
  s.users = can()
    ? await db.query(
        'SELECT ma_nguoi_dung AS id,ten_dang_nhap AS name, ma_vai_tro AS role, airport, trang_thai AS status, bat_mfa AS mfa FROM nguoi_dung',
      )
    : [];
  if (can())
    s.auditLogs = (
      await db.query(
        'SELECT n.*,u.ten_dang_nhap FROM nhat_ky_he_thong n JOIN nguoi_dung u ON u.ma_nguoi_dung=n.ma_nguoi_dung ORDER BY ma_nhat_ky DESC LIMIT 500',
      )
    ).map((r) => {
      const d = json(r.du_lieu_moi);
      return {
        id: String(r.ma_nhat_ky),
        userId: r.ten_dang_nhap,
        timestamp: r.thoi_gian.slice(0, 19),
        action: r.hanh_dong,
        entity: r.bang_tac_dong,
        entityId: d.id || '—',
        details: d.details || JSON.stringify(d),
      };
    });
  if (user.role === 'KH') {
    s.seats = Object.fromEntries(
      Object.entries(s.seats).filter(([k]) =>
        s.flights.some((f) => f.maMayBay === k && f.sanBayDi === airport),
      ),
    );
    s.aircraft = [];
    s.runways = [];
    s.stands = [];
    s.turnaroundTasks = [];
    s.weather = {};
    s.flights = s.flights.map(({ lyDoDieuChinh, lyDo, ...f }) => f);
  }
  return { revision, user, airport, storage: db.storage, state: s };
}
