package com.hrportal.common.records;

import com.hrportal.common.persistence.BaseEntity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

/** Comment or status-change entry in a record's timeline. */
@Getter
@Setter
@Entity
@Table(name = "hr_record_comments", indexes = @Index(name = "idx_rc_record", columnList = "record_id"))
public class RecordComment extends BaseEntity {
    @Column(name = "record_id", nullable = false, length = 36)
    private String recordId;
    @Column(name = "author_employee_id", length = 36)
    private String authorEmployeeId;
    @Column(name = "author_name", length = 150)
    private String authorName;
    @Column(name = "kind", nullable = false, length = 20)
    private String kind = "COMMENT";
    @Column(name = "body", nullable = false, length = 4000)
    private String body;
}
