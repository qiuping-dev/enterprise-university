package org.office.starter.repository;

import org.office.starter.entity.ServiceFeeConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 服务业务收费配置 Repository
 */
@Repository
public interface ServiceFeeConfigRepository extends JpaRepository<ServiceFeeConfig, Long>, JpaSpecificationExecutor<ServiceFeeConfig> {
    
    /**
     * 根据机构ID和项目代码查询配置
     */
    Optional<ServiceFeeConfig> findByEnterpriseIdAndCode(Long enterpriseId, String code);
    
    /**
     * 根据机构ID和状态查询配置列表
     */
    List<ServiceFeeConfig> findByEnterpriseIdAndStatus(Long enterpriseId, Integer status);
    
    /**
     * 根据机构ID查询所有配置（按排序字段排序）
     */
    List<ServiceFeeConfig> findByEnterpriseIdOrderBySortAsc(Long enterpriseId);
    
    /**
     * 根据机构ID和项目代码和状态查询配置
     */
    Optional<ServiceFeeConfig> findByEnterpriseIdAndCodeAndStatus(Long enterpriseId, String code, Integer status);
    
    /**
     * 根据项目代码和状态查询配置（projectCode全局唯一）
     */
    Optional<ServiceFeeConfig> findByCodeAndStatus(String code, Integer status);
    
    /**
     * 根据机构ID查询所有配置
     */
    List<ServiceFeeConfig> findByEnterpriseId(Long enterpriseId);
}

