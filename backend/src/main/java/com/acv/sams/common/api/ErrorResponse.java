/*
 * SAMS · Nhóm 8 · Cấu trúc dữ liệu phản hồi lỗi chi tiết tuân thủ chuẩn RFC 7807 và Mục 7.1 tài liệu Coding Convention
 * Kiến trúc và công nghệ — Nguyễn Anh Trường
 * Quy ước lập trình — Bùi Trần Thanh Tùng
 */
package com.acv.sams.common.api;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.Instant;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record ErrorResponse(
        int code,
        String errorCode,
        String message,
        Instant timestamp,
        String path,
        List<Detail> details
) {
    public record Detail(String field, Object rejectedValue, String reason) {}

    public static ErrorResponse of(int code, String errorCode, String message, String path) {
        return new ErrorResponse(code, errorCode, message, Instant.now(), path, null);
    }

    public static ErrorResponse of(int code, String errorCode, String message, String path, List<Detail> details) {
        return new ErrorResponse(code, errorCode, message, Instant.now(), path, details);
    }
}
