/*
 * SAMS · Nhóm 8 · F01 · DTO trả về thông tin chi tiết sân bay cho Client
 * Phân tích F01 — Bùi Trần Thanh Tùng
 * Thiết kế F01 — Nguyễn Duy Hoàng
 */
package com.acv.sams.f01.dto.response;

import com.acv.sams.f01.constant.AirportStatus;
import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record AirportResponse(
        String maSanBay,
        String maIATA,
        String tenSanBay,
        String thanhPho,
        String quocGia,
        String muiGio,
        AirportStatus trangThai,
        Long version
) {}
