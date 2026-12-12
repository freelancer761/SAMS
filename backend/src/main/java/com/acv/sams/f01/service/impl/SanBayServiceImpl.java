/*
 * SAMS · Nhóm 8 · F01 · Xử lý nghiệp vụ sân bay và kiểm tra xung đột đường băng
 * Phân tích F01 — Bùi Trần Thanh Tùng
 * Thiết kế F01 — Nguyễn Duy Hoàng
 */
package com.acv.sams.f01.service.impl;

import com.acv.sams.common.api.PageResponse;
import com.acv.sams.common.exception.BusinessException;
import com.acv.sams.common.exception.ErrorCode;
import com.acv.sams.common.security.CurrentUser;
import com.acv.sams.f01.constant.AirportStatus;
import com.acv.sams.f01.constant.RunwayStatus;
import com.acv.sams.f01.dto.request.CreateAirportRequest;
import com.acv.sams.f01.dto.request.UpdateRunwayStatusRequest;
import com.acv.sams.f01.dto.response.AirportMonitoringResponse;
import com.acv.sams.f01.dto.response.AirportResponse;
import com.acv.sams.f01.entity.DuongBang;
import com.acv.sams.f01.entity.SanBay;
import com.acv.sams.f01.exception.DuplicateIataCodeException;
import com.acv.sams.f01.exception.RunwaySlotConflictException;
import com.acv.sams.f01.integration.AuditLogPort;
import com.acv.sams.f01.integration.FlightConflictQueryPort;
import com.acv.sams.f01.integration.IoTTelemetryQueryPort;
import com.acv.sams.f01.repository.DuongBangRepository;
import com.acv.sams.f01.repository.SanBayRepository;
import com.acv.sams.f01.service.SanBayService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class SanBayServiceImpl implements SanBayService {

    private final SanBayRepository sanBayRepository;
    private final DuongBangRepository duongBangRepository;
    private final FlightConflictQueryPort flightConflictQueryPort;
    private final IoTTelemetryQueryPort ioTTelemetryQueryPort;
    private final AuditLogPort auditLogPort;
    private final CurrentUser currentUser;
    private final org.springframework.jdbc.core.JdbcTemplate jdbc;

    @Override
    @Transactional
    public AirportResponse createAirport(CreateAirportRequest req) {
        // 1. Kiểm tra mã IATA duy nhất
        if (sanBayRepository.existsByMaIataIgnoreCaseAndArchivedAtIsNull(req.maIATA())) {
            throw new DuplicateIataCodeException(req.maIATA());
        }

        // 2. Chuyển đổi DTO sang Entity
        SanBay entity = new SanBay();
        entity.setMaSanBay(req.maSanBay());
        entity.setMaIata(req.maIATA().toUpperCase());
        entity.setTenSanBay(req.tenSanBay());
        entity.setThanhPho(req.thanhPho());
        entity.setQuocGia(req.quocGia());
        entity.setMuiGio(req.muiGio() != null ? req.muiGio() : "UTC+7");
        entity.setTrangThai(req.trangThai());
        entity.setCreatedBy(currentUser.getUserId());
        entity.setCreatedAt(Instant.now());

        SanBay saved = sanBayRepository.save(entity);

        // 3. Ghi Audit Log bất biến trong cùng transaction
        auditLogPort.record("TAO_SAN_BAY", "san_bay", null, saved, currentUser.getUserId());
        log.info("Cảng hàng không đã tạo thành công maSanBay={}, maIATA={}, user={}", saved.getMaSanBay(), saved.getMaIata(), currentUser.getUserId());

        return mapToResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public AirportResponse getAirportDetail(String id) {
        SanBay entity = sanBayRepository.findByMaSanBayAndArchivedAtIsNull(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy sân bay với mã: " + id));
        return mapToResponse(entity);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<AirportResponse> listAirports(String keyword, Pageable pageable) {
        Page<SanBay> page = keyword == null || keyword.isBlank()
                ? sanBayRepository.findByArchivedAtIsNull(pageable)
                : sanBayRepository.searchAirports(keyword.trim(), pageable);
        return PageResponse.of(page.map(this::mapToResponse));
    }

    @Override
    @Transactional
    public void updateRunwayStatus(String runwayId, UpdateRunwayStatusRequest request) {
        DuongBang runway = duongBangRepository.findByMaDuongBangAndArchivedAtIsNull(runwayId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy đường băng với mã: " + runwayId));

        if (!java.util.Objects.equals(runway.getVersion(), request.version())) throw new BusinessException(ErrorCode.OPTIMISTIC_LOCK_CONFLICT, "Phiên bản đường băng đã thay đổi");

        // Kiểm tra xung đột an toàn khai thác bay (F03) khi đóng/bảo trì đường băng
        if (request.trangThai() != RunwayStatus.MO_CUA) {
            boolean hasConflicts = flightConflictQueryPort.hasActiveRunwayConflicts(runway.getMaSanBay(), runwayId);
            if (hasConflicts) {
                log.warn("Từ chối chuyển trạng thái đường băng id={} sang {}: Xung đột slot bay", runwayId, request.trangThai());
                throw new RunwaySlotConflictException(runway.getKyHieu());
            }
        }

        RunwayStatus oldStatus = runway.getTrangThai();
        runway.setTrangThai(request.trangThai());
        runway.setUpdatedAt(Instant.now());

        duongBangRepository.save(runway);

        auditLogPort.record("CAP_NHAT_DUONG_BANG", "duong_bang", oldStatus, java.util.Map.of("status",request.trangThai(),"reason",request.lyDo(),"runwayId",runwayId), currentUser.getUserId());
        log.info("Trạng thái đường băng đã cập nhật id={}, kyHieu={}, status={}", runwayId, runway.getKyHieu(), request.trangThai());
    }

    @Override
    @Transactional(readOnly = true)
    public AirportMonitoringResponse getOperationalStatus(String airportId) {
        SanBay sanBay = sanBayRepository.findByMaSanBayAndArchivedAtIsNull(airportId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy sân bay với mã: " + airportId));

        // Thống kê đường băng
        int totalRunways = duongBangRepository.findByMaSanBayAndArchivedAtIsNull(airportId).size();
        int openRunways = (int) duongBangRepository.countByMaSanBayAndTrangThaiAndArchivedAtIsNull(airportId, RunwayStatus.MO_CUA);
        int maintRunways = (int) duongBangRepository.countByMaSanBayAndTrangThaiAndArchivedAtIsNull(airportId, RunwayStatus.BAO_TRI);

        AirportMonitoringResponse.RunwaysSummary runwaysSummary = new AirportMonitoringResponse.RunwaysSummary(
                totalRunways, openRunways, maintRunways, totalRunways - openRunways - maintRunways
        );

        AirportMonitoringResponse.GatesSummary gatesSummary = jdbc.queryForObject("SELECT count(*),count(*) FILTER (WHERE g.trang_thai='DANG_SU_DUNG'),count(*) FILTER (WHERE g.trang_thai='TRONG'),count(*) FILTER (WHERE g.trang_thai='BAO_TRI') FROM cong_ra_may_bay g JOIN nha_ga n ON n.ma_nha_ga=g.ma_nha_ga WHERE n.ma_san_bay=? AND g.archived_at IS NULL AND n.archived_at IS NULL", (rs,i)->new AirportMonitoringResponse.GatesSummary(rs.getInt(1),rs.getInt(2),rs.getInt(3),rs.getInt(4)),airportId);
        AirportMonitoringResponse.StandsSummary standsSummary = jdbc.queryForObject("SELECT count(*),count(*) FILTER (WHERE trang_thai='CO_MAY_BAY'),count(*) FILTER (WHERE trang_thai='TRONG'),count(*) FILTER (WHERE trang_thai='BAO_TRI') FROM bai_do WHERE ma_san_bay=? AND archived_at IS NULL",(rs,i)->new AirportMonitoringResponse.StandsSummary(rs.getInt(1),rs.getInt(2),rs.getInt(3),rs.getInt(4)),airportId);

        // Gọi F17 TimescaleDB với cơ chế Graceful Degradation (STALE_DATA) theo Mục 8.1
        AirportMonitoringResponse.WeatherSummary weather;
        String iotStatus = "ONLINE";
        try {
            weather = ioTTelemetryQueryPort.getLatestRunwayWeather(airportId, Duration.ofMillis(800));
        } catch (Exception ex) {
            log.warn("Cảm biến IoT F17 mất tín hiệu cho airportId={}, kích hoạt STALE_DATA fallback", airportId);
            weather = ioTTelemetryQueryPort.getLastKnownWeather(airportId);
            iotStatus = weather == null ? "UNAVAILABLE" : "STALE_DATA";
        }

        return new AirportMonitoringResponse(
                sanBay.getMaSanBay(),
                sanBay.getMaIata(),
                runwaysSummary,
                gatesSummary,
                standsSummary,
                iotStatus,
                weather
        );
    }

    @Override
    @Transactional(readOnly = true)
    public boolean checkIataAvailable(String iataCode, String excludeId) {
        Optional<SanBay> existing = sanBayRepository.findByMaIataIgnoreCaseAndArchivedAtIsNull(iataCode);
        if (existing.isEmpty()) {
            return true;
        }
        return excludeId != null && existing.get().getMaSanBay().equalsIgnoreCase(excludeId);
    }

    private AirportResponse mapToResponse(SanBay entity) {
        return new AirportResponse(
                entity.getMaSanBay(),
                entity.getMaIata(),
                entity.getTenSanBay(),
                entity.getThanhPho(),
                entity.getQuocGia(),
                entity.getMuiGio(),
                entity.getTrangThai(),
                entity.getVersion()
        );
    }
}
