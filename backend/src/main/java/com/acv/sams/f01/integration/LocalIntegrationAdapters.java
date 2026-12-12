/*
 * SAMS · Nhóm 8 · F01 · Bộ tích hợp cục bộ của F01
 * Phân tích F01 — Bùi Trần Thanh Tùng
 * Thiết kế F01 — Nguyễn Duy Hoàng
 */
package com.acv.sams.f01.integration;
import com.acv.sams.f01.dto.response.AirportMonitoringResponse.WeatherSummary;
import com.acv.sams.common.exception.BusinessException;
import com.acv.sams.common.exception.ErrorCode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;
import java.time.Duration;
@Configuration
public class LocalIntegrationAdapters {
 @Bean AuditLogPort auditLogPort(JdbcTemplate jdbc,ObjectMapper mapper){return (action,table,oldData,newData,user)->{
  try{jdbc.update("INSERT INTO nhat_ky_he_thong(ma_nguoi_dung,hanh_dong,bang_tac_dong,du_lieu_cu,du_lieu_moi) VALUES (?,?,?,CAST(? AS jsonb),CAST(? AS jsonb))",user,action,table,mapper.writeValueAsString(oldData),mapper.writeValueAsString(newData));}
  catch(com.fasterxml.jackson.core.JsonProcessingException e){throw new IllegalStateException("Cannot serialize audit event",e);}
 };}
 @Bean FlightConflictQueryPort flightConflictQueryPort(JdbcTemplate jdbc){return new FlightConflictQueryPort(){
  public boolean hasActiveRunwayConflicts(String airportId,String runwayId){ // no runway assignment exists yet; conservative airport-wide check
   return Boolean.TRUE.equals(jdbc.queryForObject("SELECT EXISTS (SELECT 1 FROM chuyen_bay c JOIN duong_bay d ON d.ma_duong_bay=c.ma_duong_bay WHERE c.archived_at IS NULL AND c.trang_thai IN ('BOARDING','DANG_BAY') AND (d.ma_san_bay_di=? OR d.ma_san_bay_den=?))",Boolean.class,airportId,airportId));
  }
  public boolean isGateInActiveBoarding(String gateId){return Boolean.TRUE.equals(jdbc.queryForObject("SELECT EXISTS (SELECT 1 FROM chuyen_bay WHERE ma_cong_di=? AND trang_thai='BOARDING' AND archived_at IS NULL)",Boolean.class,gateId));}
 };}
 @Bean IoTTelemetryQueryPort ioTTelemetryQueryPort(){return new IoTTelemetryQueryPort(){
  public WeatherSummary getLatestRunwayWeather(String airportId,Duration timeout){throw new BusinessException(ErrorCode.DEPENDENCY_UNAVAILABLE,"Chưa kết nối nguồn IoT");}
  public WeatherSummary getLastKnownWeather(String airportId){return null;}
 };}
}
