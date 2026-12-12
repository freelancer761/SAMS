/*
 * SAMS · Nhóm 8 · F01 · Interface định nghĩa hợp đồng nghiệp vụ cho phân hệ quản lý sân bay
 * Phân tích F01 — Bùi Trần Thanh Tùng
 * Thiết kế F01 — Nguyễn Duy Hoàng
 */
package com.acv.sams.f01.service;

import com.acv.sams.common.api.PageResponse;
import com.acv.sams.f01.dto.request.CreateAirportRequest;
import com.acv.sams.f01.dto.request.UpdateRunwayStatusRequest;
import com.acv.sams.f01.dto.response.AirportMonitoringResponse;
import com.acv.sams.f01.dto.response.AirportResponse;
import org.springframework.data.domain.Pageable;

public interface SanBayService {

    AirportResponse createAirport(CreateAirportRequest request);

    AirportResponse getAirportDetail(String id);

    PageResponse<AirportResponse> listAirports(String keyword, Pageable pageable);

    AirportMonitoringResponse getOperationalStatus(String airportId);

    void updateRunwayStatus(String runwayId, UpdateRunwayStatusRequest request);

    boolean checkIataAvailable(String iataCode, String excludeId);
}
