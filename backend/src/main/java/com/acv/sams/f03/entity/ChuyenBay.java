/*
 * SAMS · Nhóm 8 · F03 · Thực thể CSDL biểu diễn Chuyến bay, lưu trữ lịch trình STD/STA, giờ thực tế ATOT/ALDT và phân bổ tài nguyên
 * Phân tích F03 — Bùi Trần Thanh Tùng
 * Thiết kế F03 — Nguyễn Anh Trường
 * Lập trình backend F03 — Hoàng Phúc Vũ Trụ
 * Rà soát mã nguồn F03 — Vũ Hải Dương
 */
package com.acv.sams.f03.entity;

import com.acv.sams.common.entity.BaseAuditEntity;
import com.acv.sams.f03.constant.FlightStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "chuyen_bay")
@Getter
@Setter
@NoArgsConstructor
public class ChuyenBay extends BaseAuditEntity {

    @Id
    @Column(name = "ma_chuyen_bay", length = 20, nullable = false)
    private String maChuyenBay;

    @Column(name = "ma_duong_bay", length = 20, nullable = false)
    private String maDuongBay;

    @Column(name = "ma_may_bay", length = 20)
    private String maMayBay;

    @Column(name = "ma_cong_di", length = 20)
    private String maCongDi;

    @Column(name = "ma_bai_do", length = 20)
    private String maBaiDo;

    @Column(name = "so_hieu_chuyen_bay", length = 20, nullable = false)
    private String soHieuChuyenBay;

    @Column(name = "ngay_bay", nullable = false)
    private LocalDate ngayBay;

    @Column(name = "gio_khoi_hanh_du_kien", nullable = false)
    private Instant gioKhoiHanhDuKien;

    @Column(name = "gio_ha_canh_du_kien", nullable = false)
    private Instant gioHaCanhDuKien;

    @Column(name = "gio_cat_canh_thuc_te")
    private Instant gioCatCanhThucTe;

    @Column(name = "gio_ha_canh_thuc_te")
    private Instant gioHaCanhThucTe;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai", length = 30, nullable = false)
    private FlightStatus trangThai = FlightStatus.DA_LEN_LICH;

    @Column(name = "ma_nguyen_nhan_tre", length = 20)
    private String maNguyenNhanTre;

    public void phanBoTaiNguyen(String maMayBay, String maCongDi, String maBaiDo) {
        this.maMayBay = maMayBay;
        this.maCongDi = maCongDi;
        this.maBaiDo = maBaiDo;
        this.trangThai = FlightStatus.SAN_SANG_KHAI_THAC;
    }

    public void capNhatThoiGianThucTe(Instant atd, Instant ata) {
        if (atd != null) {
            this.gioCatCanhThucTe = atd;
            this.trangThai = FlightStatus.DANG_BAY;
        }
        if (ata != null) {
            this.gioHaCanhThucTe = ata;
            this.trangThai = FlightStatus.DA_HA_CANH;
        }
    }

    public void hoanHoacHuyChuyen(FlightStatus status, String maIataReason) {
        this.trangThai = status;
        this.maNguyenNhanTre = maIataReason;
    }
}
