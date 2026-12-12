/*
 * SAMS · Nhóm 8 · F02 · Truy vấn hồ sơ máy bay
 * Phân tích F02 — Bùi Trần Thanh Tùng
 * Thiết kế F02 — Nguyễn Duy Hoàng
 */
package com.acv.sams.f02.repository;
import com.acv.sams.f02.entity.MayBay;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface MayBayRepository extends JpaRepository<MayBay,String> {
 List<MayBay> findByArchivedAtIsNullOrderBySoHieuDangKyAsc();
 Optional<MayBay> findByMaMayBayAndArchivedAtIsNull(String id);
}
