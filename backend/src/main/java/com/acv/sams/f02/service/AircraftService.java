/*
 * SAMS · Nhóm 8 · F02 · Tra cứu máy bay, ghế và cập nhật trạng thái kỹ thuật
 * Phân tích F02 — Bùi Trần Thanh Tùng
 * Thiết kế F02 — Nguyễn Duy Hoàng
 */
package com.acv.sams.f02.service;
import com.acv.sams.f02.repository.*;
import com.acv.sams.f02.entity.*;
import com.acv.sams.f02.constant.AircraftTechStatus;
import com.acv.sams.common.exception.*;
import com.acv.sams.common.security.CurrentUser;
import com.acv.sams.f01.integration.AuditLogPort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;
import java.time.Instant;
@Service
public class AircraftService {
 private final MayBayRepository aircraft; private final GheNgoiRepository seats; private final AuditLogPort audit; private final CurrentUser user;
 public AircraftService(MayBayRepository aircraft,GheNgoiRepository seats,AuditLogPort audit,CurrentUser user){this.aircraft=aircraft;this.seats=seats;this.audit=audit;this.user=user;}
 @Transactional(readOnly=true) public List<MayBay> list(){return aircraft.findByArchivedAtIsNullOrderBySoHieuDangKyAsc();}
 @Transactional(readOnly=true) public MayBay get(String id){return aircraft.findByMaMayBayAndArchivedAtIsNull(id).orElseThrow(()->new BusinessException(ErrorCode.RESOURCE_NOT_FOUND,"Không tìm thấy máy bay"));}
 @Transactional(readOnly=true) public List<GheNgoi> seats(String id){get(id);return seats.findByMaMayBayAndArchivedAtIsNullOrderBySoGheAsc(id);}
 @Transactional public MayBay status(String id,AircraftTechStatus status,String reason,Long version){
  MayBay a=get(id);if(!Objects.equals(a.getVersion(),version))throw new BusinessException(ErrorCode.OPTIMISTIC_LOCK_CONFLICT,"Phiên bản đã thay đổi");
  if(a.getTrangThaiKyThuat()==AircraftTechStatus.DANG_BAY||status==AircraftTechStatus.DANG_BAY)throw new BusinessException(ErrorCode.INVALID_STATUS_TRANSITION,"Không đổi trạng thái đang bay bằng API kỹ thuật");
  if(status==AircraftTechStatus.AOG&&(reason==null||reason.isBlank()))throw new BusinessException(ErrorCode.VALIDATION_ERROR,"Cần lý do AOG");
  var old=a.getTrangThaiKyThuat();a.setTrangThaiKyThuat(status);a.setUpdatedAt(Instant.now());aircraft.saveAndFlush(a);
  audit.record("AIRCRAFT_STATUS_CHANGE","may_bay",old,Map.of("id",id,"status",status,"reason",reason==null?"":reason),user.getUserId());return a;
 }
}
