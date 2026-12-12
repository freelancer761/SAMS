/*
 * SAMS · Nhóm 8 · F01 · Trạng thái hạ tầng sân bay
 * Phân tích F01 — Bùi Trần Thanh Tùng
 * Thiết kế F01 — Nguyễn Duy Hoàng
 */
import { AirportStatus, RunwayStatus, GateStatus, StandStatus } from '../../../types';

export const AIRPORT_STATUS_LABEL: Record<AirportStatus, { label: string; color: string }> = {
  HOAT_DONG: { label: 'Đang hoạt động', color: 'emerald' },
  BAO_TRI: { label: 'Bảo trì', color: 'amber' },
  DONG_CUA_TAM_THOI: { label: 'Đóng cửa tạm thời', color: 'rose' }
};

export const RUNWAY_STATUS_LABEL: Record<RunwayStatus, { label: string; color: string }> = {
  MO_CUA: { label: 'Mở cửa', color: 'emerald' },
  BAO_TRI: { label: 'Bảo trì', color: 'amber' },
  DONG_CUA: { label: 'Đóng cửa', color: 'rose' }
};

export const GATE_STATUS_LABEL: Record<GateStatus, { label: string; color: string }> = {
  TRONG: { label: 'Trống khả dụng', color: 'emerald' },
  DANG_SU_DUNG: { label: 'Đang phục vụ chuyến bay', color: 'sky' },
  BAO_TRI: { label: 'Bảo trì cầu ống lồng', color: 'amber' }
};

export const STAND_STATUS_LABEL: Record<StandStatus, { label: string; color: string }> = {
  TRONG: { label: 'Vị trí trống', color: 'emerald' },
  CO_MAY_BAY: { label: 'Đang có máy bay đỗ', color: 'sky' },
  BAO_TRI: { label: 'Bảo trì sân đỗ', color: 'amber' }
};
