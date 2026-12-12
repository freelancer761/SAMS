/*
 * SAMS · Nhóm 8 · Enum định nghĩa tập trung các mã lỗi nghiệp vụ chuẩn và thông điệp tương ứng
 * Kiến trúc và công nghệ — Nguyễn Anh Trường
 * Quy ước lập trình — Bùi Trần Thanh Tùng
 */
package com.acv.sams.common.exception;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@Getter
@RequiredArgsConstructor
public enum ErrorCode {
    VALIDATION_ERROR(HttpStatus.BAD_REQUEST, "Dữ liệu đầu vào không hợp lệ"),
    SAME_ORIGIN_DESTINATION(HttpStatus.BAD_REQUEST, "Sân bay khởi hành và sân bay đến không được trùng nhau"),
    UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "Chưa xác thực hoặc phiên đăng nhập hết hạn"),
    ACCESS_DENIED(HttpStatus.FORBIDDEN, "Không có quyền thực hiện thao tác này"),
    RESOURCE_NOT_FOUND(HttpStatus.NOT_FOUND, "Không tìm thấy tài nguyên yêu cầu"),
    DUPLICATE_IATA_CODE(HttpStatus.CONFLICT, "Mã sân bay IATA đã tồn tại trong hệ thống"),
    DUPLICATE_ROUTE(HttpStatus.CONFLICT, "Tuyến đường bay giữa 2 cảng hàng không đã tồn tại"),
    DUPLICATE_FLIGHT_NUMBER(HttpStatus.CONFLICT, "Số hiệu chuyến bay đã tồn tại trong ngày"),
    RUNWAY_SLOT_CONFLICT(HttpStatus.CONFLICT, "Xung đột lịch bay cất/hạ cánh khi thay đổi trạng thái đường băng"),
    GATE_IN_USE(HttpStatus.CONFLICT, "Cổng khởi hành đang phục vụ chuyến bay hoặc vi phạm giãn cách an toàn"),
    OPTIMISTIC_LOCK_CONFLICT(HttpStatus.CONFLICT, "Dữ liệu vừa được cập nhật bởi một người dùng khác, vui lòng tải lại"),
    WINGSPAN_INCOMPATIBLE(HttpStatus.BAD_REQUEST, "Sải cánh máy bay vượt quá kích thước tiếp nhận của cổng/bãi đỗ"),
    INACTIVE_AIRPORT(HttpStatus.UNPROCESSABLE_ENTITY, "Cảng hàng không đang tạm ngưng hoạt động"),
    INVALID_STATUS_TRANSITION(HttpStatus.UNPROCESSABLE_ENTITY, "Chuyển đổi trạng thái nghiệp vụ không hợp lệ"),
    TECHNICAL_RELEASE_BLOCKED(HttpStatus.UNPROCESSABLE_ENTITY, "Tàu bay chưa có chứng chỉ CRS phê duyệt đủ điều kiện bay"),
    RESOURCE_LOCKED(HttpStatus.LOCKED, "Tài nguyên đang được thao tác bởi điều phối viên khác (Redlock)"),
    INTERNAL_SERVER_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "Lỗi máy chủ nội bộ"),
    DEPENDENCY_UNAVAILABLE(HttpStatus.SERVICE_UNAVAILABLE, "Dịch vụ phụ thuộc liên module tạm thời không phản hồi");

    private final HttpStatus httpStatus;
    private final String defaultMessage;
}
