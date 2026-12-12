/*
 * SAMS · Nhóm 8 · F03 · API tra cứu, lập lịch và hủy chuyến
 * Phân tích F03 — Bùi Trần Thanh Tùng
 * Thiết kế F03 — Nguyễn Anh Trường
 * Lập trình backend F03 — Hoàng Phúc Vũ Trụ
 * Rà soát mã nguồn F03 — Vũ Hải Dương
 */
package com.acv.sams.f03.controller;
import com.acv.sams.common.api.ApiResponse;
import com.acv.sams.f03.entity.ChuyenBay;
import com.acv.sams.f03.service.FlightService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import java.time.*;
import java.util.List;
@RestController
@RequestMapping("/api/v1/f03/flights")
public class FlightController {
 private final FlightService service;
 public FlightController(FlightService service){this.service=service;}
 @GetMapping @PreAuthorize("hasAnyRole('QTHT','NVVP','BGD','NVKT','NVMD')") public ApiResponse<List<ChuyenBay>> list(@RequestParam(required=false) LocalDate day){return ApiResponse.success(service.list(day));}
 @GetMapping("/{id}") @PreAuthorize("hasAnyRole('QTHT','NVVP','BGD','NVKT','NVMD')") public ApiResponse<ChuyenBay> get(@PathVariable String id){return ApiResponse.success(service.get(id));}
 public record CreateRequest(@NotBlank @Pattern(regexp="[A-Za-z0-9]{3,12}") String soHieuChuyenBay,@NotBlank @Size(max=20) String maDuongBay,@NotNull LocalDate ngayBay,@NotNull Instant gioKhoiHanhDuKien,@NotNull Instant gioHaCanhDuKien){}
 @PostMapping @ResponseStatus(HttpStatus.CREATED) @PreAuthorize("hasAnyRole('QTHT','NVVP')") public ApiResponse<ChuyenBay> create(@Valid @RequestBody CreateRequest r){return ApiResponse.created("Tạo chuyến bay",service.create(r.soHieuChuyenBay(),r.maDuongBay(),r.ngayBay(),r.gioKhoiHanhDuKien(),r.gioHaCanhDuKien()));}
 public record CancelRequest(@NotBlank @Size(max=300) String reason,@NotNull Long version){}
 @PatchMapping("/{id}/cancel") @PreAuthorize("hasAnyRole('QTHT','NVVP')") public ApiResponse<ChuyenBay> cancel(@PathVariable String id,@Valid @RequestBody CancelRequest r){return ApiResponse.success(service.cancel(id,r.reason(),r.version()));}
}
