/*
 * SAMS · Nhóm 8 · Kiểm thử tích hợp HTTP và cơ sở dữ liệu
 * Xây dựng kịch bản và kiểm thử — Vũ Hải Dương
 * Rà soát kiểm thử — Trần Ngọc Đại Phúc
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { otp } from '../auth.mjs';
import { DatabaseSync } from 'node:sqlite';
test('CSDL SAMS và các luồng HTTP', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sams-test-')),
    file = path.join(dir, 'test.sqlite');
  const mysql = process.env.SAMS_TEST_MYSQL === '1';
  if (mysql) assert.match(process.env.MYSQL_DATABASE || '', /^sams_btl_test_[a-z0-9_]+$/);
  const probe = net.createServer();
  probe.listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const port = probe.address().port;
  await new Promise((r) => probe.close(r));
  let child,
    cookie = '',
    v = 0,
    data,
    flightId,
    ticket,
    bag,
    qr;
  const start = async () => {
    child = spawn(process.execPath, [fileURLToPath(new URL('../server.mjs', import.meta.url))], {
      env: {
        ...process.env,
        PORT: String(port),
        SAMS_DB: mysql ? 'mysql' : 'sqlite',
        SAMS_DATA_FILE: file,
      },
      stdio: ['ignore', 'pipe', 'inherit'],
    });
    await Promise.race([
      once(child.stdout, 'data'),
      once(child, 'exit').then(() => {
        throw Error('server failed');
      }),
    ]);
  };
  const stop = async () => {
    if (child && child.exitCode === null) {
      child.kill();
      await once(child, 'exit');
    }
  };
  const base = 'http://127.0.0.1:' + port;
  const request = async (p, body, code = 200, method = body ? 'POST' : 'GET', token = cookie) => {
    const res = await fetch(base + '/api/v1' + p, {
      method,
      headers: { Cookie: token, 'content-type': 'application/json' },
      body: body && JSON.stringify(body),
    });
    const r = code === 204 && res.status === 204 ? {} : await res.json();
    assert.equal(res.status, code, p + ' ' + (body?.action || '') + ' · ' + r.message);
    const c = res.headers.get('set-cookie');
    if (c) cookie = c.split(';')[0];
    if (r.data?.state && token === cookie) {
      v = r.data.revision;
      data = r.data.state;
    }
    return r.data;
  };
  const action = (action, args, code = 200, airport = 'HAN') =>
    request('/actions', { action, args, revision: v, airport }, code);
  const admin = { username: 'admin_sams', password: 'test-admin-SAMS-123' },
    demo = 'demo-sams-test123';
  const draft = {
    soHieuChuyenBay: 'VN220',
    maDuongBay: 'RT_HAN_SGN',
    ngayBay: '2026-11-20',
    gioKhoiHanhDuKien: '2026-11-20T16:00:00',
    gioHaCanhDuKien: '2026-11-20T18:10:00',
  };
  try {
    await start();
    await t.test('Khởi tạo một lần, cookie, FIDS công khai, chặn đọc nội bộ', async () => {
      assert.equal((await (await fetch(base + '/health')).json()).data.setup, true);
      await request('/state', null, 401);
      await request('/demo/state', null, 401);
      const fids = await request('/public/fids?airport=HAN');
      assert.equal(fids.length, 3);
      assert.equal(fids[0].tickets, undefined);
      await request('/auth/setup', { ...admin, demo });
      await request('/auth/setup', admin, 409);
      await request('/state');
      assert.equal(data.seats.MB_001.length, 184);
      assert.equal(data.seats.MB_002.length, 274);
      assert.equal(data.seats.MB_003.length, 180);
    });
    await t.test('Tài khoản, quyền, cô lập khách hàng và cảng, khóa phiên', async () => {
      const first = cookie;
      cookie = '';
      await request('/auth/login', { username: 'tung.bui', password: demo });
      const customer = cookie;
      const session = await request('/state');
      assert.equal(session.state.tickets.length, 1);
      assert.equal(session.state.auditLogs.length, 0);
      assert.equal(session.state.users.length, 0);
      await request('/state?airport=SGN', null, 403);
      await request(
        '/actions',
        { action: 'createFlight', args: [draft], role: 'ROLE_QTHT', revision: v },
        403,
      );
      await action('createFlight', [draft], 403);
      await action('checkin', ['VE_002'], 404);
      cookie = first;
      await request('/state');
      await action('toggleUser', [{ id: 'ND_KH01' }]);
      await request('/state', null, 401, 'GET', customer);
      await action('addUser', [{ role: 'QLNS', name: 'nhansu1', password: demo, airport: 'HAN' }]);
      await action('addUser', [{ role: 'QLNS', name: 'nhansu1', password: demo, airport: 'HAN' }], 409);
    });
    await t.test('Lịch lặp, xóa nháp, phân bổ, xung đột và đổi giờ', async () => {
      assert.ok((await request('/routes/active')).length);
      await action('createFlight', [
        { ...draft, soHieuChuyenBay: 'VJ999', chuKyLapTuan: ['SATURDAY'], denNgay: '2026-11-29' },
      ]);
      assert.equal(data.flights.filter((t) => t.soHieuChuyenBay === 'VJ999').length, 3);
      const del = data.flights.find((f) => f.soHieuChuyenBay === 'VJ999').maChuyenBay;
      await request('/flights/' + del, { revision: v }, 204, 'DELETE');
      await request('/state');
      const created = await request('/flights', { ...draft, revision: v }, 201);
      flightId = created.maChuyenBay;
      await action('createFlight', [draft], 409);
      await request('/state');
      const r = await request('/flights/' + flightId + '/available-resources');
      assert.ok(r.pairs.some(([a, g]) => a === 'MB_002' && g === 'CG_HAN_02'));
      await request('/flights/' + flightId + '/assign', {
        maMayBay: 'MB_002',
        maCong: 'CG_HAN_02',
        revision: v,
      });
      await request('/state');
      await action('deleteFlight', [flightId], 409);
      await request(
        '/flights/' + flightId + '/adjust',
        { gioKhoiHanhMoi: '2026-11-20T16:05:00', lyDoDieuChinh: 'Điều chỉnh mẫu', revision: v },
        200,
        'PUT',
      );
      await request('/state');
      assert.equal(
        data.flights.find((t) => t.maChuyenBay === flightId).gioHaCanhDuKien,
        '2026-11-20T18:15:00',
      );
    });
    await t.test('Hai yêu cầu đặt cùng một ghế, mã giảm giá, ghế đã bán', async () => {
      const seat = data.seats.MB_002.find((t) => t.soGhe === '15C').maGhe;
      const x = { flight: flightId, seat, name: 'KHÁCH MẪU', voucher: 'AUTUMN2026' };
      const responses = await Promise.all(
        [1, 2].map(() =>
          fetch(base + '/api/v1/actions', {
            method: 'POST',
            headers: { Cookie: cookie, 'content-type': 'application/json' },
            body: JSON.stringify({ revision: v, action: 'book', args: [x] }),
          }),
        ),
      );
      assert.deepEqual(responses.map((r) => r.status).sort(), [200, 409]);
      await request('/state');
      await action('book', [x], 409);
      const t = data.tickets.find((t) => t.ma_chuyen_bay === flightId);
      ticket = t.ma_ve;
      assert.equal(t.tong_tien, 1665000);
      await action('toggleSeatLock', ['MB_002', seat], 409);
      await action('assignFlightResources', [flightId, 'MB_001', 'CG_HAN_01'], 409);
    });
    await t.test('Check-in, hành lý, chống quét trùng, đối soát trước ATOT', async () => {
      await action('checkin', [ticket]);
      await action('checkin', [ticket], 409);
      qr = data.tickets.find((t) => t.ma_ve === ticket).ma_qr_boarding;
      await action('addBag', [{ id: ticket, kg: 26 }]);
      const b = data.baggages.find((t) => t.maVe === ticket);
      bag = b.maHanhLy;
      assert.equal(b.cuocQuaCan, 300000);
      for (let i = 0; i < 3; i++) await action('advanceBaggageStage', [bag]);
      await action('updateActualTimes', [flightId, '2026-11-20T16:10:00'], 409);
      await action('scanBoardingPass', [qr]);
      await action('scanBoardingPass', [qr], 409);
    });
    await t.test('ATOT, ALDT, dặm, tạo checklist, hành lý ở cảng đến và tăng FH/FC một lần', async () => {
      await request(
        '/flights/' + flightId + '/actual-times',
        { revision: v, gioCatCanhThucTe: '2026-11-20T16:10:00' },
        200,
        'PATCH',
      );
      await request('/state');
      await action('updateActualTimes', [flightId, null, '2026-11-20T18:10:00']);
      await action('updateActualTimes', [flightId, null, '2026-11-20T18:10:00'], 409);
      await action('advanceBaggageStage', [bag], 409);
      await action('advanceBaggageStage', [bag], 200, 'SGN');
      await action('advanceBaggageStage', [bag], 200, 'SGN');
      assert.equal(data.baggages.find((t) => t.maHanhLy === bag).history.length, 6);
      assert.equal(data.turnaroundTasks.filter((t) => t.maChuyenBay === flightId).length, 5);
      assert.equal(data.aircraft.find((t) => t.maMayBay === 'MB_002').tongChuKyFC, 4216);
      assert.ok(data.tickets.find((t) => t.ma_ve === ticket).diem_dam_bay > 0);
      await action('review', [{ id: ticket, score: 5, note: 'Thử nghiệm' }], 200, 'SGN');
      await request('/state');
    });
    await t.test('Bảo trì, xuất kho, chi phí, đóng phiếu và nhật ký', async () => {
      await action('usePart', [{ id: 'PBD_001', part: 'VT_001', qty: 999 }], 409);
      await action('usePart', [{ id: 'PBD_001', part: 'VT_001', qty: 1 }]);
      assert.equal(data.parts.find((t) => t.ma_vat_tu === 'VT_001').so_luong_ton, 17);
      await action('closeOrder', ['PBD_001']);
      await action('updateAircraftStatus', ['MB_003', 'SAN_SANG']);
      await action('openOrder', [{ id: 'MB_003', note: 'Phiếu bảo trì mẫu' }]);
      await action('updateAircraftStatus', ['MB_003', 'SAN_SANG'], 409);
      await action('incident', [{ flight: 'CB_20261120_VN214', level: 'THAP', note: 'Kiểm tra' }]);
      await action('resolve', [{ id: data.incidents[0].ma_su_co, note: 'Đã cập nhật' }]);
      await action('expense', [{ flight: flightId, category: 'Dịch vụ', amount: 500000 }]);
      await action('reconcile', [{ id: 'GD_002', amount: 1850000 }]);
      assert.equal(data.auditLogs[0].action, 'reconcile');
    });
    await t.test('Phân công, xác nhận, chống trùng, thêm tàu bay và tuyến', async () => {
      const shift = { staff: 'NV_002', date: '2026-11-21', shift: 'CA_TOI', location: 'HAN' };
      await action('addShift', [shift]);
      await action('addShift', [shift], 409);
      await action('confirmShift', [data.shifts.find((t) => t.khung_gio_ca === 'CA_TOI').ma_ca_truc]);
      const job = { staff: 'NV_005', flight: 'CB_20261120_VN240', position: 'Cơ trưởng' };
      await action('assignCrew', [job]);
      await action('assignCrew', [job], 409);
      await action('addAircraft', [
        { reg: 'VN-DEMO', size: 180, msn: 'DEMO-01', year: 2024, model: 'A320', code: 'CODE_C' },
      ]);
      await action('addRoute', [{ dest: 'HAN', km: 1200, minutes: 130 }], 200, 'SGN');
    });
    await t.test('Giao dịch hoàn tiền, từ chối quét lại thẻ đã hủy', async () => {
      await request('/state');
      await action('adjustFlight', ['CB_20261120_VN214', { isCancel: true, reason: 'Hủy thử nghiệm' }]);
      await action('scanBoardingPass', ['BP_002'], 409);
      await action('settleRefund', ['GD_001']);
      assert.equal(data.payments.find((t) => t.ma_giao_dich === 'GD_001').trang_thai_doi_soat, 'DA_HOAN');
    });
    await t.test('Mở sân bay, nhà ga, cổng, bãi đỗ và đường băng đúng phạm vi', async () => {
      await action('addAirport', [{ code: 'ABC', name: 'Sân bay mẫu', city: 'Thành phố mẫu' }]);
      await action('addTerminal', [{ code: 'T1', name: 'Nhà ga T1', size: 3000 }], 200, 'ABC');
      await action('addGate', [{ code: 'G1', terminal: 'ABC_T1', wing: 'CODE_C', name: 'Cổng 1' }], 400);
      await action(
        'addGate',
        [{ code: 'G1', terminal: 'ABC_T1', wing: 'CODE_C', name: 'Cổng 1' }],
        200,
        'ABC',
      );
      await action('addStand', [{ code: 'B1', wing: 'CODE_C' }], 200, 'ABC');
      await action(
        'addRunway',
        [{ code: 'D1', name: 'D1', width: 45, length: 3000, slots: 20 }],
        200,
        'ABC',
      );
      assert.equal(data.gates.length, 1);
      assert.equal(data.stands.length, 1);
      await action('gateService', ['ABC_G1'], 200, 'ABC');
      assert.equal(data.gates[0].trangThai, 'BAO_TRI');
      await action('updateRunwayStatus', ['ABC_D1', 'BAO_TRI', 'Bảo trì mẫu'], 200, 'ABC');
      await request('/state');
      assert.equal(data.gates.length, 4);
    });
    await t.test('Cập nhật số đo, chấm công, cấp chứng chỉ, phát hành phiếu một lần', async () => {
      await action('sampleWeather', [{ temp: 23, wind: 30, rvr: 1000 }]);
      assert.equal(data.weather.HAN.mucCanhBao, 'VANG');
      await action('toggleIoTFallback', ['HAN']);
      await action('sampleWeather', [{ temp: 23, wind: 12, rvr: 1000 }], 409);
      await action('toggleIoTFallback', ['HAN']);
      await action('clock', ['CA_001']);
      await action('clock', ['CA_001'], 409);
      await action('addCert', [
        { staff: 'NV_002', start: '2026-01-01', end: '2027-01-01', title: 'Chứng chỉ mẫu' },
      ]);
      const pay = data.payments.find((t) => t.ma_chuyen_bay === flightId);
      await action('reconcile', [{ id: pay.ma_giao_dich, amount: pay.so_tien }]);
      await action('issueReceipt', [pay.ma_giao_dich]);
      await action('issueReceipt', [pay.ma_giao_dich], 409);
    });
    await t.test('Hồ sơ thất lạc, hủy vé, mã PNR và kiểm tra phạm vi người dùng', async () => {
      const a = data.aircraft.find((t) => t.soHieuDangKy === 'VN-DEMO');
      await action('createFlight', [{ ...draft, soHieuChuyenBay: 'VN777' }]);
      const f = data.flights.find((t) => t.soHieuChuyenBay === 'VN777');
      await action('assignFlightResources', [f.maChuyenBay, a.maMayBay, 'CG_HAN_21']);
      const seat = data.seats[a.maMayBay][0].maGhe;
      await action('book', [{ flight: f.maChuyenBay, seat, name: 'TÊN MẪU' }]);
      const t = data.tickets.find((t) => t.ma_chuyen_bay === f.maChuyenBay);
      await action('refund', [t.ma_ve]);
      await action('book', [{ flight: f.maChuyenBay, seat, name: 'MẪU KHÁC' }]);
      const next = data.tickets.find(
        (t) => t.ma_chuyen_bay === f.maChuyenBay && t.trang_thai_ve === 'DA_XUAT',
      );
      assert.notEqual(t.ma_pnr, next.ma_pnr);
      await action('checkin', [next.ma_ve]);
      await action('addBag', [{ id: next.ma_ve, kg: 20 }]);
      await action('lostBag', [data.baggages.find((b) => b.maVe === next.ma_ve).maHanhLy]);
      assert.match(data.baggages.find((b) => b.maVe === next.ma_ve).pir, /^PIR_/);
    });
    await t.test('Lưu qua khởi động lại, MFA và thu hồi phiên', async () => {
      const old = v;
      await stop();
      await start();
      await request('/state', null, 401);
      await request('/auth/login', admin);
      await request('/state');
      assert.equal(v, old);
      assert.ok(data.flights.some((f) => f.maChuyenBay === flightId));
      const { secret } = await request('/auth/enroll', admin);
      const step = Math.floor(Date.now() / 30000),
        code = otp(secret, step);
      await request('/auth/verify', { ...admin, code });
      await request('/auth/logout', {});
      await request('/auth/login', { ...admin, code }, 401);
      await request('/auth/login', { ...admin, code: otp(secret, step + 1) });
      if (!mysql) {
        const sql = new DatabaseSync(file, { readOnly: true });
        assert.deepEqual(sql.prepare('pragma foreign_key_check').all(), []);
        assert.equal(sql.prepare('pragma integrity_check').get().integrity_check, 'ok');
        sql.close();
      }
    });
  } finally {
    await stop();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
