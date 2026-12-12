/*
 * SAMS · Nhóm 8 · F03 · Trạng thái chuyến bay và lý do điều chỉnh
 * Phân tích F03 — Bùi Trần Thanh Tùng
 * Thiết kế F03 — Nguyễn Anh Trường
 * Lập trình frontend F03 — Nguyễn Duy Hoàng
 * Rà soát mã nguồn F03 — Vũ Hải Dương
 */
import { FlightStatus } from '../../../types';

export const FLIGHT_STATUS_LABEL: Record<FlightStatus, { label: string; color: string; badge: string }> = {
  DA_LEN_LICH: { label: 'Đã lên lịch', color: 'indigo', badge: 'bg-indigo-950 text-indigo-400 border-indigo-800' },
  SAN_SANG_KHAI_THAC: { label: 'Sẵn sàng khai thác', color: 'sky', badge: 'bg-sky-950 text-sky-400 border-sky-800' },
  CHECK_IN: { label: 'Đang làm thủ tục', color: 'blue', badge: 'bg-blue-950 text-blue-400 border-blue-800' },
  BOARDING: { label: 'Đang lên máy bay', color: 'emerald', badge: 'bg-emerald-950 text-emerald-400 border-emerald-600 animate-pulse' },
  DANG_BAY: { label: 'Đang bay', color: 'sky', badge: 'bg-sky-950 text-sky-300 border-sky-600' },
  DA_HA_CANH: { label: 'Đã hạ cánh', color: 'slate', badge: 'bg-slate-800 text-slate-400 border-slate-700' },
  TRE_CHUYEN: { label: 'Trễ chuyến', color: 'amber', badge: 'bg-amber-950 text-amber-400 border-amber-600' },
  DA_HUY: { label: 'Đã hủy', color: 'rose', badge: 'bg-rose-950 text-rose-400 border-rose-600' }
};

export const IATA_DELAY_CODES = [
  { code: 'IATA-71', name: 'Thời tiết xấu tại sân bay đến (Weather at destination)' },
  { code: 'IATA-72', name: 'Thời tiết xấu tại sân bay khởi hành (Weather at departure)' },
  { code: 'IATA-41', name: 'Trễ dây chuyền từ chặng bay trước (Late arrival of aircraft)' },
  { code: 'IATA-42', name: 'Trễ xoay vòng tổ bay (Late crew rotation)' },
  { code: 'IATA-51', name: 'Kiểm tra kỹ thuật phát sinh (Technical defect / MRO check)' },
  { code: 'IATA-31', name: 'Trễ kiểm tra an ninh hành khách/hành lý (Security check)' },
  { code: 'IATA-89', name: 'Hạn chế luồng không lưu ATC (Air Traffic Flow Management)' }
];
