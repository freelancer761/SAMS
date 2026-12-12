/*
 * SAMS · Nhóm 8 · Kiểu dữ liệu dùng chung cho các phân hệ
 * Biểu đồ lớp toàn hệ thống — Bùi Trần Thanh Tùng
 * Kiến trúc và công nghệ — Nguyễn Anh Trường
 */
export type AirportStatus = 'HOAT_DONG' | 'BAO_TRI' | 'DONG_CUA_TAM_THOI';
export type RunwayStatus = 'MO_CUA' | 'BAO_TRI' | 'DONG_CUA';
export type TerminalType = 'NOI_DIA' | 'QUOC_TE';
export type GateType = 'CAU_ONG_LONG' | 'XE_BUYT';
export type GateStatus = 'TRONG' | 'DANG_SU_DUNG' | 'BAO_TRI';
export type WingspanCode = 'CODE_C' | 'CODE_E' | 'CODE_F';
export type StandStatus = 'TRONG' | 'CO_MAY_BAY' | 'BAO_TRI';
export type RouteStatus = 'HOAT_DONG' | 'TAM_DUNG';

export type AircraftTechStatus = 'SAN_SANG' | 'DANG_BAY' | 'BAO_DUONG' | 'AOG';
export type CabinClass = 'THUONG_GIA' | 'PHO_THONG_DB' | 'PHO_THONG';
export type SeatStatus = 'HOAT_DONG' | 'KHOA_KY_THUAT';

export type FlightStatus =
  | 'DA_LEN_LICH'
  | 'SAN_SANG_KHAI_THAC'
  | 'CHECK_IN'
  | 'BOARDING'
  | 'DANG_BAY'
  | 'DA_HA_CANH'
  | 'TRE_CHUYEN'
  | 'DA_HUY';

export type BaggageStatus =
  'TIEP_NHAN' | 'SOI_CHIEU' | 'PHAN_LOAI' | 'LEN_MAY_BAY' | 'BANG_CHUYEN' | 'DA_TRA' | 'THAT_LAC';

export type UserRole =
  | 'ROLE_QTHT' // Quản trị hệ thống
  | 'ROLE_NVVP' // Điều hành bay / Văn phòng
  | 'ROLE_NVKT' // Kỹ sư kỹ thuật MRO
  | 'ROLE_NVMD' // Nhân viên mặt đất
  | 'ROLE_NVTB'
  | 'ROLE_NVKTTC'
  | 'ROLE_QLNS'
  | 'ROLE_KH'
  | 'ROLE_BGD'; // Ban Giám đốc

export interface Airport {
  maSanBay: string;
  maIATA: string;
  tenSanBay: string;
  thanhPho: string;
  quocGia: string;
  muiGio: string;
  trangThai: AirportStatus;
  version: number;
}

export interface Terminal {
  maNhaGa: string;
  maSanBay: string;
  tenNhaGa: string;
  loaiNhaGa: TerminalType;
  sucChua: number;
}

export interface Runway {
  maDuongBang: string;
  maSanBay: string;
  kyHieu: string;
  chieuDaiM: number;
  chieuRongM: number;
  nangLucSlotGio: number;
  trangThai: RunwayStatus;
  version: number;
}

export interface Gate {
  maCong: string;
  maNhaGa: string;
  tenCong: string;
  loaiCong: GateType;
  trangThai: GateStatus;
  maxWingspan: WingspanCode;
  chuyenBayHienTai?: string;
  version: number;
}

export interface Stand {
  maBaiDo: string;
  maSanBay: string;
  maCodeSaiCanh: WingspanCode;
  trangThai: StandStatus;
  mayBayHienTai?: string;
  version: number;
}

export interface Route {
  maDuongBay: string;
  maSanBayDi: string;
  maSanBayDen: string;
  khoangCachKm: number;
  thoiGianBayPhut: number;
  trangThai: RouteStatus;
}

export interface Seat {
  maGhe: string;
  maMayBay: string;
  soGhe: string;
  hangKhoang: CabinClass;
  cuaThoatHiem: boolean;
  trangThai: SeatStatus;
}

export interface Aircraft {
  maMayBay: string;
  soHieuDangKy: string;
  soSeriMSN: string;
  dongMayBay: string;
  wingspanCode: WingspanCode;
  namSanXuat: number;
  tongSoGhe: number;
  tongGioBayFH: number;
  tongChuKyFC: number;
  trangThaiKyThuat: AircraftTechStatus;
  maSanBayHienTai: string;
  lyDoAOG?: string;
  version: number;
}

export interface Flight {
  stdGoc?: string;
  chuKyLapTuan?: string[];
  denNgay?: string;
  maChuyenBay: string;
  soHieuChuyenBay: string;
  maDuongBay: string;
  sanBayDi: string;
  sanBayDen: string;
  ngayBay: string;
  gioKhoiHanhDuKien: string;
  gioHaCanhDuKien: string;
  gioCatCanhThucTe?: string | null;
  gioHaCanhThucTe?: string | null;
  maMayBay?: string | null;
  soHieuMayBay?: string | null;
  maCong?: string | null;
  maBaiDo?: string | null;
  trangThai: FlightStatus;
  maNguyenNhanTre?: string | null;
  lyDoDieuChinh?: string | null;
  version: number;
}

export interface BoardingPass {
  maThe: string;
  maVe: string;
  soHieuChuyenBay: string;
  tenHanhKhach: string;
  soGhe: string;
  cuaKhoiHanh: string;
  gioLenMayBay: string;
  maQR: string;
  daLenMayBay: boolean;
  thoiGianQuet?: string;
}

export interface Baggage {
  cuocQuaCan: number;
  pir?: string;
  history: Record<string, any>[];
  maHanhLy: string;
  maVe: string;
  soHieuChuyenBay: string;
  tenHanhKhach: string;
  maTheQR: string;
  trongLuongKg: number;
  trangThai: BaggageStatus;
  viTriHienTai: string;
  thoiGianQuetCuoi: string;
}

export interface TurnaroundTask {
  id: string;
  maChuyenBay: string;
  taskName: string;
  serviceType: 'NHIEN_LIEU' | 'SUAT_AN' | 'VE_SINH' | 'BOC_XEP' | 'KY_THUAT';
  allocatedMinutes: number;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
}

export interface IoTWeather {
  airportId: string;
  nhietDoC: number;
  tocDoGioKt: number;
  huongGio: string;
  tamNhinRvrM: number;
  mucCanhBao: 'BINH_THUONG' | 'VANG' | 'DO';
  iotStatus: 'ONLINE' | 'STALE_DATA';
  capNhatLuc: string;
}

export interface EngineTelemetry {
  maMayBay: string;
  egtNhietDoKhiXa: number;
  tocDoQuayN1: number;
  apSuatDauPsi: number;
  mucCanhBao: 'BINH_THUONG' | 'VANG' | 'DO';
  capNhatLuc: string;
}

export interface AIPrediction {
  maChuyenBay: string;
  mocDuBao: 'TRUOC_4H' | 'TRUOC_90P' | 'TRUOC_30P';
  xacSuatTre: number;
  soPhutTreDuKien: number;
  goiYDieuPhoi: string[];
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  action: string;
  entity: string;
  entityId: string;
  details: string;
}
