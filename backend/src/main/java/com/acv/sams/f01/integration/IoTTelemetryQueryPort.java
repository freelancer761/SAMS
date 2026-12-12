/*
 * SAMS · Nhóm 8 · F01 · Output Port truy vấn dữ liệu cảm biến thời tiết trạm quan trắc F17 với cơ chế Graceful Degradation
 * Phân tích F01 — Bùi Trần Thanh Tùng
 * Thiết kế F01 — Nguyễn Duy Hoàng
 */
package com.acv.sams.f01.integration;

import com.acv.sams.f01.dto.response.AirportMonitoringResponse.WeatherSummary;
import java.time.Duration;

public interface IoTTelemetryQueryPort {
    /**
     * Lấy dữ liệu thời tiết đường băng mới nhất từ TimescaleDB (timeout 800ms)
     */
    WeatherSummary getLatestRunwayWeather(String airportId, Duration timeout);

    /**
     * Lấy bản ghi thời tiết gần nhất từ bộ đệm khi cảm biến mất kết nối (Graceful degradation)
     */
    WeatherSummary getLastKnownWeather(String airportId);
}
