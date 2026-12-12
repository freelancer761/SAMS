/*
 * SAMS · Nhóm 8 · Điều hướng theo vai trò và sân bay đang chọn
 * Lập trình frontend F03 — Nguyễn Duy Hoàng
 * Kiến trúc và công nghệ — Nguyễn Anh Trường
 */
import React from 'react';
import { Plane, LogOut, X, UserRound } from 'lucide-react';
import { useApp } from '../context/AppContext';
export const names: Record<string, string> = {
  QTHT: 'Quản trị',
  NVVP: 'Điều hành',
  NVMD: 'Mặt đất',
  NVKT: 'Kỹ thuật',
  BGD: 'Giám đốc',
  NVTB: 'Tổ bay',
  NVKTTC: 'Kế toán',
  QLNS: 'Nhân sự',
  KH: 'Hành khách',
};
const nav = [
  ['dashboard', 'Tổng quan', 'NVVP NVKT NVMD BGD'],
  ['flights', 'Lịch bay', 'NVVP NVMD NVKT BGD NVTB'],
  ['fids', 'FIDS', '*'],
  ['tickets', 'Vé & check-in', 'KH NVVP NVMD'],
  ['turnaround', 'Mặt đất', 'NVMD'],
  ['airports', 'Hạ tầng', 'NVVP NVKT'],
  ['fleet', 'Đội bay', 'NVKT'],
  ['mro', 'Bảo dưỡng', 'NVKT BGD'],
  ['issues', 'Sự cố', 'NVVP NVKT NVMD NVTB BGD'],
  ['staff', 'Nhân sự', 'QLNS NVVP NVTB NVMD NVKT NVKTTC'],
  ['finance', 'Tài chính', 'NVKTTC BGD'],
  ['iot-ai', 'IoT & AI', 'NVKT BGD NVVP'],
  ['reports', 'Báo cáo', 'BGD NVKTTC NVVP'],
  ['audit', 'Nhật ký', 'QTHT'],
  ['account', 'Tài khoản', '*'],
];
export const tabs = (role: string) =>
  nav.filter(([, , r]) => role === 'QTHT' || r === '*' || r.split(' ').includes(role));
export function Navbar({
  activeTab,
  setActiveTab,
}: {
  activeTab: string;
  setActiveTab: (s: string) => void;
}) {
  const {
    user,
    extra,
    currentAirportIata,
    setCurrentAirportIata,
    airports,
    storage,
    busy,
    logout,
    connected,
    notification,
    clearNotification,
  } = useApp();
  return (
    <header className="border-b border-slate-800 bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-4 flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2 mr-auto">
          <div className="rounded-xl bg-sky-500/20 text-sky-300 p-2">
            <Plane size={24} />
          </div>
          <div>
            <div className="font-bold text-lg tracking-widest">SAMS</div>
            <p className="text-[11px] text-slate-400">PTIT · Nhóm 08</p>
          </div>
        </div>
        <span className={'text-xs ' + (connected ? 'text-emerald-300' : 'text-amber-400')}>
          ● {busy ? 'Đang lưu…' : connected ? storage : 'Đang kết nối'}
        </span>
        <select
          className="bg-slate-950 rounded-lg px-2 py-2 text-sm max-w-[195px]"
          aria-label="Sân bay"
          disabled={user.airport !== '*' || busy}
          value={currentAirportIata}
          onChange={(e) => setCurrentAirportIata(e.target.value)}
        >
          {airports
            .filter((a) => user.airport === '*' || a.maIATA === user.airport)
            .map((a) => (
              <option key={a.maIATA} value={a.maIATA}>
                {a.maIATA} · {a.thanhPho}
              </option>
            ))}
        </select>
        <button
          className="flex items-center text-xs text-sky-200 gap-2"
          onClick={() => setActiveTab('account')}
        >
          <UserRound size={16} />
          {user.name} · {names[user.role]}
          {extra.notices.some((t) => !t.da_doc) && <span className="text-amber-300">●</span>}
        </button>
        <button
          disabled={busy}
          className="text-slate-400 hover:text-white p-1"
          title="Đăng xuất"
          aria-label="Đăng xuất"
          onClick={logout}
        >
          <LogOut size={18} />
        </button>
      </div>
      <nav className="max-w-7xl mx-auto px-4 lg:px-8 flex flex-wrap gap-1 pb-3">
        {tabs(user.role).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            aria-current={activeTab === id ? 'page' : undefined}
            className={
              'px-3 py-2 text-[13px] rounded-lg font-medium ' +
              (activeTab === id ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-slate-800')
            }
          >
            {label}
          </button>
        ))}
      </nav>
      {notification && (
        <div
          role="status"
          className="fixed z-[100] bottom-6 right-4 max-w-[90vw] text-sm flex gap-5 p-4 items-center rounded-xl bg-sky-950 border border-sky-600 shadow-xl"
        >
          {notification}
          <button onClick={clearNotification}>
            <X size={18} />
          </button>
        </div>
      )}
    </header>
  );
}
