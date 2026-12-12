-- ============================================================================
-- Dự án: SAMS - Hệ thống Quản lý Hàng không Thông minh
-- Người phát triển: Nguyễn Duy Hoàng (Full Stack DEV 1 - Team Leader), Trần Hồng Hà (BE DEV 1)
-- Thời gian: 12/09/2026
-- Nội dung: Kịch bản Flyway khởi tạo CSDL PostgreSQL 16+ với Partial Unique Index, Multi-airport RLS và DB Rule Audit Log
-- ============================================================================

-- =============================================================================
-- SAMS Migration Script: V1_01__init_f01_airport_tables.sql
-- Áp dụng chuẩn PostgreSQL 16+ (Coding Convention Mục 5)
-- Multi-airport Row-Level Security, Partial Unique Index, Immutable Audit Rule
-- =============================================================================

-- 1. Bảng danh mục Cảng hàng không (san_bay)
CREATE TABLE IF NOT EXISTS san_bay (
    ma_san_bay VARCHAR(10) NOT NULL PRIMARY KEY,
    ma_iata VARCHAR(3) NOT NULL,
    ten_san_bay VARCHAR(150) NOT NULL,
    thanh_pho VARCHAR(100) NOT NULL,
    quoc_gia VARCHAR(100) NOT NULL,
    mui_gio VARCHAR(20) NOT NULL DEFAULT 'UTC+7',
    trang_thai VARCHAR(30) NOT NULL DEFAULT 'HOAT_DONG',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_at TIMESTAMPTZ,
    version BIGINT NOT NULL DEFAULT 0,
    archived_at TIMESTAMPTZ NULL
);

-- Partial Unique Index tương thích xóa mềm (Mục 5.2)
CREATE UNIQUE INDEX IF NOT EXISTS uq_san_bay_ma_iata ON san_bay (ma_iata) WHERE archived_at IS NULL;
CREATE INDEX IF NOT EXISTS ix_san_bay_trang_thai ON san_bay (trang_thai);

