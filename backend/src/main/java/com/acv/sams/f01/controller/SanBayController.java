/*
 * SAMS · Nhóm 8 · F01 · REST Controller Phân hệ F01 - tiếp nhận các yêu cầu tra cứu, thêm mới sân bay và cập nhật trạng thái đường băng
 * Phân tích F01 — Bùi Trần Thanh Tùng
 * Thiết kế F01 — Nguyễn Duy Hoàng
 */
package com.acv.sams.f01.controller;

import com.acv.sams.common.api.ApiResponse;
import com.acv.sams.common.api.PageResponse;
import com.acv.sams.f01.dto.request.CreateAirportRequest;
import com.acv.sams.f01.dto.request.UpdateRunwayStatusRequest;
import com.acv.sams.f01.dto.response.AirportMonitoringResponse;
import com.acv.sams.f01.dto.response.AirportResponse;
import com.acv.sams.f01.service.SanBayService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/f01/airports")
@RequiredArgsConstructor
public class SanBayController {

    private final SanBayService sanBayService;

    @GetMapping
    @PreAuthorize("hasAnyRole('QTHT','NVVP','BGD','NVKT','NVMD')")
    public ResponseEntity<ApiResponse<PageResponse<AirportResponse>>> listAirports(
            @RequestParam(required = false) String keyword,
            @PageableDefault(size = 20) Pageable pageable) {
        PageResponse<AirportResponse> data = sanBayService.listAirports(keyword, pageable);
        return ResponseEntity.ok(ApiResponse.success(200, "Tra cứu danh sách cảng hàng không thành công", data));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('QTHT','NVVP','BGD','NVKT','NVMD')")
    public ResponseEntity<ApiResponse<AirportResponse>> getDetail(@PathVariable String id) {
        AirportResponse data = sanBayService.getAirportDetail(id);
        return ResponseEntity.ok(ApiResponse.success(200, "Xem chi tiết sân bay thành công", data));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('QTHT','NVVP')")
    public ResponseEntity<ApiResponse<AirportResponse>> createAirport(
            @Valid @RequestBody CreateAirportRequest request) {
        AirportResponse data = sanBayService.createAirport(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created("Tạo mới cảng hàng không thành công", data));
    }

    @GetMapping("/{id}/monitoring")
    @PreAuthorize("hasAnyRole('QTHT','NVVP','BGD','NVKT')")
    public ResponseEntity<ApiResponse<AirportMonitoringResponse>> getMonitoring(@PathVariable String id) {
        AirportMonitoringResponse data = sanBayService.getOperationalStatus(id);
        return ResponseEntity.ok(ApiResponse.success(200, "Giám sát khai thác sân bay thời gian thực thành công", data));
    }

    @PatchMapping("/runways/{runwayId}/status")
    @PreAuthorize("hasAnyRole('NVVP','NVKT')")
    public ResponseEntity<ApiResponse<Void>> updateRunwayStatus(
            @PathVariable String runwayId,
            @Valid @RequestBody UpdateRunwayStatusRequest request) {
        sanBayService.updateRunwayStatus(runwayId, request);
        return ResponseEntity.ok(ApiResponse.success(200, "Cập nhật trạng thái đường băng và phát sự kiện đồng bộ thành công", null));
    }

    @GetMapping("/iata-availability")
    @PreAuthorize("hasAnyRole('QTHT','NVVP')")
    public ResponseEntity<ApiResponse<Boolean>> checkIataAvailable(
            @RequestParam String maIATA,
            @RequestParam(required = false) String excludeId) {
        boolean available = sanBayService.checkIataAvailable(maIATA, excludeId);
        return ResponseEntity.ok(ApiResponse.success(200, "Kiểm tra mã IATA thành công", available));
    }
}
