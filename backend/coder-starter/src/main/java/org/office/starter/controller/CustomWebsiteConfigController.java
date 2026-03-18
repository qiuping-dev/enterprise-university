package org.office.starter.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import org.office.starter.common.ApiResponse;
import org.office.starter.common.PageResponse;
import org.office.starter.entity.CustomWebsiteConfig;
import org.office.starter.entity.PageType;
import org.office.starter.service.CustomWebsiteConfigService;
import org.office.starter.service.CustomWebsiteImageTranslationService;
import org.office.starter.service.TranslateTableService;
import org.office.starter.util.LocaleResolveUtil;
import org.springframework.web.bind.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.List;
import java.util.Map;

/**
 * 自定义网站配置控制器
 */
@RestController
@RequestMapping("/custom-website-configs")
public class CustomWebsiteConfigController {

    private static final Logger logger = LoggerFactory.getLogger(CustomWebsiteConfigController.class);
    private static final String TABLE_NAME = "wcu_custom_website_config";
    private static final Map<String, String> FIELD_MAPPINGS = Map.of(
            "page_name", "pageName",
            "description", "description",
            "cover_image", "coverImage"
    );
    private static final Map<String, String> JSON_FIELD_MAPPINGS = Map.of(
            "page_config", "pageConfig"
    );

    private final CustomWebsiteConfigService service;
    private final CustomWebsiteImageTranslationService customWebsiteImageTranslationService;
    private final TranslateTableService translateTableService;
    private final LocaleResolveUtil localeResolveUtil;
    private final ObjectMapper objectMapper;

    public CustomWebsiteConfigController(
            CustomWebsiteConfigService service,
            CustomWebsiteImageTranslationService customWebsiteImageTranslationService,
            TranslateTableService translateTableService,
            LocaleResolveUtil localeResolveUtil
    ) {
        this.service = service;
        this.customWebsiteImageTranslationService = customWebsiteImageTranslationService;
        this.translateTableService = translateTableService;
        this.localeResolveUtil = localeResolveUtil;
        this.objectMapper = new ObjectMapper();
    }

    /**
     * 从pageConfig JSON中提取页面类型并设置到pageType字段
     * 遍历所有页面的pageTypes数组，如果同时包含home和official，则设置为both
     */
    private void extractPageTypeFromPageConfig(CustomWebsiteConfig config) {
        logger.debug("开始提取页面类型，pageConfig是否为空: {}", config.getPageConfig() == null || config.getPageConfig().isEmpty());
        
        if (config.getPageConfig() == null || config.getPageConfig().isEmpty()) {
            logger.warn("pageConfig为空，无法提取页面类型");
            return;
        }
        
        try {
            logger.debug("开始解析pageConfig JSON，长度: {}", config.getPageConfig().length());
            JsonNode pageConfigNode = objectMapper.readTree(config.getPageConfig());
            logger.debug("JSON解析成功");
            
            // 先检查是否有 pageInfo.type（兼容旧格式）
            JsonNode pageInfoNode = pageConfigNode.get("pageInfo");
            if (pageInfoNode != null && pageInfoNode.has("type")) {
                String typeValue = pageInfoNode.get("type").asText();
                PageType pageType = PageType.fromValue(typeValue);
                config.setPageType(pageType);
                logger.info("从pageInfo.type提取页面类型: {}", pageType);
                return;
            }
            
            // 检查 pages 数组，收集所有页面的 pageTypes
            JsonNode pagesNode = pageConfigNode.get("pages");
            logger.debug("pages节点是否存在: {}, 是否为数组: {}", pagesNode != null, pagesNode != null && pagesNode.isArray());
            
            if (pagesNode != null && pagesNode.isArray()) {
                boolean hasHome = false;
                boolean hasOfficial = false;
                int pageCount = pagesNode.size();
                logger.debug("pages数组大小: {}", pageCount);
                
                // 遍历所有页面
                for (int i = 0; i < pagesNode.size(); i++) {
                    JsonNode pageNode = pagesNode.get(i);
                    JsonNode pageTypesNode = pageNode.get("pageTypes");
                    logger.debug("页面[{}]的pageTypes节点是否存在: {}, 是否为数组: {}", 
                        i, pageTypesNode != null, pageTypesNode != null && pageTypesNode.isArray());
                    
                    if (pageTypesNode != null && pageTypesNode.isArray()) {
                        int pageTypesCount = pageTypesNode.size();
                        logger.debug("页面[{}]的pageTypes数组大小: {}", i, pageTypesCount);
                        
                        // 检查该页面的 pageTypes 数组
                        for (int j = 0; j < pageTypesNode.size(); j++) {
                            JsonNode pageTypeNode = pageTypesNode.get(j);
                            String pageTypeValue = pageTypeNode.asText().toLowerCase();
                            logger.debug("页面[{}]的pageTypes[{}]值: {}", i, j, pageTypeValue);
                            
                            if ("home".equals(pageTypeValue)) {
                                hasHome = true;
                                logger.debug("检测到home类型，hasHome设置为true");
                            } else if ("official".equals(pageTypeValue)) {
                                hasOfficial = true;
                                logger.debug("检测到official类型，hasOfficial设置为true");
                            }
                        }
                    } else {
                        logger.warn("页面[{}]的pageTypes字段不存在或不是数组", i);
                    }
                }
                
                logger.info("提取结果 - hasHome: {}, hasOfficial: {}", hasHome, hasOfficial);
                
                // 根据收集到的类型设置 pageType
                if (hasHome && hasOfficial) {
                    config.setPageType(PageType.BOTH);
                    logger.info("设置页面类型为: BOTH");
                } else if (hasOfficial) {
                    config.setPageType(PageType.OFFICIAL);
                    logger.info("设置页面类型为: OFFICIAL");
                } else if (hasHome) {
                    config.setPageType(PageType.HOME);
                    logger.info("设置页面类型为: HOME");
                } else {
                    logger.warn("未检测到任何页面类型（home或official），保持默认值或已有值");
                }
            } else {
                logger.warn("pages节点不存在或不是数组，无法提取页面类型");
            }
        } catch (Exception e) {
            logger.error("提取页面类型时发生异常，将使用默认值或已有值", e);
            logger.error("异常详情: {}", e.getMessage(), e);
        }
    }

