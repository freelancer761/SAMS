/*
 * SAMS · Nhóm 8 · Giao diện Quản lý quay đầu máy bay (Turnaround Checklist) và theo dõi hành lý theo quy trình BRS
 * Kiến trúc và công nghệ — Nguyễn Anh Trường
 */
import React from 'react';
import { useApp } from '../context/AppContext';
import {
  QrCode,
  Luggage,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Timer,
  Check,
  RefreshCw,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';

export const TurnaroundBaggage: React.FC = () => {
  const {
    boardingPasses: allPasses,
    baggages: allBaggages,
    turnaroundTasks: allTasks,
    flights,
    currentAirportIata,
    scanBoardingPass,
    advanceBaggageStage,
    toggleTurnaroundTask,
  } = useApp();

  const airportFlights = flights.filter(
    (f) => f.sanBayDi === currentAirportIata || f.sanBayDen === currentAirportIata,
  );
  const boardingPasses = allPasses.filter((p) =>
    airportFlights.some((f) => f.soHieuChuyenBay === p.soHieuChuyenBay),
  );
  const baggages = allBaggages.filter((p) =>
    airportFlights.some((f) => f.soHieuChuyenBay === p.soHieuChuyenBay),
  );
  const turnaroundTasks = allTasks.filter((t) =>
    airportFlights.some((f) => f.maChuyenBay === t.maChuyenBay),
  );
  // T-15 Security Reconciliation Check:
  // Find baggages that are already on board ('LEN_MAY_BAY'), but passenger hasn't boarded!
  const securityMismatches = baggages.filter((bag) => {
    if (bag.trangThai !== 'LEN_MAY_BAY') return false;
    const bp = boardingPasses.find((b) => b.maVe === bag.maVe);
    return bp && !bp.daLenMayBay;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-800/80 p-5 rounded-2xl border border-slate-700">
        <h2 className="text-xl font-bold text-white flex items-center space-x-2">
          <QrCode className="w-6 h-6 text-sky-400" />
          <span>Thủ tục Bay QR, Hành lý 6 chặng & Quy trình Quay đầu</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Quét thẻ mẫu • Đối soát hành lý và hành khách trên dữ liệu mẫu • Checklist quay đầu
        </p>
      </div>

      {/* T-15 Security Alert Banner */}
      {securityMismatches.length > 0 && (
        <div className="bg-rose-950/70 border-2 border-rose-600 rounded-2xl p-5 shadow-2xl animate-pulse">
          <div className="flex items-start space-x-3">
            <ShieldAlert className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-rose-200 uppercase tracking-wider flex items-center space-x-2">
                <span>CẢNH BÁO MẪU · LỆCH ĐỐI SOÁT HÀNH LÝ & KHÁCH</span>
                <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px]">KHẨN CẤP</span>
              </h3>
              <p className="text-xs text-rose-300 mt-1">
                Có kiện hành lý ở bước lên máy bay trong khi khách chưa qua cửa. Kiểm tra lại thẻ trước khi
                tiếp tục demo.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {securityMismatches.map((m) => (
                  <div
                    key={m.maHanhLy}
                    className="bg-black/40 border border-rose-500/80 px-3 py-1.5 rounded-lg text-xs font-mono text-white flex items-center space-x-2"
                  >
                    <span>
                      Mã thẻ: <strong>{m.maTheQR}</strong>
                    </span>
                    <span className="text-rose-400">• Khách: {m.tenHanhKhach}</span>
                    <span className="text-amber-400">• Vị trí: {m.viTriHienTai}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Grid: Check-in/Boarding vs Baggage Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Panel 1: Fast QR Boarding Simulator (NFR-01: <15s) */}
        <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <QrCode className="w-5 h-5 text-emerald-400" />
              <span>Quét Thẻ Lên Máy Bay (Gate Boarding Scan)</span>
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
              NFR-01 &lt; 15s
            </span>
          </div>

          <div className="space-y-3">
            {boardingPasses.map((bp) => (
              <div
                key={bp.maThe}
                className="bg-slate-900/90 border border-slate-700/80 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
              >
                <div>
                  <div className="flex items-center space-x-2 font-mono">
                    <span className="font-extrabold text-sm text-sky-400">{bp.soHieuChuyenBay}</span>
                    <span className="text-xs font-bold text-white">Ghế {bp.soGhe}</span>
                    <span className="text-xs text-slate-400 font-sans">({bp.tenHanhKhach})</span>
                  </div>
                  <p className="text-[11px] text-slate-400 font-mono mt-1">
                    Cổng: {bp.cuaKhoiHanh} • Boarding: {bp.gioLenMayBay} • QR: {bp.maQR}
                  </p>
                  {bp.thoiGianQuet && (
                    <p className="text-[10px] text-emerald-400 mt-0.5">Đã lên tàu lúc: {bp.thoiGianQuet}</p>
                  )}
                </div>

                <button
                  disabled={bp.daLenMayBay}
                  onClick={() => scanBoardingPass(bp.maThe)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition ${
                    bp.daLenMayBay
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/20'
                  }`}
                >
                  {bp.daLenMayBay ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Đã Boarding</span>
                    </>
                  ) : (
                    <>
                      <QrCode className="w-3.5 h-3.5" />
                      <span>Xác nhận lên máy bay</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Panel 2: Baggage 6-Stage Tracking */}
        <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <Luggage className="w-5 h-5 text-sky-400" />
              <span>Theo dõi Hành lý Ký gửi 6 chặng</span>
            </h3>
            <span className="text-[10px] text-slate-400">Nhấp nút để mô phỏng quét chặng tiếp theo</span>
          </div>

          <div className="space-y-3">
            {baggages.map((bag) => (
              <div
                key={bag.maHanhLy}
                className="bg-slate-900/90 border border-slate-700/80 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-bold text-amber-400 text-sm">{bag.maTheQR}</span>
                    <span className="text-xs text-slate-300 font-mono">({bag.trongLuongKg} kg)</span>
                  </div>
                  <p className="text-xs text-white mt-1">
                    Khách: {bag.tenHanhKhach} • Chuyến: {bag.soHieuChuyenBay}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Vị trí: {bag.viTriHienTai} • Cập nhật: {bag.thoiGianQuetCuoi}
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="px-2.5 py-1 rounded bg-sky-950 text-sky-300 border border-sky-800 text-[11px] font-mono font-bold">
                    {bag.trangThai}
                  </span>
                  <button
                    onClick={() => advanceBaggageStage(bag.maHanhLy)}
                    className="p-1.5 bg-slate-800 hover:bg-slate-700 text-sky-400 rounded-lg border border-slate-700"
                    title="Chuyển chặng quét tiếp theo"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ground Turnaround Services Checklist (F11) */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <Timer className="w-5 h-5 text-indigo-400" />
              <span>Quy trình Quay đầu Mặt đất (Turnaround Checklist — 45p / 90p)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Cập nhật tại cảng phục vụ. Checklist mới được tạo khi ghi nhận ALDT.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {turnaroundTasks.map((t) => (
            <div
              key={t.id}
              onClick={() => toggleTurnaroundTask(t.id)}
              className={`p-4 rounded-xl border transition cursor-pointer flex flex-col justify-between ${
                t.status === 'COMPLETED'
                  ? 'bg-emerald-950/30 border-emerald-800/80 text-emerald-200'
                  : t.status === 'IN_PROGRESS'
                    ? 'bg-amber-950/30 border-amber-800/80 text-amber-200 animate-pulse'
                    : 'bg-slate-900 border-slate-700/80 text-slate-300'
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-mono font-bold text-slate-400">[{t.serviceType}]</span>
                  <span className="font-mono text-slate-400">{t.allocatedMinutes} phút</span>
                </div>
                <h4 className="text-sm font-semibold">{t.taskName}</h4>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-700/50 flex items-center justify-between text-xs">
                <span className="font-semibold">{t.status}</span>
                <span className="text-[10px] text-slate-400">Nhấp để đổi trạng thái</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
