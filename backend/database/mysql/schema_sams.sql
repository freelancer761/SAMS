-- SAMS · Phân công Nhóm 8
-- Thiết kế CSDL — Bùi Trần Thanh Tùng
-- Lập trình CSDL — Hoàng Phúc Vũ Trụ
-- Rà soát phần lập trình CSDL — Vũ Hải Dương

-- ============================================================================
-- HỆ THỐNG PHẦN MỀM QUẢN LÝ HÀNG KHÔNG THÔNG MINH (SAMS)
-- File: schema_sams.sql
-- Hệ quản trị CSDL: MySQL 8.0+ (InnoDB, utf8mb4)
-- Quy mô: 43 bảng | 59 khóa ngoại | 21 module (F01 - F21)
-- Chuẩn hóa: 3NF / BCNF - Sẵn sàng Reverse DDL vào Visual Paradigm
-- ============================================================================

-- SAMS v2: Khong tu dong xoa co so du lieu cu. Chi chay tren database moi.
CREATE DATABASE qldapm_sams
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE qldapm_sams;

SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================================
-- NHÓM 1: QUẢN TRỊ NGƯỜI DÙNG VÀ PHÂN QUYỀN (F21)
-- ============================================================================

CREATE TABLE vai_tro (
    ma_vai_tro      VARCHAR(20)  NOT NULL,
    ten_vai_tro     VARCHAR(100) NOT NULL,
    mo_ta           TEXT         NULL,
    created_at      DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by      VARCHAR(20)  NULL,
    updated_at      DATETIME(6)  NULL,
    version         BIGINT       NOT NULL DEFAULT 0,
    archived_at     DATETIME(6)  NULL,
    PRIMARY KEY (ma_vai_tro),
    CONSTRAINT uq_vai_tro_ten_vai_tro UNIQUE (ten_vai_tro)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE quyen_han (
    ma_quyen        VARCHAR(30)  NOT NULL,
    ten_quyen       VARCHAR(100) NOT NULL,
    ma_module       VARCHAR(10)  NOT NULL,
    created_at      DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by      VARCHAR(20)  NULL,
    updated_at      DATETIME(6)  NULL,
    version         BIGINT       NOT NULL DEFAULT 0,
    archived_at     DATETIME(6)  NULL,
    PRIMARY KEY (ma_quyen),
    INDEX ix_quyen_han_ma_module (ma_module)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE vai_tro_quyen_han (
    ma_vai_tro      VARCHAR(20)  NOT NULL,
    ma_quyen        VARCHAR(30)  NOT NULL,
    PRIMARY KEY (ma_vai_tro, ma_quyen),
    CONSTRAINT fk_vai_tro_quyen_han_ma_vai_tro FOREIGN KEY (ma_vai_tro)
        REFERENCES vai_tro (ma_vai_tro) ON DELETE CASCADE,
    CONSTRAINT fk_vai_tro_quyen_han_ma_quyen FOREIGN KEY (ma_quyen)
        REFERENCES quyen_han (ma_quyen) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE nguoi_dung (
    ma_nguoi_dung   VARCHAR(20)  NOT NULL,
    ma_vai_tro      VARCHAR(20)  NOT NULL,
    ten_dang_nhap   VARCHAR(50)  NOT NULL,
    mat_khau_hash   VARCHAR(255) NOT NULL,
    email           VARCHAR(100) NULL,
    so_dien_thoai   VARCHAR(20)  NULL,
    bat_mfa         BOOLEAN      NOT NULL DEFAULT 0,
    trang_thai      VARCHAR(20)  NOT NULL DEFAULT 'HOAT_DONG',
    ngay_tao        DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_at      DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by      VARCHAR(20)  NULL,
    updated_at      DATETIME(6)  NULL,
    version         BIGINT       NOT NULL DEFAULT 0,
    archived_at     DATETIME(6)  NULL,
    PRIMARY KEY (ma_nguoi_dung),
    CONSTRAINT uq_nguoi_dung_ten_dang_nhap UNIQUE (ten_dang_nhap),
    INDEX ix_nguoi_dung_ma_vai_tro (ma_vai_tro),
    CONSTRAINT fk_nguoi_dung_ma_vai_tro FOREIGN KEY (ma_vai_tro)
        REFERENCES vai_tro (ma_vai_tro) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE nhat_ky_he_thong (
    ma_nhat_ky      BIGINT       NOT NULL AUTO_INCREMENT,
    ma_nguoi_dung   VARCHAR(20)  NOT NULL,
    hanh_dong       VARCHAR(100) NOT NULL,
    bang_tac_dong   VARCHAR(50)  NOT NULL,
    du_lieu_cu      JSON         NULL,
    du_lieu_moi     JSON         NULL,
    thoi_gian       DATETIME(6)  NOT NULL,
    created_at      DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by      VARCHAR(20)  NULL,
    PRIMARY KEY (ma_nhat_ky),
    INDEX ix_nhat_ky_he_thong_ma_nguoi_dung (ma_nguoi_dung),
    INDEX ix_nhat_ky_he_thong_thoi_gian (thoi_gian),
    CONSTRAINT fk_nhat_ky_he_thong_ma_nguoi_dung FOREIGN KEY (ma_nguoi_dung)
        REFERENCES nguoi_dung (ma_nguoi_dung) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- NHÓM 2: QUẢN LÝ SÂN BAY, MÁY BAY VÀ LỊCH BAY (F01 - F03)
-- ============================================================================

CREATE TABLE san_bay (
    ma_san_bay      VARCHAR(10)  NOT NULL,
    ma_iata         VARCHAR(3)   NOT NULL,
    ten_san_bay     VARCHAR(150) NOT NULL,
    thanh_pho       VARCHAR(100) NOT NULL,
    quoc_gia        VARCHAR(100) NOT NULL,
    mui_gio         VARCHAR(20)  NOT NULL DEFAULT 'UTC+7',
    trang_thai      VARCHAR(30)  NOT NULL DEFAULT 'HOAT_DONG',
    created_at      DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by      VARCHAR(20)  NULL,
    updated_at      DATETIME(6)  NULL,
    version         BIGINT       NOT NULL DEFAULT 0,
    archived_at     DATETIME(6)  NULL,
    PRIMARY KEY (ma_san_bay),
    CONSTRAINT uq_san_bay_ma_iata UNIQUE (ma_iata)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE nha_ga (
    ma_nha_ga       VARCHAR(20)  NOT NULL,
    ma_san_bay      VARCHAR(10)  NOT NULL,
    ten_nha_ga      VARCHAR(100) NOT NULL,
    loai_nha_ga     VARCHAR(30)  NOT NULL,
    suc_chua        INT          NULL,
    created_at      DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by      VARCHAR(20)  NULL,
    updated_at      DATETIME(6)  NULL,
    version         BIGINT       NOT NULL DEFAULT 0,
    archived_at     DATETIME(6)  NULL,
    PRIMARY KEY (ma_nha_ga),
    INDEX ix_nha_ga_ma_san_bay (ma_san_bay),
    CONSTRAINT fk_nha_ga_ma_san_bay FOREIGN KEY (ma_san_bay)
        REFERENCES san_bay (ma_san_bay) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE duong_bang (
    ma_duong_bang     VARCHAR(20)  NOT NULL,
    ma_san_bay        VARCHAR(10)  NOT NULL,
    ky_hieu           VARCHAR(20)  NOT NULL,
    chieu_dai_m       DECIMAL(8,2) NOT NULL,
    chieu_rong_m      DECIMAL(6,2) NOT NULL,
    nang_luc_slot_gio INT          NULL,
    trang_thai        VARCHAR(30)  NOT NULL DEFAULT 'MO_CUA',
    created_at        DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by        VARCHAR(20)  NULL,
    updated_at        DATETIME(6)  NULL,
    version           BIGINT       NOT NULL DEFAULT 0,
    archived_at       DATETIME(6)  NULL,
    PRIMARY KEY (ma_duong_bang),
    INDEX ix_duong_bang_ma_san_bay (ma_san_bay),
    CONSTRAINT fk_duong_bang_ma_san_bay FOREIGN KEY (ma_san_bay)
        REFERENCES san_bay (ma_san_bay) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE cong_ra_may_bay (
    ma_cong         VARCHAR(20)  NOT NULL,
    ma_nha_ga       VARCHAR(20)  NOT NULL,
    ten_cong        VARCHAR(50)  NOT NULL,
    loai_cong       VARCHAR(30)  NOT NULL,
    trang_thai      VARCHAR(30)  NOT NULL DEFAULT 'TRONG',
    created_at      DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by      VARCHAR(20)  NULL,
    updated_at      DATETIME(6)  NULL,
    version         BIGINT       NOT NULL DEFAULT 0,
    archived_at     DATETIME(6)  NULL,
    PRIMARY KEY (ma_cong),
    INDEX ix_cong_ra_may_bay_ma_nha_ga (ma_nha_ga),
    CONSTRAINT fk_cong_ra_may_bay_ma_nha_ga FOREIGN KEY (ma_nha_ga)
        REFERENCES nha_ga (ma_nha_ga) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE bai_do (
    ma_bai_do        VARCHAR(20)  NOT NULL,
    ma_san_bay       VARCHAR(10)  NOT NULL,
    ma_code_sai_canh VARCHAR(10)  NOT NULL,
    trang_thai       VARCHAR(30)  NOT NULL DEFAULT 'TRONG',
    created_at       DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by       VARCHAR(20)  NULL,
    updated_at       DATETIME(6)  NULL,
    version          BIGINT       NOT NULL DEFAULT 0,
    archived_at      DATETIME(6)  NULL,
    PRIMARY KEY (ma_bai_do),
    INDEX ix_bai_do_ma_san_bay (ma_san_bay),
    CONSTRAINT fk_bai_do_ma_san_bay FOREIGN KEY (ma_san_bay)
        REFERENCES san_bay (ma_san_bay) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE duong_bay (
    ma_duong_bay      VARCHAR(20)  NOT NULL,
    ma_san_bay_di     VARCHAR(10)  NOT NULL,
    ma_san_bay_den    VARCHAR(10)  NOT NULL,
    khoang_cach_km    DECIMAL(8,2) NOT NULL,
    thoi_gian_bay_phut INT         NOT NULL,
    trang_thai        VARCHAR(30)  NOT NULL DEFAULT 'HOAT_DONG',
    created_at        DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by        VARCHAR(20)  NULL,
    updated_at        DATETIME(6)  NULL,
    version           BIGINT       NOT NULL DEFAULT 0,
    archived_at       DATETIME(6)  NULL,
    PRIMARY KEY (ma_duong_bay),
    INDEX ix_duong_bay_di_den (ma_san_bay_di, ma_san_bay_den),
    CONSTRAINT fk_duong_bay_ma_san_bay_di FOREIGN KEY (ma_san_bay_di)
        REFERENCES san_bay (ma_san_bay) ON DELETE RESTRICT,
    CONSTRAINT fk_duong_bay_ma_san_bay_den FOREIGN KEY (ma_san_bay_den)
        REFERENCES san_bay (ma_san_bay) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE may_bay (
    ma_may_bay           VARCHAR(20)   NOT NULL,
    ma_san_bay_hien_tai  VARCHAR(10)   NULL,
    so_hieu_dang_ky      VARCHAR(20)   NOT NULL,
    so_seri_msn          VARCHAR(50)   NULL,
    dong_may_bay         VARCHAR(50)   NOT NULL,
    nam_san_xuat         INT           NULL,
    tong_so_ghe          INT           NOT NULL DEFAULT 0,
    tong_gio_bay_fh      DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    tong_chu_ky_fc       INT           NOT NULL DEFAULT 0,
    trang_thai_ky_thuat  VARCHAR(30)   NOT NULL DEFAULT 'SAN_SANG',
    created_at           DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by           VARCHAR(20)   NULL,
    updated_at           DATETIME(6)   NULL,
    version              BIGINT        NOT NULL DEFAULT 0,
    archived_at          DATETIME(6)   NULL,
    PRIMARY KEY (ma_may_bay),
    CONSTRAINT uq_may_bay_so_hieu_dang_ky UNIQUE (so_hieu_dang_ky),
    INDEX ix_may_bay_ma_san_bay_hien_tai (ma_san_bay_hien_tai),
    CONSTRAINT fk_may_bay_ma_san_bay_hien_tai FOREIGN KEY (ma_san_bay_hien_tai)
        REFERENCES san_bay (ma_san_bay) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE ghe_ngoi (
    ma_ghe          VARCHAR(20)  NOT NULL,
    ma_may_bay      VARCHAR(20)  NOT NULL,
    so_ghe          VARCHAR(10)  NOT NULL,
    hang_khoang     VARCHAR(30)  NOT NULL,
    cua_thoat_hiem  BOOLEAN      NOT NULL DEFAULT 0,
    trang_thai      VARCHAR(20)  NOT NULL DEFAULT 'HOAT_DONG',
    created_at      DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by      VARCHAR(20)  NULL,
    updated_at      DATETIME(6)  NULL,
    version         BIGINT       NOT NULL DEFAULT 0,
    archived_at     DATETIME(6)  NULL,
    PRIMARY KEY (ma_ghe),
    INDEX ix_ghe_ngoi_ma_may_bay (ma_may_bay),
    CONSTRAINT fk_ghe_ngoi_ma_may_bay FOREIGN KEY (ma_may_bay)
        REFERENCES may_bay (ma_may_bay) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE chuyen_bay (
    ma_chuyen_bay          VARCHAR(20)  NOT NULL,
    ma_duong_bay           VARCHAR(20)  NOT NULL,
    ma_may_bay             VARCHAR(20)  NULL,
    ma_cong_di             VARCHAR(20)  NULL,
    ma_bai_do              VARCHAR(20)  NULL,
    so_hieu_chuyen_bay     VARCHAR(20)  NOT NULL,
    ngay_bay               DATE         NOT NULL,
    gio_khoi_hanh_du_kien  DATETIME(6)  NOT NULL,
    gio_ha_canh_du_kien    DATETIME(6)  NOT NULL,
    gio_cat_canh_thuc_te   DATETIME(6)  NULL,
    gio_ha_canh_thuc_te    DATETIME(6)  NULL,
    trang_thai             VARCHAR(30)  NOT NULL DEFAULT 'DA_LEN_LICH',
    ma_nguyen_nhan_tre     VARCHAR(20)  NULL,
    created_at             DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by             VARCHAR(20)  NULL,
    updated_at             DATETIME(6)  NULL,
    version                BIGINT       NOT NULL DEFAULT 0,
    archived_at            DATETIME(6)  NULL,
    PRIMARY KEY (ma_chuyen_bay),
    INDEX ix_chuyen_bay_ngay_so_hieu (ngay_bay, so_hieu_chuyen_bay),
    INDEX ix_chuyen_bay_trang_thai (trang_thai),
    CONSTRAINT fk_chuyen_bay_ma_duong_bay FOREIGN KEY (ma_duong_bay)
        REFERENCES duong_bay (ma_duong_bay) ON DELETE RESTRICT,
    CONSTRAINT fk_chuyen_bay_ma_may_bay FOREIGN KEY (ma_may_bay)
        REFERENCES may_bay (ma_may_bay) ON DELETE SET NULL,
    CONSTRAINT fk_chuyen_bay_ma_cong_di FOREIGN KEY (ma_cong_di)
        REFERENCES cong_ra_may_bay (ma_cong) ON DELETE SET NULL,
    CONSTRAINT fk_chuyen_bay_ma_bai_do FOREIGN KEY (ma_bai_do)
        REFERENCES bai_do (ma_bai_do) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- NHÓM 3: QUẢN LÝ NHÂN SỰ, TỔ BAY VÀ CỔNG NỘI BỘ (F04 - F06, F16)
-- ============================================================================

CREATE TABLE nhan_vien (
    ma_nhan_vien    VARCHAR(20)  NOT NULL,
    ma_nguoi_dung   VARCHAR(20)  NULL,
    ho_ten          VARCHAR(100) NOT NULL,
    loai_nhan_vien  VARCHAR(30)  NOT NULL,
    bo_phan         VARCHAR(100) NOT NULL,
    chuc_vu         VARCHAR(50)  NULL,
    trang_thai      VARCHAR(30)  NOT NULL DEFAULT 'DANG_LAM_VIEC',
    created_at      DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by      VARCHAR(20)  NULL,
    updated_at      DATETIME(6)  NULL,
    version         BIGINT       NOT NULL DEFAULT 0,
    archived_at     DATETIME(6)  NULL,
    PRIMARY KEY (ma_nhan_vien),
    INDEX ix_nhan_vien_loai_nhan_vien (loai_nhan_vien),
    CONSTRAINT fk_nhan_vien_ma_nguoi_dung FOREIGN KEY (ma_nguoi_dung)
        REFERENCES nguoi_dung (ma_nguoi_dung) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE chung_chi_nhan_vien (
    ma_chung_chi    VARCHAR(20)  NOT NULL,
    ma_nhan_vien    VARCHAR(20)  NOT NULL,
    ten_chung_chi   VARCHAR(150) NOT NULL,
    loai_chung_chi  VARCHAR(50)  NOT NULL,
    ngay_cap        DATE         NOT NULL,
    ngay_het_han    DATE         NULL,
    created_at      DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by      VARCHAR(20)  NULL,
    updated_at      DATETIME(6)  NULL,
    version         BIGINT       NOT NULL DEFAULT 0,
    archived_at     DATETIME(6)  NULL,
    PRIMARY KEY (ma_chung_chi),
    INDEX ix_chung_chi_ma_nhan_vien (ma_nhan_vien),
    INDEX ix_chung_chi_ngay_het_han (ngay_het_han),
    CONSTRAINT fk_chung_chi_nhan_vien_ma_nhan_vien FOREIGN KEY (ma_nhan_vien)
        REFERENCES nhan_vien (ma_nhan_vien) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE lich_ca_truc (
    ma_ca_truc          VARCHAR(20)  NOT NULL,
    ma_nhan_vien        VARCHAR(20)  NOT NULL,
    ma_chuyen_bay       VARCHAR(20)  NULL,
    ngay_truc           DATE         NOT NULL,
    khung_gio_ca        VARCHAR(50)  NOT NULL,
    khu_vuc_truc        VARCHAR(100) NULL,
    trang_thai_xac_nhan VARCHAR(30)  NOT NULL DEFAULT 'CHO_XAC_NHAN',
    gio_vao             DATETIME(6)  NULL,
    gio_ra              DATETIME(6)  NULL,
    created_at          DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by          VARCHAR(20)  NULL,
    updated_at          DATETIME(6)  NULL,
    version             BIGINT       NOT NULL DEFAULT 0,
    archived_at         DATETIME(6)  NULL,
    PRIMARY KEY (ma_ca_truc),
    INDEX ix_lich_ca_truc_ngay_nv (ngay_truc, ma_nhan_vien),
    CONSTRAINT fk_lich_ca_truc_ma_nhan_vien FOREIGN KEY (ma_nhan_vien)
        REFERENCES nhan_vien (ma_nhan_vien) ON DELETE CASCADE,
    CONSTRAINT fk_lich_ca_truc_ma_chuyen_bay FOREIGN KEY (ma_chuyen_bay)
        REFERENCES chuyen_bay (ma_chuyen_bay) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE phan_cong_to_bay (
    ma_phan_cong        VARCHAR(20)  NOT NULL,
    ma_chuyen_bay       VARCHAR(20)  NOT NULL,
    ma_nhan_vien        VARCHAR(20)  NOT NULL,
    vai_tro_chuyen_bay  VARCHAR(50)  NOT NULL,
    so_gio_nhiem_vu     DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    trang_thai_xac_nhan VARCHAR(30)  NOT NULL DEFAULT 'CHO_XAC_NHAN',
    created_at          DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by          VARCHAR(20)  NULL,
    updated_at          DATETIME(6)  NULL,
    version             BIGINT       NOT NULL DEFAULT 0,
    archived_at         DATETIME(6)  NULL,
    PRIMARY KEY (ma_phan_cong),
    INDEX ix_phan_cong_to_bay_chuyen_bay (ma_chuyen_bay),
    INDEX ix_phan_cong_to_bay_nhan_vien (ma_nhan_vien),
    CONSTRAINT fk_phan_cong_to_bay_ma_chuyen_bay FOREIGN KEY (ma_chuyen_bay)
        REFERENCES chuyen_bay (ma_chuyen_bay) ON DELETE CASCADE,
    CONSTRAINT fk_phan_cong_to_bay_ma_nhan_vien FOREIGN KEY (ma_nhan_vien)
        REFERENCES nhan_vien (ma_nhan_vien) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE thong_bao (
    ma_thong_bao    BIGINT       NOT NULL AUTO_INCREMENT,
    ma_nguoi_nhan   VARCHAR(20)  NOT NULL,
    tieu_de         VARCHAR(200) NOT NULL,
    noi_dung        TEXT         NOT NULL,
    loai_thong_bao  VARCHAR(50)  NOT NULL,
    thoi_gian_gui   DATETIME(6)  NOT NULL,
    da_doc          BOOLEAN      NOT NULL DEFAULT 0,
    created_at      DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by      VARCHAR(20)  NULL,
    PRIMARY KEY (ma_thong_bao),
    INDEX ix_thong_bao_nguoi_nhan (ma_nguoi_nhan, da_doc),
    CONSTRAINT fk_thong_bao_ma_nguoi_nhan FOREIGN KEY (ma_nguoi_nhan)
        REFERENCES nguoi_dung (ma_nguoi_dung) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- NHÓM 4: KHÁCH HÀNG, VÉ, THỦ TỤC BAY QR, HÀNH LÝ QR & CỔNG KH (F07 - F10, F15)
-- ============================================================================

CREATE TABLE khach_hang (
    ma_khach_hang     VARCHAR(20)  NOT NULL,
    ma_nguoi_dung     VARCHAR(20)  NULL,
    ho_ten            VARCHAR(100) NOT NULL,
    so_giay_to        VARCHAR(30)  NOT NULL,
    ngay_sinh         DATE         NULL,
    quoc_tich         VARCHAR(50)  NULL DEFAULT 'Việt Nam',
    hang_the_hoi_vien VARCHAR(30)  NOT NULL DEFAULT 'BAC',
    diem_dam_bay      INT          NOT NULL DEFAULT 0,
    yeu_cau_ho_tro    TEXT         NULL,
    created_at        DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by        VARCHAR(20)  NULL,
    updated_at        DATETIME(6)  NULL,
    version           BIGINT       NOT NULL DEFAULT 0,
    archived_at       DATETIME(6)  NULL,
    PRIMARY KEY (ma_khach_hang),
    INDEX ix_khach_hang_so_giay_to (so_giay_to),
    CONSTRAINT fk_khach_hang_ma_nguoi_dung FOREIGN KEY (ma_nguoi_dung)
        REFERENCES nguoi_dung (ma_nguoi_dung) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE khuyen_mai (
    ma_khuyen_mai   VARCHAR(20)  NOT NULL,
    ma_voucher      VARCHAR(30)  NOT NULL,
    ty_le_giam      DECIMAL(5,2) NOT NULL,
    ngay_bat_dau    DATE         NOT NULL,
    ngay_ket_thuc   DATE         NOT NULL,
    so_luot_con_lai INT          NOT NULL DEFAULT 0,
    created_at      DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by      VARCHAR(20)  NULL,
    updated_at      DATETIME(6)  NULL,
    version         BIGINT       NOT NULL DEFAULT 0,
    archived_at     DATETIME(6)  NULL,
    PRIMARY KEY (ma_khuyen_mai),
    CONSTRAINT uq_khuyen_mai_ma_voucher UNIQUE (ma_voucher)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE dat_cho (
    ma_dat_cho      VARCHAR(20)   NOT NULL,
    ma_khach_hang   VARCHAR(20)   NOT NULL,
    ma_khuyen_mai   VARCHAR(20)   NULL,
    ma_pnr          VARCHAR(10)   NOT NULL,
    ngay_dat        DATETIME(6)   NOT NULL,
    tong_tien       DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    trang_thai      VARCHAR(30)   NOT NULL DEFAULT 'GIU_CHO',
    created_at      DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by      VARCHAR(20)   NULL,
    updated_at      DATETIME(6)   NULL,
    version         BIGINT        NOT NULL DEFAULT 0,
    archived_at     DATETIME(6)   NULL,
    PRIMARY KEY (ma_dat_cho),
    CONSTRAINT uq_dat_cho_ma_pnr UNIQUE (ma_pnr),
    INDEX ix_dat_cho_ma_khach_hang (ma_khach_hang),
    CONSTRAINT fk_dat_cho_ma_khach_hang FOREIGN KEY (ma_khach_hang)
        REFERENCES khach_hang (ma_khach_hang) ON DELETE RESTRICT,
    CONSTRAINT fk_dat_cho_ma_khuyen_mai FOREIGN KEY (ma_khuyen_mai)
        REFERENCES khuyen_mai (ma_khuyen_mai) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE ve_may_bay (
    ma_ve           VARCHAR(20)   NOT NULL,
    ma_dat_cho      VARCHAR(20)   NOT NULL,
    ma_chuyen_bay   VARCHAR(20)   NOT NULL,
    ma_ghe          VARCHAR(20)   NULL,
    so_ve_dien_tu   VARCHAR(30)   NOT NULL,
    hang_ve         VARCHAR(30)   NOT NULL,
    gia_ve_co_ban   DECIMAL(15,2) NOT NULL,
    thue_va_phi     DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    ma_qr_ve        VARCHAR(255)  NULL,
    trang_thai_ve   VARCHAR(30)   NOT NULL DEFAULT 'DA_XUAT',
    created_at      DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by      VARCHAR(20)   NULL,
    updated_at      DATETIME(6)   NULL,
    version         BIGINT        NOT NULL DEFAULT 0,
    archived_at     DATETIME(6)   NULL,
    PRIMARY KEY (ma_ve),
    CONSTRAINT uq_ve_may_bay_so_ve_dien_tu UNIQUE (so_ve_dien_tu),
    INDEX ix_ve_may_bay_chuyen_bay (ma_chuyen_bay),
    CONSTRAINT fk_ve_may_bay_ma_dat_cho FOREIGN KEY (ma_dat_cho)
        REFERENCES dat_cho (ma_dat_cho) ON DELETE CASCADE,
    CONSTRAINT fk_ve_may_bay_ma_chuyen_bay FOREIGN KEY (ma_chuyen_bay)
        REFERENCES chuyen_bay (ma_chuyen_bay) ON DELETE RESTRICT,
    CONSTRAINT fk_ve_may_bay_ma_ghe FOREIGN KEY (ma_ghe)
        REFERENCES ghe_ngoi (ma_ghe) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE the_len_may_bay (
    ma_the                 VARCHAR(20)  NOT NULL,
    ma_ve                  VARCHAR(20)  NOT NULL,
    ma_qr_boarding         VARCHAR(255) NOT NULL,
    thoi_gian_check_in     DATETIME(6)  NOT NULL,
    thoi_gian_qua_cua      DATETIME(6)  NULL,
    trang_thai_len_may_bay VARCHAR(30)  NOT NULL DEFAULT 'DA_CHECK_IN',
    created_at             DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by             VARCHAR(20)  NULL,
    updated_at             DATETIME(6)  NULL,
    version                BIGINT       NOT NULL DEFAULT 0,
    archived_at            DATETIME(6)  NULL,
    PRIMARY KEY (ma_the),
    CONSTRAINT uq_the_len_may_bay_ma_ve UNIQUE (ma_ve),
    CONSTRAINT uq_the_len_may_bay_ma_qr_boarding UNIQUE (ma_qr_boarding),
    CONSTRAINT fk_the_len_may_bay_ma_ve FOREIGN KEY (ma_ve)
        REFERENCES ve_may_bay (ma_ve) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE hanh_ly (
    ma_hanh_ly          VARCHAR(20)   NOT NULL,
    ma_ve               VARCHAR(20)   NOT NULL,
    ma_the_qr_hanh_ly   VARCHAR(255)  NOT NULL,
    trong_luong_kg      DECIMAL(5,2)  NOT NULL,
    cuoc_qua_can        DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    trang_thai_hien_tai VARCHAR(50)   NOT NULL DEFAULT 'TIEP_NHAN',
    ma_ho_so_that_lac   VARCHAR(30)   NULL,
    created_at          DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by          VARCHAR(20)   NULL,
    updated_at          DATETIME(6)   NULL,
    version             BIGINT        NOT NULL DEFAULT 0,
    archived_at         DATETIME(6)   NULL,
    PRIMARY KEY (ma_hanh_ly),
    CONSTRAINT uq_hanh_ly_ma_the_qr_hanh_ly UNIQUE (ma_the_qr_hanh_ly),
    INDEX ix_hanh_ly_ma_ve (ma_ve),
    CONSTRAINT fk_hanh_ly_ma_ve FOREIGN KEY (ma_ve)
        REFERENCES ve_may_bay (ma_ve) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE lich_su_quet_hanh_ly (
    ma_lich_su_quet   BIGINT       NOT NULL AUTO_INCREMENT,
    ma_hanh_ly        VARCHAR(20)  NOT NULL,
    ma_nhan_vien_quet VARCHAR(20)  NULL,
    chang_quet        VARCHAR(50)  NOT NULL,
    vi_tri_quet       VARCHAR(100) NULL,
    thoi_gian_quet    DATETIME(6)  NOT NULL,
    created_at        DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by        VARCHAR(20)  NULL,
    PRIMARY KEY (ma_lich_su_quet),
    INDEX ix_lich_su_quet_ma_hanh_ly (ma_hanh_ly),
    CONSTRAINT fk_lich_su_quet_hanh_ly_ma_hanh_ly FOREIGN KEY (ma_hanh_ly)
        REFERENCES hanh_ly (ma_hanh_ly) ON DELETE CASCADE,
    CONSTRAINT fk_lich_su_quet_hanh_ly_ma_nhan_vien_quet FOREIGN KEY (ma_nhan_vien_quet)
        REFERENCES nhan_vien (ma_nhan_vien) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE phan_hoi_danh_gia (
    ma_phan_hoi      VARCHAR(20)  NOT NULL,
    ma_khach_hang    VARCHAR(20)  NOT NULL,
    ma_chuyen_bay    VARCHAR(20)  NOT NULL,
    diem_danh_gia    INT          NOT NULL,
    noi_dung         TEXT         NULL,
    ngay_gui         DATETIME(6)  NOT NULL,
    trang_thai_xu_ly VARCHAR(30)  NOT NULL DEFAULT 'MOI',
    created_at       DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by       VARCHAR(20)  NULL,
    updated_at       DATETIME(6)  NULL,
    version          BIGINT       NOT NULL DEFAULT 0,
    archived_at      DATETIME(6)  NULL,
    PRIMARY KEY (ma_phan_hoi),
    INDEX ix_phan_hoi_chuyen_bay (ma_chuyen_bay),
    CONSTRAINT fk_phan_hoi_danh_gia_ma_khach_hang FOREIGN KEY (ma_khach_hang)
        REFERENCES khach_hang (ma_khach_hang) ON DELETE CASCADE,
    CONSTRAINT fk_phan_hoi_danh_gia_ma_chuyen_bay FOREIGN KEY (ma_chuyen_bay)
        REFERENCES chuyen_bay (ma_chuyen_bay) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- NHÓM 5: DỊCH VỤ MẶT ĐẤT, BẢO TRÌ BẢO DƯỠNG VÀ SỰ CỐ (F11 - F13)
-- ============================================================================

CREATE TABLE thiet_bi_mat_dat (
    ma_thiet_bi         VARCHAR(20)  NOT NULL,
    ma_san_bay          VARCHAR(10)  NOT NULL,
    ten_thiet_bi        VARCHAR(100) NOT NULL,
    loai_thiet_bi       VARCHAR(50)  NOT NULL,
    trang_thai_ky_thuat VARCHAR(30)  NOT NULL DEFAULT 'SAN_SANG',
    created_at          DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by          VARCHAR(20)  NULL,
    updated_at          DATETIME(6)  NULL,
    version             BIGINT       NOT NULL DEFAULT 0,
    archived_at         DATETIME(6)  NULL,
    PRIMARY KEY (ma_thiet_bi),
    INDEX ix_thiet_bi_mat_dat_san_bay (ma_san_bay),
    CONSTRAINT fk_thiet_bi_mat_dat_ma_san_bay FOREIGN KEY (ma_san_bay)
        REFERENCES san_bay (ma_san_bay) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tac_vu_mat_dat (
    ma_tac_vu          VARCHAR(20)  NOT NULL,
    ma_chuyen_bay      VARCHAR(20)  NOT NULL,
    ma_thiet_bi        VARCHAR(20)  NULL,
    ma_nhan_vien       VARCHAR(20)  NULL,
    loai_dich_vu       VARCHAR(50)  NOT NULL,
    thoi_gian_bat_dau  DATETIME(6)  NULL,
    thoi_gian_ket_thuc DATETIME(6)  NULL,
    dinh_muc_phut      INT          NOT NULL DEFAULT 15,
    trang_thai         VARCHAR(30)  NOT NULL DEFAULT 'CHUA_BAT_DAU',
    created_at         DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by         VARCHAR(20)  NULL,
    updated_at         DATETIME(6)  NULL,
    version            BIGINT       NOT NULL DEFAULT 0,
    archived_at        DATETIME(6)  NULL,
    PRIMARY KEY (ma_tac_vu),
    INDEX ix_tac_vu_mat_dat_chuyen_bay (ma_chuyen_bay),
    CONSTRAINT fk_tac_vu_mat_dat_ma_chuyen_bay FOREIGN KEY (ma_chuyen_bay)
        REFERENCES chuyen_bay (ma_chuyen_bay) ON DELETE CASCADE,
    CONSTRAINT fk_tac_vu_mat_dat_ma_thiet_bi FOREIGN KEY (ma_thiet_bi)
        REFERENCES thiet_bi_mat_dat (ma_thiet_bi) ON DELETE SET NULL,
    CONSTRAINT fk_tac_vu_mat_dat_ma_nhan_vien FOREIGN KEY (ma_nhan_vien)
        REFERENCES nhan_vien (ma_nhan_vien) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE lich_bao_duong (
    ma_lich_bao_duong  VARCHAR(20)   NOT NULL,
    ma_may_bay         VARCHAR(20)   NOT NULL,
    cap_bao_duong      VARCHAR(30)   NOT NULL,
    nguong_gio_bay_fh  DECIMAL(10,2) NULL,
    nguong_chu_ky_fc   INT           NULL,
    ngay_du_kien       DATE          NOT NULL,
    trang_thai         VARCHAR(30)   NOT NULL DEFAULT 'LEN_KE_HOACH',
    created_at         DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by         VARCHAR(20)   NULL,
    updated_at         DATETIME(6)   NULL,
    version            BIGINT        NOT NULL DEFAULT 0,
    archived_at        DATETIME(6)   NULL,
    PRIMARY KEY (ma_lich_bao_duong),
    INDEX ix_lich_bao_duong_may_bay (ma_may_bay),
    CONSTRAINT fk_lich_bao_duong_ma_may_bay FOREIGN KEY (ma_may_bay)
        REFERENCES may_bay (ma_may_bay) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE phieu_bao_duong (
    ma_phieu           VARCHAR(20)  NOT NULL,
    ma_lich_bao_duong  VARCHAR(20)  NOT NULL,
    ma_ky_su_phu_trach VARCHAR(20)  NOT NULL,
    ngay_bat_dau       DATETIME(6)  NULL,
    ngay_hoan_thanh    DATETIME(6)  NULL,
    noi_dung_techlog   TEXT         NULL,
    da_ky_crs          BOOLEAN      NOT NULL DEFAULT 0,
    trang_thai         VARCHAR(30)  NOT NULL DEFAULT 'MO',
    created_at         DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by         VARCHAR(20)  NULL,
    updated_at         DATETIME(6)  NULL,
    version            BIGINT       NOT NULL DEFAULT 0,
    archived_at        DATETIME(6)  NULL,
    PRIMARY KEY (ma_phieu),
    INDEX ix_phieu_bao_duong_lich (ma_lich_bao_duong),
    CONSTRAINT fk_phieu_bao_duong_ma_lich_bao_duong FOREIGN KEY (ma_lich_bao_duong)
        REFERENCES lich_bao_duong (ma_lich_bao_duong) ON DELETE CASCADE,
    CONSTRAINT fk_phieu_bao_duong_ma_ky_su_phu_trach FOREIGN KEY (ma_ky_su_phu_trach)
        REFERENCES nhan_vien (ma_nhan_vien) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE vat_tu_phu_tung (
    ma_vat_tu          VARCHAR(20)   NOT NULL,
    ten_vat_tu         VARCHAR(150)  NOT NULL,
    so_lo_seri         VARCHAR(50)   NULL,
    so_luong_ton       INT           NOT NULL DEFAULT 0,
    ton_kho_toi_thieu  INT           NOT NULL DEFAULT 0,
    don_gia            DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    han_su_dung        DATE          NULL,
    created_at         DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by         VARCHAR(20)   NULL,
    updated_at         DATETIME(6)   NULL,
    version            BIGINT        NOT NULL DEFAULT 0,
    archived_at        DATETIME(6)   NULL,
    PRIMARY KEY (ma_vat_tu)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE chi_tiet_vat_tu_bao_duong (
    ma_chi_tiet      BIGINT        NOT NULL AUTO_INCREMENT,
    ma_phieu         VARCHAR(20)   NOT NULL,
    ma_vat_tu        VARCHAR(20)   NOT NULL,
    so_luong_su_dung INT           NOT NULL,
    thanh_tien       DECIMAL(15,2) NOT NULL,
    created_at       DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by       VARCHAR(20)   NULL,
    PRIMARY KEY (ma_chi_tiet),
    INDEX ix_chi_tiet_vt_ma_phieu (ma_phieu),
    CONSTRAINT fk_chi_tiet_vat_tu_bao_duong_ma_phieu FOREIGN KEY (ma_phieu)
        REFERENCES phieu_bao_duong (ma_phieu) ON DELETE CASCADE,
    CONSTRAINT fk_chi_tiet_vat_tu_bao_duong_ma_vat_tu FOREIGN KEY (ma_vat_tu)
        REFERENCES vat_tu_phu_tung (ma_vat_tu) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE su_co (
    ma_su_co            VARCHAR(20)  NOT NULL,
    ma_chuyen_bay       VARCHAR(20)  NULL,
    ma_may_bay          VARCHAR(20)  NULL,
    ma_nguoi_bao_cao    VARCHAR(20)  NOT NULL,
    ma_nguoi_xu_ly      VARCHAR(20)  NULL,
    loai_su_co          VARCHAR(50)  NOT NULL,
    muc_do_nghiem_trong VARCHAR(30)  NOT NULL,
    vi_tri              VARCHAR(100) NULL,
    mo_ta               TEXT         NOT NULL,
    anh_minh_chung      VARCHAR(255) NULL,
    thoi_gian_bao_cao   DATETIME(6)  NOT NULL,
    ket_qua_khac_phuc   TEXT         NULL,
    trang_thai          VARCHAR(30)  NOT NULL DEFAULT 'MOI_TIEP_NHAN',
    created_at          DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by          VARCHAR(20)  NULL,
    updated_at          DATETIME(6)  NULL,
    version             BIGINT       NOT NULL DEFAULT 0,
    archived_at         DATETIME(6)  NULL,
    PRIMARY KEY (ma_su_co),
    INDEX ix_su_co_trang_thai (trang_thai, muc_do_nghiem_trong),
    CONSTRAINT fk_su_co_ma_chuyen_bay FOREIGN KEY (ma_chuyen_bay)
        REFERENCES chuyen_bay (ma_chuyen_bay) ON DELETE SET NULL,
    CONSTRAINT fk_su_co_ma_may_bay FOREIGN KEY (ma_may_bay)
        REFERENCES may_bay (ma_may_bay) ON DELETE SET NULL,
    CONSTRAINT fk_su_co_ma_nguoi_bao_cao FOREIGN KEY (ma_nguoi_bao_cao)
        REFERENCES nhan_vien (ma_nhan_vien) ON DELETE RESTRICT,
    CONSTRAINT fk_su_co_ma_nguoi_xu_ly FOREIGN KEY (ma_nguoi_xu_ly)
        REFERENCES nhan_vien (ma_nhan_vien) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- NHÓM 6: QUẢN LÝ TÀI CHÍNH DOANH THU (F14)
-- ============================================================================

CREATE TABLE giao_dich_thanh_toan (
    ma_giao_dich        VARCHAR(30)   NOT NULL,
    ma_dat_cho          VARCHAR(20)   NOT NULL,
    ma_giao_dich_cong_tt VARCHAR(100) NULL,
    kenh_thanh_toan     VARCHAR(50)   NOT NULL,
    so_tien             DECIMAL(15,2) NOT NULL,
    thoi_gian_giao_dich DATETIME(6)   NOT NULL,
    trang_thai_doi_soat VARCHAR(30)   NOT NULL DEFAULT 'CHUA_DOI_SOAT',
    created_at          DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by          VARCHAR(20)   NULL,
    updated_at          DATETIME(6)   NULL,
    version             BIGINT        NOT NULL DEFAULT 0,
    archived_at         DATETIME(6)   NULL,
    PRIMARY KEY (ma_giao_dich),
    INDEX ix_gd_tt_dat_cho (ma_dat_cho),
    INDEX ix_gd_tt_doi_soat (trang_thai_doi_soat),
    CONSTRAINT fk_giao_dich_thanh_toan_ma_dat_cho FOREIGN KEY (ma_dat_cho)
        REFERENCES dat_cho (ma_dat_cho) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE hoa_don_dien_tu (
    ma_hoa_don          VARCHAR(20)   NOT NULL,
    ma_dat_cho          VARCHAR(20)   NOT NULL,
    so_hoa_don          VARCHAR(30)   NOT NULL,
    ma_so_thue          VARCHAR(30)   NULL,
    ten_don_vi          VARCHAR(150)  NULL,
    tong_tien_truoc_thue DECIMAL(15,2) NOT NULL,
    tien_thue_vat       DECIMAL(15,2) NOT NULL,
    ngay_phat_hanh      DATETIME(6)   NOT NULL,
    created_at          DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by          VARCHAR(20)   NULL,
    updated_at          DATETIME(6)   NULL,
    version             BIGINT        NOT NULL DEFAULT 0,
    archived_at         DATETIME(6)   NULL,
    PRIMARY KEY (ma_hoa_don),
    CONSTRAINT uq_hoa_don_dien_tu_so_hoa_don UNIQUE (so_hoa_don),
    CONSTRAINT fk_hoa_don_dien_tu_ma_dat_cho FOREIGN KEY (ma_dat_cho)
        REFERENCES dat_cho (ma_dat_cho) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE chi_phi_khai_thac (
    ma_chi_phi         VARCHAR(20)   NOT NULL,
    ma_chuyen_bay      VARCHAR(20)   NULL,
    ma_phieu_bao_duong VARCHAR(20)   NULL,
    loai_chi_phi       VARCHAR(50)   NOT NULL,
    so_tien            DECIMAL(15,2) NOT NULL,
    ngay_ghi_nhan      DATE          NOT NULL,
    mo_ta              TEXT          NULL,
    created_at         DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by         VARCHAR(20)   NULL,
    updated_at         DATETIME(6)   NULL,
    version            BIGINT        NOT NULL DEFAULT 0,
    archived_at        DATETIME(6)   NULL,
    PRIMARY KEY (ma_chi_phi),
    INDEX ix_chi_phi_ngay_loai (ngay_ghi_nhan, loai_chi_phi),
    CONSTRAINT fk_chi_phi_khai_thac_ma_chuyen_bay FOREIGN KEY (ma_chuyen_bay)
        REFERENCES chuyen_bay (ma_chuyen_bay) ON DELETE SET NULL,
    CONSTRAINT fk_chi_phi_khai_thac_ma_phieu_bao_duong FOREIGN KEY (ma_phieu_bao_duong)
        REFERENCES phieu_bao_duong (ma_phieu) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE cong_no_doi_tac (
    ma_cong_no      VARCHAR(20)   NOT NULL,
    ten_doi_tac     VARCHAR(150)  NOT NULL,
    loai_cong_no    VARCHAR(30)   NOT NULL,
    so_tien_no      DECIMAL(15,2) NOT NULL,
    han_thanh_toan  DATE          NOT NULL,
    trang_thai      VARCHAR(30)   NOT NULL DEFAULT 'CHUA_THANH_TOAN',
    created_at      DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by      VARCHAR(20)   NULL,
    updated_at      DATETIME(6)   NULL,
    version         BIGINT        NOT NULL DEFAULT 0,
    archived_at     DATETIME(6)   NULL,
    PRIMARY KEY (ma_cong_no),
    INDEX ix_cong_no_han_tt (han_thanh_toan, trang_thai)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE chot_ca_thu_ngan (
    ma_chot_ca         VARCHAR(20)   NOT NULL,
    ma_nhan_vien       VARCHAR(20)   NOT NULL,
    ngay_chot_ca       DATE          NOT NULL,
    tong_tien_mat      DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    tong_chuyen_khoan  DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    trang_thai_khoa_so VARCHAR(30)   NOT NULL DEFAULT 'CHO_DUYET',
    created_at         DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by         VARCHAR(20)   NULL,
    updated_at         DATETIME(6)   NULL,
    version            BIGINT        NOT NULL DEFAULT 0,
    archived_at        DATETIME(6)   NULL,
    PRIMARY KEY (ma_chot_ca),
    INDEX ix_chot_ca_ngay (ngay_chot_ca),
    CONSTRAINT fk_chot_ca_thu_ngan_ma_nhan_vien FOREIGN KEY (ma_nhan_vien)
        REFERENCES nhan_vien (ma_nhan_vien) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- NHÓM 7: TÍCH HỢP IOT, PHÂN TÍCH AI, THỐNG KÊ & BÁO CÁO (F17 - F20)
-- ============================================================================

CREATE TABLE thiet_bi_iot (
    ma_thiet_bi_iot      VARCHAR(20)   NOT NULL,
    ma_san_bay           VARCHAR(10)   NULL,
    ma_may_bay           VARCHAR(20)   NULL,
    loai_cam_bien        VARCHAR(50)   NOT NULL,
    nguong_canh_bao_vang DECIMAL(10,2) NULL,
    nguong_canh_bao_do   DECIMAL(10,2) NULL,
    trang_thai_ket_noi   VARCHAR(30)   NOT NULL DEFAULT 'TRUC_TUYEN',
    created_at           DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by           VARCHAR(20)   NULL,
    updated_at           DATETIME(6)   NULL,
    version              BIGINT        NOT NULL DEFAULT 0,
    archived_at          DATETIME(6)   NULL,
    PRIMARY KEY (ma_thiet_bi_iot),
    CONSTRAINT fk_thiet_bi_iot_ma_san_bay FOREIGN KEY (ma_san_bay)
        REFERENCES san_bay (ma_san_bay) ON DELETE SET NULL,
    CONSTRAINT fk_thiet_bi_iot_ma_may_bay FOREIGN KEY (ma_may_bay)
        REFERENCES may_bay (ma_may_bay) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE du_lieu_cam_bien_iot (
    ma_ban_ghi      BIGINT       NOT NULL AUTO_INCREMENT,
    ma_thiet_bi_iot VARCHAR(20)  NOT NULL,
    du_lieu_json    JSON         NOT NULL,
    muc_canh_bao    VARCHAR(20)  NOT NULL DEFAULT 'BINH_THUONG',
    thoi_gian_nhan  DATETIME(6)  NOT NULL,
    created_at      DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by      VARCHAR(20)  NULL,
    PRIMARY KEY (ma_ban_ghi),
    INDEX ix_iot_data_tb_time (ma_thiet_bi_iot, thoi_gian_nhan),
    CONSTRAINT fk_du_lieu_cam_bien_iot_ma_thiet_bi_iot FOREIGN KEY (ma_thiet_bi_iot)
        REFERENCES thiet_bi_iot (ma_thiet_bi_iot) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE du_bao_ai (
    ma_du_bao              BIGINT       NOT NULL AUTO_INCREMENT,
    ma_chuyen_bay          VARCHAR(20)  NULL,
    ma_duong_bay           VARCHAR(20)  NULL,
    loai_du_bao            VARCHAR(50)  NOT NULL,
    moc_du_bao             VARCHAR(30)  NULL,
    xac_suat_tre           DECIMAL(5,2) NULL,
    so_phut_tre_du_kien    INT          NULL,
    luu_luong_khach_du_bao INT          NULL,
    goi_y_dieu_phoi        TEXT         NULL,
    thoi_gian_tao          DATETIME(6)  NOT NULL,
    created_at             DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by             VARCHAR(20)  NULL,
    PRIMARY KEY (ma_du_bao),
    INDEX ix_du_bao_ai_chuyen_bay (ma_chuyen_bay),
    CONSTRAINT fk_du_bao_ai_ma_chuyen_bay FOREIGN KEY (ma_chuyen_bay)
        REFERENCES chuyen_bay (ma_chuyen_bay) ON DELETE CASCADE,
    CONSTRAINT fk_du_bao_ai_ma_duong_bay FOREIGN KEY (ma_duong_bay)
        REFERENCES duong_bay (ma_duong_bay) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE bao_cao_thong_ke (
    ma_bao_cao       VARCHAR(20)  NOT NULL,
    ma_nguoi_lap     VARCHAR(20)  NOT NULL,
    loai_bao_cao     VARCHAR(50)  NOT NULL,
    ky_bao_cao       VARCHAR(50)  NOT NULL,
    du_lieu_tong_hop JSON         NULL,
    duong_dan_file   VARCHAR(255) NULL,
    ngay_lap         DATETIME(6)  NOT NULL,
    created_at       DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by       VARCHAR(20)  NULL,
    updated_at       DATETIME(6)  NULL,
    version          BIGINT       NOT NULL DEFAULT 0,
    archived_at      DATETIME(6)  NULL,
    PRIMARY KEY (ma_bao_cao),
    INDEX ix_bao_cao_loai_ky (loai_bao_cao, ky_bao_cao),
    CONSTRAINT fk_bao_cao_thong_ke_ma_nguoi_lap FOREIGN KEY (ma_nguoi_lap)
        REFERENCES nguoi_dung (ma_nguoi_dung) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================================
-- KHUNG NHÌN (SQL VIEWS) PHỤC VỤ HIỂN THỊ FIDS & MANIFEST (MỤC 9)
-- ============================================================================

CREATE OR REPLACE VIEW vw_bang_thong_tin_chuyen_bay_fids AS
SELECT
    cb.ma_chuyen_bay,
    cb.so_hieu_chuyen_bay,
    cb.ngay_bay,
    sb_di.ma_iata AS san_bay_di,
    sb_den.ma_iata AS san_bay_den,
    cb.gio_khoi_hanh_du_kien,
    cb.gio_cat_canh_thuc_te,
    cb.gio_ha_canh_du_kien,
    cb.gio_ha_canh_thuc_te,
    cg.ten_cong AS cong_khoi_hanh,
    mb.so_hieu_dang_ky AS may_bay,
    cb.trang_thai
FROM chuyen_bay cb
JOIN duong_bay db ON cb.ma_duong_bay = db.ma_duong_bay
JOIN san_bay sb_di ON db.ma_san_bay_di = sb_di.ma_san_bay
JOIN san_bay sb_den ON db.ma_san_bay_den = sb_den.ma_san_bay
LEFT JOIN cong_ra_may_bay cg ON cb.ma_cong_di = cg.ma_cong
LEFT JOIN may_bay mb ON cb.ma_may_bay = mb.ma_may_bay;

CREATE OR REPLACE VIEW vw_danh_sach_hanh_khach_thuc_bay AS
SELECT
    cb.ma_chuyen_bay,
    cb.so_hieu_chuyen_bay,
    dc.ma_pnr,
    kh.ho_ten AS ten_hanh_khach,
    kh.so_giay_to,
    gn.so_ghe,
    ve.so_ve_dien_tu,
    tl.ma_qr_boarding,
    tl.thoi_gian_qua_cua,
    tl.trang_thai_len_may_bay
FROM the_len_may_bay tl
JOIN ve_may_bay ve ON tl.ma_ve = ve.ma_ve
JOIN dat_cho dc ON ve.ma_dat_cho = dc.ma_dat_cho
JOIN khach_hang kh ON dc.ma_khach_hang = kh.ma_khach_hang
JOIN chuyen_bay cb ON ve.ma_chuyen_bay = cb.ma_chuyen_bay
LEFT JOIN ghe_ngoi gn ON ve.ma_ghe = gn.ma_ghe
WHERE tl.trang_thai_len_may_bay = 'DA_LEN_MAY_BAY';
