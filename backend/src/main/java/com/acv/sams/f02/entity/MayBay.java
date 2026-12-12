/*
 * SAMS · Nhóm 8 · F02 · Thực thể CSDL biểu diễn Tàu bay, quản lý số đăng ký, dòng máy bay và trạng thái kỹ thuật
 * Phân tích F02 — Bùi Trần Thanh Tùng
 * Thiết kế F02 — Nguyễn Duy Hoàng
 */
package com.acv.sams.f02.entity;

import com.acv.sams.common.entity.BaseAuditEntity;
import com.acv.sams.f02.constant.AircraftTechStatus;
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
@Table(name = "may_bay")
@Getter
@Setter
@NoArgsConstructor
public class MayBay extends BaseAuditEntity {

    @Id
    @Column(name = "ma_may_bay", length = 20, nullable = false)
    private String maMayBay;

    @Column(name = "ma_san_bay_hien_tai", length = 10)
    private String maSanBayHienTai;

    @Column(name = "so_hieu_dang_ky", length = 20, nullable = false)
    private String soHieuDangKy;

    @Column(name = "so_seri_msn", length = 50)
    private String soSeriMsn;

    @Column(name = "dong_may_bay", length = 50, nullable = false)
    private String dongMayBay;

    @Column(name = "nam_san_xuat")
    private Integer namSanXuat;

    @Column(name = "tong_so_ghe", nullable = false)
    private Integer tongSoGhe = 0;

    @Column(name = "tong_gio_bay_fh", precision = 10, scale = 2, nullable = false)
    private BigDecimal tongGioBayFh = BigDecimal.ZERO;

    @Column(name = "tong_chu_ky_fc", nullable = false)
    private Integer tongChuKyFc = 0;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai_ky_thuat", length = 30, nullable = false)
    private AircraftTechStatus trangThaiKyThuat = AircraftTechStatus.SAN_SANG;

    public void congDonGioBayVaChuKy(BigDecimal gioBay) {
        if (gioBay != null) {
            this.tongGioBayFh = this.tongGioBayFh.add(gioBay);
            this.tongChuKyFc += 1;
        }
    }

    public void capNhatTrangThaiKyThuat(AircraftTechStatus trangThai) {
        this.trangThaiKyThuat = trangThai;
    }

    public boolean sanSangKhaiThac() {
        return this.trangThaiKyThuat == AircraftTechStatus.SAN_SANG && !isArchived();
    }
}
