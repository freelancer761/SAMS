/*
 * SAMS · Nhóm 8 · F01 · Spring Data JPA Repository quản lý truy vấn thực thể Đường băng (DuongBang)
 * Phân tích F01 — Bùi Trần Thanh Tùng
 * Thiết kế F01 — Nguyễn Duy Hoàng
 */
package com.acv.sams.f01.repository;

import com.acv.sams.f01.constant.RunwayStatus;
import com.acv.sams.f01.entity.DuongBang;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DuongBangRepository extends JpaRepository<DuongBang, String> {

    List<DuongBang> findByMaSanBayAndArchivedAtIsNull(String maSanBay);

    Optional<DuongBang> findByMaDuongBangAndArchivedAtIsNull(String maDuongBang);

    long countByMaSanBayAndTrangThaiAndArchivedAtIsNull(String maSanBay, RunwayStatus trangThai);
}
