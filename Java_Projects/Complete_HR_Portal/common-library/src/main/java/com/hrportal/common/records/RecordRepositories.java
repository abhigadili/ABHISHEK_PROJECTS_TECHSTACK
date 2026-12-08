package com.hrportal.common.records;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public final class RecordRepositories {
    private RecordRepositories() {
    }

    public interface RecordRepository extends JpaRepository<RecordEntity, String>, JpaSpecificationExecutor<RecordEntity> {
        @Query("select r.status, count(r), coalesce(sum(r.amount),0) from RecordEntity r where r.module = :m and r.collection = :c group by r.status")
        List<Object[]> statusStats(@Param("m") String module, @Param("c") String collection);

        @Query("select function('date_format', r.createdAt, '%Y-%m'), count(r), coalesce(sum(r.amount),0) from RecordEntity r where r.module = :m and r.collection = :c group by function('date_format', r.createdAt, '%Y-%m') order by 1")
        List<Object[]> monthlyStats(@Param("m") String module, @Param("c") String collection);

        @Query("select coalesce(r.category,'-'), count(r), coalesce(sum(r.amount),0) from RecordEntity r where r.module = :m and r.collection = :c group by r.category")
        List<Object[]> categoryStats(@Param("m") String module, @Param("c") String collection);

        long countByModuleAndCollectionAndRefCodeStartingWith(String module, String collection, String prefix);
    }

    public interface RecordCommentRepository extends JpaRepository<RecordComment, String> {
        List<RecordComment> findByRecordIdOrderByCreatedAtAsc(String recordId);
    }

    public interface RecordAttachmentRepository extends JpaRepository<RecordAttachment, String> {
        List<RecordAttachment> findByRecordIdOrderByCreatedAtAsc(String recordId);
    }
}
