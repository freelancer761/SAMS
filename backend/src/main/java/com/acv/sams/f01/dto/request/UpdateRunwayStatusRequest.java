/*
 * SAMS · Nhóm 8 · F01 · DTO yêu cầu cập nhật trạng thái đường băng, bắt buộc kèm lý do điều phối
 * Phân tích F01 — Bùi Trần Thanh Tùng
 * Thiết kế F01 — Nguyễn Duy Hoàng
 */
package com.acv.sams.f01.dto.request;

import com.acv.sams.f01.constant.RunwayStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record UpdateRunwayStatusRequest(
        @NotNull(message = "Trạng thái đường băng là bắt buộc")
        RunwayStatus trangThai,

        @NotBlank(message = "Lý do thay đổi trạng thái đường băng là bắt buộc")
        String lyDo,

        @NotNull(message = "Phiên bản version là bắt buộc để kiểm soát khóa lạc quan")
        Long version
) {}
