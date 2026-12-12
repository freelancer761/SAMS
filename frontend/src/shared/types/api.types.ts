/*
 * SAMS · Nhóm 8 · Định nghĩa cấu trúc phản hồi API chuẩn hóa toàn hệ thống (ApiResponse, PageResponse, ErrorResponse)
 * Quy ước lập trình — Bùi Trần Thanh Tùng
 */
/**
 * Chuẩn hóa API Response & Error Response theo Coding Convention Mục 6.2 & 6.3
 */

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
  timestamp: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface FieldErrorDetail {
  field: string;
  rejectedValue?: unknown;
  reason: string;
}

export interface ErrorResponse {
  code: number;
  errorCode: string;
  message: string;
  timestamp: string;
  path: string;
  details?: FieldErrorDetail[];
}

export type ErrorCode =
  | 'SUCCESS'
  | 'CREATED'
  | 'DELETED'
  | 'VALIDATION_ERROR'
  | 'SAME_ORIGIN_DESTINATION'
  | 'UNAUTHORIZED'
  | 'ACCESS_DENIED'
  | 'RESOURCE_NOT_FOUND'
  | 'DUPLICATE_IATA_CODE'
  | 'DUPLICATE_ROUTE'
  | 'DUPLICATE_FLIGHT_NUMBER'
  | 'RUNWAY_SLOT_CONFLICT'
  | 'GATE_IN_USE'
  | 'OPTIMISTIC_LOCK_CONFLICT'
  | 'WINGSPAN_INCOMPATIBLE'
  | 'INACTIVE_AIRPORT'
  | 'INVALID_STATUS_TRANSITION'
  | 'TECHNICAL_RELEASE_BLOCKED'
  | 'RESOURCE_LOCKED'
  | 'INTERNAL_SERVER_ERROR'
  | 'DEPENDENCY_UNAVAILABLE';