    /**
     * 创建或更新配置（根据企业ID判断）
     * POST /custom-website-configs
     * 
     * 逻辑说明：
     * 1. 每个企业ID只对应一条配置数据
     * 2. 如果该企业已有配置，则更新；否则创建新配置
     * 3. 如果已发布的配置保存草稿（status=0），只更新内容，保持已发布状态（status=1）
     * 4. 如果是发布操作（status=1），直接更新状态为已发布
     * 5. 更新时：只更新有变化的字段，空值保留原有数据
     * 6. 新建时：路由路径为空时给默认值
     */
    @PostMapping
    public ApiResponse<CustomWebsiteConfig> createConfig(@RequestBody CustomWebsiteConfig config) {
        // 1. 从pageConfig JSON中提取pageType（如果pageConfig存在）
        if (config.getPageConfig() != null && !config.getPageConfig().isEmpty()) {
            extractPageTypeFromPageConfig(config);
        }
        
        // 2. 根据企业ID查询是否已存在配置
        CustomWebsiteConfig existingConfig = service.getUniqueConfigByEnterpriseId(config.getEnterpriseId());
        
        CustomWebsiteConfig result;
        if (existingConfig != null) {
            // 3. 已存在配置 → 执行增量更新逻辑
            // 如果原记录已发布(status=1)，且本次是保存草稿(status=0)，则保持已发布状态
            Integer requestStatus = config.getStatus();
            if (existingConfig.getStatus() != null && existingConfig.getStatus() == 1 
                && requestStatus != null && requestStatus == 0) {
                config.setStatus(1); // 保持已发布状态，只更新内容
            }
            
            // 增量更新：只更新有值的字段，空值保留原有数据
            // 路由路径：传入为空时保留原有路由
            if (config.getRoutePath() == null || config.getRoutePath().isEmpty()) {
                config.setRoutePath(existingConfig.getRoutePath());
            }
            
            // 封面图片：传入为空时保留原有封面
            if (config.getCoverImage() == null || config.getCoverImage().isEmpty()) {
                config.setCoverImage(existingConfig.getCoverImage());
            }
            
            // 页面名称：传入为空时保留原有名称
            if (config.getPageName() == null || config.getPageName().isEmpty()) {
                config.setPageName(existingConfig.getPageName());
            }
            
            // 页面类型：传入为空时保留原有类型
            if (config.getPageType() == null) {
                config.setPageType(existingConfig.getPageType());
            }
            
            // 页面配置：传入为空时保留原有配置
            if (config.getPageConfig() == null || config.getPageConfig().isEmpty()) {
                config.setPageConfig(existingConfig.getPageConfig());
                // 同时保留原有的pageType，因为是从pageConfig提取的
                if (config.getPageType() == null) {
                    config.setPageType(existingConfig.getPageType());
                }
            }
            
            // 访问次数：保留原有计数
            if (config.getViewCount() == null) {
                config.setViewCount(existingConfig.getViewCount());
            }
            
            result = service.updateConfig(existingConfig.getId(), config);
        } else {
            // 4. 不存在配置 → 创建新配置
            // 新建时，路由路径为空时给默认值
            if (config.getRoutePath() == null || config.getRoutePath().isEmpty()) {
                config.setRoutePath("/enterprise-" + config.getEnterpriseId());
            }
            result = service.createConfig(config);
        }
        
        triggerImageTranslation(result);
        return ApiResponse.success(result);
    }

