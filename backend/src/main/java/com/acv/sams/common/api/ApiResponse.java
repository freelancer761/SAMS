/*
 * SAMS · Nhóm 8 · Lớp bao đóng dữ liệu phản hồi API thành công chuẩn toàn hệ thống SAMS
 * Kiến trúc và công nghệ — Nguyễn Anh Trường
 * Quy ước lập trình — Bùi Trần Thanh Tùng
 */
package com.acv.sams.common.api;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.Instant;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record ApiResponse<T>(
        int code,
        String message,
        T data,
        Instant timestamp
) {
    public static <T> ApiResponse<T> success(T data) {
        return new ApiResponse<>(200, "Xử lý thành công", data, Instant.now());
    }

    public static <T> ApiResponse<T> success(int code, String message, T data) {
        return new ApiResponse<>(code, message, data, Instant.now());
    }

    public static <T> ApiResponse<T> created(String message, T data) {
        return new ApiResponse<>(201, message, data, Instant.now());
    }
}
