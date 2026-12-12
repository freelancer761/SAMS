/*
 * SAMS · Nhóm 8 · F03 · Kiểm tra điều kiện tạo và hủy chuyến bay
 * Phân tích F03 — Bùi Trần Thanh Tùng
 * Thiết kế F03 — Nguyễn Anh Trường
 * Lập trình backend F03 — Hoàng Phúc Vũ Trụ
 * Rà soát mã nguồn F03 — Vũ Hải Dương
 */
package com.acv.sams.f03.service;
import com.acv.sams.f03.repository.ChuyenBayRepository;
import com.acv.sams.f03.entity.ChuyenBay;
import com.acv.sams.f03.constant.FlightStatus;
import com.acv.sams.common.exception.*;
import com.acv.sams.common.security.CurrentUser;
import com.acv.sams.f01.integration.AuditLogPort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.jdbc.core.JdbcTemplate;
import java.time.*;
import java.util.*;
@Service
public class FlightService {
 private final ChuyenBayRepository flights;private final JdbcTemplate jdbc;private final AuditLogPort audit;private final CurrentUser user;
 public FlightService(ChuyenBayRepository flights,JdbcTemplate jdbc,AuditLogPort audit,CurrentUser user){this.flights=flights;this.jdbc=jdbc;this.audit=audit;this.user=user;}
 @Transactional(readOnly=true) public List<ChuyenBay> list(LocalDate day){return day==null?flights.findByArchivedAtIsNullOrderByGioKhoiHanhDuKienAsc():flights.findByNgayBayAndArchivedAtIsNullOrderByGioKhoiHanhDuKienAsc(day);}
 @Transactional(readOnly=true) public ChuyenBay get(String id){return flights.findByMaChuyenBayAndArchivedAtIsNull(id).orElseThrow(()->new BusinessException(ErrorCode.RESOURCE_NOT_FOUND,"Không tìm thấy chuyến bay"));}
 @Transactional public ChuyenBay create(String no,String route,LocalDate day,Instant departure,Instant arrival){
  no=no.trim().toUpperCase(Locale.ROOT);if(!arrival.isAfter(departure)||!day.equals(departure.atZone(ZoneId.of("Asia/Ho_Chi_Minh")).toLocalDate()))throw new BusinessException(ErrorCode.VALIDATION_ERROR,"Ngày/giờ dự kiến không hợp lệ");
  if(flights.existsBySoHieuChuyenBayIgnoreCaseAndNgayBayAndArchivedAtIsNull(no,day))throw new BusinessException(ErrorCode.DUPLICATE_FLIGHT_NUMBER,"Trùng số hiệu chuyến bay trong ngày");
  if(!Boolean.TRUE.equals(jdbc.queryForObject("SELECT EXISTS(SELECT 1 FROM duong_bay WHERE ma_duong_bay=? AND trang_thai='HOAT_DONG' AND archived_at IS NULL)",Boolean.class,route)))throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND,"Không có tuyến đang hoạt động");
  ChuyenBay f=new ChuyenBay();f.setMaChuyenBay("CB_"+UUID.randomUUID().toString().replace("-","").substring(0,16));f.setSoHieuChuyenBay(no);f.setMaDuongBay(route);f.setNgayBay(day);f.setGioKhoiHanhDuKien(departure);f.setGioHaCanhDuKien(arrival);f.setCreatedBy(user.getUserId());flights.saveAndFlush(f);audit.record("CREATE_FLIGHT","chuyen_bay",null,f,user.getUserId());return f;
 }
 @Transactional public ChuyenBay cancel(String id,String reason,Long version){
  ChuyenBay f=get(id);if(!Objects.equals(version,f.getVersion()))throw new BusinessException(ErrorCode.OPTIMISTIC_LOCK_CONFLICT,"Phiên bản đã thay đổi");
  if(!EnumSet.of(FlightStatus.DA_LEN_LICH,FlightStatus.SAN_SANG_KHAI_THAC,FlightStatus.TRE_CHUYEN).contains(f.getTrangThai()))throw new BusinessException(ErrorCode.INVALID_STATUS_TRANSITION,"Không thể hủy trong trạng thái này");
  var old=f.getTrangThai();f.setTrangThai(FlightStatus.DA_HUY);f.setUpdatedAt(Instant.now());flights.saveAndFlush(f);audit.record("CANCEL_FLIGHT","chuyen_bay",old,Map.of("id",id,"reason",reason),user.getUserId());return f;
 }
}
