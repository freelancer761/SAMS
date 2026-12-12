-- SAMS · Phân công Nhóm 8
-- Thiết kế CSDL — Bùi Trần Thanh Tùng
-- Lập trình CSDL — Hoàng Phúc Vũ Trụ
-- Rà soát phần lập trình CSDL — Vũ Hải Dương

-- ============================================================================
-- HỆ THỐNG PHẦN MỀM QUẢN LÝ HÀNG KHÔNG THÔNG MINH (SAMS)
-- File: seed_sams.sql
-- Dữ liệu mẫu thực tế: Cảng Hàng không Quốc tế Nội Bài (HAN) & mạng đường bay
-- Bao phủ đầy đủ toàn bộ 43 bảng theo đúng thứ tự phụ thuộc khóa ngoại
-- ============================================================================

USE qldapm_sams_mysql_demo;

-- 1. VAI TRÒ & QUYỀN HẠN (F21)
INSERT INTO vai_tro (ma_vai_tro, ten_vai_tro, mo_ta, created_by) VALUES
('VT_QTHT',   'Quản trị viên hệ thống',       'Toàn quyền quản trị tài khoản, phân quyền RBAC và cấu hình hệ thống', 'SYSTEM'),
('VT_BGD',    'Ban Giám đốc',                 'Xem Dashboard tổng hợp, thống kê, báo cáo và dự báo AI',             'SYSTEM'),
('VT_QLNS',   'Quản lý nhân sự',              'Quản lý hồ sơ nhân viên, chứng chỉ, tổ bay và phân ca',                'SYSTEM'),
('VT_NVVP',   'Nhân viên văn phòng điều hành','Điều hành sân bay, lập lịch bay, phân bổ cổng và theo dõi IoT/AI',     'SYSTEM'),
('VT_NVMD',   'Nhân viên mặt đất',            'Thủ tục bay QR, hành lý QR, phục vụ mặt đất và báo cáo sự cố',         'SYSTEM'),
('VT_NVKT',   'Nhân viên kỹ thuật',           'Quản lý máy bay, bảo trì bảo dưỡng MRO, kho vật tư và IoT động cơ',    'SYSTEM'),
('VT_NVTB',   'Nhân viên tổ bay',             'Phi công và tiếp viên xem lịch bay, xác nhận nhiệm vụ',                'SYSTEM'),
('VT_NVKTTC', 'Nhân viên kế toán tài chính',  'Quản lý doanh thu, chi phí, đối soát cổng thanh toán và hóa đơn',      'SYSTEM'),
('VT_KH',     'Khách hàng',                   'Hành khách sử dụng Cổng thông tin đặt vé, Check-in QR, tra hành lý',   'SYSTEM');

INSERT INTO quyen_han (ma_quyen, ten_quyen, ma_module, created_by) VALUES
('Q_F01_ALL',  'Toàn quyền quản lý sân bay',                 'F01', 'SYSTEM'),
('Q_F02_ALL',  'Toàn quyền quản lý máy bay',                 'F02', 'SYSTEM'),
('Q_F03_ALL',  'Toàn quyền quản lý lịch bay',                'F03', 'SYSTEM'),
('Q_F04_ALL',  'Toàn quyền quản lý tổ bay',                  'F04', 'SYSTEM'),
('Q_F08_BOOK', 'Đặt vé và quản lý vé điện tử',               'F08', 'SYSTEM'),
('Q_F09_QR',   'Làm thủ tục bay và quét mã QR cửa khởi hành','F09', 'SYSTEM'),
('Q_F10_QR',   'Quản lý hành lý và quét mã QR 6 chặng',      'F10', 'SYSTEM'),
('Q_F12_MRO',  'Quản lý bảo trì bảo dưỡng và ký CRS',        'F12', 'SYSTEM'),
('Q_F14_FIN',  'Quản lý tài chính doanh thu và đối soát',    'F14', 'SYSTEM'),
('Q_F18_AI',   'Xem phân tích và dự báo AI',                 'F18', 'SYSTEM'),
('Q_F20_RPT',  'Xem và xuất báo cáo tổng hợp',               'F20', 'SYSTEM'),
('Q_F21_ADMIN','Quản trị người dùng và phân quyền RBAC',     'F21', 'SYSTEM');

