/*
 * SAMS · Nhóm 8 · Bộ dữ liệu mẫu phía giao diện
 * Mô hình dữ liệu — Bùi Trần Thanh Tùng
 */
import {
  Airport,
  Terminal,
  Runway,
  Gate,
  Stand,
  Route,
  Aircraft,
  Seat,
  Flight,
  BoardingPass,
  Baggage,
  IoTWeather,
  EngineTelemetry,
  AIPrediction,
  AuditLog,
  TurnaroundTask
} from '../types';

export const initialAirports: Airport[] = [
  {
    maSanBay: 'SB_HAN',
    maIATA: 'HAN',
    tenSanBay: 'Cảng Hàng không Quốc tế Nội Bài',
    thanhPho: 'Hà Nội',
    quocGia: 'Việt Nam',
    muiGio: 'UTC+7',
    trangThai: 'HOAT_DONG',
    version: 1
  },
  {
    maSanBay: 'SB_SGN',
    maIATA: 'SGN',
    tenSanBay: 'Cảng Hàng không Quốc tế Tân Sơn Nhất',
    thanhPho: 'TP. Hồ Chí Minh',
    quocGia: 'Việt Nam',
    muiGio: 'UTC+7',
    trangThai: 'HOAT_DONG',
    version: 1
  },
  {
    maSanBay: 'SB_DAD',
    maIATA: 'DAD',
    tenSanBay: 'Cảng Hàng không Quốc tế Đà Nẵng',
    thanhPho: 'Đà Nẵng',
    quocGia: 'Việt Nam',
    muiGio: 'UTC+7',
    trangThai: 'HOAT_DONG',
    version: 1
  },
  {
    maSanBay: 'SB_LTH',
    maIATA: 'LTH',
    tenSanBay: 'Cảng Hàng không Quốc tế Long Thành',
    thanhPho: 'Đồng Nai',
    quocGia: 'Việt Nam',
    muiGio: 'UTC+7',
    trangThai: 'HOAT_DONG',
    version: 0
  }
];

export const initialTerminals: Terminal[] = [
  { maNhaGa: 'NG_HAN_T1', maSanBay: 'SB_HAN', tenNhaGa: 'Nhà ga T1 (Nội địa)', loaiNhaGa: 'NOI_DIA', sucChua: 3500 },
  { maNhaGa: 'NG_HAN_T2', maSanBay: 'SB_HAN', tenNhaGa: 'Nhà ga T2 (Quốc tế)', loaiNhaGa: 'QUOC_TE', sucChua: 4500 },
  { maNhaGa: 'NG_SGN_T1', maSanBay: 'SB_SGN', tenNhaGa: 'Nhà ga T1 Tân Sơn Nhất', loaiNhaGa: 'NOI_DIA', sucChua: 4000 },
  { maNhaGa: 'NG_DAD_T1', maSanBay: 'SB_DAD', tenNhaGa: 'Nhà ga T1 Đà Nẵng', loaiNhaGa: 'NOI_DIA', sucChua: 2500 }
];

export const initialRunways: Runway[] = [
  { maDuongBang: 'DB_HAN_11L', maSanBay: 'SB_HAN', kyHieu: '11L/29R', chieuDaiM: 3200, chieuRongM: 45, nangLucSlotGio: 32, trangThai: 'MO_CUA', version: 1 },
  { maDuongBang: 'DB_HAN_11R', maSanBay: 'SB_HAN', kyHieu: '11R/29L', chieuDaiM: 3800, chieuRongM: 45, nangLucSlotGio: 36, trangThai: 'MO_CUA', version: 1 },
  { maDuongBang: 'DB_SGN_25R', maSanBay: 'SB_SGN', kyHieu: '25R/07L', chieuDaiM: 3048, chieuRongM: 45, nangLucSlotGio: 30, trangThai: 'MO_CUA', version: 1 },
  { maDuongBang: 'DB_DAD_35R', maSanBay: 'SB_DAD', kyHieu: '35R/17L', chieuDaiM: 3500, chieuRongM: 45, nangLucSlotGio: 28, trangThai: 'MO_CUA', version: 1 }
];

