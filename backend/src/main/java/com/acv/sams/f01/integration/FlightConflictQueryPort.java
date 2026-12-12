/*
 * SAMS · Nhóm 8 · F01 · Output Port kiểm tra xung đột chuyến bay sang phân hệ F03 khi thay đổi trạng thái đường băng
 * Phân tích F01 — Bùi Trần Thanh Tùng
 * Thiết kế F01 — Nguyễn Duy Hoàng
 */
package com.acv.sams.f01.integration;

import java.time.Duration;

public interface FlightConflictQueryPort {
    /**
     * Kiểm tra có chuyến bay nào đang gán slot cất/hạ cánh tại đường băng hay không
     */
    boolean hasActiveRunwayConflicts(String airportId, String runwayId);

    /**
     * Kiểm tra có chuyến bay nào đang Boarding tại cổng hay không
     */
    boolean isGateInActiveBoarding(String gateId);
}
