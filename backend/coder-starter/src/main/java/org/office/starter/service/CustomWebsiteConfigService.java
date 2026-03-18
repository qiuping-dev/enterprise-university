package org.office.starter.service;

import org.office.starter.common.PageResponse;
import org.office.starter.entity.CustomWebsiteConfig;

import java.util.List;

/**
 * 自定义网站配置业务接口
 */
public interface CustomWebsiteConfigService {

    /**
     * 创建配置
     * @param config 配置对象
     * @return 创建的配置
     */
    CustomWebsiteConfig createConfig(CustomWebsiteConfig config);

    /**
     * 根据ID查询配置
     * @param id 配置ID
     * @return 配置对象
     */
    CustomWebsiteConfig getConfigById(Long id);

    /**
     * 分页查询配置列表
     * @param page 页码，从1开始
     * @param pageSize 每页大小
     * @param enterpriseId 企业ID（可选）
     * @param status 状态（可选）：0=草稿, 1=已发布, 2=已归档
     * @param routePath 路由路径（可选，支持模糊匹配）
     * @param pageName 页面名称（可选，支持模糊匹配）
     * @return 分页结果
     */
    PageResponse<CustomWebsiteConfig> getConfigs(Integer page, Integer pageSize, Long enterpriseId, Integer status, String routePath, String pageName);

    /**
     * 更新配置
     * @param id 配置ID
     * @param config 配置对象
     * @return 更新后的配置
     */
    CustomWebsiteConfig updateConfig(Long id, CustomWebsiteConfig config);

    /**
     * 删除配置（逻辑删除）
     * @param id 配置ID
     */
    void deleteConfig(Long id);

    /**
     * 根据路由路径查询配置
     * @param routePath 路由路径
     * @return 配置对象
     */
    CustomWebsiteConfig getConfigByRoutePath(String routePath);

    /**
     * 根据企业ID查询配置列表
     * @param enterpriseId 企业ID
     * @return 配置列表
     */
    List<CustomWebsiteConfig> getConfigsByEnterpriseId(Long enterpriseId);

    /**
     * 增加访问次数
     * @param id 配置ID
     * @return 更新后的配置
     */
    CustomWebsiteConfig incrementViewCount(Long id);
    
    /**
     * 根据企业ID获取唯一配置（每个企业只有一条配置）
     * @param enterpriseId 企业ID
     * @return 配置对象，如果不存在返回null
     */
    CustomWebsiteConfig getUniqueConfigByEnterpriseId(Long enterpriseId);
}
