/*
 * SAMS · Nhóm 8 · F03 · Bảng thông tin chuyến bay nội bộ và công khai (UC-014)
 * Phân tích F03 — Bùi Trần Thanh Tùng
 * Thiết kế F03 — Nguyễn Anh Trường
 * Lập trình frontend F03 — Nguyễn Duy Hoàng
 * Rà soát mã nguồn F03 — Vũ Hải Dương
 */
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Monitor,
  PlaneTakeoff,
  PlaneLanding,
  Search,
  Maximize2,
  Minimize2,
  Clock,
  Radio,
} from 'lucide-react';

export const FidsBoard: React.FC = () => {
  const { currentAirportIata, flights } = useApp();
  return <Board currentAirportIata={currentAirportIata} flights={flights} />;
};
type BoardFlight = Pick<
  import('../types').Flight,
  | 'maChuyenBay'
  | 'soHieuChuyenBay'
  | 'sanBayDi'
  | 'sanBayDen'
  | 'ngayBay'
  | 'gioKhoiHanhDuKien'
  | 'gioHaCanhDuKien'
  | 'gioCatCanhThucTe'
  | 'gioHaCanhThucTe'
  | 'maCong'
  | 'trangThai'
>;
export function PublicBoard({ airport }: { airport: string }) {
  const [list, set] = useState<BoardFlight[]>([]),
    [status, note] = useState('Đang tải…');
  React.useEffect(() => {
    let done = false,
      waiting = false;
    async function load() {
      if (waiting) return;
      waiting = true;
      try {
        const r = await fetch('/api/v1/public/fids?airport=' + encodeURIComponent(airport), {
          cache: 'no-store',
          signal: AbortSignal.timeout(7000),
        });
        if (!r.ok) throw Error();
        const result = await r.json();
        if (!done) {
          set(result.data);
          note('');
        }
      } catch {
        if (!done) note('Chưa kết nối được. Dữ liệu trên màn hình có thể đã cũ.');
      } finally {
        waiting = false;
      }
    }
    void load();
    const timer = setInterval(load, 3000);
    return () => {
      done = true;
      clearInterval(timer);
    };
  }, [airport]);
  return (
    <main className="min-h-screen p-4 lg:p-8 bg-slate-950">
      {status && <p className="mb-3 text-amber-300">{status}</p>}
      <Board currentAirportIata={airport} flights={list} kiosk />
    </main>
  );
}
function Board({
  currentAirportIata,
  flights,
  kiosk = false,
}: {
  currentAirportIata: string;
  flights: BoardFlight[];
  kiosk?: boolean;
}) {
  const [tabType, setTabType] = useState<'departures' | 'arrivals'>('departures');
  const [filterDate, setFilterDate] = useState('2026-11-20');
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [isKioskFullscreen, setIsKioskFullscreen] = useState<boolean>(false);

  const displayFlights = flights
    .filter((f) => {
      const isDept = tabType === 'departures' && f.sanBayDi === currentAirportIata;
      const isArrv = tabType === 'arrivals' && f.sanBayDen === currentAirportIata;
      if (!isDept && !isArrv) return false;
      if (filterDate && (isArrv ? f.gioHaCanhDuKien.slice(0, 10) : f.ngayBay) !== filterDate) return false;

      if (searchKeyword.trim() !== '') {
        const q = searchKeyword.toLowerCase();
        const matchNo = f.soHieuChuyenBay.toLowerCase().includes(q);
        const matchDest = f.sanBayDen.toLowerCase().includes(q);
        const matchOrigin = f.sanBayDi.toLowerCase().includes(q);
        return matchNo || matchDest || matchOrigin;
      }
      return true;
    })
    .sort((a, b) =>
      tabType === 'departures'
        ? a.gioKhoiHanhDuKien.localeCompare(b.gioKhoiHanhDuKien)
        : a.gioHaCanhDuKien.localeCompare(b.gioHaCanhDuKien),
    );

  return (
    <div
      className={`space-y-6 ${
        isKioskFullscreen ? 'fixed inset-0 z-50 bg-slate-950 p-6 overflow-y-auto' : ''
      }`}
    >
      {/* Top Banner / Controls */}
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <h2 className="text-xl font-black text-white tracking-wider flex items-center space-x-2">
              <Monitor className="w-6 h-6 text-amber-400" />
              <span>BẢNG THÔNG TIN CHUYẾN BAY (FIDS) — {currentAirportIata}</span>
            </h2>
            <span className="flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
              <Radio className="w-3 h-3 animate-ping" />
              <span>DỮ LIỆU MẪU</span>
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Giờ Việt Nam ·{' '}
            {kiosk ? (
              'Làm mới mỗi 3 giây'
            ) : (
              <a
                className="text-sky-300 underline"
                href={'/?fids=' + currentAirportIata}
                target="_blank"
                rel="noopener noreferrer"
              >
                Mở bảng công khai
              </a>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs text-slate-300">
            Ngày{' '}
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="bg-slate-950 border border-slate-700 p-2 rounded"
            />
          </label>
          {/* Departures / Arrivals Toggle */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setTabType('departures')}
              className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition ${
                tabType === 'departures'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <PlaneTakeoff className="w-4 h-4" />
              <span>CHUYẾN ĐI (DEPARTURES)</span>
            </button>
            <button
              onClick={() => setTabType('arrivals')}
              className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition ${
                tabType === 'arrivals'
                  ? 'bg-sky-500 text-slate-950 shadow-md shadow-sky-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <PlaneLanding className="w-4 h-4" />
              <span>CHUYẾN ĐẾN (ARRIVALS)</span>
            </button>
          </div>

          {/* Search box */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="Tìm chuyến bay, điểm đến..."
              className="bg-slate-950 border border-slate-700 text-white text-xs rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:border-amber-400 w-48 font-mono"
            />
          </div>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsKioskFullscreen(!isKioskFullscreen)}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition"
            title={isKioskFullscreen ? 'Thoát toàn màn hình Kiosk' : 'Xem chế độ toàn màn hình Kiosk'}
          >
            {isKioskFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Flight Information Display Table (High Contrast Aviation Kiosk Theme) */}
      <div className="bg-slate-950 rounded-2xl border-2 border-slate-800 shadow-2xl overflow-hidden font-mono">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-900/90 text-amber-400 text-xs font-bold tracking-widest uppercase border-b-2 border-amber-500/30">
              <tr>
                <th className="px-5 py-4">GIỜ (TIME)</th>
                <th className="px-5 py-4">SỐ HIỆU (FLIGHT)</th>
                <th className="px-5 py-4">
                  {tabType === 'departures' ? 'ĐIỂM ĐẾN (DESTINATION)' : 'NƠI ĐI (ORIGIN)'}
                </th>
                <th className="px-5 py-4">CỔNG (GATE)</th>
                <th className="px-5 py-4">THỰC TẾ (ACT)</th>
                <th className="px-5 py-4 text-right">TRẠNG THÁI (STATUS)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-sm">
              {displayFlights.length > 0 ? (
                displayFlights.map((f) => {
                  let statusText =
                    f.trangThai === 'DA_LEN_LICH' ? 'Đã lên lịch / Scheduled' : 'Theo kế hoạch / Scheduled';
                  let statusColor = 'text-white';
                  let statusBg = 'bg-slate-900 border-slate-700';

                  if (f.trangThai === 'BOARDING') {
                    statusText = 'Đang lên máy bay / Boarding';
                    statusColor = 'text-emerald-400 font-bold';
                    statusBg = 'bg-emerald-950/80 border-emerald-600 animate-pulse';
                  } else if (f.trangThai === 'TRE_CHUYEN') {
                    statusText = 'Trễ chuyến / Delayed';
                    statusColor = 'text-amber-400 font-bold';
                    statusBg = 'bg-amber-950/80 border-amber-600';
                  } else if (f.trangThai === 'DANG_BAY') {
                    statusText = 'Đã cất cánh / Departed';
                    statusColor = 'text-sky-300';
                    statusBg = 'bg-sky-950/80 border-sky-600';
                  } else if (f.trangThai === 'DA_HA_CANH') {
                    statusText = 'Đã hạ cánh / Landed';
                    statusColor = 'text-slate-400';
                    statusBg = 'bg-slate-800 border-slate-700';
                  } else if (f.trangThai === 'DA_HUY') {
                    statusText = 'ĐÃ HỦY / CANCELLED';
                    statusColor = 'text-rose-400 font-bold';
                    statusBg = 'bg-rose-950/80 border-rose-600';
                  }

                  const scheduledTime =
                    tabType === 'departures'
                      ? f.gioKhoiHanhDuKien.slice(11, 16)
                      : f.gioHaCanhDuKien.slice(11, 16);
                  const actualTime =
                    tabType === 'departures'
                      ? f.gioCatCanhThucTe
                        ? f.gioCatCanhThucTe.slice(11, 16)
                        : '—'
                      : f.gioHaCanhThucTe
                        ? f.gioHaCanhThucTe.slice(11, 16)
                        : '—';

                  return (
                    <tr key={f.maChuyenBay} className="hover:bg-slate-900/60 transition-colors">
                      <td className="px-5 py-4 font-bold text-white text-base">{scheduledTime}</td>
                      <td className="px-5 py-4 font-extrabold text-amber-400 text-base">
                        {f.soHieuChuyenBay}
                      </td>
                      <td className="px-5 py-4 font-bold text-white tracking-wide text-base">
                        {tabType === 'departures' ? f.sanBayDen : f.sanBayDi}
                      </td>
                      <td className="px-5 py-4">
                        {f.maCong ? (
                          <span className="px-3 py-1 rounded bg-amber-500/20 border border-amber-500/50 text-amber-300 font-bold text-base">
                            {f.maCong}
                          </span>
                        ) : (
                          <span className="text-slate-600">---</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-slate-300">{actualTime}</td>
                      <td className="px-5 py-4 text-right">
                        <span
                          className={`inline-block px-3 py-1 rounded-md text-xs border uppercase ${statusColor} ${statusBg}`}
                        >
                          {statusText}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500 text-sm">
                    Không có dữ liệu chuyến bay phù hợp với bộ lọc tại thời điểm này.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