    /**
     * 分页查询配置列表
     * GET /custom-website-configs?page=1&pageSize=10&enterpriseId=1&status=1&routePath=/home&pageName=首页
     */
    @GetMapping
    public ApiResponse<PageResponse<CustomWebsiteConfig>> getConfigs(
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @RequestParam(required = false) Long enterpriseId,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) String routePath,
            @RequestParam(required = false) String pageName,
            HttpServletRequest request) {
        PageResponse<CustomWebsiteConfig> result = service.getConfigs(page, pageSize, enterpriseId, status, routePath, pageName);
        result.setList(translateConfigs(result.getList(), request));
        return ApiResponse.success(result);
    }

    /**
     * 根据ID查询配置
     * GET /custom-website-configs/{id}
     */
    @GetMapping("/{id}")
    public ApiResponse<CustomWebsiteConfig> getConfig(@PathVariable Long id, HttpServletRequest request) {
        CustomWebsiteConfig result = service.getConfigById(id);
        return ApiResponse.success(translateConfig(result, request));
    }

    /**
     * 根据路由路径查询配置
     * GET /custom-website-configs/route?routePath=/home
     * 如果查不到配置，返回200状态码但data为null，方便前端判断后创建新配置
     */
    @GetMapping("/route")
    public ApiResponse<CustomWebsiteConfig> getConfigByRoutePath(@RequestParam String routePath, HttpServletRequest request) {
        try {
            CustomWebsiteConfig result = service.getConfigByRoutePath(routePath);
            return ApiResponse.success(translateConfig(result, request));
        } catch (org.springframework.web.server.ResponseStatusException e) {
            // 如果查不到配置（404），返回200但data为null，而不是抛出404错误
            // 这样前端发布时可以正常判断并创建新配置
            if (e.getStatusCode().value() == 404) {
                return ApiResponse.success(null);
            }
            throw e;
        }
    }

    /**
     * 根据企业ID查询配置列表
     * GET /custom-website-configs/enterprise/{enterpriseId}
     */
    @GetMapping("/enterprise/{enterpriseId}")
    public ApiResponse<List<CustomWebsiteConfig>> getConfigsByEnterpriseId(
            @PathVariable Long enterpriseId,
            HttpServletRequest request
    ) {
        List<CustomWebsiteConfig> result = service.getConfigsByEnterpriseId(enterpriseId);
        result = translateConfigs(result, request);
        return ApiResponse.success(result);
    }

    /**
     * 更新配置
     * PUT /custom-website-configs/{id}
     */
    @PutMapping("/{id}")
    public ApiResponse<CustomWebsiteConfig> updateConfig(@PathVariable Long id, @RequestBody CustomWebsiteConfig config) {
        // 始终从pageConfig JSON中提取pageType（如果pageConfig存在）
        // 这样可以确保pageType与pageConfig中的实际内容保持一致，覆盖前端可能传入的错误值
        if (config.getPageConfig() != null && !config.getPageConfig().isEmpty()) {
            extractPageTypeFromPageConfig(config);
        }
        CustomWebsiteConfig result = service.updateConfig(id, config);
        triggerImageTranslation(result);
        return ApiResponse.success(result);
    }

    /**
     * 删除配置（逻辑删除）
     * DELETE /custom-website-configs/{id}
     */
    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteConfig(@PathVariable Long id) {
        service.deleteConfig(id);
        return ApiResponse.success();
    }

    /**
     * 增加访问次数
     * POST /custom-website-configs/{id}/increment-view
     */
    @PostMapping("/{id}/increment-view")
    public ApiResponse<CustomWebsiteConfig> incrementViewCount(@PathVariable Long id) {
        CustomWebsiteConfig result = service.incrementViewCount(id);
        return ApiResponse.success(result);
    }

    @PostMapping("/{id}/translate-images")
    public ApiResponse<String> triggerImageTranslation(@PathVariable Long id) {
        customWebsiteImageTranslationService.triggerAsync(id);
        return ApiResponse.success("图片翻译任务已触发");
    }

    private CustomWebsiteConfig translateConfig(CustomWebsiteConfig config, HttpServletRequest request) {
        if (config == null) {
            return null;
        }
        String locale = localeResolveUtil.resolveLocale(request);
        return translateTableService.translateEntity(
                TABLE_NAME,
                config.getId(),
                locale,
                config,
                FIELD_MAPPINGS,
                JSON_FIELD_MAPPINGS
        );
    }

    private List<CustomWebsiteConfig> translateConfigs(List<CustomWebsiteConfig> configs, HttpServletRequest request) {
        String locale = localeResolveUtil.resolveLocale(request);
        return translateTableService.translateEntities(
                TABLE_NAME,
                configs,
                CustomWebsiteConfig::getId,
                locale,
                FIELD_MAPPINGS,
                JSON_FIELD_MAPPINGS
        );
    }

    private void triggerImageTranslation(CustomWebsiteConfig config) {
        if (config != null && config.getId() != null) {
            customWebsiteImageTranslationService.triggerAsync(config.getId());
        }
    }
}

