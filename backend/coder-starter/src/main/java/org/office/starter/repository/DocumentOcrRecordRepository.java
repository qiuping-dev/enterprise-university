package org.office.starter.repository;

import org.office.starter.entity.DocumentOcrRecord;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DocumentOcrRecordRepository extends JpaRepository<DocumentOcrRecord, Long> {
}