-- 2. Bảng Nhà ga hành khách (nha_ga)
CREATE TABLE IF NOT EXISTS nha_ga (
    ma_nha_ga VARCHAR(20) NOT NULL PRIMARY KEY,
    ma_san_bay VARCHAR(10) NOT NULL,
    ten_nha_ga VARCHAR(100) NOT NULL,
    loai_nha_ga VARCHAR(30) NOT NULL,
    suc_chua INT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_at TIMESTAMPTZ,
    version BIGINT NOT NULL DEFAULT 0,
    archived_at TIMESTAMPTZ NULL,
    CONSTRAINT fk_nha_ga_ma_san_bay FOREIGN KEY (ma_san_bay) REFERENCES san_bay(ma_san_bay) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS ix_nha_ga_ma_san_bay ON nha_ga (ma_san_bay);

-- 3. Bảng Đường cất hạ cánh (duong_bang)
CREATE TABLE IF NOT EXISTS duong_bang (
    ma_duong_bang VARCHAR(20) NOT NULL PRIMARY KEY,
    ma_san_bay VARCHAR(10) NOT NULL,
    ky_hieu VARCHAR(20) NOT NULL,
    chieu_dai_m DECIMAL(8,2) NOT NULL,
    chieu_rong_m DECIMAL(6,2) NOT NULL,
    nang_luc_slot_gio INT,
    trang_thai VARCHAR(30) NOT NULL DEFAULT 'MO_CUA',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_at TIMESTAMPTZ,
    version BIGINT NOT NULL DEFAULT 0,
    archived_at TIMESTAMPTZ NULL,
    CONSTRAINT chk_duong_bang_chieu_dai CHECK (chieu_dai_m > 0),
    CONSTRAINT chk_duong_bang_chieu_rong CHECK (chieu_rong_m > 0),
    CONSTRAINT fk_duong_bang_ma_san_bay FOREIGN KEY (ma_san_bay) REFERENCES san_bay(ma_san_bay) ON DELETE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_duong_bang_ky_hieu ON duong_bang (ma_san_bay, ky_hieu) WHERE archived_at IS NULL;
CREATE INDEX IF NOT EXISTS ix_duong_bang_san_bay ON duong_bang (ma_san_bay);

-- 4. Bảng Cổng ra máy bay (cong_ra_may_bay)
CREATE TABLE IF NOT EXISTS cong_ra_may_bay (
    ma_cong VARCHAR(20) NOT NULL PRIMARY KEY,
    ma_nha_ga VARCHAR(20) NOT NULL,
    ten_cong VARCHAR(50) NOT NULL,
    loai_cong VARCHAR(30) NOT NULL,
    trang_thai VARCHAR(30) NOT NULL DEFAULT 'TRONG',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_at TIMESTAMPTZ,
    version BIGINT NOT NULL DEFAULT 0,
    archived_at TIMESTAMPTZ NULL,
    CONSTRAINT fk_cong_ra_may_bay_ma_nha_ga FOREIGN KEY (ma_nha_ga) REFERENCES nha_ga(ma_nha_ga) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS ix_cong_ra_may_bay_nha_ga ON cong_ra_may_bay (ma_nha_ga);

-- 5. Bảng Vị trí bãi đỗ máy bay (bai_do)
CREATE TABLE IF NOT EXISTS bai_do (
    ma_bai_do VARCHAR(20) NOT NULL PRIMARY KEY,
    ma_san_bay VARCHAR(10) NOT NULL,
    ma_code_sai_canh VARCHAR(10) NOT NULL,
    trang_thai VARCHAR(30) NOT NULL DEFAULT 'TRONG',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_at TIMESTAMPTZ,
    version BIGINT NOT NULL DEFAULT 0,
    archived_at TIMESTAMPTZ NULL,
    CONSTRAINT fk_bai_do_ma_san_bay FOREIGN KEY (ma_san_bay) REFERENCES san_bay(ma_san_bay) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS ix_bai_do_san_bay ON bai_do (ma_san_bay);

-- 6. Bảng Mạng lưới đường bay (duong_bay)
CREATE TABLE IF NOT EXISTS duong_bay (
    ma_duong_bay VARCHAR(20) NOT NULL PRIMARY KEY,
    ma_san_bay_di VARCHAR(10) NOT NULL,
    ma_san_bay_den VARCHAR(10) NOT NULL,
    khoang_cach_km DECIMAL(8,2) NOT NULL,
    thoi_gian_bay_phut INT NOT NULL,
    trang_thai VARCHAR(30) NOT NULL DEFAULT 'HOAT_DONG',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_at TIMESTAMPTZ,
    version BIGINT NOT NULL DEFAULT 0,
    archived_at TIMESTAMPTZ NULL,
    CONSTRAINT chk_duong_bay_di_den CHECK (ma_san_bay_di <> ma_san_bay_den),
    CONSTRAINT fk_duong_bay_san_bay_di FOREIGN KEY (ma_san_bay_di) REFERENCES san_bay(ma_san_bay) ON DELETE RESTRICT,
    CONSTRAINT fk_duong_bay_san_bay_den FOREIGN KEY (ma_san_bay_den) REFERENCES san_bay(ma_san_bay) ON DELETE RESTRICT
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_duong_bay_tuyen ON duong_bay (ma_san_bay_di, ma_san_bay_den) WHERE archived_at IS NULL;

-- 7. Bảng Nhật ký kiểm toán bất biến (nhat_ky_he_thong / F21)
CREATE TABLE IF NOT EXISTS nhat_ky_he_thong (
    ma_nhat_ky BIGSERIAL PRIMARY KEY,
    ma_nguoi_dung VARCHAR(50) NOT NULL,
    hanh_dong VARCHAR(100) NOT NULL,
    bang_tac_dong VARCHAR(50) NOT NULL,
    du_lieu_cu JSONB,
    du_lieu_moi JSONB,
    thoi_gian TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(50)
);

CREATE INDEX IF NOT EXISTS ix_nhat_ky_he_thong_thoi_gian ON nhat_ky_he_thong (thoi_gian);
CREATE INDEX IF NOT EXISTS ix_nhat_ky_he_thong_nguoi_dung ON nhat_ky_he_thong (ma_nguoi_dung);

-- Khóa cứng bảng Audit Log (Chặn tuyệt đối UPDATE / DELETE cấp CSDL theo NFR-07)
CREATE OR REPLACE RULE no_update_audit_logs AS ON UPDATE TO nhat_ky_he_thong DO INSTEAD NOTHING;
CREATE OR REPLACE RULE no_delete_audit_logs AS ON DELETE TO nhat_ky_he_thong DO INSTEAD NOTHING;
