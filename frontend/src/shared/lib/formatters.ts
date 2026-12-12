/*
 * SAMS · Nhóm 8 · Các hàm tiện ích định dạng số tiền VND, thời gian chuẩn múi giờ Việt Nam và mã sân bay IATA
 * Quy ước lập trình — Bùi Trần Thanh Tùng
 */
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

const SAMS_TIMEZONE = 'Asia/Ho_Chi_Minh';

/**
 * Định dạng thời gian bay (HH:mm) theo múi giờ Việt Nam
 */
export const formatFlightTime = (timeIso?: string | null): string => {
  if (!timeIso) return '--:--';
  return dayjs(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(timeIso)?timeIso+'+07:00':timeIso).tz(SAMS_TIMEZONE).format('HH:mm');
};

/**
 * Định dạng ngày giờ đầy đủ (DD/MM/YYYY HH:mm:ss)
 */
export const formatDateTime = (dateIso?: string | null): string => {
  if (!dateIso) return '---';
  return dayjs(dateIso).tz(SAMS_TIMEZONE).format('DD/MM/YYYY HH:mm:ss');
};

/**
 * Định dạng ngày (DD/MM/YYYY)
 */
export const formatDateOnly = (dateIso?: string | null): string => {
  if (!dateIso) return '---';
  return dayjs(dateIso).tz(SAMS_TIMEZONE).format('DD/MM/YYYY');
};

/**
 * Định dạng tiền tệ VNĐ theo chuẩn Quốc gia (Coding Convention Mục 9.4)
 */
export const formatVnd = (amount: number): string => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0
  }).format(amount);
};

/**
 * Định dạng số nguyên có dấu phân cách hàng nghìn
 */
export const formatNumber = (val: number): string => {
  return new Intl.NumberFormat('vi-VN').format(val);
};
