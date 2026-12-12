-- Tables required by existing F02/F03 JPA entities; do not modify V1_01 checksum.
CREATE TABLE may_bay (
 ma_may_bay VARCHAR(20) PRIMARY KEY, ma_san_bay_hien_tai VARCHAR(10) REFERENCES san_bay(ma_san_bay),
 so_hieu_dang_ky VARCHAR(20) NOT NULL, so_seri_msn VARCHAR(50), dong_may_bay VARCHAR(50) NOT NULL,
 nam_san_xuat INTEGER, tong_so_ghe INTEGER NOT NULL DEFAULT 0 CHECK(tong_so_ghe>=0),
 tong_gio_bay_fh NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK(tong_gio_bay_fh>=0), tong_chu_ky_fc INTEGER NOT NULL DEFAULT 0 CHECK(tong_chu_ky_fc>=0),
 trang_thai_ky_thuat VARCHAR(30) NOT NULL DEFAULT 'SAN_SANG',
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), created_by VARCHAR(50), updated_at TIMESTAMPTZ, version BIGINT NOT NULL DEFAULT 0, archived_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX uq_may_bay_registration ON may_bay(upper(so_hieu_dang_ky)) WHERE archived_at IS NULL;
CREATE TABLE ghe_ngoi (
 ma_ghe VARCHAR(20) PRIMARY KEY, ma_may_bay VARCHAR(20) NOT NULL REFERENCES may_bay(ma_may_bay), so_ghe VARCHAR(10) NOT NULL,
 hang_khoang VARCHAR(30) NOT NULL, cua_thoat_hiem BOOLEAN NOT NULL DEFAULT false, trang_thai VARCHAR(20) NOT NULL DEFAULT 'HOAT_DONG',
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), created_by VARCHAR(50), updated_at TIMESTAMPTZ, version BIGINT NOT NULL DEFAULT 0, archived_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX uq_ghe_may_bay ON ghe_ngoi(ma_may_bay,so_ghe) WHERE archived_at IS NULL;
CREATE TABLE chuyen_bay (
 ma_chuyen_bay VARCHAR(20) PRIMARY KEY, ma_duong_bay VARCHAR(20) NOT NULL REFERENCES duong_bay(ma_duong_bay),
 ma_may_bay VARCHAR(20) REFERENCES may_bay(ma_may_bay), ma_cong_di VARCHAR(20) REFERENCES cong_ra_may_bay(ma_cong), ma_bai_do VARCHAR(20) REFERENCES bai_do(ma_bai_do),
 so_hieu_chuyen_bay VARCHAR(20) NOT NULL, ngay_bay DATE NOT NULL, gio_khoi_hanh_du_kien TIMESTAMPTZ NOT NULL, gio_ha_canh_du_kien TIMESTAMPTZ NOT NULL,
 gio_cat_canh_thuc_te TIMESTAMPTZ, gio_ha_canh_thuc_te TIMESTAMPTZ, trang_thai VARCHAR(30) NOT NULL DEFAULT 'DA_LEN_LICH', ma_nguyen_nhan_tre VARCHAR(20),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), created_by VARCHAR(50), updated_at TIMESTAMPTZ, version BIGINT NOT NULL DEFAULT 0, archived_at TIMESTAMPTZ,
 CHECK(gio_ha_canh_du_kien > gio_khoi_hanh_du_kien), CHECK(gio_ha_canh_thuc_te IS NULL OR (gio_cat_canh_thuc_te IS NOT NULL AND gio_ha_canh_thuc_te>gio_cat_canh_thuc_te))
);
CREATE UNIQUE INDEX uq_chuyen_bay_so_hieu_ngay ON chuyen_bay(upper(so_hieu_chuyen_bay),ngay_bay) WHERE archived_at IS NULL;
CREATE INDEX ix_chuyen_bay_ngay ON chuyen_bay(ngay_bay);
CREATE INDEX ix_chuyen_bay_may_bay ON chuyen_bay(ma_may_bay);
