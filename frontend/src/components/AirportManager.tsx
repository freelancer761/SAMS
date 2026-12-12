/*
 * SAMS · Nhóm 8 · F01 · Quản lý sân bay, cổng, đường băng và đường bay
 * Phân tích F01 — Bùi Trần Thanh Tùng
 * Thiết kế F01 — Nguyễn Duy Hoàng
 */
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { RunwayStatus, GateStatus, StandStatus } from '../types';
import { StatusTag } from '../shared/components/StatusTag';
import { ConfirmModal } from '../shared/components/ConfirmModal';
import { EmptyState } from '../shared/components/EmptyState';
import {
  Building2,
  Compass,
  ArrowRight,
  AlertTriangle,
  CheckCircle,
  Wrench,
  Ban,
  Radio,
  MapPin,
  Maximize2,
} from 'lucide-react';

export const AirportManager: React.FC = () => {
  const {
    busy,
    currentAirportIata,
    airports,
    terminals,
    runways,
    gates,
    stands,
    routes,
    updateRunwayStatus,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'runways' | 'gates' | 'map' | 'routes'>('map');
  const [selectedRunway, setSelectedRunway] = useState<string | null>(null);
  const [targetStatus, setTargetStatus] = useState<RunwayStatus>('BAO_TRI');
  const [actionError, setActionError] = useState<string | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);

  const currentAirport = airports.find((a) => a.maIATA === currentAirportIata);
  const airportRunways = runways.filter((r) => r.maSanBay === currentAirport?.maSanBay);
  const airportStands = stands.filter((s) => s.maSanBay === currentAirport?.maSanBay);
  const airportRoutes = routes.filter(
    (r) => r.maSanBayDi === currentAirport?.maSanBay || r.maSanBayDen === currentAirport?.maSanBay,
  );

  const handleOpenConfirm = (rwId: string, status: RunwayStatus) => {
    setSelectedRunway(rwId);
    setTargetStatus(status);
    setActionError(null);
    setShowConfirmModal(true);
  };

  const handleConfirmRunwayStatus = async (reason: string) => {
    if (!selectedRunway) return;
    const result = await updateRunwayStatus(selectedRunway, targetStatus, reason);
    setShowConfirmModal(false);
    if (!result.success) {
      setActionError(result.message);
    } else {
      setSelectedRunway(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-800/80 p-5 rounded-2xl border border-slate-700">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Building2 className="w-6 h-6 text-sky-400" />
            <span>
              Hạ tầng Cảng Hàng không: {currentAirport?.tenSanBay} ({currentAirportIata})
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Quản lý nhà ga, đường băng, cổng khởi hành, sân đỗ và mạng lưới tuyến bay
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-700/80">
          <button
            onClick={() => setActiveTab('map')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'map' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Bản đồ Sân đỗ (2D Map)
          </button>
          <button
            onClick={() => setActiveTab('runways')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'runways' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Đường băng ({airportRunways.length})
          </button>
          <button
            onClick={() => setActiveTab('gates')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'gates' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Cổng & Bãi đỗ ({gates.length}/{airportStands.length})
          </button>
          <button
            onClick={() => setActiveTab('routes')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'routes' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Mạng đường bay ({airportRoutes.length})
          </button>
        </div>
      </div>

      {actionError && (
        <div className="bg-rose-950/60 border border-rose-800 text-rose-300 p-4 rounded-xl text-xs flex items-center space-x-2 animate-in fade-in">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
          <span className="font-medium">{actionError}</span>
        </div>
      )}

      {/* TAB 1: 2D Interactive Airport Surface Map */}
      {activeTab === 'map' && (
        <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
          <h3 className="font-bold text-lg mb-4">Sơ đồ hạ tầng · {currentAirportIata}</h3>
          <div className="space-y-3">
            {airportRunways.map((r) => (
              <div
                key={r.maDuongBang}
                className="flex items-center gap-4 rounded-lg p-4 bg-slate-800 text-sm font-mono"
              >
                <b>{r.kyHieu}</b>
                <span className="flex-1 border-t-2 border-dashed border-slate-400" />
                {r.chieuDaiM} m · {r.trangThai}
              </div>
            ))}
            {terminals.map((t) => (
              <div key={t.maNhaGa} className="p-5 border border-slate-700 bg-slate-950 rounded-xl">
                <b>{t.tenNhaGa}</b>
                <div className="grid md:grid-cols-4 gap-3 mt-3">
                  {gates
                    .filter((g) => g.maNhaGa === t.maNhaGa)
                    .map((g) => (
                      <div
                        key={g.maCong}
                        className={
                          'border rounded-xl p-4 ' +
                          (g.trangThai === 'BAO_TRI'
                            ? 'bg-amber-950 border-amber-800'
                            : g.trangThai === 'TRONG'
                              ? 'bg-emerald-950 border-emerald-800'
                              : 'bg-sky-950 border-sky-800')
                        }
                      >
                        <b>{g.tenCong}</b>
                        <p className="text-xs mt-2">
                          {g.chuyenBayHienTai || g.trangThai} · {g.maxWingspan}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            ))}
            <div className="flex flex-wrap gap-3">
              {airportStands.map((t) => (
                <div key={t.maBaiDo} className="rounded-xl text-xs p-4 bg-slate-800">
                  <b>{t.maBaiDo}</b> · {t.trangThai}
                </div>
              ))}
            </div>
            {!terminals.length && !airportRunways.length && <p>Chưa có dữ liệu hạ tầng tại đây.</p>}
          </div>
        </div>
      )}

      {/* TAB 2: Runways List (UC-002) */}
      {activeTab === 'runways' && (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-white">
            Danh sách Đường cất hạ cánh ({airportRunways.length})
          </h3>
          {airportRunways.length === 0 ? (
            <EmptyState title="Không có dữ liệu đường băng" />
          ) : (
            airportRunways.map((rw) => (
              <div
                key={rw.maDuongBang}
                className="bg-slate-800/70 border border-slate-700 rounded-xl p-5 shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
              >
                <div>
                  <div className="flex items-center space-x-3">
                    <span className="font-mono text-xl font-bold text-sky-400">Đường băng {rw.kyHieu}</span>
                    <StatusTag status={rw.trangThai} type="runway" />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-slate-300 mt-2 font-mono">
                    <div>
                      Chiều dài: <strong className="text-white">{rw.chieuDaiM} m</strong>
                    </div>
                    <div>
                      Chiều rộng: <strong className="text-white">{rw.chieuRongM} m</strong>
                    </div>
                    <div>
                      Năng lực slot: <strong className="text-white">{rw.nangLucSlotGio} chuyến/giờ</strong>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  {rw.trangThai === 'MO_CUA' ? (
                    <button
                      onClick={() => handleOpenConfirm(rw.maDuongBang, 'BAO_TRI')}
                      className="px-3.5 py-2 bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/40 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition"
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>Chuyển Bảo trì</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleOpenConfirm(rw.maDuongBang, 'MO_CUA')}
                      className="px-3.5 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Mở cửa lại</span>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: Gates & Stands */}
      {activeTab === 'gates' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 shadow-xl">
            <h3 className="text-base font-bold text-white mb-3">Danh sách Cổng khởi hành (Gates)</h3>
            <div className="space-y-2.5">
              {gates.map((g) => (
                <div
                  key={g.maCong}
                  className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-700/80 flex items-center justify-between"
                >
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-bold text-sm text-sky-400">{g.tenCong}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                        {g.loaiCong === 'CAU_ONG_LONG' ? 'Cầu ống lồng' : 'Xe buýt'}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                        Max: {g.maxWingspan}
                      </span>
                    </div>
                    {g.chuyenBayHienTai && (
                      <p className="text-xs text-slate-300 mt-1">
                        Chuyến bay: <strong className="text-sky-300">{g.chuyenBayHienTai}</strong>
                      </p>
                    )}
                  </div>
                  <StatusTag status={g.trangThai} type="gate" />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 shadow-xl">
            <h3 className="text-base font-bold text-white mb-3">Vị trí Bãi đỗ Máy bay (Stands)</h3>
            <div className="space-y-2.5">
              {airportStands.map((s) => (
                <div
                  key={s.maBaiDo}
                  className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-700/80 flex items-center justify-between"
                >
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-bold text-sm text-amber-400">{s.maBaiDo}</span>
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        Sải cánh: {s.maCodeSaiCanh}
                      </span>
                    </div>
                    {s.mayBayHienTai && (
                      <p className="text-xs text-slate-300 mt-1">
                        Tàu bay: <strong className="text-white">{s.mayBayHienTai}</strong>
                      </p>
                    )}
                  </div>
                  <StatusTag status={s.trangThai} type="gate" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Network Routes */}
      {activeTab === 'routes' && (
        <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 shadow-xl">
          <h3 className="text-base font-bold text-white mb-4">
            Mạng lưới Tuyến đường bay (Routes Network)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-900 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-700">
                <tr>
                  <th className="px-4 py-3">Mã tuyến</th>
                  <th className="px-4 py-3">Chặng bay</th>
                  <th className="px-4 py-3">Khoảng cách</th>
                  <th className="px-4 py-3">Thời gian bay</th>
                  <th className="px-4 py-3">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 font-mono">
                {routes.map((rt) => (
                  <tr key={rt.maDuongBay} className="hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-bold text-sky-400">{rt.maDuongBay}</td>
                    <td className="px-4 py-3 font-sans font-semibold text-white">
                      {rt.maSanBayDi.replace('SB_', '')} &rarr; {rt.maSanBayDen.replace('SB_', '')}
                    </td>
                    <td className="px-4 py-3">{rt.khoangCachKm} km</td>
                    <td className="px-4 py-3">{rt.thoiGianBayPhut} phút</td>
                    <td className="px-4 py-3">
                      <StatusTag status={rt.trangThai} type="flight" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Mandatory Confirmation Modal for Runway Operations (Section 9.4) */}
      <ConfirmModal
        isOpen={showConfirmModal}
        title={`Xác nhận thay đổi trạng thái đường băng`}
        message={`Thao tác chuyển đường băng sang trạng thái "${targetStatus}" sẽ được chuyển tới FlightConflictQueryPort để kiểm tra xung đột với các chuyến bay đang khai thác cất/hạ cánh.`}
        confirmLabel="Tiếp tục thay đổi"
        requireReason={true}
        reasonPlaceholder="Nhập lý do bảo trì hoặc điều kiện thay đổi trạng thái..."
        onConfirm={handleConfirmRunwayStatus}
        onCancel={() => setShowConfirmModal(false)}
        isDestructive={targetStatus !== 'MO_CUA'}
      />
    </div>
  );
};