INSERT INTO vai_tro_quyen_han (ma_vai_tro, ma_quyen) VALUES
('VT_QTHT',   'Q_F21_ADMIN'),
('VT_QTHT',   'Q_F01_ALL'),
('VT_BGD',    'Q_F18_AI'),
('VT_BGD',    'Q_F20_RPT'),
('VT_NVVP',   'Q_F01_ALL'),
('VT_NVVP',   'Q_F03_ALL'),
('VT_NVVP',   'Q_F18_AI'),
('VT_NVMD',   'Q_F09_QR'),
('VT_NVMD',   'Q_F10_QR'),
('VT_NVKT',   'Q_F02_ALL'),
('VT_NVKT',   'Q_F12_MRO'),
('VT_NVKTTC', 'Q_F14_FIN'),
('VT_NVKTTC', 'Q_F20_RPT'),
('VT_KH',     'Q_F08_BOOK');

INSERT INTO nguoi_dung (ma_nguoi_dung, ma_vai_tro, ten_dang_nhap, mat_khau_hash, email, so_dien_thoai, bat_mfa, trang_thai, created_by) VALUES
('ND_ADMIN', 'VT_QTHT',   'admin_sams',   '$2a$12$hashed_admin_password_demo',  'admin@acv.vn',      '0901000001', 1, 'HOAT_DONG', 'SYSTEM'),
('ND_BGD01', 'VT_BGD',    'an.nv',        '$2a$12$hashed_bgd_password_demo',    'bgd@acv.vn',        '0901234567', 1, 'HOAT_DONG', 'ND_ADMIN'),
('ND_VP01',  'VT_NVVP',   'binh.tv',      '$2a$12$hashed_nvvp_password_demo',   'occ@acv.vn',        '0902234567', 1, 'HOAT_DONG', 'ND_ADMIN'),
('ND_MD01',  'VT_NVMD',   'cuc.ht',       '$2a$12$hashed_nvmd_password_demo',   'matdat@acv.vn',     '0903234567', 0, 'HOAT_DONG', 'ND_ADMIN'),
('ND_KT01',  'VT_NVKT',   'manh.bv',      '$2a$12$hashed_nvkt_password_demo',   'baoduong@acv.vn',   '0905234567', 1, 'HOAT_DONG', 'ND_ADMIN'),
('ND_TC01',  'VT_NVKTTC', 'duong.bv',     '$2a$12$hashed_kttc_password_demo',   'taichinh@acv.vn',   '0904234567', 1, 'HOAT_DONG', 'ND_ADMIN'),
('ND_TB01',  'VT_NVTB',   'hung.pilot',   '$2a$12$hashed_pilot_password_demo',  'hung.tb@acv.vn',    '0908111222', 0, 'HOAT_DONG', 'ND_ADMIN'),
('ND_KH01',  'VT_KH',     'tung.bui',     '$2a$12$hashed_kh01_password_demo',   'tungbtt@gmail.com', '0988896896', 0, 'HOAT_DONG', 'SYSTEM'),
('ND_KH02',  'VT_KH',     'lan.nguyen',   '$2a$12$hashed_kh02_password_demo',   'lan.nt@gmail.com',  '0987654321', 0, 'HOAT_DONG', 'SYSTEM');

INSERT INTO nhat_ky_he_thong (ma_nguoi_dung, hanh_dong, bang_tac_dong, du_lieu_cu, du_lieu_moi, thoi_gian, created_by) VALUES
('ND_ADMIN', 'TAO_TAI_KHOAN', 'nguoi_dung', NULL, JSON_OBJECT('ten_dang_nhap', 'binh.tv', 'vai_tro', 'VT_NVVP'), '2026-11-19 08:00:00', 'ND_ADMIN'),
('ND_VP01',  'PHAN_BO_CONG',  'chuyen_bay', JSON_OBJECT('ma_cong_di', NULL), JSON_OBJECT('ma_cong_di', 'CG_HAN_01'), '2026-11-20 06:15:00', 'ND_VP01');

-- 2. SÂN BAY, NHÀ GA, ĐƯỜNG BĂNG, CỔNG, BÃI ĐỖ, ĐƯỜNG BAY (F01)
INSERT INTO san_bay (ma_san_bay, ma_iata, ten_san_bay, thanh_pho, quoc_gia, mui_gio, trang_thai, created_by) VALUES
('SB_HAN', 'HAN', 'Cảng Hàng không Quốc tế Nội Bài',        'Hà Nội',          'Việt Nam', 'UTC+7', 'HOAT_DONG', 'ND_ADMIN'),
('SB_SGN', 'SGN', 'Cảng Hàng không Quốc tế Tân Sơn Nhất',   'TP. Hồ Chí Minh', 'Việt Nam', 'UTC+7', 'HOAT_DONG', 'ND_ADMIN'),
('SB_DAD', 'DAD', 'Cảng Hàng không Quốc tế Đà Nẵng',        'Đà Nẵng',         'Việt Nam', 'UTC+7', 'HOAT_DONG', 'ND_ADMIN'),
('SB_PQC', 'PQC', 'Cảng Hàng không Quốc tế Phú Quốc',       'Kiên Giang',      'Việt Nam', 'UTC+7', 'HOAT_DONG', 'ND_ADMIN'),
('SB_VDH', 'VDH', 'Cảng Hàng không Đồng Hới',               'Quảng Bình',      'Việt Nam', 'UTC+7', 'HOAT_DONG', 'ND_ADMIN');

