/*
 * SAMS · Nhóm 8 · F01 · Thực thể CSDL biểu diễn Đường băng, cấu hình kích thước và mã sải cánh ICAO
 * Phân tích F01 — Bùi Trần Thanh Tùng
 * Thiết kế F01 — Nguyễn Duy Hoàng
 */
package com.acv.sams.f01.entity;

import com.acv.sams.common.entity.BaseAuditEntity;
import com.acv.sams.f01.constant.RunwayStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "duong_bang")
@Getter
@Setter
@NoArgsConstructor
public class DuongBang extends BaseAuditEntity {

    @Id
    @Column(name = "ma_duong_bang", length = 20, nullable = false)
    private String maDuongBang;

    @Column(name = "ma_san_bay", length = 10, nullable = false)
    private String maSanBay;

    @Column(name = "ky_hieu", length = 20, nullable = false)
    private String kyHieu;

    @Column(name = "chieu_dai_m", precision = 8, scale = 2, nullable = false)
    private BigDecimal chieuDaiM;

    @Column(name = "chieu_rong_m", precision = 6, scale = 2, nullable = false)
    private BigDecimal chieuRongM;

    @Column(name = "nang_luc_slot_gio")
    private Integer nangLucSlotGio;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai", length = 30, nullable = false)
    private RunwayStatus trangThai = RunwayStatus.MO_CUA;

    public void moCua() {
        this.trangThai = RunwayStatus.MO_CUA;
    }

    public void chuyenBaoTri() {
        this.trangThai = RunwayStatus.BAO_TRI;
    }

    public boolean coTheCatHaCanh() {
        return this.trangThai == RunwayStatus.MO_CUA && !isArchived();
    }
}
