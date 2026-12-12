/*
 * SAMS · Nhóm 8 · F02 · API quản lý máy bay
 * Phân tích F02 — Bùi Trần Thanh Tùng
 * Thiết kế F02 — Nguyễn Duy Hoàng
 */
package com.acv.sams.f02.controller;
import com.acv.sams.common.api.ApiResponse;
import com.acv.sams.f02.constant.AircraftTechStatus;
import com.acv.sams.f02.entity.*;
import com.acv.sams.f02.service.AircraftService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@RequestMapping("/api/v1/f02/aircrafts")
public class AircraftController {
 private final AircraftService service;
 public AircraftController(AircraftService service){this.service=service;}
 @GetMapping @PreAuthorize("hasAnyRole('QTHT','NVKT','NVVP','BGD')") public ApiResponse<List<MayBay>> list(){return ApiResponse.success(service.list());}
 @GetMapping("/{id}") @PreAuthorize("hasAnyRole('QTHT','NVKT','NVVP','BGD')") public ApiResponse<MayBay> detail(@PathVariable String id){return ApiResponse.success(service.get(id));}
 @GetMapping("/{id}/seats") @PreAuthorize("hasAnyRole('QTHT','NVKT','NVVP')") public ApiResponse<List<GheNgoi>> seats(@PathVariable String id){return ApiResponse.success(service.seats(id));}
 public record StatusRequest(@NotNull AircraftTechStatus status,@Size(max=300) String reason,@NotNull Long version){}
 @PatchMapping("/{id}/status") @PreAuthorize("hasAnyRole('QTHT','NVKT')") public ApiResponse<MayBay> status(@PathVariable String id,@Valid @RequestBody StatusRequest r){return ApiResponse.success(service.status(id,r.status(),r.reason(),r.version()));}
}