INSERT INTO nha_ga (ma_nha_ga, ma_san_bay, ten_nha_ga, loai_nha_ga, suc_chua, created_by) VALUES
('NG_HAN_T1', 'SB_HAN', 'Nhà ga hành khách T1 - Nội Bài', 'NOI_DIA', 3000, 'ND_VP01'),
('NG_HAN_T2', 'SB_HAN', 'Nhà ga hành khách T2 - Nội Bài', 'QUOC_TE', 2500, 'ND_VP01'),
('NG_SGN_T1', 'SB_SGN', 'Nhà ga nội địa T1 - Tân Sơn Nhất','NOI_DIA', 3500, 'ND_VP01');

INSERT INTO duong_bang (ma_duong_bang, ma_san_bay, ky_hieu, chieu_dai_m, chieu_rong_m, nang_luc_slot_gio, trang_thai, created_by) VALUES
('DB_HAN_1A', 'SB_HAN', '11L/29R', 3200.00, 45.00, 32, 'MO_CUA', 'ND_VP01'),
('DB_HAN_1B', 'SB_HAN', '11R/29L', 3800.00, 45.00, 36, 'MO_CUA', 'ND_VP01');

INSERT INTO cong_ra_may_bay (ma_cong, ma_nha_ga, ten_cong, loai_cong, trang_thai, created_by) VALUES
('CG_HAN_01', 'NG_HAN_T1', 'Gate 01', 'CAU_ONG_LONG', 'DANG_SU_DUNG', 'ND_VP01'),
('CG_HAN_02', 'NG_HAN_T1', 'Gate 02', 'CAU_ONG_LONG', 'TRONG',        'ND_VP01'),
('CG_HAN_04', 'NG_HAN_T1', 'Gate 04', 'XE_BUYT',      'DANG_SU_DUNG', 'ND_VP01'),
('CG_HAN_21', 'NG_HAN_T2', 'Gate 21', 'CAU_ONG_LONG', 'TRONG',        'ND_VP01');

INSERT INTO bai_do (ma_bai_do, ma_san_bay, ma_code_sai_canh, trang_thai, created_by) VALUES
('BD_HAN_01', 'SB_HAN', 'CODE_C', 'CO_MAY_BAY', 'ND_VP01'),
('BD_HAN_02', 'SB_HAN', 'CODE_E', 'TRONG',      'ND_VP01'),
('BD_HAN_15', 'SB_HAN', 'CODE_C', 'BAO_TRI',    'ND_VP01');

INSERT INTO duong_bay (ma_duong_bay, ma_san_bay_di, ma_san_bay_den, khoang_cach_km, thoi_gian_bay_phut, trang_thai, created_by) VALUES
('RT_HAN_SGN', 'SB_HAN', 'SB_SGN', 1160.00, 125, 'HOAT_DONG', 'ND_VP01'),
('RT_HAN_DAD', 'SB_HAN', 'SB_DAD',  620.00,  80, 'HOAT_DONG', 'ND_VP01'),
('RT_HAN_PQC', 'SB_HAN', 'SB_PQC', 1240.00, 130, 'HOAT_DONG', 'ND_VP01'),
('RT_HAN_VDH', 'SB_HAN', 'SB_VDH',  415.00,  65, 'HOAT_DONG', 'ND_VP01');

-- 3. MÁY BAY & SƠ ĐỒ GHẾ NGỒI (F02)
INSERT INTO may_bay (ma_may_bay, ma_san_bay_hien_tai, so_hieu_dang_ky, so_seri_msn, dong_may_bay, nam_san_xuat, tong_so_ghe, tong_gio_bay_fh, tong_chu_ky_fc, trang_thai_ky_thuat, created_by) VALUES
('MB_001', 'SB_HAN', 'VN-A896', 'MSN-8896', 'Airbus A321neo', 2021, 184, 12450.50, 6120, 'SAN_SANG',  'ND_KT01'),
('MB_002', 'SB_HAN', 'VN-A612', 'MSN-9612', 'Boeing 787-9',   2020, 274, 18210.00, 4215, 'SAN_SANG',  'ND_KT01'),
('MB_003', 'SB_HAN', 'VN-A305', 'MSN-7305', 'Airbus A320',    2018, 180, 19840.25, 9950, 'BAO_DUONG', 'ND_KT01');

