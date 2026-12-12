/*
 * SAMS · Nhóm 8 · Quy tắc điều hành, phân bổ và cập nhật chuyến bay
 * Phân tích F03 — Bùi Trần Thanh Tùng
 * Thiết kế F03 — Nguyễn Anh Trường
 * Lập trình backend F03 — Hoàng Phúc Vũ Trụ
 * Rà soát mã nguồn F03 — Vũ Hải Dương
 */
import { randomUUID } from 'node:crypto';
export class DomainError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const fail = (message, status = 400) => {
  throw new DomainError(status, message);
};
const requireItem = (list, key, id) =>
  list.find((x) => x[key] === id) ?? fail('Không tìm thấy tài nguyên', 404);
const oneOf = (v, values) => (values.includes(v) ? v : fail('Trạng thái không hợp lệ'));
const text = (v, min = 1, max = 300) =>
  typeof v === 'string' && v.trim().length >= min && v.trim().length <= max
    ? v.trim()
    : fail('Nội dung không hợp lệ');
const dateTime = (v) => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(v))
    fail('Thời gian phải theo giờ Việt Nam (YYYY-MM-DDTHH:mm:ss)');
  const n = Date.parse(v + '+07:00');
  if (
    !Number.isFinite(n) ||
    n < 0 ||
    n > 253402128000000 ||
    new Date(n + 7 * 3600000).toISOString().slice(0, 19) !== v
  )
    fail('Thời gian không hợp lệ');
  return n;
};
const vnTime = (n) => new Date(n + 7 * 3600000).toISOString().slice(0, 19);
const active = (f) => !['DA_HUY', 'DA_HA_CANH'].includes(f.trangThai);
const editable = (f) => !['DA_HUY', 'DA_HA_CANH', 'DANG_BAY'].includes(f.trangThai);
const rank = { CODE_C: 1, CODE_E: 2, CODE_F: 3 };
const update = (x, fields) => Object.assign(x, fields, { version: (x.version ?? 0) + 1 });
export const permissions = {
  updateRunwayStatus: ['ROLE_NVKT', 'ROLE_NVVP'],
  updateAircraftStatus: ['ROLE_NVKT'],
  toggleSeatLock: ['ROLE_NVKT'],
  createFlight: ['ROLE_NVVP'],
  assignFlightResources: ['ROLE_NVVP'],
  updateActualTimes: ['ROLE_NVVP'],
  adjustFlight: ['ROLE_NVVP'],
  scanBoardingPass: ['ROLE_NVMD'],
  advanceBaggageStage: ['ROLE_NVMD'],
  toggleTurnaroundTask: ['ROLE_NVMD'],
  toggleIoTFallback: ['ROLE_BGD', 'ROLE_NVKT'],
};
// Called after server-side permission checks. The input snapshot is never mutated.
export function applyAction(original, action, args, role, airport) {
  if (!Array.isArray(args) || !Object.hasOwn(permissions, action)) fail('Thao tác không được hỗ trợ', 400);
  if (role !== 'ROLE_QTHT' && !permissions[action].includes(role))
    fail('Vai trò không có quyền thao tác', 403);
  const s = structuredClone(original);
  const ap = requireItem(s.airports, 'maIATA', airport);
  const [id, b, c] = args;
  const checkScope = (ok) => {
    if (!ok) fail('Tài nguyên không thuộc sân bay đang chọn', 403);
  };
  const flight = (id) => {
    const f = requireItem(s.flights, 'maChuyenBay', id);
    checkScope(f.sanBayDi === airport || f.sanBayDen === airport);
    return f;
  };
  const ac = (id) => {
    const a = requireItem(s.aircraft, 'maMayBay', id);
    checkScope(a.maSanBayHienTai === ap.maSanBay);
    return a;
  };
  const gate = (id) => {
    const g = requireItem(s.gates, 'maCong', id);
    if (requireItem(s.terminals, 'maNhaGa', g.maNhaGa).maSanBay !== ap.maSanBay)
      fail('Cổng không thuộc sân bay khởi hành', 409);
    return g;
  };
  const log = (entity, entityId, details) =>
    s.auditLogs.unshift({
      id: randomUUID(),
      timestamp: new Date().toISOString(),
      userId: role,
      action,
      entity,
      entityId,
      details,
    });
  const scopePassenger = (x) =>
    checkScope(
      s.flights.some(
        (f) =>
          f.soHieuChuyenBay === x.soHieuChuyenBay && (f.sanBayDi === airport || f.sanBayDen === airport),
      ),
    );
  function releaseGate(gid) {
    if (!gid) return;
    const g = s.gates.find((g) => g.maCong === gid);
    if (!g || g.trangThai === 'BAO_TRI') return;
    const f = s.flights.find((f) => f.maCong === gid && active(f) && f.trangThai !== 'DANG_BAY');
    update(g, { trangThai: f ? 'DANG_SU_DUNG' : 'TRONG', chuyenBayHienTai: f?.soHieuChuyenBay });
  }
  function validateResources(f, aid, gid) {
    if (f.sanBayDi !== airport) fail('Chỉ sân bay đi được phân bổ tài nguyên', 403);
    const a = aid ? ac(aid) : null,
      g = gid ? gate(gid) : null;
    if (a && a.trangThaiKyThuat !== 'SAN_SANG') fail('Máy bay chưa sẵn sàng', 409);
    if (g && g.trangThai === 'BAO_TRI') fail('Cổng đang bảo trì', 409);
    if (a && g && rank[a.wingspanCode] > rank[g.maxWingspan])
      fail('Sải cánh vượt khả năng tiếp nhận cổng', 409);
    const start = dateTime(f.gioKhoiHanhDuKien),
      end = dateTime(f.gioHaCanhDuKien),
      buffer = 20 * 60000;
    for (const other of s.flights.filter((x) => x.maChuyenBay !== f.maChuyenBay && active(x))) {
      const os = dateTime(other.gioKhoiHanhDuKien),
        oe = dateTime(other.gioHaCanhDuKien);
      if (aid && other.maMayBay === aid && start < oe + buffer && os < end + buffer)
        fail('Máy bay trùng lịch (đệm demo 20 phút)', 409);
      if (gid && other.maCong === gid && Math.abs(start - os) < buffer)
        fail('Cổng trùng lịch (đệm demo 20 phút)', 409);
    }
  }
  let msg = 'Cập nhật thành công';
  switch (action) {
    // F01 · Phân tích — Bùi Trần Thanh Tùng · Thiết kế — Nguyễn Duy Hoàng
    case 'updateRunwayStatus': {
      const r = requireItem(s.runways, 'maDuongBang', id);
      checkScope(r.maSanBay === ap.maSanBay);
      oneOf(b, ['MO_CUA', 'BAO_TRI', 'DONG_CUA']);
      const reason = text(c, 5);
      if (
        b !== 'MO_CUA' &&
        s.flights.some(
          (f) =>
            (f.sanBayDi === airport || f.sanBayDen === airport) &&
            ['BOARDING', 'DANG_BAY'].includes(f.trangThai),
        )
      )
        fail('Đang có chuyến bay khai thác; cần kiểm tra slot đường băng (quy tắc demo)', 409);
      update(r, { trangThai: b });
      log('duong_bang', id, reason + ' → ' + b);
      break;
    }
    // F02 · Phân tích — Bùi Trần Thanh Tùng · Thiết kế — Nguyễn Duy Hoàng
    case 'updateAircraftStatus': {
      const a = ac(id);
      oneOf(b, ['SAN_SANG', 'BAO_DUONG', 'AOG']);
      if (a.trangThaiKyThuat === 'DANG_BAY') fail('Không đổi trạng thái kỹ thuật khi đang bay', 409);
      const reason = b === 'AOG' ? text(c, 5) : typeof c === 'string' ? c.slice(0, 300) : '';
      update(a, { trangThaiKyThuat: b, lyDoAOG: b === 'AOG' ? reason : undefined });
      const affected = s.flights.filter((f) => f.maMayBay === id && active(f));
      msg =
        b === 'AOG'
          ? `Cảnh báo AOG: ${affected.length} chuyến cần điều phối lại`
          : 'Đã cập nhật trạng thái kỹ thuật';
      log('may_bay', id, `${b}: ${reason}`);
      break;
    }
    case 'toggleSeatLock': {
      ac(id);
      const seat = requireItem(s.seats[id] ?? [], 'maGhe', b);
      seat.trangThai = seat.trangThai === 'HOAT_DONG' ? 'KHOA_KY_THUAT' : 'HOAT_DONG';
      log('ghe_ngoi', b, seat.trangThai);
      break;
    }
    // F03 · UC-010 · Kiểm tra tuyến, thời gian và số hiệu chuyến bay.
    case 'createFlight': {
      if (!id || typeof id !== 'object') fail('Thiếu dữ liệu chuyến');
      const no = text(id.soHieuChuyenBay, 3, 12).toUpperCase();
      if (!/^[A-Z0-9]+$/.test(no)) fail('Số hiệu chuyến bay không hợp lệ');
      const route = requireItem(s.routes, 'maDuongBay', id.maDuongBay);
      checkScope(route.maSanBayDi === ap.maSanBay);
      if (route.trangThai !== 'HOAT_DONG') fail('Tuyến tạm dừng', 409);
      const dest = requireItem(s.airports, 'maSanBay', route.maSanBayDen);
      const std = dateTime(id.gioKhoiHanhDuKien),
        sta = dateTime(id.gioHaCanhDuKien);
      if (sta <= std || id.ngayBay !== id.gioKhoiHanhDuKien.slice(0, 10)) fail('Ngày/giờ bay không hợp lệ');
      if (s.flights.some((f) => f.soHieuChuyenBay === no && f.ngayBay === id.ngayBay))
        fail('Trùng số hiệu trong ngày', 409);
      const f = {
        maChuyenBay: 'CB_' + randomUUID().replaceAll('-', '').slice(0, 16),
        soHieuChuyenBay: no,
        maDuongBay: route.maDuongBay,
        sanBayDi: airport,
        sanBayDen: dest.maIATA,
        ngayBay: id.ngayBay,
        gioKhoiHanhDuKien: id.gioKhoiHanhDuKien,
        gioHaCanhDuKien: id.gioHaCanhDuKien,
        trangThai: 'DA_LEN_LICH',
        version: 0,
      };
      s.flights.unshift(f);
      log('chuyen_bay', f.maChuyenBay, 'Tạo ' + no);
      msg = 'Đã tạo chuyến ' + no;
      break;
    }
    // F03 · UC-011 · Kiểm tra khả dụng của cặp máy bay và cổng.
    case 'assignFlightResources': {
      const f = flight(id);
      if (!editable(f)) fail('Không thể phân bổ chuyến đã bay/kết thúc', 409);
      if (!b || !c) fail('Chọn máy bay và cổng');
      validateResources(f, b, c);
      const old = f.maCong;
      update(f, {
        maMayBay: b,
        soHieuMayBay: ac(b).soHieuDangKy,
        maCong: c,
        trangThai: f.trangThai === 'DA_LEN_LICH' ? 'SAN_SANG_KHAI_THAC' : f.trangThai,
      });
      releaseGate(old);
      releaseGate(c);
      log('chuyen_bay', id, `Phân bổ ${b}, ${c}`);
      break;
    }
    // F03 · UC-012 · Ghi nhận giờ thực tế và chuyển vị trí máy bay khi hạ cánh.
    case 'updateActualTimes': {
      const f = flight(id);
      if (!active(f) || !f.maMayBay || !f.maCong) fail('Chuyến chưa phân bổ hoặc đã kết thúc', 409);
      if (!b && !c) fail('Cần ít nhất một mốc giờ');
      if (b && f.gioCatCanhThucTe && b !== f.gioCatCanhThucTe)
        fail('ATOT đã ghi nhận; không hỗ trợ sửa trong demo', 409);
      const atot = b ?? f.gioCatCanhThucTe;
      if (!atot) fail('Cần ATOT trước ALDT');
      const start = dateTime(atot);
      if (c && dateTime(c) <= start) fail('ALDT phải sau ATOT');
      const a = requireItem(s.aircraft, 'maMayBay', f.maMayBay);
      if (!f.gioCatCanhThucTe && a.trangThaiKyThuat !== 'SAN_SANG') fail('Máy bay chưa sẵn sàng', 409);
      if (c) {
        update(a, {
          trangThaiKyThuat: 'SAN_SANG',
          maSanBayHienTai: 'SB_' + f.sanBayDen,
          tongGioBayFH: Math.round((a.tongGioBayFH + (dateTime(c) - start) / 3600000) * 100) / 100,
          tongChuKyFC: a.tongChuKyFC + 1,
        });
      } else update(a, { trangThaiKyThuat: 'DANG_BAY' });
      update(f, {
        gioCatCanhThucTe: atot,
        gioHaCanhThucTe: c ?? null,
        trangThai: c ? 'DA_HA_CANH' : 'DANG_BAY',
      });
      releaseGate(f.maCong);
      log('chuyen_bay', id, 'Cập nhật ATOT/ALDT');
      break;
    }
    // F03 · UC-013 · Điều chỉnh giờ, thay tài nguyên hoặc hủy chuyến.
    case 'adjustFlight': {
      const f = flight(id);
      if (!editable(f)) fail('Chuyến không thể điều chỉnh', 409);
      checkScope(f.sanBayDi === airport);
      if (!b || typeof b !== 'object') fail('Thiếu nội dung điều chỉnh');
      const reason = text(b.reason, 3);
      if (b.isCancel === true) {
        update(f, { trangThai: 'DA_HUY', lyDoDieuChinh: reason });
        releaseGate(f.maCong);
      } else {
        if (!b.newTime && !b.newGate && !b.newAircraft) fail('Chọn giờ hoặc cổng mới');
        const next = { ...f };
        if (b.newTime) {
          const n = dateTime(b.newTime);
          const duration = dateTime(f.gioHaCanhDuKien) - dateTime(f.gioKhoiHanhDuKien);
          next.gioKhoiHanhDuKien = b.newTime;
          next.gioHaCanhDuKien = vnTime(n + duration);
          next.ngayBay = b.newTime.slice(0, 10);
          if (n !== dateTime(f.gioKhoiHanhDuKien)) next.trangThai = 'TRE_CHUYEN';
          if (
            s.flights.some(
              (x) =>
                x.maChuyenBay !== id &&
                x.soHieuChuyenBay === f.soHieuChuyenBay &&
                x.ngayBay === next.ngayBay,
            )
          )
            fail('Trùng số hiệu trong ngày', 409);
        }
        if (b.newGate) next.maCong = b.newGate;
        if (b.newAircraft) {
          next.maMayBay = b.newAircraft;
          next.soHieuMayBay = ac(b.newAircraft).soHieuDangKy;
        }
        validateResources(next, next.maMayBay, next.maCong);
        const old = f.maCong;
        update(f, { ...next, lyDoDieuChinh: reason });
        releaseGate(old);
        releaseGate(f.maCong);
      }
      log('chuyen_bay', id, reason);
      break;
    }
    case 'scanBoardingPass': {
      const x = requireItem(s.boardingPasses, 'maThe', id);
      scopePassenger(x);
      if (x.daLenMayBay) fail('Thẻ đã được quét', 409);
      x.daLenMayBay = true;
      x.thoiGianQuet = vnTime(Date.now()).slice(11, 19);
      log('the_len_may_bay', id, 'Quét thẻ mô phỏng');
      break;
    }
    case 'advanceBaggageStage': {
      const x = requireItem(s.baggages, 'maHanhLy', id);
      scopePassenger(x);
      const stages = ['TIEP_NHAN', 'SOI_CHIEU', 'PHAN_LOAI', 'LEN_MAY_BAY', 'BANG_CHUYEN', 'DA_TRA'];
      const i = stages.indexOf(x.trangThai);
      if (i < 0 || i === stages.length - 1) fail('Hành lý đã trả hoặc thất lạc', 409);
      x.trangThai = stages[i + 1];
      x.thoiGianQuetCuoi = vnTime(Date.now()).slice(11, 19);
      log('hanh_ly', id, x.trangThai);
      break;
    }
    case 'toggleTurnaroundTask': {
      const t = requireItem(s.turnaroundTasks, 'id', id);
      flight(t.maChuyenBay);
      if (t.status === 'COMPLETED') fail('Nhiệm vụ đã hoàn thành', 409);
      t.status = t.status === 'PENDING' ? 'IN_PROGRESS' : 'COMPLETED';
      log('turnaround', id, t.status);
      break;
    }
    case 'toggleIoTFallback': {
      checkScope(id === airport);
      const w = s.weather[id];
      if (!w) fail('Không có dữ liệu IoT mẫu', 404);
      w.iotStatus = w.iotStatus === 'ONLINE' ? 'STALE_DATA' : 'ONLINE';
      w.capNhatLuc = w.iotStatus === 'STALE_DATA' ? 'Mất tín hiệu (mô phỏng)' : 'Vừa cập nhật (mô phỏng)';
      log('iot', id, w.iotStatus);
      break;
    }
  }
  return { state: s, message: msg };
}
