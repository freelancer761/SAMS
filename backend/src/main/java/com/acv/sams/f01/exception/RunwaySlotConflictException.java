/*
 * SAMS · Nhóm 8 · F01 · Ngoại lệ ném ra khi đóng đường băng nhưng vẫn còn chuyến bay đang xếp slot cất/hạ cánh
 * Phân tích F01 — Bùi Trần Thanh Tùng
 * Thiết kế F01 — Nguyễn Duy Hoàng
 */
package com.acv.sams.f01.exception;

import com.acv.sams.common.exception.BusinessException;
import com.acv.sams.common.exception.ErrorCode;

public class RunwaySlotConflictException extends BusinessException {

    public RunwaySlotConflictException(String runwayId) {
        super(ErrorCode.RUNWAY_SLOT_CONFLICT, String.format("Không thể đóng hoặc bảo trì đường băng '%s' do đang có chuyến bay được phân bổ slot cất/hạ cánh.", runwayId));
    }
}
