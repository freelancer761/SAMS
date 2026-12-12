/*
 * SAMS · Nhóm 8 · Kiểm thử quy tắc nghiệp vụ
 * Xây dựng kịch bản và kiểm thử — Vũ Hải Dương
 * Rà soát kiểm thử — Trần Ngọc Đại Phúc
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { applyAction, DomainError } from '../domain.mjs';
const seed = JSON.parse(fs.readFileSync(new URL('../seed.json', import.meta.url), 'utf8'));
const run = (s, a, args, role = 'ROLE_NVVP', airport = 'HAN') =>
  applyAction(s, a, args, role, airport).state;
const draft = {
  soHieuChuyenBay: 'VN220',
  maDuongBay: 'HAN-SGN',
  ngayBay: '2026-11-20',
  gioKhoiHanhDuKien: '2026-11-20T16:00:00',
  gioHaCanhDuKien: '2026-11-20T18:10:00',
};
const expect = (fn, status) => assert.throws(fn, (e) => e instanceof DomainError && e.status === status);
test('create draft, unique ID, unchanged source', () => {
  const s = run(seed, 'createFlight', [draft]);
  assert.equal(s.flights.length, seed.flights.length + 1);
  assert.equal(s.flights[0].trangThai, 'DA_LEN_LICH');
  assert.equal(s.auditLogs.length, seed.auditLogs.length + 1);
});
test('duplicate flight and invalid time are rejected', () => {
  const s = run(seed, 'createFlight', [draft]);
  expect(() => run(s, 'createFlight', [draft]), 409);
  expect(() => run(seed, 'createFlight', [{ ...draft, gioHaCanhDuKien: '2026-11-20T15:00:00' }]), 400);
});
test('role and scope', () => {
  expect(() => run(seed, 'createFlight', [draft], 'ROLE_BGD'), 403);
  expect(() => run(seed, 'createFlight', [draft], 'ROLE_NVVP', 'SGN'), 403);
});
test('assign available resources', () => {
  const s = run(seed, 'assignFlightResources', ['CB_VJ188', 'MB_01', 'G01']);
  assert.equal(s.flights.find((f) => f.maChuyenBay === 'CB_VJ188').maCong, 'G01');
});
test('aircraft conflict, maintenance gate and AOG', () => {
  const s = run(seed, 'createFlight', [{ ...draft, gioKhoiHanhDuKien: '2026-11-20T11:30:00' }]);
  expect(() => run(s, 'assignFlightResources', [s.flights[0].maChuyenBay, 'MB_01', 'G01']), 409);
  expect(() => run(seed, 'assignFlightResources', ['CB_VJ188', 'MB_01', 'G18']), 409);
  const a = run(seed, 'updateAircraftStatus', ['MB_01', 'AOG', 'Lỗi demo'], 'ROLE_NVKT');
  expect(() => run(a, 'assignFlightResources', ['CB_VJ188', 'MB_01', 'G01']), 409);
});
test('gate conflict and wingspan ranking', () => {
  const s = run(seed, 'createFlight', [{ ...draft, gioKhoiHanhDuKien: '2026-11-20T10:35:00' }]);
  expect(() => run(s, 'assignFlightResources', [s.flights[0].maChuyenBay, 'MB_01', 'G05']), 409);
  const a = structuredClone(seed);
  a.aircraft.find((x) => x.maMayBay === 'MB_01').wingspanCode = 'CODE_F';
  expect(() => run(a, 'assignFlightResources', ['CB_VJ188', 'MB_01', 'G01']), 409);
});
test('actual times accumulate real duration once', () => {
  let s = run(seed, 'updateActualTimes', ['CB_VN214', null, '2026-11-20T10:36:00']);
  const a = s.aircraft.find((x) => x.maMayBay === 'MB_03');
  assert.equal(a.tongGioBayFH, 14202.2);
  assert.equal(a.tongChuKyFC, 4211);
  assert.equal(a.maSanBayHienTai, 'SB_SGN');
  expect(() => run(s, 'updateActualTimes', ['CB_VN214', null, '2026-11-20T10:36:00']), 409);
});
test('adjust preserves flight duration, cancel and release', () => {
  let s = run(seed, 'assignFlightResources', ['CB_VJ188', 'MB_01', 'G01']);
  s = run(s, 'adjustFlight', ['CB_VJ188', { newTime: '2026-11-20T15:15:00', reason: 'Demo delay' }]);
  assert.equal(s.flights.find((f) => f.maChuyenBay === 'CB_VJ188').gioHaCanhDuKien, '2026-11-20T17:25:00');
  s = run(s, 'adjustFlight', ['CB_VJ188', { isCancel: true, reason: 'Demo cancel' }]);
  assert.equal(s.gates.find((g) => g.maCong === 'G01').trangThai, 'TRONG');
});
test('runway conflict and seat change', () => {
  expect(
    () =>
      run(
        seed,
        'updateRunwayStatus',
        [seed.runways.find((r) => r.maSanBay === 'SB_HAN').maDuongBang, 'BAO_TRI', 'Demo maintenance'],
        'ROLE_NVKT',
      ),
    409,
  );
  const seat = seed.seats.MB_01[0];
  const s = run(seed, 'toggleSeatLock', ['MB_01', seat.maGhe], 'ROLE_NVKT');
  assert.notEqual(s.seats.MB_01[0].trangThai, seat.trangThai);
});
test('boarding prevents duplicate, baggage stops at final stage', () => {
  const pass = seed.boardingPasses.find((p) => !p.daLenMayBay);
  const s = run(seed, 'scanBoardingPass', [pass.maThe], 'ROLE_NVMD');
  expect(() => run(s, 'scanBoardingPass', [pass.maThe], 'ROLE_NVMD'), 409);
  const a = structuredClone(seed);
  a.baggages[0].trangThai = 'DA_TRA';
  expect(() => run(a, 'advanceBaggageStage', [a.baggages[0].maHanhLy], 'ROLE_NVMD'), 409);
});
test('turnaround cannot regress; IoT fallback is simulated', () => {
  const t = seed.turnaroundTasks.find((t) => t.status === 'IN_PROGRESS');
  const s = run(seed, 'toggleTurnaroundTask', [t.id], 'ROLE_NVMD');
  expect(() => run(s, 'toggleTurnaroundTask', [t.id], 'ROLE_NVMD'), 409);
  const w = run(seed, 'toggleIoTFallback', ['HAN'], 'ROLE_BGD');
  assert.notEqual(w.weather.HAN.iotStatus, seed.weather.HAN.iotStatus);
});