INSERT INTO ghe_ngoi (ma_ghe, ma_may_bay, so_ghe, hang_khoang, cua_thoat_hiem, trang_thai, created_by) VALUES
('GH_001_1A',  'MB_001', '1A',  'THUONG_GIA', 0, 'HOAT_DONG', 'ND_KT01'),
('GH_001_1C',  'MB_001', '1C',  'THUONG_GIA', 0, 'HOAT_DONG', 'ND_KT01'),
('GH_001_12A', 'MB_001', '12A', 'PHO_THONG',  1, 'HOAT_DONG', 'ND_KT01'),
('GH_001_12B', 'MB_001', '12B', 'PHO_THONG',  1, 'HOAT_DONG', 'ND_KT01'),
('GH_002_2A',  'MB_002', '2A',  'THUONG_GIA', 0, 'HOAT_DONG', 'ND_KT01'),
('GH_002_20C', 'MB_002', '20C', 'PHO_THONG',  0, 'HOAT_DONG', 'ND_KT01');

-- 4. LỊCH BAY (F03)
INSERT INTO chuyen_bay (ma_chuyen_bay, ma_duong_bay, ma_may_bay, ma_cong_di, ma_bai_do, so_hieu_chuyen_bay, ngay_bay, gio_khoi_hanh_du_kien, gio_ha_canh_du_kien, gio_cat_canh_thuc_te, gio_ha_canh_thuc_te, trang_thai, ma_nguyen_nhan_tre, created_by) VALUES
('CB_20261120_VN214', 'RT_HAN_SGN', 'MB_001', 'CG_HAN_01', 'BD_HAN_01', 'VN214', '2026-11-20', '2026-11-20 08:30:00', '2026-11-20 10:35:00', NULL, NULL, 'BOARDING',    NULL,    'ND_VP01'),
('CB_20261120_VN155', 'RT_HAN_DAD', 'MB_002', 'CG_HAN_02', 'BD_HAN_02', 'VN155', '2026-11-20', '2026-11-20 09:15:00', '2026-11-20 10:35:00', NULL, NULL, 'DA_LEN_LICH', NULL,    'ND_VP01'),
('CB_20261120_VN240', 'RT_HAN_PQC', 'MB_001', 'CG_HAN_04', 'BD_HAN_01', 'VN240', '2026-11-20', '2026-11-20 13:00:00', '2026-11-20 15:10:00', NULL, NULL, 'TRE',         'IATA-71','ND_VP01');

-- 5. NHÂN VIÊN, CHỨNG CHỈ, LỊCH CA TRỰC, TỔ BAY & THÔNG BÁO (F04 - F06, F16)
INSERT INTO nhan_vien (ma_nhan_vien, ma_nguoi_dung, ho_ten, loai_nhan_vien, bo_phan, chuc_vu, trang_thai, created_by) VALUES
('NV_001', 'ND_VP01', 'Trần Văn Bình',   'HANG_KHONG', 'Trung tâm Điều hành bay OCC',      'Trưởng bộ phận', 'DANG_LAM_VIEC', 'ND_ADMIN'),
('NV_002', 'ND_MD01', 'Hà Thị Cúc',      'MAT_DAT',    'Khối Dịch vụ Mặt đất Nội Bài',     'Trưởng bộ phận', 'DANG_LAM_VIEC', 'ND_ADMIN'),
('NV_003', 'ND_KT01', 'Bùi Văn Mạnh',    'KY_THUAT',   'Trung tâm Bảo dưỡng Kỹ thuật MRO', 'Kỹ sư trưởng',   'DANG_LAM_VIEC', 'ND_ADMIN'),
('NV_004', 'ND_TC01', 'Bùi Văn Dương',   'HANG_KHONG', 'Phòng Kế toán Doanh thu',          'Trưởng bộ phận', 'DANG_LAM_VIEC', 'ND_ADMIN'),
('NV_005', 'ND_TB01', 'Nguyễn Quốc Hùng','TO_BAY',     'Đoàn Bay 919',                     'Cơ trưởng A321', 'DANG_LAM_VIEC', 'ND_ADMIN');

