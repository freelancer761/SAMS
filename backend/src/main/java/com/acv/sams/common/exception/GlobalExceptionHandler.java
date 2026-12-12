/*
 * SAMS · Nhóm 8 · Bộ xử lý ngoại lệ toàn cục (@RestControllerAdvice) bắt và chuẩn hóa các lỗi 400, 403, 404, 409, 500
 * Kiến trúc và công nghệ — Nguyễn Anh Trường
 * Quy ước lập trình — Bùi Trần Thanh Tùng
 */
package com.acv.sams.common.exception;

import com.acv.sams.common.api.ErrorResponse;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.ArrayList;
import java.util.List;

@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ErrorResponse> handleBusinessException(BusinessException ex, HttpServletRequest request) {
        ErrorCode code = ex.getErrorCode();
        log.warn("Business exception occurred at path={}: [{}] {}", request.getRequestURI(), code.name(), ex.getMessage());
        return ResponseEntity.status(code.getHttpStatus())
                .body(ErrorResponse.of(code.getHttpStatus().value(), code.name(), ex.getMessage(), request.getRequestURI()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidationException(MethodArgumentNotValidException ex, HttpServletRequest request) {
        List<ErrorResponse.Detail> details = new ArrayList<>();
        for (FieldError fe : ex.getBindingResult().getFieldErrors()) {
            details.add(new ErrorResponse.Detail(fe.getField(), fe.getRejectedValue(), fe.getDefaultMessage()));
        }
        log.warn("Validation error on request path={}: {} fields rejected", request.getRequestURI(), details.size());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ErrorResponse.of(400, "VALIDATION_ERROR", "Dữ liệu yêu cầu không hợp lệ", request.getRequestURI(), details));
    }

    @ExceptionHandler(OptimisticLockingFailureException.class)
    public ResponseEntity<ErrorResponse> handleOptimisticLock(OptimisticLockingFailureException ex, HttpServletRequest request) {
        log.warn("Optimistic lock conflict on path={}", request.getRequestURI());
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(ErrorResponse.of(409, "OPTIMISTIC_LOCK_CONFLICT",
                        "Dữ liệu vừa được cập nhật bởi một người dùng khác, vui lòng tải lại trang", request.getRequestURI()));
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErrorResponse> handleAccessDenied(AccessDeniedException ex, HttpServletRequest request) {
        log.warn("Access denied on path={}", request.getRequestURI());
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(ErrorResponse.of(403, "ACCESS_DENIED", "Bạn không có quyền thực hiện thao tác này", request.getRequestURI()));
    }

    @ExceptionHandler(org.springframework.dao.DataIntegrityViolationException.class)
    public ResponseEntity<ErrorResponse> handleIntegrity(Exception ex, HttpServletRequest request) {
        return ResponseEntity.status(409).body(ErrorResponse.of(409,"DATA_CONFLICT","Dữ liệu trùng hoặc vi phạm ràng buộc",request.getRequestURI()));
    }
    @ExceptionHandler({org.springframework.http.converter.HttpMessageNotReadableException.class, org.springframework.web.method.annotation.MethodArgumentTypeMismatchException.class})
    public ResponseEntity<ErrorResponse> handleMalformed(Exception ex,HttpServletRequest request){return ResponseEntity.badRequest().body(ErrorResponse.of(400,"VALIDATION_ERROR","Dữ liệu không hợp lệ",request.getRequestURI()));}

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGeneralException(Exception ex, HttpServletRequest request) {
        log.error("Unhandled internal server error at path=" + request.getRequestURI(), ex);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ErrorResponse.of(500, "INTERNAL_SERVER_ERROR", "Đã xảy ra lỗi máy chủ nội bộ. Vui lòng liên hệ quản trị hệ thống.", request.getRequestURI()));
    }
}
