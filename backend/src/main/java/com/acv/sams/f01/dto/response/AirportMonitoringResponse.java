/*
 * SAMS · Nhóm 8 · F01 · DTO tổng hợp dữ liệu giám sát tài nguyên sân bay và dữ liệu cảm biến thời tiết IoT
 * Phân tích F01 — Bùi Trần Thanh Tùng
 * Thiết kế F01 — Nguyễn Duy Hoàng
 */
package com.acv.sams.f01.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.math.BigDecimal;
import java.time.Instant;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record AirportMonitoringResponse(
        String maSanBay,
        String maIATA,
        RunwaysSummary runways,
        GatesSummary gates,
        StandsSummary stands,
        String iotStatus,
        WeatherSummary weather
) {
    public record RunwaysSummary(int total, int open, int maintenance, int closed) {}
    public record GatesSummary(int total, int inUse, int available, int maintenance) {}
    public record StandsSummary(int total, int occupied, int available, int maintenance) {}
    public record WeatherSummary(
            BigDecimal nhietDoC,
            BigDecimal tocDoGioKt,
            Integer tamNhinRvrM,
            String mucCanhBao,
            Instant thoiGianNhan
    ) {}
}