INSERT INTO chung_chi_nhan_vien (ma_chung_chi, ma_nhan_vien, ten_chung_chi, loai_chung_chi, ngay_cap, ngay_het_han, created_by) VALUES
('CC_001', 'NV_005', 'Bằng lái thương mại ATPL & Type Rating A321', 'TYPE_RATING', '2023-05-10', '2028-05-10', 'ND_ADMIN'),
('CC_002', 'NV_002', 'Chứng chỉ an toàn sân đỗ & hàng nguy hiểm DGR','DGR',        '2025-01-15', '2027-01-15', 'ND_ADMIN'),
('CC_003', 'NV_003', 'Chứng chỉ kỹ sư bảo dưỡng tàu bay CRS B1/B2', 'THE_AN_NINH', '2024-03-20', '2029-03-20', 'ND_ADMIN');

INSERT INTO lich_ca_truc (ma_ca_truc, ma_nhan_vien, ma_chuyen_bay, ngay_truc, khung_gio_ca, khu_vuc_truc, trang_thai_xac_nhan, gio_vao, gio_ra, created_by) VALUES
('CA_001', 'NV_002', 'CB_20261120_VN214', '2026-11-20', 'CA_SANG', 'Nhà ga T1 - Cổng Gate 01', 'DA_XAC_NHAN', '2026-11-20 06:00:00', NULL, 'ND_VP01');

INSERT INTO phan_cong_to_bay (ma_phan_cong, ma_chuyen_bay, ma_nhan_vien, vai_tro_chuyen_bay, so_gio_nhiem_vu, trang_thai_xac_nhan, created_by) VALUES
('PCTB_001', 'CB_20261120_VN214', 'NV_005', 'CO_TRUONG', 3.50, 'DA_XAC_NHAN', 'ND_VP01');

INSERT INTO thong_bao (ma_nguoi_nhan, tieu_de, noi_dung, loai_thong_bao, thoi_gian_gui, da_doc, created_by) VALUES
('ND_TB01', 'Điều động chuyến bay VN214', 'Anh/chị được phân công vị trí Cơ trưởng chuyến bay VN214 (HAN-SGN) khởi hành 08:30 tại Gate 01.', 'DIEU_DONG', '2026-11-19 18:00:00', 1, 'ND_VP01'),
('ND_KH01', 'Nhắc giờ lên máy bay VN214', 'Chuyến bay VN214 đang mở cửa lên máy bay tại Gate 01 - Nhà ga T1 Nội Bài.', 'DOI_CONG', '2026-11-20 07:50:00', 0, 'SYSTEM');

-- 6. KHÁCH HÀNG, KHUYẾN MÃI, ĐẶT CHỖ, VÉ, THỦ TỤC BAY QR, HÀNH LÝ QR & ĐÁNH GIÁ (F07 - F10, F15)
INSERT INTO khach_hang (ma_khach_hang, ma_nguoi_dung, ho_ten, so_giay_to, ngay_sinh, quoc_tich, hang_the_hoi_vien, diem_dam_bay, yeu_cau_ho_tro, created_by) VALUES
('KH_001', 'ND_KH01', 'Bùi Trần Thanh Tùng', '001205008960', '2005-08-15', 'Việt Nam', 'VANG', 24500, 'Suất ăn không hành', 'SYSTEM'),
('KH_002', 'ND_KH02', 'Nguyễn Thị Lan',      '001198004321', '1998-03-22', 'Việt Nam', 'BAC',   3200, NULL,                 'SYSTEM');

INSERT INTO khuyen_mai (ma_khuyen_mai, ma_voucher, ty_le_giam, ngay_bat_dau, ngay_ket_thuc, so_luot_con_lai, created_by) VALUES
('KM_001', 'AUTUMN2026', 10.00, '2026-09-01', '2026-12-31', 450, 'ND_TC01');

INSERT INTO dat_cho (ma_dat_cho, ma_khach_hang, ma_khuyen_mai, ma_pnr, ngay_dat, tong_tien, trang_thai, created_by) VALUES
('DC_001', 'KH_001', 'KM_001', 'VN896A', '2026-11-15 10:20:00', 2430000.00, 'DA_THANH_TOAN', 'ND_KH01'),
('DC_002', 'KH_002', NULL,     'VN512B', '2026-11-18 14:05:00', 1850000.00, 'DA_THANH_TOAN', 'ND_KH02');

