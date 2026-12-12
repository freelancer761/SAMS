/*
 * SAMS · Nhóm 8 · Tổng quan khai thác và liên kết tới lịch bay
 * Lập trình frontend F03 — Nguyễn Duy Hoàng
 * Thiết kế F03 — Nguyễn Anh Trường
 */
import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Plane,
  Compass,
  Wind,
  Thermometer,
  Eye,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Activity,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw,
  Layers,
} from 'lucide-react';

interface DashboardProps {
  onNavigate: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const {
    currentAirportIata,
    airports,
    runways,
    gates,
    stands,
    flights,
    weather,
    currentRole,
    toggleIoTFallback,
  } = useApp();

  const currentAirport = airports.find((a) => a.maIATA === currentAirportIata);
  const airportRunways = runways.filter((r) => r.maSanBay === currentAirport?.maSanBay);
  const airportGates = gates; // filtered or all for current
  const airportStands = stands.filter((s) => s.maSanBay === currentAirport?.maSanBay);
  const airportFlights = flights.filter(
    (f) => f.sanBayDi === currentAirportIata || f.sanBayDen === currentAirportIata,
  );
  const currentWeather = weather[currentAirportIata];

  // OTP Calculation
  const landedFlights = airportFlights.filter((f) => f.trangThai === 'DA_HA_CANH');
  const delayedFlights = airportFlights.filter((f) => f.trangThai === 'TRE_CHUYEN');
  const actual = airportFlights.filter((f) => f.gioCatCanhThucTe);
  const otpRate = actual.length
    ? (
        (100 *
          actual.filter(
            (f) =>
              Date.parse(f.gioCatCanhThucTe! + 'Z') - Date.parse((f.stdGoc || f.gioKhoiHanhDuKien) + 'Z') <
              900000,
          ).length) /
        actual.length
      ).toFixed(1) + '%'
    : '—';
  const gatesInUse = airportGates.filter((g) => g.trangThai === 'DANG_SU_DUNG').length;
  const standsOccupied = airportStands.filter((s) => s.trangThai === 'CO_MAY_BAY').length;

