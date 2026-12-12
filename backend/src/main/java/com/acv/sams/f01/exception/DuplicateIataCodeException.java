/*
 * SAMS · Nhóm 8 · F01 · Ngoại lệ ném ra khi mã IATA sân bay bị trùng lặp trong cơ sở dữ liệu
 * Phân tích F01 — Bùi Trần Thanh Tùng
 * Thiết kế F01 — Nguyễn Duy Hoàng
 */
package com.acv.sams.f01.exception;

import com.acv.sams.common.exception.BusinessException;
import com.acv.sams.common.exception.ErrorCode;

public class DuplicateIataCodeException extends BusinessException {

    public DuplicateIataCodeException(String iataCode) {
        super(ErrorCode.DUPLICATE_IATA_CODE, String.format("Mã cảng hàng không IATA '%s' đã tồn tại trong hệ thống.", iataCode));
    }
}
