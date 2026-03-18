package org.office.starter.repository;

import org.office.starter.entity.RegistrationConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 报名配置 Repository
 */
@Repository
public interface RegistrationConfigRepository extends JpaRepository<RegistrationConfig, Long>, JpaSpecificationExecutor<RegistrationConfig> {
    
    /**
     * 根据机构ID查询报名配置列表
     */
    List<RegistrationConfig> findByEnterpriseId(Long enterpriseId);
    
    /**
     * 根据机构ID和配置类型查询报名配置
     */
    Optional<RegistrationConfig> findByEnterpriseIdAndConfigType(Long enterpriseId, String configType);
    
    /**
     * 根据机构ID和配置类型查询报名配置列表
     */
    List<RegistrationConfig> findByEnterpriseIdAndConfigTypeOrderByIdDesc(Long enterpriseId, String configType);
    
    /**
     * 根据机构ID列表和配置类型批量查询报名配置
     * 
     * @param enterpriseIds 机构ID列表
     * @param configType 配置类型
     * @return 报名配置列表
     */
    List<RegistrationConfig> findByEnterpriseIdInAndConfigType(List<Long> enterpriseIds, String configType);
}