export const initialGates: Gate[] = [
  { maCong: 'G01', maNhaGa: 'NG_HAN_T1', tenCong: 'Gate 01', loaiCong: 'CAU_ONG_LONG', trangThai: 'TRONG', maxWingspan: 'CODE_E', version: 1 },
  { maCong: 'G02', maNhaGa: 'NG_HAN_T1', tenCong: 'Gate 02', loaiCong: 'CAU_ONG_LONG', trangThai: 'DANG_SU_DUNG', maxWingspan: 'CODE_E', chuyenBayHienTai: 'VN214', version: 2 },
  { maCong: 'G05', maNhaGa: 'NG_HAN_T1', tenCong: 'Gate 05', loaiCong: 'CAU_ONG_LONG', trangThai: 'DANG_SU_DUNG', maxWingspan: 'CODE_C', chuyenBayHienTai: 'VN215', version: 3 },
  { maCong: 'G12', maNhaGa: 'NG_HAN_T1', tenCong: 'Gate 12', loaiCong: 'CAU_ONG_LONG', trangThai: 'TRONG', maxWingspan: 'CODE_E', version: 1 },
  { maCong: 'G15', maNhaGa: 'NG_HAN_T1', tenCong: 'Gate 15 (Bus)', loaiCong: 'XE_BUYT', trangThai: 'DANG_SU_DUNG', maxWingspan: 'CODE_C', chuyenBayHienTai: 'QH102', version: 1 },
  { maCong: 'G18', maNhaGa: 'NG_HAN_T1', tenCong: 'Gate 18', loaiCong: 'CAU_ONG_LONG', trangThai: 'BAO_TRI', maxWingspan: 'CODE_C', version: 2 }
];

export const initialStands: Stand[] = [
  { maBaiDo: 'BD_01', maSanBay: 'SB_HAN', maCodeSaiCanh: 'CODE_E', trangThai: 'CO_MAY_BAY', mayBayHienTai: 'VN-A868', version: 1 },
  { maBaiDo: 'BD_02', maSanBay: 'SB_HAN', maCodeSaiCanh: 'CODE_E', trangThai: 'TRONG', version: 1 },
  { maBaiDo: 'BD_03', maSanBay: 'SB_HAN', maCodeSaiCanh: 'CODE_C', trangThai: 'CO_MAY_BAY', mayBayHienTai: 'VN-A356', version: 1 },
  { maBaiDo: 'BD_04', maSanBay: 'SB_HAN', maCodeSaiCanh: 'CODE_F', trangThai: 'TRONG', version: 1 },
  { maBaiDo: 'BD_05', maSanBay: 'SB_HAN', maCodeSaiCanh: 'CODE_C', trangThai: 'BAO_TRI', version: 2 }
];

export const initialRoutes: Route[] = [
  { maDuongBay: 'HAN-SGN', maSanBayDi: 'SB_HAN', maSanBayDen: 'SB_SGN', khoangCachKm: 1160, thoiGianBayPhut: 125, trangThai: 'HOAT_DONG' },
  { maDuongBay: 'HAN-DAD', maSanBayDi: 'SB_HAN', maSanBayDen: 'SB_DAD', khoangCachKm: 630, thoiGianBayPhut: 80, trangThai: 'HOAT_DONG' },
  { maDuongBay: 'SGN-DAD', maSanBayDi: 'SB_SGN', maSanBayDen: 'SB_DAD', khoangCachKm: 605, thoiGianBayPhut: 75, trangThai: 'HOAT_DONG' },
  { maDuongBay: 'HAN-LTH', maSanBayDi: 'SB_HAN', maSanBayDen: 'SB_LTH', khoangCachKm: 1150, thoiGianBayPhut: 120, trangThai: 'HOAT_DONG' }
];