INSERT INTO ve_may_bay (ma_ve, ma_dat_cho, ma_chuyen_bay, ma_ghe, so_ve_dien_tu, hang_ve, gia_ve_co_ban, thue_va_phi, ma_qr_ve, trang_thai_ve, created_by) VALUES
('VE_001', 'DC_001', 'CB_20261120_VN214', 'GH_001_1A',  '738-20261120-0001', 'THUONG_GIA',        2200000.00, 500000.00, 'QR-TKT-VN896A-001', 'DA_XUAT', 'SYSTEM'),
('VE_002', 'DC_002', 'CB_20261120_VN214', 'GH_001_12A', '738-20261120-0002', 'PHO_THONG_LINH_HOAT',1450000.00, 400000.00, 'QR-TKT-VN512B-002', 'DA_XUAT', 'SYSTEM');

INSERT INTO the_len_may_bay (ma_the, ma_ve, ma_qr_boarding, thoi_gian_check_in, thoi_gian_qua_cua, trang_thai_len_may_bay, created_by) VALUES
('BP_001', 'VE_001', 'QR-BP-VN214-VN896A-1A',  '2026-11-19 20:10:00', '2026-11-20 07:55:00', 'DA_LEN_MAY_BAY', 'ND_KH01'),
('BP_002', 'VE_002', 'QR-BP-VN214-VN512B-12A', '2026-11-20 06:45:00', NULL,                  'DA_CHECK_IN',    'ND_MD01');

INSERT INTO hanh_ly (ma_hanh_ly, ma_ve, ma_the_qr_hanh_ly, trong_luong_kg, cuoc_qua_can, trang_thai_hien_tai, ma_ho_so_that_lac, created_by) VALUES
('HL_001', 'VE_001', 'QR-BAG-VN214-0001', 21.50,   0.00, 'LEN_MAY_BAY', NULL, 'ND_MD01'),
('HL_002', 'VE_002', 'QR-BAG-VN214-0002', 26.00, 300000.00, 'PHAN_LOAI', NULL, 'ND_MD01');

INSERT INTO lich_su_quet_hanh_ly (ma_hanh_ly, ma_nhan_vien_quet, chang_quet, vi_tri_quet, thoi_gian_quet, created_by) VALUES
('HL_001', 'NV_002', 'TIEP_NHAN',   'Quầy Check-in A05 - T1', '2026-11-20 06:30:00', 'ND_MD01'),
('HL_001', 'NV_002', 'SOI_CHIEU',   'Khu soi chiếu hành lý 02','2026-11-20 06:42:00', 'ND_MD01'),
('HL_001', 'NV_002', 'LEN_MAY_BAY', 'Hầm hàng VN-A896 - BD01', '2026-11-20 07:40:00', 'ND_MD01');

INSERT INTO phan_hoi_danh_gia (ma_phan_hoi, ma_khach_hang, ma_chuyen_bay, diem_danh_gia, noi_dung, ngay_gui, trang_thai_xu_ly, created_by) VALUES
('PH_001', 'KH_001', 'CB_20261120_VN214', 5, 'Check-in online mã QR rất nhanh, tra cứu hành lý trực tiếp tiện lợi.', '2026-11-20 08:05:00', 'MOI', 'ND_KH01');

-- 7. DỊCH VỤ MẶT ĐẤT, BẢO TRÌ BẢO DƯỠNG & SỰ CỐ (F11 - F13)
INSERT INTO thiet_bi_mat_dat (ma_thiet_bi, ma_san_bay, ten_thiet_bi, loai_thiet_bi, trang_thai_ky_thuat, created_by) VALUES
('GSE_001', 'SB_HAN', 'Xe tra nạp nhiên liệu HAN-F05', 'NHIEN_LIEU', 'DANG_PHUC_VU', 'ND_KT01'),
('GSE_002', 'SB_HAN', 'Xe kéo đẩy máy bay Pushback 02','KEO_DAY',    'SAN_SANG',     'ND_KT01');

INSERT INTO tac_vu_mat_dat (ma_tac_vu, ma_chuyen_bay, ma_thiet_bi, ma_nhan_vien, loai_dich_vu, thoi_gian_bat_dau, thoi_gian_ket_thuc, dinh_muc_phut, trang_thai, created_by) VALUES
('TV_001', 'CB_20261120_VN214', 'GSE_001', 'NV_002', 'NHIEN_LIEU', '2026-11-20 07:15:00', '2026-11-20 07:38:00', 25, 'HOAN_THANH', 'ND_MD01'),
('TV_002', 'CB_20261120_VN214', 'GSE_002', 'NV_002', 'KEO_DAY',    NULL,                  NULL,                  10, 'CHUA_BAT_DAU','ND_MD01');

