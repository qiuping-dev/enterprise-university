package org.office.starter.repository;

import org.office.starter.entity.UserBusinessProcessLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 业务流程日志 Repository
 */
@Repository
public interface UserBusinessProcessLogRepository extends JpaRepository<UserBusinessProcessLog, Long> {
    
    /**
     * 根据机构ID和业务流程ID查询日志列表（按创建时间倒序）
     */
    List<UserBusinessProcessLog> findByEnterpriseIdAndUserBusinessProcessIdOrderByCreatedAtDesc(
        Long enterpriseId, Long userBusinessProcessId);
    
    /**
     * 根据业务流程ID查询日志列表
     */
    List<UserBusinessProcessLog> findByUserBusinessProcessIdOrderByCreatedAtDesc(Long userBusinessProcessId);
}