export const initialAircraft: Aircraft[] = [
  {
    maMayBay: 'MB_01',
    soHieuDangKy: 'VN-A321',
    soSeriMSN: 'MSN-7892',
    dongMayBay: 'Airbus A321neo',
    wingspanCode: 'CODE_C',
    namSanXuat: 2021,
    tongSoGhe: 203,
    tongGioBayFH: 8450.5,
    tongChuKyFC: 5120,
    trangThaiKyThuat: 'SAN_SANG',
    maSanBayHienTai: 'SB_HAN',
    version: 2
  },
  {
    maMayBay: 'MB_02',
    soHieuDangKy: 'VN-A356',
    soSeriMSN: 'MSN-8114',
    dongMayBay: 'Airbus A321neo',
    wingspanCode: 'CODE_C',
    namSanXuat: 2022,
    tongSoGhe: 203,
    tongGioBayFH: 6210.0,
    tongChuKyFC: 3890,
    trangThaiKyThuat: 'SAN_SANG',
    maSanBayHienTai: 'SB_HAN',
    version: 1
  },
  {
    maMayBay: 'MB_03',
    soHieuDangKy: 'VN-A868',
    soSeriMSN: 'MSN-38772',
    dongMayBay: 'Boeing 787-9 Dreamliner',
    wingspanCode: 'CODE_E',
    namSanXuat: 2020,
    tongSoGhe: 274,
    tongGioBayFH: 14200.2,
    tongChuKyFC: 4210,
    trangThaiKyThuat: 'DANG_BAY',
    maSanBayHienTai: 'SB_HAN',
    version: 4
  },
  {
    maMayBay: 'MB_04',
    soHieuDangKy: 'VN-A896',
    soSeriMSN: 'MSN-0988',
    dongMayBay: 'Airbus A350-900',
    wingspanCode: 'CODE_F',
    namSanXuat: 2019,
    tongSoGhe: 305,
    tongGioBayFH: 18450.0,
    tongChuKyFC: 5620,
    trangThaiKyThuat: 'BAO_DUONG',
    maSanBayHienTai: 'SB_SGN',
    version: 3
  },
  {
    maMayBay: 'MB_05',
    soHieuDangKy: 'VN-A588',
    soSeriMSN: 'MSN-4512',
    dongMayBay: 'Airbus A320-200',
    wingspanCode: 'CODE_C',
    namSanXuat: 2017,
    tongSoGhe: 180,
    tongGioBayFH: 22100.8,
    tongChuKyFC: 11450,
    trangThaiKyThuat: 'AOG',
    maSanBayHienTai: 'SB_DAD',
    lyDoAOG: 'Phát hiện rò rỉ van thủy lực cánh tà trái tại đợt kiểm tra trước bay',
    version: 5
  }
];

export const generateSeatsForAircraft = (maMayBay: string, dongMayBay: string): Seat[] => {
  const seats: Seat[] = [];
  const isWideBody = dongMayBay.includes('787') || dongMayBay.includes('A350');
  const rows = isWideBody ? 12 : 8; // demo model
  const letters = isWideBody ? ['A', 'B', 'C', 'D', 'E', 'F', 'G'] : ['A', 'B', 'C', 'D', 'E', 'F'];

  for (let r = 1; r <= rows; r++) {
    const hangKhoang: Seat['hangKhoang'] = r <= 2 ? 'THUONG_GIA' : 'PHO_THONG';
    const isExit = r === 6;
    letters.forEach((col) => {
      const soGhe = `${r}${col}`;
      const isLocked = (r === 3 && col === 'C') || (r === 5 && col === 'A');
      seats.push({
        maGhe: `G_${maMayBay}_${soGhe}`,
        maMayBay,
        soGhe,
        hangKhoang,
        cuaThoatHiem: isExit,
        trangThai: isLocked ? 'KHOA_KY_THUAT' : 'HOAT_DONG'
      });
    });
  }
  return seats;
};

