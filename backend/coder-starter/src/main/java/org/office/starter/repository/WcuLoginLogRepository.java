package org.office.starter.repository;

import org.office.starter.entity.WcuLoginLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * API请求日志Repository
 */
@Repository
public interface WcuLoginLogRepository extends JpaRepository<WcuLoginLog, Long> {
}






