/*
 * SAMS · Nhóm 8 · F01 · Spring Data JPA Repository quản lý truy vấn thực thể Sân bay (SanBay)
 * Phân tích F01 — Bùi Trần Thanh Tùng
 * Thiết kế F01 — Nguyễn Duy Hoàng
 */
package com.acv.sams.f01.repository;

import com.acv.sams.f01.entity.SanBay;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SanBayRepository extends JpaRepository<SanBay, String> {

    boolean existsByMaIataIgnoreCaseAndArchivedAtIsNull(String maIata);

    Optional<SanBay> findByMaSanBayAndArchivedAtIsNull(String maSanBay);

    Optional<SanBay> findByMaIataIgnoreCaseAndArchivedAtIsNull(String maIata);

    Page<SanBay> findByArchivedAtIsNull(Pageable pageable);

    @Query("SELECT s FROM SanBay s WHERE s.archivedAt IS NULL AND " +
           "(LOWER(s.tenSanBay) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(s.maIata) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<SanBay> searchAirports(@Param("keyword") String keyword, Pageable pageable);
}