export const initialFlights: Flight[] = [
  {
    maChuyenBay: 'CB_VN214',
    soHieuChuyenBay: 'VN214',
    maDuongBay: 'HAN-SGN',
    sanBayDi: 'HAN',
    sanBayDen: 'SGN',
    ngayBay: '2026-11-20',
    gioKhoiHanhDuKien: '2026-11-20T08:30:00',
    gioHaCanhDuKien: '2026-11-20T10:45:00',
    gioCatCanhThucTe: '2026-11-20T08:36:00',
    gioHaCanhThucTe: null,
    maMayBay: 'MB_03',
    soHieuMayBay: 'VN-A868',
    maCong: 'G02',
    maBaiDo: 'BD_01',
    trangThai: 'DANG_BAY',
    version: 3
  },
  {
    maChuyenBay: 'CB_VN215',
    soHieuChuyenBay: 'VN215',
    maDuongBay: 'HAN-SGN',
    sanBayDi: 'HAN',
    sanBayDen: 'SGN',
    ngayBay: '2026-11-20',
    gioKhoiHanhDuKien: '2026-11-20T10:30:00',
    gioHaCanhDuKien: '2026-11-20T12:40:00',
    gioCatCanhThucTe: null,
    gioHaCanhThucTe: null,
    maMayBay: 'MB_02',
    soHieuMayBay: 'VN-A356',
    maCong: 'G05',
    maBaiDo: 'BD_03',
    trangThai: 'BOARDING',
    version: 2
  },
  {
    maChuyenBay: 'CB_QH102',
    soHieuChuyenBay: 'QH102',
    maDuongBay: 'HAN-DAD',
    sanBayDi: 'HAN',
    sanBayDen: 'DAD',
    ngayBay: '2026-11-20',
    gioKhoiHanhDuKien: '2026-11-20T11:00:00',
    gioHaCanhDuKien: '2026-11-20T12:20:00',
    gioCatCanhThucTe: null,
    gioHaCanhThucTe: null,
    maMayBay: 'MB_01',
    soHieuMayBay: 'VN-A321',
    maCong: 'G15',
    maBaiDo: null,
    trangThai: 'SAN_SANG_KHAI_THAC',
    version: 1
  },
  {
    maChuyenBay: 'CB_VJ188',
    soHieuChuyenBay: 'VJ188',
    maDuongBay: 'HAN-SGN',
    sanBayDi: 'HAN',
    sanBayDen: 'SGN',
    ngayBay: '2026-11-20',
    gioKhoiHanhDuKien: '2026-11-20T13:15:00',
    gioHaCanhDuKien: '2026-11-20T15:25:00',
    gioCatCanhThucTe: null,
    gioHaCanhThucTe: null,
    maMayBay: null,
    soHieuMayBay: null,
    maCong: null,
    maBaiDo: null,
    trangThai: 'DA_LEN_LICH',
    version: 0
  },
  {
    maChuyenBay: 'CB_VN216',
    soHieuChuyenBay: 'VN216',
    maDuongBay: 'SGN-DAD',
    sanBayDi: 'SGN',
    sanBayDen: 'DAD',
    ngayBay: '2026-11-20',
    gioKhoiHanhDuKien: '2026-11-20T14:00:00',
    gioHaCanhDuKien: '2026-11-20T15:15:00',
    gioCatCanhThucTe: null,
    gioHaCanhThucTe: null,
    maMayBay: null,
    soHieuMayBay: null,
    maCong: null,
    maBaiDo: null,
    trangThai: 'DA_LEN_LICH',
    version: 0
  }
];

export const initialBoardingPasses: BoardingPass[] = [
  {
    maThe: 'BP_01',
    maVe: 'VE_001',
    soHieuChuyenBay: 'VN215',
    tenHanhKhach: 'NGUYEN VAN AN',
    soGhe: '1A',
    cuaKhoiHanh: 'G05',
    gioLenMayBay: '09:50',
    maQR: 'SAMS_BP_VN215_1A_NGUYEN_VAN_AN',
    daLenMayBay: true,
    thoiGianQuet: '10:02:15'
  },
  {
    maThe: 'BP_02',
    maVe: 'VE_002',
    soHieuChuyenBay: 'VN215',
    tenHanhKhach: 'TRAN THI BICH',
    soGhe: '1B',
    cuaKhoiHanh: 'G05',
    gioLenMayBay: '09:50',
    maQR: 'SAMS_BP_VN215_1B_TRAN_THI_BICH',
    daLenMayBay: true,
    thoiGianQuet: '10:04:40'
  },
  {
    maThe: 'BP_03',
    maVe: 'VE_003',
    soHieuChuyenBay: 'VN215',
    tenHanhKhach: 'LE HOANG LONG',
    soGhe: '12F',
    cuaKhoiHanh: 'G05',
    gioLenMayBay: '09:50',
    maQR: 'SAMS_BP_VN215_12F_LE_HOANG_LONG',
    daLenMayBay: false // Missing boarding passenger!
  }
];