  return (
    <div className="space-y-6">
      {/* Top Banner: Airport Title & Quick Summary */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 border border-slate-700/80 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-3">
              <span className="text-3xl font-extrabold text-white tracking-tight">
                {currentAirport?.maIATA}
              </span>
              <span className="text-xl font-medium text-slate-300">/ {currentAirport?.tenSanBay}</span>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-950 text-emerald-400 border border-emerald-800">
                {currentAirport?.trangThai}
              </span>
            </div>
            <p className="text-sm text-slate-400 mt-1">
              {currentAirport?.thanhPho}, {currentAirport?.quocGia} • Múi giờ: {currentAirport?.muiGio} • Dữ
              liệu minh họa theo sân bay
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onNavigate('flights')}
              className="px-4 py-2 bg-aviation-600 hover:bg-aviation-500 text-white rounded-lg text-xs font-semibold transition flex items-center space-x-1.5 shadow-md shadow-aviation-600/20"
            >
              <Plane className="w-4 h-4" />
              <span>Điều phối Lịch bay (Gantt)</span>
            </button>
            <button
              onClick={() => onNavigate('fids')}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-xs font-semibold transition flex items-center space-x-1.5"
            >
              <Layers className="w-4 h-4" />
              <span>Bảng FIDS Kiosk</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: OTP */}
        <div className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-5 shadow-lg relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-medium text-slate-400">Tỷ lệ Đúng giờ (OTP)</p>
              <h3 className="text-2xl font-bold text-white mt-1 font-mono">{otpRate}</h3>
              <p className="text-[11px] text-emerald-400 mt-1 flex items-center">
                <CheckCircle2 className="w-3 h-3 mr-1" /> Theo giờ cất cánh đã ghi
              </p>
            </div>
            <div className="p-3 bg-emerald-500/10 rounded-lg border border-emerald-500/20 text-emerald-400">
              <Activity className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Card 2: Flights Today */}
        <div className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-5 shadow-lg relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-medium text-slate-400">Tổng chuyến trong dữ liệu</p>
              <h3 className="text-2xl font-bold text-white mt-1 font-mono">{airportFlights.length}</h3>
              <p className="text-[11px] text-slate-400 mt-1">
                {airportFlights.filter((f) => f.trangThai === 'DANG_BAY').length} đang bay •{' '}
                {delayedFlights.length} trễ
              </p>
            </div>
            <div className="p-3 bg-sky-500/10 rounded-lg border border-sky-500/20 text-sky-400">
              <Plane className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Card 3: Gates Utilization */}
        <div className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-5 shadow-lg relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-medium text-slate-400">Công suất Cổng (Gates)</p>
              <h3 className="text-2xl font-bold text-white mt-1 font-mono">
                {gatesInUse}/{airportGates.length}
              </h3>
              <p className="text-[11px] text-slate-400 mt-1">
                {airportGates.filter((g) => g.trangThai === 'TRONG').length} cổng sẵn sàng tiếp nhận
              </p>
            </div>
            <div className="p-3 bg-indigo-500/10 rounded-lg border border-indigo-500/20 text-indigo-400">
              <Compass className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Card 4: Stands Occupancy */}
        <div className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-5 shadow-lg relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-medium text-slate-400">Bãi đỗ Máy bay (Stands)</p>
              <h3 className="text-2xl font-bold text-white mt-1 font-mono">
                {standsOccupied}/{airportStands.length}
              </h3>
              <p className="text-[11px] text-slate-400 mt-1">
                {airportStands.filter((s) => s.trangThai === 'TRONG').length} vị trí trống
              </p>
            </div>
            <div className="p-3 bg-amber-500/10 rounded-lg border border-amber-500/20 text-amber-400">
              <Layers className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row: Infrastructure & Real-time Weather Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Runways Status Panel */}
        <div className="lg:col-span-2 bg-slate-800/60 border border-slate-700/80 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <Compass className="w-5 h-5 text-sky-400" />
              <span>Hạ tầng Đường cất hạ cánh ({airportRunways.length} đường băng)</span>
            </h3>
            <button
              onClick={() => onNavigate('airports')}
              className="text-xs text-sky-400 hover:text-sky-300 font-medium"
            >
              Quản lý chi tiết &rarr;
            </button>
          </div>

          <div className="space-y-3">
            {airportRunways.map((rw) => (
              <div
                key={rw.maDuongBang}
                className="bg-slate-900/80 border border-slate-700/70 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center font-mono font-bold text-lg text-sky-400">
                    {rw.kyHieu.split('/')[0]}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Đường băng {rw.kyHieu}</h4>
                    <p className="text-xs text-slate-400">
                      Kích thước: {rw.chieuDaiM}m × {rw.chieuRongM}m • Năng lực: {rw.nangLucSlotGio}{' '}
                      slot/giờ
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      rw.trangThai === 'MO_CUA'
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                        : rw.trangThai === 'BAO_TRI'
                          ? 'bg-amber-950 text-amber-400 border border-amber-800'
                          : 'bg-rose-950 text-rose-400 border border-rose-800'
                    }`}
                  >
                    {rw.trangThai === 'MO_CUA'
                      ? 'Đang Mở cửa'
                      : rw.trangThai === 'BAO_TRI'
                        ? 'Bảo trì'
                        : 'Đóng cửa'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Real-time Weather Telemetry Card */}
        {currentWeather && (
          <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-white flex items-center space-x-2">
                  <Wind className="w-5 h-5 text-emerald-400" />
                  <span>Cảm biến Thời tiết IoT</span>
                </h3>
                <button
                  disabled={!['ROLE_BGD', 'ROLE_NVKT', 'ROLE_QTHT'].includes(currentRole)}
                  onClick={() => toggleIoTFallback(currentAirportIata)}
                  className="px-2 py-1 text-[10px] rounded border border-slate-600 hover:border-slate-500 text-slate-300 flex items-center space-x-1"
                  title="Mô phỏng mất tín hiệu cảm biến -> Kích hoạt Graceful Degradation (STALE_DATA)"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Test Fallback</span>
                </button>
              </div>

              <div
                className={`p-3 rounded-xl mb-4 border ${
                  currentWeather.iotStatus === 'ONLINE'
                    ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
                    : 'bg-amber-950/40 border-amber-800 text-amber-300'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">Trạng thái Cảm biến:</span>
                  <span className="font-mono font-bold">{currentWeather.iotStatus}</span>
                </div>
                <p className="text-[11px] mt-0.5 opacity-80">{currentWeather.capNhatLuc}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-700/50">
                  <div className="flex items-center space-x-1.5 text-slate-400 text-xs">
                    <Thermometer className="w-4 h-4 text-rose-400" />
                    <span>Nhiệt độ</span>
                  </div>
                  <p className="text-xl font-bold font-mono text-white mt-1">{currentWeather.nhietDoC}°C</p>
                </div>

                <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-700/50">
                  <div className="flex items-center space-x-1.5 text-slate-400 text-xs">
                    <Wind className="w-4 h-4 text-sky-400" />
                    <span>Tốc độ gió</span>
                  </div>
                  <p className="text-xl font-bold font-mono text-white mt-1">
                    {currentWeather.tocDoGioKt} kt
                  </p>
                  <p className="text-[10px] text-slate-400">{currentWeather.huongGio}</p>
                </div>

                <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-700/50 col-span-2">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="flex items-center space-x-1.5">
                      <Eye className="w-4 h-4 text-emerald-400" />
                      <span>Tầm nhìn đường băng (RVR)</span>
                    </span>
                    <span className="font-semibold text-emerald-400">Dữ liệu mẫu</span>
                  </div>
                  <p className="text-2xl font-bold font-mono text-white mt-1">
                    {currentWeather.tamNhinRvrM} m
                  </p>
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 mt-4 text-center">
              Dữ liệu cảm biến minh họa lưu tại backend demo
            </p>
          </div>
        )}
      </div>

      {/* Bottom Section: Active Flights List for Current Airport */}
      <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-5 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white flex items-center space-x-2">
            <Plane className="w-5 h-5 text-sky-400" />
            <span>Chuyến bay Khai thác tại {currentAirport?.maIATA}</span>
          </h3>
          <button
            onClick={() => onNavigate('flights')}
            className="text-xs text-sky-400 hover:text-sky-300 font-medium"
          >
            Mở sơ đồ điều phối Gantt &rarr;
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-700">
              <tr>
                <th className="px-4 py-3">Số hiệu</th>
                <th className="px-4 py-3">Hành trình</th>
                <th className="px-4 py-3">Giờ dự kiến</th>
                <th className="px-4 py-3">Tàu bay / Sải cánh</th>
                <th className="px-4 py-3">Cổng</th>
                <th className="px-4 py-3">Trạng thái</th>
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
                    {f.gioKhoiHanhDuKien.slice(11, 16)} - {f.gioHaCanhDuKien.slice(11, 16)}
                  </td>
                  <td className="px-4 py-3">
                    {f.soHieuMayBay ? (
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300">
                        {f.soHieuMayBay}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-500 italic">Chưa phân bổ</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {f.maCong ? (
                      <span className="font-mono text-xs font-bold text-amber-400">{f.maCong}</span>
                    ) : (
                      <span className="text-xs text-slate-500 italic">Chưa gán</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded text-xs font-semibold ${
                        f.trangThai === 'DANG_BAY'
                          ? 'bg-sky-950 text-sky-400 border border-sky-800'
                          : f.trangThai === 'BOARDING'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                            : f.trangThai === 'TRE_CHUYEN'
                              ? 'bg-amber-950 text-amber-400 border border-amber-800'
                              : f.trangThai === 'DA_HA_CANH'
                                ? 'bg-slate-800 text-slate-400 border border-slate-700'
                                : 'bg-indigo-950 text-indigo-400 border border-indigo-800'
                      }`}
                    >
                      {f.trangThai}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
