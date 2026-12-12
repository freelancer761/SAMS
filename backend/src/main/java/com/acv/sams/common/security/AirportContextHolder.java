/*
 * SAMS · Nhóm 8 · Quản lý ThreadLocal lưu trữ mã sân bay hiện tại phục vụ phân lập dữ liệu Multi-airport RLS
 * Kiến trúc và công nghệ — Nguyễn Anh Trường
 * Quy ước lập trình — Bùi Trần Thanh Tùng
 */
package com.acv.sams.common.security;

public class AirportContextHolder {

    private static final ThreadLocal<String> CURRENT_AIRPORT = ThreadLocal.withInitial(() -> "HAN");

    public static void setAirportId(String airportId) {
        if (airportId != null && !airportId.isBlank()) {
            CURRENT_AIRPORT.set(airportId.toUpperCase());
        }
    }

    public static String getAirportId() {
        return CURRENT_AIRPORT.get();
    }

    public static void clear() {
        CURRENT_AIRPORT.remove();
    }
}
