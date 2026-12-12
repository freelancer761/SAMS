/*
 * SAMS · Nhóm 8 · Lớp thực thể cơ sở chứa bộ 5 trường kỹ thuật: createdAt, createdBy, updatedAt, version và archivedAt
 * Kiến trúc và công nghệ — Nguyễn Anh Trường
 * Quy ước lập trình — Bùi Trần Thanh Tùng
 */
package com.acv.sams.common.entity;

import jakarta.persistence.Column;
import jakarta.persistence.MappedSuperclass;
import jakarta.persistence.Version;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@MappedSuperclass
@Getter
@Setter
public abstract class BaseAuditEntity {

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "created_by", length = 50, updatable = false)
    private String createdBy;

    @Column(name = "updated_at")
    private Instant updatedAt;

    @Version
    @Column(name = "version", nullable = false)
    private Long version = 0L;

    @Column(name = "archived_at")
    private Instant archivedAt;

    public boolean isArchived() {
        return archivedAt != null;
    }
}