INSERT INTO lich_bao_duong (ma_lich_bao_duong, ma_may_bay, cap_bao_duong, nguong_gio_bay_fh, nguong_chu_ky_fc, ngay_du_kien, trang_thai, created_by) VALUES
('LBD_001', 'MB_003', 'A_CHECK', 20000.00, 10000, '2026-11-20', 'DANG_THUC_HIEN', 'ND_KT01'),
('LBD_002', 'MB_001', 'A_CHECK', 13000.00,  6500, '2026-12-10', 'LEN_KE_HOACH',   'ND_KT01');

INSERT INTO phieu_bao_duong (ma_phieu, ma_lich_bao_duong, ma_ky_su_phu_trach, ngay_bat_dau, ngay_hoan_thanh, noi_dung_techlog, da_ky_crs, trang_thai, created_by) VALUES
('PBD_001', 'LBD_001', 'NV_003', '2026-11-20 01:00:00', NULL, 'Kiểm tra hệ thống thủy lực và thay lọc dầu động cơ số 1 theo định mức A-Check.', 0, 'DANG_XU_LY', 'ND_KT01');

INSERT INTO vat_tu_phu_tung (ma_vat_tu, ten_vat_tu, so_lo_seri, so_luong_ton, ton_kho_toi_thieu, don_gia, han_su_dung, created_by) VALUES
('VT_001', 'Bộ lọc dầu động cơ CFM56/LEAP', 'LOT-2026-08A', 18, 5, 14500000.00, '2028-08-31', 'ND_KT01'),
('VT_002', 'Cảm biến áp suất lốp càng chính','SN-TYR-9921',  12, 4,  8200000.00, '2029-05-01', 'ND_KT01');

INSERT INTO chi_tiet_vat_tu_bao_duong (ma_phieu, ma_vat_tu, so_luong_su_dung, thanh_tien, created_by) VALUES
('PBD_001', 'VT_001', 2, 29000000.00, 'ND_KT01');

INSERT INTO su_co (ma_su_co, ma_chuyen_bay, ma_may_bay, ma_nguoi_bao_cao, ma_nguoi_xu_ly, loai_su_co, muc_do_nghiem_trong, vi_tri, mo_ta, anh_minh_chung, thoi_gian_bao_cao, ket_qua_khac_phuc, trang_thai, created_by) VALUES
('SC_001', 'CB_20261120_VN240', 'MB_001', 'NV_002', 'NV_001', 'THOI_TIET', 'TRUNG_BINH', 'Đường băng 11L/29R Nội Bài', 'Sương mù dày làm giảm tầm nhìn RVR xuống 650m, cần điều chỉnh lùi giờ khởi hành VN240.', NULL, '2026-11-20 06:50:00', NULL, 'DANG_XU_LY', 'ND_MD01');

-- 8. TÀI CHÍNH DOANH THU (F14)
INSERT INTO giao_dich_thanh_toan (ma_giao_dich, ma_dat_cho, ma_giao_dich_cong_tt, kenh_thanh_toan, so_tien, thoi_gian_giao_dich, trang_thai_doi_soat, created_by) VALUES
('GD_001', 'DC_001', 'VNPAY-20261115-88912', 'CONG_TT_ONLINE', 2430000.00, '2026-11-15 10:22:10', 'DA_KHOP',       'SYSTEM'),
('GD_002', 'DC_002', 'MOMO-20261118-55201',  'CONG_TT_ONLINE', 1850000.00, '2026-11-18 14:07:35', 'CHUA_DOI_SOAT', 'SYSTEM');

INSERT INTO hoa_don_dien_tu (ma_hoa_don, ma_dat_cho, so_hoa_don, ma_so_thue, ten_don_vi, tong_tien_truoc_thue, tien_thue_vat, ngay_phat_hanh, created_by) VALUES
('HD_001', 'DC_001', 'INV-2026-000896', '0100107518', 'Công ty TNHH Công nghệ Hàng không Việt', 2250000.00, 180000.00, '2026-11-15 10:25:00', 'ND_TC01');

INSERT INTO chi_phi_khai_thac (ma_chi_phi, ma_chuyen_bay, ma_phieu_bao_duong, loai_chi_phi, so_tien, ngay_ghi_nhan, mo_ta, created_by) VALUES
('CP_001', 'CB_20261120_VN214', NULL,      'NHIEN_LIEU', 95000000.00, '2026-11-20', 'Chi phí nhiên liệu Jet A-1 chuyến bay VN214',       'ND_TC01'),
('CP_002', NULL,                'PBD_001', 'BAO_DUONG',  29000000.00, '2026-11-20', 'Chi phí vật tư xuất kho cho phiếu bảo dưỡng PBD_001','ND_TC01');

