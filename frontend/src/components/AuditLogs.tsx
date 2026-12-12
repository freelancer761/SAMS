/*
 * SAMS · Nhóm 8 · Giao diện truy vết nhật ký kiểm toán hệ thống (Audit Logs), bảo toàn dữ liệu và phục vụ kiểm tra tuân thủ
 * Kiến trúc và công nghệ — Nguyễn Anh Trường
 */
import React from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, Lock, Database, Search } from 'lucide-react';

export const AuditLogs: React.FC = () => {
  const { auditLogs: all, storage } = useApp();
  const [term, set] = React.useState('');
  const auditLogs = all.filter((t) =>
    Object.values(t).join(' ').toLowerCase().includes(term.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-800/80 p-5 rounded-2xl border border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <span>Nhật ký thao tác demo</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Lịch sử đăng nhập và các cập nhật đã ghi vào cơ sở dữ liệu.
          </p>
        </div>

        <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-emerald-300">
          <Lock className="w-4 h-4 text-emerald-400" />
          <span>{storage} · 500 mục gần nhất</span>
        </div>
      </div>

      <input
        type="search"
        value={term}
        onChange={(e) => set(e.target.value)}
        placeholder="Lọc tài khoản, hành động, mã…"
        className="p-3 w-full max-w-md bg-slate-900 border border-slate-700 rounded-xl"
      />
      <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900 text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-700 font-mono">
              <tr>
                <th className="px-4 py-3">Mã Log</th>
                <th className="px-4 py-3">Thời điểm (UTC+7)</th>
                <th className="px-4 py-3">Tài khoản</th>
                <th className="px-4 py-3">Hành động (Action)</th>
                <th className="px-4 py-3">Bảng / Thực thể</th>
                <th className="px-4 py-3">Định danh (ID)</th>
                <th className="px-4 py-3">Nội dung chi tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-mono">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/40 transition">
                  <td className="px-4 py-3 text-slate-500 font-bold">{log.id}</td>
                  <td className="px-4 py-3 text-slate-400">{log.timestamp}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-sky-400 border border-slate-700">
                      {log.userId}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-bold text-white">{log.action}</td>
                  <td className="px-4 py-3 text-amber-400 font-semibold">{log.entity}</td>
                  <td className="px-4 py-3 text-sky-300 font-bold">{log.entityId}</td>
                  <td className="px-4 py-3 font-sans text-slate-300 text-xs">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
