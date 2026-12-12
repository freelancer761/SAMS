/*
 * SAMS · Nhóm 8 · F03 · Lập lịch, phân bổ, ghi nhận giờ bay và điều chỉnh chuyến (UC-010 đến UC-013)
 * Phân tích F03 — Bùi Trần Thanh Tùng
 * Thiết kế F03 — Nguyễn Anh Trường
 * Lập trình frontend F03 — Nguyễn Duy Hoàng
 * Rà soát mã nguồn F03 — Vũ Hải Dương
 */
import React, { useState } from 'react';
import { useApp, request } from '../context/AppContext';
import { Flight } from '../types';
import { StatusTag } from '../shared/components/StatusTag';
import { EmptyState } from '../shared/components/EmptyState';
import { formatFlightTime } from '../shared/lib/formatters';
import { IATA_DELAY_CODES } from '../features/f03-flights/constants/flightStatus';
import {
  Plane,
  Clock,
  Calendar,
  Compass,
  AlertTriangle,
  CheckCircle,
  Plus,
  ArrowRight,
  Sliders,
  Send,
  XCircle,
  Check,
} from 'lucide-react';

export const FlightOperations: React.FC = () => {
  const {
    busy,
    currentRole,
    execute,
    revision,
    terminals,
    currentAirportIata,
    flights,
    aircraft,
    gates,
    routes,
    createFlight,
    assignFlightResources,
    updateActualTimes,
    adjustFlight,
  } = useApp();

  // Modals state
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [showAssignModal, setShowAssignModal] = useState<boolean>(false);
  const [showTimesModal, setShowTimesModal] = useState<boolean>(false);
  const [showAdjustModal, setShowAdjustModal] = useState<boolean>(false);
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);

  // Form states
  const [days, repeat] = useState<string[]>([]);
  const [until, end] = useState('');
  const [pairs, setPairs] = useState<string[][]>([]);
  const [newFlightNo, setNewFlightNo] = useState<string>('VN220');
  const [newRoute, setNewRoute] = useState<string>('HAN-SGN');
  const [newDate, setNewDate] = useState<string>('2026-11-20');
  const [newStd, setNewStd] = useState<string>('16:00');
  const [arrivalNextDay, setArrivalNextDay] = useState(false);
  const plusDay = (d: string) =>
    new Date(Date.parse(d + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10);
  const [newSta, setNewSta] = useState<string>('18:10');

  // Assign form
  const [assignAcId, setAssignAcId] = useState<string>('');
  const [assignGateId, setAssignGateId] = useState<string>('');

  // Actual times form
  const [actualAtot, setActualAtot] = useState<string>('');
  const [actualNextDay, setActualNextDay] = useState(false);
  const [actualAldt, setActualAldt] = useState<string>('');

  // Adjust form
  const [adjustTime, setAdjustTime] = useState<string>('');
  const [adjustGate, setAdjustGate] = useState<string>('');
  const [adjustReason, setAdjustReason] = useState<string>(
    IATA_DELAY_CODES[0].code + ': ' + IATA_DELAY_CODES[0].name,
  );
  const [isCancel, setIsCancel] = useState<boolean>(false);

  const [filterDate, setFilterDate] = useState('2026-11-20');
  const [query, setQuery] = useState('');
  const canEdit = currentRole === 'ROLE_NVVP' || currentRole === 'ROLE_QTHT';
  const airportGates = gates.filter((g) =>
    terminals.some((t) => t.maNhaGa === g.maNhaGa && t.maSanBay === 'SB_' + currentAirportIata),
  );
  const airportRoutes = routes.filter(
    (r) => r.maSanBayDi === 'SB_' + currentAirportIata && r.trangThai === 'HOAT_DONG',
  );
  const [formError, setFormError] = useState<string | null>(null);

  const airportFlights = flights.filter(
    (f) =>
      (f.sanBayDi === currentAirportIata || f.sanBayDen === currentAirportIata) &&
      (!filterDate || f.ngayBay === filterDate) &&
      (!query ||
        `${f.soHieuChuyenBay} ${f.sanBayDi} ${f.sanBayDen}`.toLowerCase().includes(query.toLowerCase())),
  );

  React.useEffect(() => {
    if (!showAssignModal || !selectedFlight) return;
    let closed = false;
    setPairs([]);
    request('/flights/' + selectedFlight.maChuyenBay + '/available-resources?airport=' + currentAirportIata)
      .then((r) => {
        if (!closed) setPairs(r.data.pairs);
      })
      .catch((e) => {
        if (!closed) setFormError(e.message);
      });
    return () => {
      closed = true;
    };
  }, [showAssignModal, selectedFlight, revision, currentAirportIata]);
  const stale = () => {
    if (
      selectedFlight &&
      selectedFlight.version !== flights.find((f) => f.maChuyenBay === selectedFlight.maChuyenBay)?.version
    ) {
      setFormError('Chuyến vừa được cập nhật. Đóng cửa sổ và mở lại để xem lịch mới.');
      return true;
    }
    return false;
  };
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const route = airportRoutes.find((r) => r.maDuongBay === newRoute);
    if (!route) return;
    const origin = currentAirportIata,
      dest = route.maSanBayDen.slice(3);
    const stdIso = `${newDate}T${newStd}:00`;
    const staIso = `${arrivalNextDay ? plusDay(newDate) : newDate}T${newSta}:00`;

    if (!arrivalNextDay && newSta <= newStd) {
      setFormError('Lỗi 400 INVALID_FLIGHT_TIME: Giờ hạ cánh dự kiến phải lớn hơn giờ khởi hành dự kiến.');
      return;
    }

    const res = await createFlight({
      soHieuChuyenBay: newFlightNo.trim().toUpperCase(),
      maDuongBay: newRoute,
      chuKyLapTuan: days,
      denNgay: until,
      sanBayDi: origin,
      sanBayDen: dest,
      ngayBay: newDate,
      gioKhoiHanhDuKien: stdIso,
      gioHaCanhDuKien: staIso,
      gioCatCanhThucTe: null,
      gioHaCanhThucTe: null,
      maMayBay: null,
      soHieuMayBay: null,
      maCong: null,
      maBaiDo: null,
      trangThai: 'DA_LEN_LICH',
    });

    if (!res.success) {
      setFormError(res.message);
    } else {
      setFilterDate(newDate);
      setQuery('');
      setShowCreateModal(false);
    }
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFlight || stale()) return;
    setFormError(null);

    const res = await assignFlightResources(selectedFlight.maChuyenBay, assignAcId, assignGateId);
    if (!res.success) {
      setFormError(res.message);
    } else {
      setShowAssignModal(false);
    }
  };

  const handleTimesSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFlight || stale()) return;
    setFormError(null);

    const atotIso = actualAtot ? `${selectedFlight.ngayBay}T${actualAtot}:00` : undefined;
    const aldtIso = actualAldt
      ? `${actualNextDay ? plusDay(selectedFlight.ngayBay) : selectedFlight.ngayBay}T${actualAldt}:00`
      : undefined;

    const res = await updateActualTimes(selectedFlight.maChuyenBay, atotIso, aldtIso);
    if (!res.success) {
      setFormError(res.message);
    } else {
      setShowTimesModal(false);
    }
  };

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFlight || stale()) return;
    setFormError(null);

    const newTimeIso = adjustTime ? `${selectedFlight.ngayBay}T${adjustTime}:00` : undefined;

    if (isCancel && !window.confirm(`Xác nhận hủy chuyến ${selectedFlight.soHieuChuyenBay}?`)) return;
    const res = await adjustFlight(selectedFlight.maChuyenBay, {
      newTime: newTimeIso,
      newGate: adjustGate || undefined,
      isCancel,
      reason: adjustReason,
    });

    if (!res.success) {
      setFormError(res.message);
    } else {
      setShowAdjustModal(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-slate-800/80 p-5 rounded-2xl border border-slate-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Compass className="w-6 h-6 text-sky-400" />
            <span>Điều phối Lịch bay & Phân bổ Tài nguyên</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Múi giờ UTC+7 • Sải cánh C/E/F • Giãn cách cổng 20 phút
          </p>
        </div>

        <button
          disabled={!canEdit || busy || !airportRoutes.length}
          onClick={() => {
            setFormError(null);
            setNewRoute(airportRoutes[0]?.maDuongBay || '');
            if (filterDate) setNewDate(filterDate);
            repeat([]);
            end('');
            setShowCreateModal(true);
          }}
          className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-xs flex items-center space-x-1.5 transition shadow-lg shadow-sky-600/30"
        >
          <Plus className="w-4 h-4" />
          <span>Lập Lịch bay mới</span>
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-700 rounded-2xl p-4 flex flex-wrap items-end gap-3 text-sm">
        <label className="text-slate-300">
          Ngày khai thác
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="block mt-1 bg-slate-950 border border-slate-700 rounded p-2"
          />
        </label>
        <label className="text-slate-300">
          Tìm chuyến / sân bay
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="VD: VN214"
            className="block mt-1 bg-slate-950 border border-slate-700 rounded p-2"
          />
        </label>
        <button
          className="bg-slate-700 rounded px-3 py-2 text-white"
          onClick={() => {
            setQuery('');
            setFilterDate('');
          }}
        >
          Tất cả ngày
        </button>
        {!canEdit && <span className="text-amber-300 text-xs">Vai trò hiện tại chỉ xem.</span>}
      </div>
      <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 shadow-xl">
        <h3 className="text-sm font-bold text-slate-200 mb-3">Điều phối cổng theo ngày (Gantt demo)</h3>
        {!filterDate ? (
          <p className="text-slate-400 text-xs">Chọn ngày để xem trục thời gian.</p>
        ) : (
          <div className="overflow-x-auto">
            <div className="min-w-[720px] space-y-2">
              <div className="flex gap-3 text-xs text-slate-400">
                <span className="w-24 shrink-0">Cổng</span>
                <div className="flex-1 flex justify-between">
                  {[0, 4, 8, 12, 16, 20, 24].map((h) => (
                    <span key={h}>{String(h).padStart(2, '0')}:00</span>
                  ))}
                </div>
              </div>
              {airportGates.map((g) => (
                <div key={g.maCong} className="flex items-center gap-3 text-xs">
                  <span className="w-24 shrink-0 font-bold text-sky-400">{g.tenCong}</span>
                  <div
                    onDragOver={(e) => {
                      if (canEdit) e.preventDefault();
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const f = flights.find((t) => t.maChuyenBay === e.dataTransfer.getData('text/plain'));
                      if (
                        f &&
                        canEdit &&
                        f.maCong !== g.maCong &&
                        confirm('Đổi ' + f.soHieuChuyenBay + ' sang ' + g.tenCong + '?')
                      )
                        void adjustFlight(f.maChuyenBay, {
                          newGate: g.maCong,
                          reason: 'Đổi cổng qua Gantt',
                        });
                    }}
                    className="flex-1 relative h-10 bg-slate-950 rounded border border-slate-700"
                  >
                    {[4, 8, 12, 16, 20].map((h) => (
                      <div
                        key={h}
                        className="absolute h-full border-l border-slate-800"
                        style={{ left: `${(h / 24) * 100}%` }}
                      />
                    ))}
                    {flights
                      .filter(
                        (f) =>
                          f.maCong === g.maCong && f.ngayBay === filterDate && f.trangThai !== 'DA_HUY',
                      )
                      .map((f) => {
                        const [h, m] = f.gioKhoiHanhDuKien.slice(11, 16).split(':').map(Number);
                        const min = h * 60 + m;
                        return (
                          <div
                            draggable={canEdit && !['DA_HA_CANH', 'DANG_BAY'].includes(f.trangThai)}
                            onDragStart={(e) => e.dataTransfer.setData('text/plain', f.maChuyenBay)}
                            key={f.maChuyenBay}
                            title={`${f.soHieuChuyenBay} · STD ${formatFlightTime(f.gioKhoiHanhDuKien)}`}
                            style={{
                              left: `${(Math.max(0, min - 20) / 1440) * 100}%`,
                              width: `${(Math.min(40, 1440 - Math.max(0, min - 20)) / 1440) * 100}%`,
                            }}
                            className="absolute top-1 bottom-1 min-w-[46px] cursor-grab bg-sky-700 rounded text-[10px] text-white overflow-hidden px-1 flex items-center"
                          >
                            {f.soHieuChuyenBay}
                          </div>
                        );
                      })}
                  </div>
                </div>
              ))}
              {!airportGates.length && (
                <p className="text-slate-400 text-xs">Chưa có cổng mẫu ở sân bay này.</p>
              )}
              <p className="text-slate-500 text-xs">
                Kéo chuyến sang hàng khác để đổi cổng. Thanh minh họa ±20 phút quanh giờ dự kiến.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Flight Schedule Table */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 shadow-xl">
        <h3 className="text-base font-bold text-white mb-4">
          Danh sách Chuyến bay Khai thác ({airportFlights.length})
        </h3>

        {airportFlights.length === 0 ? (
          <EmptyState title="Không có chuyến bay nào tại cảng này" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-900 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-700">
                <tr>
                  <th className="px-4 py-3">Số hiệu</th>
                  <th className="px-4 py-3">Tuyến bay</th>
                  <th className="px-4 py-3">Kế hoạch (STD - STA)</th>
                  <th className="px-4 py-3">Thực tế (ATOT - ALDT)</th>
                  <th className="px-4 py-3">Tàu bay / Cổng</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">Tác vụ điều hành</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {airportFlights.map((f) => (
                  <tr key={f.maChuyenBay} className="hover:bg-slate-800/40 transition">
                    <td className="px-4 py-3 font-mono font-bold text-sky-400">{f.soHieuChuyenBay}</td>
                    <td className="px-4 py-3 font-semibold text-white">
                      {f.sanBayDi} &rarr; {f.sanBayDen}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-300">
                      {formatFlightTime(f.gioKhoiHanhDuKien)} &rarr; {formatFlightTime(f.gioHaCanhDuKien)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {f.gioCatCanhThucTe || f.gioHaCanhThucTe ? (
                        <span className="text-emerald-400">
                          {formatFlightTime(f.gioCatCanhThucTe)} &rarr;{' '}
                          {formatFlightTime(f.gioHaCanhThucTe)}
                        </span>
                      ) : (
                        <span className="text-slate-500 italic">Chưa ghi nhận</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="flex items-center space-x-1.5 font-mono">
                        <span className="text-white font-bold">{f.soHieuMayBay || '---'}</span>
                        <span className="text-slate-500">/</span>
                        <span className="text-amber-400 font-bold">{f.maCong || '---'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusTag status={f.trangThai} type="flight" />
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          disabled={
                            !canEdit ||
                            busy ||
                            f.sanBayDi !== currentAirportIata ||
                            ['DA_HUY', 'DA_HA_CANH', 'DANG_BAY'].includes(f.trangThai)
                          }
                          onClick={() => {
                            setSelectedFlight(f);
                            setAssignAcId(f.maMayBay || '');
                            setAssignGateId(f.maCong || '');
                            setFormError(null);
                            setShowAssignModal(true);
                          }}
                          className="px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-sky-300 rounded text-xs transition"
                          title="Phân bổ máy bay & cổng khởi hành (UC-011)"
                        >
                          Gán tài nguyên
                        </button>

                        <button
                          disabled={
                            !canEdit ||
                            busy ||
                            f.sanBayDi !== currentAirportIata ||
                            ['DA_HUY', 'DA_HA_CANH'].includes(f.trangThai) ||
                            !f.maMayBay ||
                            !f.maCong
                          }
                          onClick={() => {
                            setSelectedFlight(f);
                            setActualNextDay(false);
                            setActualAtot(f.gioCatCanhThucTe ? formatFlightTime(f.gioCatCanhThucTe) : '');
                            setActualAldt(f.gioHaCanhThucTe ? formatFlightTime(f.gioHaCanhThucTe) : '');
                            setFormError(null);
                            setShowTimesModal(true);
                          }}
                          className="px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-emerald-300 rounded text-xs transition"
                          title="Cập nhật giờ cất/hạ cánh thực tế ATOT / ALDT (UC-012)"
                        >
                          Giờ thực tế
                        </button>

                        <button
                          disabled={
                            !canEdit ||
                            busy ||
                            f.sanBayDi !== currentAirportIata ||
                            ['DA_HUY', 'DA_HA_CANH', 'DANG_BAY'].includes(f.trangThai)
                          }
                          onClick={() => {
                            setSelectedFlight(f);
                            setAdjustTime('');
                            setAdjustGate('');
                            setAdjustReason(IATA_DELAY_CODES[0].code + ': ' + IATA_DELAY_CODES[0].name);
                            setIsCancel(false);
                            setFormError(null);
                            setShowAdjustModal(true);
                          }}
                          className="px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-amber-300 rounded text-xs transition"
                          title="Điều chỉnh giờ, đổi cổng, hoãn hoặc hủy chuyến (UC-013)"
                        >
                          Điều chỉnh
                        </button>
                        {canEdit &&
                          f.sanBayDi === currentAirportIata &&
                          f.trangThai === 'DA_LEN_LICH' &&
                          !f.maMayBay &&
                          !f.maCong && (
                            <button
                              className="text-rose-300 text-xs"
                              onClick={() => {
                                if (confirm('Xóa bản nháp ' + f.soHieuChuyenBay + '?'))
                                  void execute('deleteFlight', [f.maChuyenBay]);
                              }}
                            >
                              Xóa nháp
                            </button>
                          )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL 1: Lập lịch bay mới (UC-010) */}
      {showCreateModal && (
        <div className="fixed inset-0 overflow-y-auto z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-md max-h-[90vh] overflow-y-auto w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-3 flex items-center space-x-2">
              <Plus className="w-5 h-5 text-sky-400" />
              <span>Tạo Kế hoạch Lịch bay Mới</span>
            </h3>

            {formError && (
              <div className="bg-rose-950/70 border border-rose-800 text-rose-300 p-3 rounded-lg text-xs mb-4 flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Số hiệu chuyến bay:</label>
                <input
                  type="text"
                  required
                  value={newFlightNo}
                  onChange={(e) => setNewFlightNo(e.target.value)}
                  placeholder="VD: VN220"
                  className="w-full bg-slate-900 border border-slate-700 text-white p-2.5 rounded-lg font-mono font-bold uppercase focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Tuyến đường bay:</label>
                <select
                  value={newRoute}
                  onChange={(e) => setNewRoute(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-white p-2.5 rounded-lg focus:outline-none focus:border-sky-500 font-semibold"
                >
                  {airportRoutes.map((rt) => (
                    <option key={rt.maDuongBay} value={rt.maDuongBay}>
                      {rt.maDuongBay} ({rt.khoangCachKm} km • {rt.thoiGianBayPhut} phút)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Ngày bay:</label>
                <input
                  type="date"
                  required
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-white p-2.5 rounded-lg focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Khởi hành dự kiến (STD):</label>
                  <input
                    type="time"
                    required
                    value={newStd}
                    onChange={(e) => setNewStd(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-white p-2.5 rounded-lg font-mono focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Hạ cánh dự kiến (STA):</label>
                  <input
                    type="time"
                    required
                    value={newSta}
                    onChange={(e) => setNewSta(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-white p-2.5 rounded-lg font-mono focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div>
                Lặp thêm sau ngày đầu (tùy chọn)
                <div className="flex gap-3 my-2 flex-wrap">
                  {['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'].map(
                    (d, i) => (
                      <label key={d}>
                        <input
                          type="checkbox"
                          checked={days.includes(d)}
                          onChange={() =>
                            repeat(days.includes(d) ? days.filter((t) => t !== d) : [...days, d])
                          }
                        />{' '}
                        {i === 6 ? 'CN' : 'T' + (i + 2)}
                      </label>
                    ),
                  )}
                </div>
                {days.length > 0 && (
                  <label>
                    Đến ngày (tối đa 90 ngày){' '}
                    <input
                      type="date"
                      className="bg-slate-800 p-2"
                      min={newDate}
                      required
                      value={until}
                      onChange={(e) => end(e.target.value)}
                    />
                  </label>
                )}
              </div>
              <label className="flex items-center gap-2 text-slate-300">
                <input
                  type="checkbox"
                  checked={arrivalNextDay}
                  onChange={(e) => setArrivalNextDay(e.target.checked)}
                />{' '}
                Hạ cánh dự kiến ngày hôm sau
              </label>
              <div className="flex space-x-2 pt-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="flex-1 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-lg transition"
                >
                  Tạo kế hoạch
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg transition"
                >
                  Đóng
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Phân bổ tài nguyên máy bay & cổng (UC-011) */}
      {showAssignModal && selectedFlight && (
        <div className="fixed inset-0 overflow-y-auto z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-md max-h-[90vh] overflow-y-auto w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-2 flex items-center space-x-2">
              <Sliders className="w-5 h-5 text-sky-400" />
              <span>Phân bổ Tàu bay & Cổng</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Chuyến bay:{' '}
              <strong className="text-sky-300 font-mono">{selectedFlight.soHieuChuyenBay}</strong> (
              {selectedFlight.sanBayDi} &rarr; {selectedFlight.sanBayDen})
            </p>

            {formError && (
              <div className="bg-rose-950/70 border border-rose-800 text-rose-300 p-3 rounded-lg text-xs mb-4 flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleAssignSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">
                  Chọn tàu bay khả dụng ({new Set(pairs.map((p) => p[0])).size}):
                </label>
                <select
                  required
                  value={assignAcId}
                  onChange={(e) => {
                    setAssignAcId(e.target.value);
                    setAssignGateId('');
                  }}
                  className="w-full bg-slate-900 border border-slate-700 text-white p-2.5 rounded-lg focus:outline-none focus:border-sky-500 font-mono"
                >
                  <option value="">-- Chọn máy bay sẵn sàng --</option>
                  {aircraft
                    .filter((ac) => pairs.some((p) => p[0] === ac.maMayBay))
                    .map((ac) => (
                      <option key={ac.maMayBay} value={ac.maMayBay}>
                        {ac.soHieuDangKy} ({ac.dongMayBay} - {ac.wingspanCode}) [Trạng thái:{' '}
                        {ac.trangThaiKyThuat}]
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Chọn Cổng khởi hành (Gate):</label>
                <select
                  required
                  value={assignGateId}
                  onChange={(e) => setAssignGateId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-white p-2.5 rounded-lg focus:outline-none focus:border-sky-500 font-mono"
                >
                  <option value="">-- Chọn cổng tiếp nhận --</option>
                  {airportGates
                    .filter((g) =>
                      pairs.some((p) => (!assignAcId || p[0] === assignAcId) && p[1] === g.maCong),
                    )
                    .map((g) => (
                      <option key={g.maCong} value={g.maCong}>
                        {g.tenCong} ({g.loaiCong === 'CAU_ONG_LONG' ? 'Cầu ống lồng' : 'Xe buýt'} - Max{' '}
                        {g.maxWingspan}) [{g.trangThai}]
                      </option>
                    ))}
                </select>
              </div>

              <div className="p-3 bg-slate-900/80 border border-slate-700 rounded text-[11px] text-slate-400 space-y-1">
                <p>• Ràng buộc sải cánh ICAO: Tàu bay Code E (B787) không được gán vào Cổng Code C.</p>
                <p>• Ràng buộc giãn cách: Tối thiểu 20 phút giữa 2 chuyến bay cùng cổng.</p>
                <p>• Máy chủ demo kiểm tra phiên bản dữ liệu trước khi ghi.</p>
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="flex-1 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-lg transition"
                >
                  Xác nhận phân bổ
                </button>
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  className="px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg transition"
                >
                  Đóng
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Cập nhật Giờ bay thực tế ATOT / ALDT (UC-012) */}
      {showTimesModal && selectedFlight && (
        <div className="fixed inset-0 overflow-y-auto z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-md max-h-[90vh] overflow-y-auto w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-2 flex items-center space-x-2">
              <Clock className="w-5 h-5 text-emerald-400" />
              <span>Ghi nhận Giờ Cất / Hạ cánh Thực tế</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Chuyến bay: <strong className="text-white font-mono">{selectedFlight.soHieuChuyenBay}</strong>
            </p>

            {formError && (
              <div className="bg-rose-950/70 border border-rose-800 text-rose-300 p-3 rounded-lg text-xs mb-4 flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleTimesSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">
                  Giờ cất cánh thực tế (ATOT):
                </label>
                <input
                  type="time"
                  readOnly={!!selectedFlight?.gioCatCanhThucTe}
                  value={actualAtot}
                  onChange={(e) => setActualAtot(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-white p-2.5 rounded-lg font-mono focus:outline-none focus:border-sky-500"
                />
                <span className="text-[10px] text-slate-500">Chuyển trạng thái sang DANG_BAY</span>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Giờ hạ cánh thực tế (ALDT):</label>
                <input
                  type="time"
                  value={actualAldt}
                  onChange={(e) => setActualAldt(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-white p-2.5 rounded-lg font-mono focus:outline-none focus:border-sky-500"
                />
                <span className="text-[10px] text-slate-500">
                  Tự động chuyển vị trí máy bay sang sân bay đến & cộng dồn FH/FC cho MRO
                </span>
              </div>

              <label className="flex items-center gap-2 text-slate-300">
                <input
                  type="checkbox"
                  checked={actualNextDay}
                  onChange={(e) => setActualNextDay(e.target.checked)}
                />{' '}
                ALDT ngày hôm sau
              </label>
              <div className="flex space-x-2 pt-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition"
                >
                  Lưu giờ thực tế
                </button>
                <button
                  type="button"
                  onClick={() => setShowTimesModal(false)}
                  className="px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg transition"
                >
                  Đóng
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: Điều chỉnh hoãn / đổi cổng / hủy chuyến (UC-013) */}
      {showAdjustModal && selectedFlight && (
        <div className="fixed inset-0 overflow-y-auto z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-md max-h-[90vh] overflow-y-auto w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-2 flex items-center space-x-2">
              <Sliders className="w-5 h-5 text-amber-400" />
              <span>Điều chỉnh Hoãn, Đổi cổng, Hủy chuyến</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Chuyến bay: <strong className="text-white font-mono">{selectedFlight.soHieuChuyenBay}</strong>
            </p>

            {formError && (
              <div className="bg-rose-950/70 border border-rose-800 text-rose-300 p-3 rounded-lg text-xs mb-4 flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleAdjustSubmit} className="space-y-4 text-xs">
              <div className="flex items-center space-x-2 p-2.5 bg-rose-950/30 border border-rose-800/40 rounded-lg">
                <input
                  type="checkbox"
                  id="cancelCheckbox"
                  checked={isCancel}
                  onChange={(e) => setIsCancel(e.target.checked)}
                  className="w-4 h-4 text-rose-600 rounded bg-slate-900 border-slate-700"
                />
                <label htmlFor="cancelCheckbox" className="text-rose-300 font-bold cursor-pointer">
                  Hủy chuyến bay này (DA_HUY)
                </label>
              </div>

              {!isCancel && (
                <>
                  <div>
                    <label className="block text-slate-400 mb-1 font-medium">
                      Giờ khởi hành mới (Nếu hoãn):
                    </label>
                    <input
                      type="time"
                      value={adjustTime}
                      onChange={(e) => setAdjustTime(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 text-white p-2.5 rounded-lg font-mono focus:outline-none focus:border-sky-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1 font-medium">Đổi sang Cổng mới:</label>
                    <select
                      value={adjustGate}
                      onChange={(e) => setAdjustGate(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 text-white p-2.5 rounded-lg focus:outline-none focus:border-sky-500 font-mono"
                    >
                      <option value="">-- Giữ nguyên cổng --</option>
                      {airportGates.map((g) => (
                        <option key={g.maCong} value={g.maCong}>
                          {g.tenCong} ({g.trangThai})
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div>
                <label className="block text-slate-400 mb-1 font-medium">
                  Chọn mã lý do theo chuẩn IATA Delay Codes{' '}
                  <span className="text-rose-400">* (Bắt buộc)</span>:
                </label>
                <select
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-white p-2.5 rounded-lg focus:outline-none focus:border-sky-500 mb-2"
                >
                  {IATA_DELAY_CODES.map((c) => (
                    <option key={c.code} value={`${c.code}: ${c.name}`}>
                      [{c.code}] {c.name}
                    </option>
                  ))}
                </select>
                <textarea
                  rows={2}
                  required
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder="Ghi chú thêm chi tiết về lý do điều chỉnh..."
                  className="w-full bg-slate-900 border border-slate-700 text-white p-2 rounded-lg focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-lg transition"
                >
                  Xác nhận điều chỉnh
                </button>
                <button
                  type="button"
                  onClick={() => setShowAdjustModal(false)}
                  className="px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg transition"
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
