/*
 * SAMS · Nhóm 8 · F02 · Hồ sơ, trạng thái kỹ thuật và sơ đồ ghế máy bay
 * Phân tích F02 — Bùi Trần Thanh Tùng
 * Thiết kế F02 — Nguyễn Duy Hoàng
 */
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AircraftTechStatus } from '../types';
import { StatusTag } from '../shared/components/StatusTag';
import { ConfirmModal } from '../shared/components/ConfirmModal';
import { formatNumber } from '../shared/lib/formatters';
import {
  Plane,
  Wrench,
  AlertOctagon,
  CheckCircle2,
  Lock,
  Unlock,
  AlertTriangle,
  Layers,
  Sparkles,
} from 'lucide-react';

export const FleetManager: React.FC = () => {
  const {
    aircraft: allAircraft,
    currentAirportIata,
    busy,
    seats,
    updateAircraftStatus,
    toggleSeatLock,
  } = useApp();

  const aircraft = allAircraft.filter((a) => a.maSanBayHienTai === `SB_${currentAirportIata}`);
  const [selectedAircraftId, setSelectedAircraftId] = useState<string>('MB_01');
  const [showStatusModal, setShowStatusModal] = useState<boolean>(false);
  const [modalTargetAcId, setModalTargetAcId] = useState<string>('');
  const [newStatus, setNewStatus] = useState<AircraftTechStatus>('AOG');
  const [statusReason, setStatusReason] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const selectedAc = aircraft.find((a) => a.maMayBay === selectedAircraftId) || aircraft[0];
  const currentSeats = selectedAc ? seats[selectedAc.maMayBay] || [] : [];
  const lockedSeatsCount = currentSeats.filter((s) => s.trangThai === 'KHOA_KY_THUAT').length;

  const handleOpenStatusModal = (acId: string) => {
    const ac = aircraft.find((a) => a.maMayBay === acId);
    if (!ac) return;
    setModalTargetAcId(acId);
    setNewStatus(ac.trangThaiKyThuat === 'AOG' ? 'SAN_SANG' : 'AOG');
    setStatusReason('');
    setErrorMessage(null);
    setShowStatusModal(true);
  };

  const handleStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    const result = await updateAircraftStatus(modalTargetAcId, newStatus, statusReason);
    if (!result.success) {
      setErrorMessage(result.message);
    } else {
      setShowStatusModal(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="bg-slate-800/80 p-5 rounded-2xl border border-slate-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Plane className="w-6 h-6 text-sky-400" />
            <span>Quản lý Đội Tàu bay & Sơ đồ Cabin</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Theo dõi tình trạng kỹ thuật, lũy kế giờ bay (FH) / chu kỳ (FC), khóa ghế hỏng và xử lý sự cố
            AOG
          </p>
        </div>
      </div>

      {/* Fleet Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {aircraft.map((ac) => (
          <div
            key={ac.maMayBay}
            onClick={() => setSelectedAircraftId(ac.maMayBay)}
            className={`p-5 rounded-xl border transition cursor-pointer relative overflow-hidden ${
              selectedAc?.maMayBay === ac.maMayBay
                ? 'bg-slate-800 border-sky-500 ring-2 ring-sky-500/30 shadow-xl'
                : 'bg-slate-800/60 border-slate-700/80 hover:border-slate-600'
            }`}
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono text-xl font-extrabold text-white">{ac.soHieuDangKy}</span>
                <p className="text-xs text-sky-400 font-semibold">{ac.dongMayBay}</p>
                <p className="text-[11px] text-slate-400">
                  MSN: {ac.soSeriMSN} • Sải cánh: {ac.wingspanCode}
                </p>
              </div>
              <StatusTag status={ac.trangThaiKyThuat} type="aircraft" />
            </div>

            {ac.lyDoAOG && (
              <div className="mt-3 p-2 bg-rose-950/40 border border-rose-800/60 rounded text-[11px] text-rose-300">
                <strong>AOG:</strong> {ac.lyDoAOG}
              </div>
            )}

            <div className="mt-4 pt-3 border-t border-slate-700/60 grid grid-cols-3 gap-2 text-xs font-mono">
              <div>
                <span className="text-slate-400 block text-[10px]">Vị trí:</span>
                <strong className="text-white">{ac.maSanBayHienTai.replace('SB_', '')}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Giờ bay (FH):</span>
                <strong className="text-white">{formatNumber(ac.tongGioBayFH)} h</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Chu kỳ (FC):</span>
                <strong className="text-white">{formatNumber(ac.tongChuKyFC)}</strong>
              </div>
            </div>

            <div className="mt-3 flex justify-end">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenStatusModal(ac.maMayBay);
                }}
                className="text-xs px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded flex items-center space-x-1"
                title="Cập nhật trạng thái kỹ thuật (UC-009)"
              >
                <Wrench className="w-3 h-3 text-sky-400" />
                <span>Đổi trạng thái</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Seat Map Section (UC-007) */}
      {selectedAc && (
        <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-700">
            <div>
              <div className="flex items-center space-x-3">
                <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                  <Layers className="w-5 h-5 text-sky-400" />
                  <span>
                    Sơ đồ Cabin Ghế ngồi: {selectedAc.soHieuDangKy} ({selectedAc.dongMayBay})
                  </span>
                </h3>
                <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                  Tổng {currentSeats.length} ghế · Bố trí mẫu
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Nhấp chuột vào ghế bất kỳ để <strong>Khóa hỏng kỹ thuật</strong> hoặc{' '}
                <strong>Mở khóa</strong>     
              </p>
            </div>

            <div className="flex items-center space-x-4 text-xs font-mono">
              <span className="flex items-center space-x-1.5">
                <span className="w-4 h-4 rounded bg-amber-500/20 border border-amber-500 text-amber-300 flex items-center justify-center text-[10px] font-bold">
                  1A
                </span>
                <span className="text-slate-300">Thương gia</span>
              </span>
              <span className="flex items-center space-x-1.5">
                <span className="w-4 h-4 rounded bg-sky-600/30 border border-sky-500 text-sky-300 flex items-center justify-center text-[10px]">
                  3A
                </span>
                <span className="text-slate-300">Phổ thông</span>
              </span>
              <span className="flex items-center space-x-1.5">
                <span className="w-4 h-4 rounded bg-rose-600/40 border border-rose-500 text-rose-300 flex items-center justify-center text-[10px]">
                  <Lock className="w-2.5 h-2.5" />
                </span>
                <span className="text-rose-400 font-semibold">Khóa hỏng ({lockedSeatsCount})</span>
              </span>
            </div>
          </div>

          {/* Fuselage / Aircraft Cabin Visualizer */}
          <div className="max-w-3xl mx-auto overflow-auto bg-slate-950 p-6 rounded-3xl border-2 border-slate-700/80 shadow-2xl relative">
            <div className="w-32 h-10 mx-auto bg-slate-800 rounded-t-full border-t-2 border-x-2 border-slate-600 flex items-center justify-center text-[11px] text-slate-400 font-mono mb-4">
              COCKPIT
            </div>

            <div className="space-y-2 min-w-[490px]">
              {Array.from(new Set(currentSeats.map((s) => s.soGhe.replace(/[A-Z]/g, '')))).map((rowNum) => {
                const rowSeats = currentSeats.filter((s) => s.soGhe.replace(/[A-Z]/g, '') === rowNum);
                const isExit = rowSeats.some((s) => s.cuaThoatHiem);

                return (
                  <div key={rowNum} className="flex items-center justify-center space-x-2">
                    <span className="w-6 text-center text-xs font-mono text-slate-500">{rowNum}</span>

                    <div className="flex space-x-1.5">
                      {rowSeats.slice(0, Math.ceil(rowSeats.length / 2)).map((seat) => (
                        <button
                          key={seat.maGhe}
                          onClick={() => toggleSeatLock(selectedAc.maMayBay, seat.maGhe)}
                          title={`Ghế ${seat.soGhe} (${seat.hangKhoang}) - Click để khóa/mở`}
                          className={`w-9 h-10 rounded-lg text-xs font-mono font-bold flex flex-col items-center justify-center transition-all ${
                            seat.trangThai === 'KHOA_KY_THUAT'
                              ? 'bg-rose-950/80 border-2 border-rose-500 text-rose-300 hover:bg-rose-900'
                              : seat.hangKhoang === 'THUONG_GIA'
                                ? 'bg-amber-950/40 border border-amber-600 text-amber-300 hover:bg-amber-800/40'
                                : 'bg-slate-800 border border-slate-700 text-slate-200 hover:bg-sky-900/60 hover:border-sky-500'
                          }`}
                        >
                          <span>{seat.soGhe}</span>
                          {seat.trangThai === 'KHOA_KY_THUAT' ? (
                            <Lock className="w-2.5 h-2.5 text-rose-400" />
                          ) : (
                            <span className="text-[8px] opacity-60">
                              {seat.hangKhoang === 'THUONG_GIA' ? 'BIZ' : 'ECO'}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>

                    <div className="w-8 flex items-center justify-center text-[10px] text-slate-600 font-mono">
                      {isExit ? <span className="text-emerald-400 font-bold text-[9px]">EXIT</span> : '||'}
                    </div>

                    <div className="flex space-x-1.5">
                      {rowSeats.slice(Math.ceil(rowSeats.length / 2)).map((seat) => (
                        <button
                          key={seat.maGhe}
                          onClick={() => toggleSeatLock(selectedAc.maMayBay, seat.maGhe)}
                          title={`Ghế ${seat.soGhe} (${seat.hangKhoang}) - Click để khóa/mở`}
                          className={`w-9 h-10 rounded-lg text-xs font-mono font-bold flex flex-col items-center justify-center transition-all ${
                            seat.trangThai === 'KHOA_KY_THUAT'
                              ? 'bg-rose-950/80 border-2 border-rose-500 text-rose-300 hover:bg-rose-900'
                              : seat.hangKhoang === 'THUONG_GIA'
                                ? 'bg-amber-950/40 border border-amber-600 text-amber-300 hover:bg-amber-800/40'
                                : 'bg-slate-800 border border-slate-700 text-slate-200 hover:bg-sky-900/60 hover:border-sky-500'
                          }`}
                        >
                          <span>{seat.soGhe}</span>
                          {seat.trangThai === 'KHOA_KY_THUAT' ? (
                            <Lock className="w-2.5 h-2.5 text-rose-400" />
                          ) : (
                            <span className="text-[8px] opacity-60">
                              {seat.hangKhoang === 'THUONG_GIA' ? 'BIZ' : 'ECO'}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="w-40 h-8 mx-auto bg-slate-900 border-b border-x border-slate-700 rounded-b-xl flex items-center justify-center text-[10px] text-slate-500 font-mono mt-5">
              REAR GALLEY / LAVATORY
            </div>
          </div>
        </div>
      )}

      {/* Modal: Change Aircraft Tech Status (UC-009) */}
      {showStatusModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-2 flex items-center space-x-2">
              <Wrench className="w-5 h-5 text-sky-400" />
              <span>Cập nhật Trạng thái Kỹ thuật Tàu bay</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Tàu bay:{' '}
              <strong className="text-white font-mono">
                {aircraft.find((a) => a.maMayBay === modalTargetAcId)?.soHieuDangKy}
              </strong>
            </p>

            {errorMessage && (
              <div className="bg-rose-950/70 border border-rose-800 text-rose-300 p-3 rounded-lg text-xs mb-4 flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleStatusSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Trạng thái kỹ thuật mới:</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as AircraftTechStatus)}
                  className="w-full bg-slate-900 border border-slate-700 text-white p-2.5 rounded-lg focus:outline-none focus:border-sky-500 font-bold"
                >
                  <option value="SAN_SANG">SẴN SÀNG KHAI THÁC (SAN_SANG)</option>
                  <option value="BAO_DUONG">ĐANG BẢO DƯỠNG MRO (BAO_DUONG)</option>
                  <option value="AOG">DỪNG BAY KHẨN CẤP / SỰ CỐ (AOG)</option>
                  <option value="DANG_BAY">ĐANG TRONG CHUYẾN BAY (DANG_BAY)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">
                  Lý do kỹ thuật{' '}
                  {newStatus === 'AOG' && (
                    <span className="text-rose-400">* (Bắt buộc theo chuẩn ICAO)</span>
                  )}
                  :
                </label>
                <textarea
                  rows={3}
                  value={statusReason}
                  onChange={(e) => setStatusReason(e.target.value)}
                  placeholder="Mô tả nguyên nhân sự cố kỹ thuật hoặc nội dung kiểm tra..."
                  className="w-full bg-slate-900 border border-slate-700 text-white p-2.5 rounded-lg focus:outline-none focus:border-sky-500"
                />
              </div>

              {newStatus === 'AOG' && (
                <div className="p-3 bg-rose-950/50 border border-rose-800 rounded-lg text-[11px] text-rose-300">
                  <p className="font-bold flex items-center space-x-1">
                    <AlertOctagon className="w-3.5 h-3.5" />
                    <span>Ảnh hưởng đến lịch bay</span>
                  </p>
                  Khi chuyển sang AOG, hệ thống chặn phân bổ mới, đặt vé và ghi nhận cất cánh. Danh sách
                  chuyến bị ảnh hưởng xuất hiện tại Đội bay.
                </div>
              )}

              <div className="flex space-x-2 pt-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="flex-1 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-lg transition"
                >
                  Xác nhận lưu
                </button>
                <button
                  type="button"
                  onClick={() => setShowStatusModal(false)}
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
