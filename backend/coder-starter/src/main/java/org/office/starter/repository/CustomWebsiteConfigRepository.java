package org.office.starter.repository;

import org.office.starter.entity.CustomWebsiteConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.Optional;

/**
 * 自定义网站配置数据访问接口
 */
public interface CustomWebsiteConfigRepository extends JpaRepository<CustomWebsiteConfig, Long>, JpaSpecificationExecutor<CustomWebsiteConfig> {
    
    /**
     * 根据路由路径查找配置
     * @param routePath 路由路径
     * @return 配置信息
     */
    Optional<CustomWebsiteConfig> findByRoutePath(String routePath);
    
    /**
     * 根据企业ID查找配置列表
     * @param enterpriseId 企业ID
     * @return 配置列表
     */
    List<CustomWebsiteConfig> findByEnterpriseId(Long enterpriseId);
    
    /**
     * 根据企业ID和状态查找配置列表
     * @param enterpriseId 企业ID
     * @param status 状态
     * @return 配置列表
     */
    List<CustomWebsiteConfig> findByEnterpriseIdAndStatus(Long enterpriseId, Integer status);
    
    /**
     * 根据路由路径和企业ID查找配置
     * @param routePath 路由路径
     * @param enterpriseId 企业ID
     * @return 配置信息
     */
    Optional<CustomWebsiteConfig> findByRoutePathAndEnterpriseId(String routePath, Long enterpriseId);
    
    /**
     * 根据路由路径查找未删除的配置
     * @param routePath 路由路径
     * @return 配置信息
     */
    Optional<CustomWebsiteConfig> findByRoutePathAndIsDeletedFalse(String routePath);
    
    /**
     * 根据企业ID查找未删除的配置（每个企业只有一条配置）
     * @param enterpriseId 企业ID
     * @return 配置信息
     */
    Optional<CustomWebsiteConfig> findByEnterpriseIdAndIsDeletedFalse(Long enterpriseId);
}
