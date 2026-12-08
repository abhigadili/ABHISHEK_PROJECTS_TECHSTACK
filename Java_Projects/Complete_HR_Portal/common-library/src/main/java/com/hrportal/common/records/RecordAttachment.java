package com.hrportal.common.records;

import com.hrportal.common.persistence.BaseEntity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "hr_record_attachments", indexes = @Index(name = "idx_ra_record", columnList = "record_id"))
public class RecordAttachment extends BaseEntity {
    @Column(name = "record_id", nullable = false, length = 36)
    private String recordId;
    @Column(name = "file_name", nullable = false, length = 255)
    private String fileName;
    @Column(name = "content_type", length = 120)
    private String contentType;
    @Column(name = "size_bytes", nullable = false)
    private long sizeBytes;
    @Column(name = "storage_path", nullable = false, length = 500)
    private String storagePath;
}
