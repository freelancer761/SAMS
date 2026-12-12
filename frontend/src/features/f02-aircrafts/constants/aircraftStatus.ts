/*
 * SAMS · Nhóm 8 · F02 · Trạng thái kỹ thuật và trạng thái ghế
 * Phân tích F02 — Bùi Trần Thanh Tùng
 * Thiết kế F02 — Nguyễn Duy Hoàng
 */
import { AircraftTechStatus, CabinClass, SeatStatus } from '../../../types';

export const AIRCRAFT_STATUS_LABEL: Record<AircraftTechStatus, { label: string; color: string }> = {
  SAN_SANG: { label: 'Sẵn sàng khai thác', color: 'emerald' },
  DANG_BAY: { label: 'Đang trong hành trình', color: 'sky' },
  BAO_DUONG: { label: 'Đang bảo dưỡng định kỳ (MRO)', color: 'amber' },
  AOG: { label: 'Dừng bay khẩn cấp (AOG)', color: 'rose' }
};

export const SEAT_STATUS_LABEL: Record<SeatStatus, { label: string; color: string }> = {
  HOAT_DONG: { label: 'Hoạt động bình thường', color: 'emerald' },
  KHOA_KY_THUAT: { label: 'Khóa hỏng kỹ thuật', color: 'rose' }
};

export const CABIN_CLASS_LABEL: Record<CabinClass, string> = {
  THUONG_GIA: 'Hạng Thương gia (Business)',
  PHO_THONG_DB: 'Hạng Phổ thông Đặc biệt (Premium Economy)',
  PHO_THONG: 'Hạng Phổ thông (Economy)'
};