export const initialBaggage: Baggage[] = [
  {
    maHanhLy: 'BG_01',
    history:[],cuocQuaCan:0,
    maVe: 'VE_001',
    soHieuChuyenBay: 'VN215',
    tenHanhKhach: 'NGUYEN VAN AN',
    maTheQR: 'SAMS_BAG_001_VN215',
    trongLuongKg: 18.5,
    trangThai: 'LEN_MAY_BAY',
    viTriHienTai: 'Hầm hàng FWD 1',
    thoiGianQuetCuoi: '09:45:00'
  },
  {
    maHanhLy: 'BG_02',
    history:[],cuocQuaCan:0,
    maVe: 'VE_002',
    soHieuChuyenBay: 'VN215',
    tenHanhKhach: 'TRAN THI BICH',
    maTheQR: 'SAMS_BAG_002_VN215',
    trongLuongKg: 21.0,
    trangThai: 'LEN_MAY_BAY',
    viTriHienTai: 'Hầm hàng AFT 2',
    thoiGianQuetCuoi: '09:48:30'
  },
  {
    maHanhLy: 'BG_03',
    history:[],cuocQuaCan:0,
    maVe: 'VE_003',
    soHieuChuyenBay: 'VN215',
    tenHanhKhach: 'LE HOANG LONG',
    maTheQR: 'SAMS_BAG_003_VN215',
    trongLuongKg: 24.2,
    trangThai: 'LEN_MAY_BAY', // Baggage is onboard, but passenger not yet boarded -> triggers T-15 alert!
    viTriHienTai: 'Hầm hàng AFT 2',
    thoiGianQuetCuoi: '09:52:10'
  }
];

export const initialTurnaroundTasks: TurnaroundTask[] = [
  { id: 'T_01', maChuyenBay: 'CB_VN215', taskName: 'Tra nạp nhiên liệu Jet A-1 (6,500 kg)', serviceType: 'NHIEN_LIEU', allocatedMinutes: 20, status: 'COMPLETED' },
  { id: 'T_02', maChuyenBay: 'CB_VN215', taskName: 'Chất xếp suất ăn & nước giải khát', serviceType: 'SUAT_AN', allocatedMinutes: 15, status: 'COMPLETED' },
  { id: 'T_03', maChuyenBay: 'CB_VN215', taskName: 'Vệ sinh cabin & khử trùng', serviceType: 'VE_SINH', allocatedMinutes: 15, status: 'COMPLETED' },
  { id: 'T_04', maChuyenBay: 'CB_VN215', taskName: 'Chất xếp hành lý ký gửi vào hầm hàng', serviceType: 'BOC_XEP', allocatedMinutes: 20, status: 'IN_PROGRESS' },
  { id: 'T_05', maChuyenBay: 'CB_VN215', taskName: 'Kiểm tra kỹ thuật & ký bàn giao tàu bay', serviceType: 'KY_THUAT', allocatedMinutes: 10, status: 'PENDING' }
];

