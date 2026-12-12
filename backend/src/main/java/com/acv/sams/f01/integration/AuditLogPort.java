/*
 * SAMS · Nhóm 8 · F01 · Output Port gửi sự kiện kiểm toán sang phân hệ F21 (Audit Logging)
 * Phân tích F01 — Bùi Trần Thanh Tùng
 * Thiết kế F01 — Nguyễn Duy Hoàng
 */
package com.acv.sams.f01.integration;

public interface AuditLogPort {
    /**
     * Ghi nhận nhật ký kiểm toán bất biến (NFR-07) trong cùng transaction
     */
    void record(String action, String table, Object oldData, Object newData, String userId);
}
