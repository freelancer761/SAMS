/*
 * SAMS · Nhóm 8 · Lớp thực thể cơ sở cho các bảng nhật ký kiểm toán bất biến (Append-only log)
 * Kiến trúc và công nghệ — Nguyễn Anh Trường
 * Quy ước lập trình — Bùi Trần Thanh Tùng
 */
package com.acv.sams.common.entity;

import jakarta.persistence.Column;
import jakarta.persistence.MappedSuperclass;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@MappedSuperclass
@Getter
@Setter
public abstract class BaseLogEntity {

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "created_by", length = 50, updatable = false)
    private String createdBy;
}
