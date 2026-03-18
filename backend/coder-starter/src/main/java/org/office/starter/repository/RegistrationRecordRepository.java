package org.office.starter.repository;

import org.office.starter.entity.RegistrationRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 报名记录 Repository
 */
@Repository
public interface RegistrationRecordRepository extends JpaRepository<RegistrationRecord, Long>, JpaSpecificationExecutor<RegistrationRecord> {
    
    /**
     * 根据机构ID查询报名记录列表
     */
    List<RegistrationRecord> findByEnterpriseId(Long enterpriseId);
    
    /**
     * 根据配置ID查询报名记录列表
     */
    List<RegistrationRecord> findByConfigId(Long configId);
    
    /**
     * 根据用户ID查询报名记录列表
     */
    List<RegistrationRecord> findByUserId(Long userId);
    
    /**
     * 根据机构ID和配置类型查询报名记录列表
     */
    List<RegistrationRecord> findByEnterpriseIdAndConfigType(Long enterpriseId, String configType);
    
    /**
     * 根据用户ID和配置类型查询报名记录列表
     */
    List<RegistrationRecord> findByUserIdAndConfigType(Long userId, String configType);
    
    /**
     * 根据用户ID、配置类型和状态查询报名记录列表
     */
    List<RegistrationRecord> findByUserIdAndConfigTypeAndStatus(Long userId, String configType, Integer status);
    
    /**
     * 根据企业ID列表和状态查询已通过报名的用户ID列表（去重）
     * @param enterpriseIds 企业ID列表
     * @param status 状态（1-已通过）
     * @return 用户ID列表
     */
    @org.springframework.data.jpa.repository.Query("SELECT DISTINCT r.userId FROM RegistrationRecord r WHERE r.enterpriseId IN :enterpriseIds AND r.status = :status")
    List<Long> findDistinctUserIdByEnterpriseIdInAndStatus(@org.springframework.data.repository.query.Param("enterpriseIds") List<Long> enterpriseIds, @org.springframework.data.repository.query.Param("status") Integer status);
    
    /**
     * 根据企业ID列表查询有已通过报名记录的企业ID列表（去重）
     * @param enterpriseIds 企业ID列表
     * @param status 状态（1-已通过）
     * @return 企业ID列表
     */
    @org.springframework.data.jpa.repository.Query("SELECT DISTINCT r.enterpriseId FROM RegistrationRecord r WHERE r.enterpriseId IN :enterpriseIds AND r.status = :status")
    List<Long> findDistinctEnterpriseIdByEnterpriseIdInAndStatus(@org.springframework.data.repository.query.Param("enterpriseIds") List<Long> enterpriseIds, @org.springframework.data.repository.query.Param("status") Integer status);
}

