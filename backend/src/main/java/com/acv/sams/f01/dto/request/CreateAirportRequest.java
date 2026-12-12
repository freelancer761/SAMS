/*
 * SAMS · Nhóm 8 · F01 · DTO tiếp nhận dữ liệu tạo mới sân bay kèm các chú thích xác thực @NotBlank, @Pattern
 * Phân tích F01 — Bùi Trần Thanh Tùng
 * Thiết kế F01 — Nguyễn Duy Hoàng
 */
package com.acv.sams.f01.dto.request;

import com.acv.sams.f01.constant.AirportStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateAirportRequest(
        @NotBlank(message = "Mã sân bay không được để trống")
        @Size(max = 10, message = "Mã sân bay tối đa 10 ký tự")
        String maSanBay,

        @NotBlank(message = "Mã IATA không được để trống")
        @Pattern(regexp = "^[A-Z]{3}$", message = "Mã IATA phải gồm đúng 3 chữ cái in hoa (VD: HAN, SGN)")
        String maIATA,

        @NotBlank(message = "Tên sân bay không được để trống")
        @Size(max = 150, message = "Tên sân bay tối đa 150 ký tự")
        String tenSanBay,

        @NotBlank(message = "Thành phố không được để trống")
        String thanhPho,

        @NotBlank(message = "Quốc gia không được để trống")
        String quocGia,

        String muiGio,

        @NotNull(message = "Trạng thái sân bay là bắt buộc")
        AirportStatus trangThai
) {}