export const initialIoTWeather: Record<string, IoTWeather> = {
  HAN: {
    airportId: 'HAN',
    nhietDoC: 23.4,
    tocDoGioKt: 12.8,
    huongGio: '090° (E)',
    tamNhinRvrM: 850,
    mucCanhBao: 'BINH_THUONG',
    iotStatus: 'ONLINE',
    capNhatLuc: 'Vừa cập nhật'
  },
  SGN: {
    airportId: 'SGN',
    nhietDoC: 31.8,
    tocDoGioKt: 16.5,
    huongGio: '240° (SW)',
    tamNhinRvrM: 1200,
    mucCanhBao: 'BINH_THUONG',
    iotStatus: 'ONLINE',
    capNhatLuc: 'Vừa cập nhật'
  },
  DAD: {
    airportId: 'DAD',
    nhietDoC: 26.1,
    tocDoGioKt: 24.2,
    huongGio: '040° (NE)',
    tamNhinRvrM: 450,
    mucCanhBao: 'VANG',
    iotStatus: 'ONLINE',
    capNhatLuc: 'Vừa cập nhật'
  },
  LTH: {
    airportId: 'LTH',
    nhietDoC: 29.5,
    tocDoGioKt: 8.2,
    huongGio: '180° (S)',
    tamNhinRvrM: 1500,
    mucCanhBao: 'BINH_THUONG',
    iotStatus: 'ONLINE',
    capNhatLuc: 'Vừa cập nhật'
  }
};

export const initialEngineTelemetry: Record<string, EngineTelemetry> = {
  'VN-A868': {
    maMayBay: 'VN-A868',
    egtNhietDoKhiXa: 680, // Normal is < 750C
    tocDoQuayN1: 88.5,
    apSuatDauPsi: 45.2,
    mucCanhBao: 'BINH_THUONG',
    capNhatLuc: 'Thời gian thực (In-flight)'
  },
  'VN-A356': {
    maMayBay: 'VN-A356',
    egtNhietDoKhiXa: 420,
    tocDoQuayN1: 22.0,
    apSuatDauPsi: 38.0,
    mucCanhBao: 'BINH_THUONG',
    capNhatLuc: 'Bãi đỗ G05'
  }
};

export const initialAIPredictions: Record<string, AIPrediction> = {
  CB_VN215: {
    maChuyenBay: 'CB_VN215',
    mocDuBao: 'TRUOC_30P',
    xacSuatTre: 78.4,
    soPhutTreDuKien: 22,
    goiYDieuPhoi: [
      'Thời tiết sương mù cục bộ tại hành lang tiếp cận SGN',
      'Đề xuất ưu tiên đẩy lùi sớm 5 phút để tránh nghẽn slot đường băng 11R',
      'Thông báo nhân viên Gate G05 đốc thúc hành khách còn thiếu (LE HOANG LONG)'
    ]
  },
  CB_QH102: {
    maChuyenBay: 'CB_QH102',
    mocDuBao: 'TRUOC_90P',
    xacSuatTre: 14.2,
    soPhutTreDuKien: 0,
    goiYDieuPhoi: ['Khai thác đúng giờ. Luồng giao thông đường lăn thông thoáng.']
  }
};

export const initialAuditLogs: AuditLog[] = [
  {
    id: 'LOG_001',
    timestamp: '2026-11-20 07:15:00',
    userId: 'admin_qtht',
    action: 'INIT_SYSTEM',
    entity: 'san_bay',
    entityId: 'HAN, SGN, DAD, LTH',
    details: 'Khởi tạo danh mục đa sân bay và cấu hình Row-Level Security'
  },
  {
    id: 'LOG_002',
    timestamp: '2026-11-20 08:20:12',
    userId: 'dispatcher_nvvp',
    action: 'ASSIGN_RESOURCE',
    entity: 'chuyen_bay',
    entityId: 'CB_VN214',
    details: 'Phân bổ máy bay VN-A868 (CODE_E) và cổng G02 cho chuyến bay VN214'
  },
  {
    id: 'LOG_003',
    timestamp: '2026-11-20 08:36:00',
    userId: 'pilot_crew',
    action: 'ACTUAL_TIME_UPDATE',
    entity: 'chuyen_bay',
    entityId: 'CB_VN214',
    details: 'Cập nhật giờ cất cánh thực tế ATOT: 08:36:00. Chuyển trạng thái DANG_BAY'
  },
  {
    id: 'LOG_004',
    timestamp: '2026-11-20 09:12:45',
    userId: 'tech_nvkt',
    action: 'AOG_DECLARED',
    entity: 'may_bay',
    entityId: 'VN-A588',
    details: 'Chuyển máy bay VN-A588 sang AOG do lỗi van thủy lực. Khóa tự động trên Gantt F03'
  }
];
