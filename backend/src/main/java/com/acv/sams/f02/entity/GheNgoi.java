/*
 * SAMS · Nhóm 8 · F02 · Thực thể CSDL biểu diễn Ghế ngồi trên tàu bay, hỗ trợ khóa ghế và cấu hình hạng vé
 * Phân tích F02 — Bùi Trần Thanh Tùng
 * Thiết kế F02 — Nguyễn Duy Hoàng
 */
package com.acv.sams.f02.entity;

import com.acv.sams.common.entity.BaseAuditEntity;
import com.acv.sams.f02.constant.SeatStatus;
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
@Table(name = "ghe_ngoi")
@Getter
@Setter
@NoArgsConstructor
public class GheNgoi extends BaseAuditEntity {

    @Id
    @Column(name = "ma_ghe", length = 20, nullable = false)
    private String maGhe;

    @Column(name = "ma_may_bay", length = 20, nullable = false)
    private String maMayBay;

    @Column(name = "so_ghe", length = 10, nullable = false)
    private String soGhe;

    @Column(name = "hang_khoang", length = 30, nullable = false)
    private String hangKhoang;

    @Column(name = "cua_thoat_hiem", nullable = false)
    private Boolean cuaThoatHiem = false;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai", length = 20, nullable = false)
    private SeatStatus trangThai = SeatStatus.HOAT_DONG;

    public void khoaKyThuat() {
        this.trangThai = SeatStatus.KHOA_KY_THUAT;
    }

    public void moKhoaGhe() {
        this.trangThai = SeatStatus.HOAT_DONG;
    }

    public boolean coTheDatCho() {
        return this.trangThai == SeatStatus.HOAT_DONG && !isArchived();
    }
}
