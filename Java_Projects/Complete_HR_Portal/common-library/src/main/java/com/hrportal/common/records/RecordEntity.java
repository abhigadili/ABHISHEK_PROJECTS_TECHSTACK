package com.hrportal.common.records;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;

import org.hibernate.annotations.SQLRestriction;

import com.hrportal.common.persistence.JsonMapConverter;
import com.hrportal.common.persistence.SoftDeletableEntity;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

/**
 * Generic workflow record used by the extended HR modules (recruitment, expenses, helpdesk, engagement ...).
 * One row = one business object of a named collection ("claims", "tickets", "candidates" ...). Typed, queryable
 * columns carry what lists/filters/analytics need; module specific attributes live in the JSON {@code data} column.
 */
@Getter
@Setter
@Entity
@Table(name = "hr_records", indexes = {
        @Index(name = "idx_rec_coll_status", columnList = "module,collection,status"),
        @Index(name = "idx_rec_owner", columnList = "owner_employee_id"),
        @Index(name = "idx_rec_assignee", columnList = "assignee_employee_id")})
@SQLRestriction("deleted = false")
public class RecordEntity extends SoftDeletableEntity {
    @Column(name = "module", nullable = false, length = 40)
    private String module;
    @Column(name = "collection", nullable = false, length = 60)
    private String collection;
    @Column(name = "ref_code", length = 40)
    private String refCode;
    @Column(name = "title", nullable = false, length = 250)
    private String title;
    @Column(name = "status", nullable = false, length = 40)
    private String status;
    @Column(name = "owner_employee_id", length = 36)
    private String ownerEmployeeId;
    @Column(name = "owner_name", length = 150)
    private String ownerName;
    @Column(name = "assignee_employee_id", length = 36)
    private String assigneeEmployeeId;
    @Column(name = "category", length = 80)
    private String category;
    @Column(name = "priority", length = 20)
    private String priority;
    @Column(name = "amount", precision = 15, scale = 2)
    private BigDecimal amount;
    @Column(name = "due_date")
    private LocalDate dueDate;
    @Column(name = "data", columnDefinition = "json")
    @Convert(converter = JsonMapConverter.class)
    private Map<String, Object> data = new LinkedHashMap<>();
}