INSERT INTO cong_no_doi_tac (ma_cong_no, ten_doi_tac, loai_cong_no, so_tien_no, han_thanh_toan, trang_thai, created_by) VALUES
('CN_001', 'Công ty TNHH Nhiên liệu Hàng không Skypec', 'PHAI_TRA', 450000000.00, '2026-12-05', 'CHUA_THANH_TOAN', 'ND_TC01'),
('CN_002', 'Đại lý Vé máy bay Đông Dương Travel',       'PHAI_THU', 120000000.00, '2026-11-28', 'CHUA_THANH_TOAN', 'ND_TC01');

INSERT INTO chot_ca_thu_ngan (ma_chot_ca, ma_nhan_vien, ngay_chot_ca, tong_tien_mat, tong_chuyen_khoan, trang_thai_khoa_so, created_by) VALUES
('CC_TN_001', 'NV_002', '2026-11-19', 14500000.00, 38200000.00, 'DA_KHOA_SO', 'ND_TC01');

-- 9. TÍCH HỢP IOT, PHÂN TÍCH AI & BÁO CÁO THỐNG KÊ (F17 - F20)
INSERT INTO thiet_bi_iot (ma_thiet_bi_iot, ma_san_bay, ma_may_bay, loai_cam_bien, nguong_canh_bao_vang, nguong_canh_bao_do, trang_thai_ket_noi, created_by) VALUES
('IOT_HAN_WX01', 'SB_HAN', NULL,     'THOI_TIET_DUONG_BANG', 25.00,  35.00, 'TRUC_TUYEN', 'ND_KT01'),
('IOT_MB1_ENG1', NULL,     'MB_001', 'DONG_CO_MAY_BAY',     850.00, 950.00, 'TRUC_TUYEN', 'ND_KT01');

INSERT INTO du_lieu_cam_bien_iot (ma_thiet_bi_iot, du_lieu_json, muc_canh_bao, thoi_gian_nhan, created_by) VALUES
('IOT_HAN_WX01', JSON_OBJECT('nhiet_do_c', 22.5, 'toc_do_gio_kt', 14.2, 'tam_nhin_rvr_m', 650, 'luong_mua_mm', 1.2), 'VANG', '2026-11-20 06:45:00', 'SYSTEM'),
('IOT_MB1_ENG1', JSON_OBJECT('egt_c', 715.0, 'n1_pct', 84.5, 'oil_pressure_psi', 52.0, 'fuel_flow_kgh', 2450),       'BINH_THUONG', '2026-11-20 07:30:00', 'SYSTEM');

INSERT INTO du_bao_ai (ma_chuyen_bay, ma_duong_bay, loai_du_bao, moc_du_bao, xac_suat_tre, so_phut_tre_du_kien, luu_luong_khach_du_bao, goi_y_dieu_phoi, thoi_gian_tao, created_by) VALUES
('CB_20261120_VN240', 'RT_HAN_PQC', 'TRE_CHUYEN', 'TRUOC_4H', 76.50, 30, NULL, 'Gợi ý: Chuyển Gate 04 sang Gate 02 để rút ngắn thời gian di chuyển xe buýt 12 phút; thông báo sớm cho hành khách qua Cổng thông tin.', '2026-11-20 07:00:00', 'SYSTEM'),
(NULL, 'RT_HAN_SGN', 'LUU_LUONG_KHACH', '7_30_NGAY', NULL, NULL, 14500, 'Gợi ý: Tăng thêm 2 quầy Check-in khung giờ 07:00 - 09:00 tại Nhà ga T1 Nội Bài.', '2026-11-20 06:00:00', 'SYSTEM');

INSERT INTO bao_cao_thong_ke (ma_bao_cao, ma_nguoi_lap, loai_bao_cao, ky_bao_cao, du_lieu_tong_hop, duong_dan_file, ngay_lap, created_by) VALUES
('BC_2026_11_OTP', 'ND_BGD01', 'OTP_CHUYEN_BAY', 'Tháng 11/2026', JSON_OBJECT('tong_chuyen', 385, 'dung_gio', 348, 'ty_le_otp_pct', 90.39, 'hanh_ly_that_lac_pct', 0.04), '/reports/BC_2026_11_OTP.pdf', '2026-11-20 08:00:00', 'ND_BGD01');
