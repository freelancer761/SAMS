/*
 * SAMS · Nhóm 8 · F03 · Truy vấn chuyến bay và kiểm tra số hiệu trong ngày
 * Phân tích F03 — Bùi Trần Thanh Tùng
 * Thiết kế F03 — Nguyễn Anh Trường
 * Lập trình backend F03 — Hoàng Phúc Vũ Trụ
 * Rà soát mã nguồn F03 — Vũ Hải Dương
 */
package com.acv.sams.f03.repository;
import com.acv.sams.f03.entity.ChuyenBay;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
public interface ChuyenBayRepository extends JpaRepository<ChuyenBay,String> {
 List<ChuyenBay> findByArchivedAtIsNullOrderByGioKhoiHanhDuKienAsc();
 List<ChuyenBay> findByNgayBayAndArchivedAtIsNullOrderByGioKhoiHanhDuKienAsc(LocalDate date);
 Optional<ChuyenBay> findByMaChuyenBayAndArchivedAtIsNull(String id);
 boolean existsBySoHieuChuyenBayIgnoreCaseAndNgayBayAndArchivedAtIsNull(String no,LocalDate date);
}
