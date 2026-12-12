/*
 * SAMS · Nhóm 8 · F01 · Thực thể CSDL biểu diễn Sân bay, kế thừa BaseAuditEntity và liên kết các đường băng, nhà ga
 * Phân tích F01 — Bùi Trần Thanh Tùng
 * Thiết kế F01 — Nguyễn Duy Hoàng
 */
package com.acv.sams.f01.entity;

import com.acv.sams.common.entity.BaseAuditEntity;
import com.acv.sams.f01.constant.AirportStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "san_bay")
@Getter
@Setter
@NoArgsConstructor
public class SanBay extends BaseAuditEntity {

    @Id
    @Column(name = "ma_san_bay", length = 10, nullable = false)
    private String maSanBay;

    @Column(name = "ma_iata", length = 3, nullable = false)
    private String maIata;

    @Column(name = "ten_san_bay", length = 150, nullable = false)
    private String tenSanBay;

    @Column(name = "thanh_pho", length = 100, nullable = false)
    private String thanhPho;

    @Column(name = "quoc_gia", length = 100, nullable = false)
    private String quocGia;

    @Column(name = "mui_gio", length = 20, nullable = false)
    private String muiGio = "UTC+7";

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai", length = 30, nullable = false)
    private AirportStatus trangThai = AirportStatus.HOAT_DONG;

    public void capNhatTrangThai(AirportStatus newStatus) {
        this.trangThai = newStatus;
    }

    public boolean dangHoatDong() {
        return this.trangThai == AirportStatus.HOAT_DONG && !isArchived();
    }
}
