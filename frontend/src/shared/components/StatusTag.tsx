/*
 * SAMS · Nhóm 8 · Thành phần hiển thị nhãn trạng thái nghiệp vụ chuẩn hóa với màu sắc và biểu tượng trực quan
 * Quy ước lập trình — Bùi Trần Thanh Tùng
 */
import React from 'react';

interface StatusTagProps {
  status: string;
  type?: 'flight' | 'runway' | 'aircraft' | 'gate' | 'baggage';
  size?: 'sm' | 'md';
}

export const StatusTag: React.FC<StatusTagProps> = ({ status, type = 'flight', size = 'sm' }) => {
  let colorStyle = 'bg-slate-800 text-slate-300 border-slate-700';

  // Flight Status
  if (status === 'BOARDING') {
    colorStyle = 'bg-emerald-950 text-emerald-400 border-emerald-600 animate-pulse';
  } else if (status === 'DANG_BAY') {
    colorStyle = 'bg-sky-950 text-sky-400 border-sky-600';
  } else if (status === 'TRE_CHUYEN') {
    colorStyle = 'bg-amber-950 text-amber-400 border-amber-600 font-bold';
  } else if (status === 'DA_HA_CANH') {
    colorStyle = 'bg-slate-800 text-slate-400 border-slate-700';
  } else if (status === 'DA_HUY' || status === 'AOG' || status === 'DONG_CUA') {
    colorStyle = 'bg-rose-950 text-rose-400 border-rose-600 font-bold';
  } else if (status === 'MO_CUA' || status === 'HOAT_DONG' || status === 'SAN_SANG' || status === 'TRONG') {
    colorStyle = 'bg-emerald-950/60 text-emerald-400 border-emerald-800';
  } else if (status === 'BAO_TRI' || status === 'KHOA_KY_THUAT') {
    colorStyle = 'bg-amber-950/60 text-amber-400 border-amber-800';
  } else if (status === 'DANG_SU_DUNG' || status === 'CO_MAY_BAY') {
    colorStyle = 'bg-sky-950/60 text-sky-300 border-sky-800';
  }

  const padding = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm';

  return (
    <span className={`inline-flex items-center font-mono font-medium rounded-full border ${padding} ${colorStyle}`}>
      {status}
    </span>
  );
};
