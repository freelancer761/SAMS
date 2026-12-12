/*
 * SAMS · Nhóm 8 · F02 · Truy vấn sơ đồ ghế
 * Phân tích F02 — Bùi Trần Thanh Tùng
 * Thiết kế F02 — Nguyễn Duy Hoàng
 */
package com.acv.sams.f02.repository;
import com.acv.sams.f02.entity.GheNgoi;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface GheNgoiRepository extends JpaRepository<GheNgoi,String> {
 List<GheNgoi> findByMaMayBayAndArchivedAtIsNullOrderBySoGheAsc(String id);
}
