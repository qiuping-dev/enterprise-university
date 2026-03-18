package org.office.starter.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.office.starter.common.ApiResponse;
import org.office.starter.entity.RegistrationConfig;
import org.office.starter.entity.CourseChapter;
import org.office.starter.repository.RegistrationConfigRepository;
import org.office.starter.repository.CourseChapterRepository;
import org.office.starter.service.CourseChapterService;
import org.office.starter.service.TranslateTableService;
import org.office.starter.util.LocaleResolveUtil;
import org.office.starter.util.TokenUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;

import java.util.Optional;
import java.util.List;
import java.util.ArrayList;
import java.util.Map;
import java.util.Objects;

/**
 * 报名配置管理控制器
 */
@RestController
@RequestMapping("/v1/registration-config")
public class RegistrationConfigController {
    
    private static final Logger logger = LoggerFactory.getLogger(RegistrationConfigController.class);
    private static final String TABLE_NAME = "wcu_registration_config";
    private static final Map<String, String> FIELD_MAPPINGS = Map.of(
            "name", "name",
            "background_image_url", "backgroundImageUrl"
    );
    private static final Map<String, String> JSON_FIELD_MAPPINGS = Map.of(
            "fields_config", "fieldsConfig"
    );
    
    private final RegistrationConfigRepository registrationConfigRepository;
    private final CourseChapterRepository courseChapterRepository;
    private final CourseChapterService courseChapterService;
    private final TranslateTableService translateTableService;
    private final LocaleResolveUtil localeResolveUtil;
    private final TokenUtil tokenUtil;
    private static final ObjectMapper objectMapper = new ObjectMapper();
    
    public RegistrationConfigController(
            RegistrationConfigRepository registrationConfigRepository,
            CourseChapterRepository courseChapterRepository,
            CourseChapterService courseChapterService,
            TranslateTableService translateTableService,
            LocaleResolveUtil localeResolveUtil,
            TokenUtil tokenUtil) {
        this.registrationConfigRepository = registrationConfigRepository;
        this.courseChapterRepository = courseChapterRepository;
        this.courseChapterService = courseChapterService;
        this.translateTableService = translateTableService;
        this.localeResolveUtil = localeResolveUtil;
        this.tokenUtil = tokenUtil;
    }
    
    /**
     * 获取报名配置（机构端）
     * GET /v1/registration-config/{configType}
     * 
     * @param configType 报名类型：system-系统报名，course-课程报名
     * @param httpRequest HTTP请求对象
     * @return 报名配置信息
     * 
     * 注意：对于 course 类型，如果有多个配置，只返回第一个（最新的）
     * 建议使用 /course/list 接口获取完整列表
     */
    @GetMapping("/{configType}")
    public ApiResponse<RegistrationConfig> getRegistrationConfig(
            @PathVariable String configType,
            HttpServletRequest httpRequest) {
        try {
            // 从token中获取enterpriseId
            Long enterpriseId = getEnterpriseIdFromToken(httpRequest);
            
            // 验证并规范化configType参数
            String trimmedConfigType = validateAndTrimConfigType(configType);
            if (trimmedConfigType == null) {
                return ApiResponse.error(400, "报名类型参数错误，必须是 system 或 course");
            }
            
            // 对于 course 类型，如果有多个配置，返回第一个（最新的）
            if ("course".equals(trimmedConfigType)) {
                List<RegistrationConfig> configs = registrationConfigRepository
                    .findByEnterpriseIdAndConfigTypeOrderByIdDesc(enterpriseId, trimmedConfigType);
                if (configs.isEmpty()) {
                    return ApiResponse.error(404, "报名配置不存在");
                }
                return ApiResponse.success(translateConfig(configs.get(0), httpRequest));
            }
            
            // system 类型保持原有逻辑
            Optional<RegistrationConfig> configOpt = registrationConfigRepository
                .findByEnterpriseIdAndConfigType(enterpriseId, trimmedConfigType);
            
            if (configOpt.isEmpty()) {
                return ApiResponse.error(404, "报名配置不存在");
            }
            
            return ApiResponse.success(translateConfig(configOpt.get(), httpRequest));
            
        } catch (Exception e) {
            logger.error("获取报名配置失败", e);
            return ApiResponse.error(500, "获取报名配置失败: " + e.getMessage());
        }
    }
    
    /**
     * 根据配置ID获取报名配置（机构端）
     * GET /v1/registration-config/id/{configId}
     * 
     * @param configId 配置ID
     * @param httpRequest HTTP请求对象
     * @return 报名配置信息
     */
    @GetMapping("/id/{configId}")
    public ApiResponse<RegistrationConfig> getRegistrationConfigById(
            @PathVariable Long configId,
            HttpServletRequest httpRequest) {
        try {
            Objects.requireNonNull(configId, "configId 不能为空");
            // 从token中获取enterpriseId
            Long enterpriseId = getEnterpriseIdFromToken(httpRequest);
            
            // 查询配置
            Optional<RegistrationConfig> configOpt = registrationConfigRepository.findById(configId);
            
            if (configOpt.isEmpty()) {
                return ApiResponse.error(404, "报名配置不存在");
            }
            
            RegistrationConfig config = configOpt.get();
            
            // 验证机构ID是否匹配
            if (config.getEnterpriseId() == null || !config.getEnterpriseId().equals(enterpriseId)) {
                return ApiResponse.error(403, "无权访问该报名配置");
            }
            
            return ApiResponse.success(translateConfig(config, httpRequest));
            
        } catch (Exception e) {
            logger.error("获取报名配置失败", e);
            return ApiResponse.error(500, "获取报名配置失败: " + e.getMessage());
        }
    }
    
    /**
     * 保存报名配置（机构端）
     * POST /v1/registration-config/save
     * 
     * @param request 请求体，包含报名配置信息
     * @param httpRequest HTTP请求对象
     * @return 保存后的报名配置信息
     */
    @PostMapping("/save")
    @Transactional
    public ApiResponse<RegistrationConfig> saveRegistrationConfig(
            @RequestBody RegistrationConfigRequest request,
            HttpServletRequest httpRequest) {
        try {
            // 从token中获取enterpriseId
            Long enterpriseId = getEnterpriseIdFromToken(httpRequest);
            
            // 验证并规范化configType参数
            String trimmedConfigType = validateAndTrimConfigType(request.getConfigType());
            if (trimmedConfigType == null) {
                return ApiResponse.error(400, "报名类型不能为空或参数错误，必须是 system 或 course");
            }
            
            if (!StringUtils.hasText(request.getName())) {
                return ApiResponse.error(400, "配置名称不能为空");
            }
            
            if (!StringUtils.hasText(request.getFieldsConfig())) {
                return ApiResponse.error(400, "字段配置不能为空");
            }
            
            // 验证付费配置
            Integer isPaid = request.getIsPaid() != null ? request.getIsPaid() : 0;
            if (isPaid != 0 && isPaid != 1) {
                return ApiResponse.error(400, "付费状态参数错误，必须是 0 或 1");
            }
            if (isPaid == 1) {
                if (request.getFeeAmount() == null || request.getFeeAmount().compareTo(java.math.BigDecimal.ZERO) <= 0) {
                    return ApiResponse.error(400, "启用付费时，付费金额必须大于0");
                }
            }
            
            // 验证考试配置
            Integer isExam = request.getIsExam() != null ? request.getIsExam() : 0;
            if (isExam != 0 && isExam != 1) {
                return ApiResponse.error(400, "考试状态参数错误，必须是 0 或 1");
            }
            if (isExam == 1) {
                if (request.getExamId() == null || request.getExamId() <= 0) {
                    return ApiResponse.error(400, "启用考试时，试卷ID不能为空且必须大于0");
                }
                // TODO: 验证试卷是否存在（需要根据实际情况实现）
                // if (!examService.exists(request.getExamId())) {
                //     return ApiResponse.error(400, "试卷不存在");
                // }
            } else {
                // 如果不需要考试，examId 应该为 null
                if (request.getExamId() != null) {
                    return ApiResponse.error(400, "未启用考试时，试卷ID应为空");
                }
            }
            
            // 验证流程顺序
            String processOrder = null;
            if (StringUtils.hasText(request.getProcessOrder())) {
                try {
                    String processOrderStr = request.getProcessOrder().trim();
                    
                    if (!processOrderStr.startsWith("[") || !processOrderStr.endsWith("]")) {
                        return ApiResponse.error(400, "流程顺序格式错误，必须是JSON数组格式");
                    }
                    
                    // 解析JSON数组进行验证
                    List<String> orderList = objectMapper.readValue(processOrderStr, new TypeReference<List<String>>() {});
                    
                    // 验证数组中的元素只能是有效值（只允许 exam 和 payment，不再允许 form）
                    for (String step : orderList) {
                        if (!"exam".equals(step) && !"payment".equals(step)) {
                            return ApiResponse.error(400, "流程顺序包含无效步骤: " + step + "，有效值为: exam, payment");
                        }
                    }
                    
                    // 验证流程顺序的合理性
                    boolean hasExam = orderList.contains("exam");
                    boolean hasPayment = orderList.contains("payment");
                    
                    if (isExam == 1 && !hasExam) {
                        return ApiResponse.error(400, "启用考试时，流程顺序必须包含 'exam'");
                    }
                    if (isPaid == 1 && !hasPayment) {
                        return ApiResponse.error(400, "启用付费时，流程顺序必须包含 'payment'");
                    }
                    if (isExam == 0 && hasExam) {
                        return ApiResponse.error(400, "未启用考试时，流程顺序不应包含 'exam'");
                    }
                    if (isPaid == 0 && hasPayment) {
                        return ApiResponse.error(400, "未启用付费时，流程顺序不应包含 'payment'");
                    }
                    
                    processOrder = processOrderStr;
                } catch (Exception e) {
                    return ApiResponse.error(400, "流程顺序格式错误，必须是有效的JSON数组: " + e.getMessage());
                }
            } else {
                // 如果 processOrder 为空，根据 isExam 和 isPaid 自动生成默认顺序
                List<String> defaultOrder = new java.util.ArrayList<>();
                if (isExam == 1 && isPaid == 1) {
                    // 默认：先考试后付费
                    defaultOrder.add("exam");
                    defaultOrder.add("payment");
                } else if (isExam == 1) {
                    defaultOrder.add("exam");
                } else if (isPaid == 1) {
                    defaultOrder.add("payment");
                }
                // 注意：不再添加 "form" 字段，流程顺序只包含 "exam" 和 "payment"
                
                try {
                    processOrder = objectMapper.writeValueAsString(defaultOrder);
                } catch (Exception e) {
                    processOrder = "[]"; // 如果生成失败，使用空数组
                }
            }
            
            // 验证fieldsConfig是否为有效的JSON格式
            try {
                // 简单验证：检查是否为有效的JSON数组格式
                String fieldsConfig = request.getFieldsConfig().trim();
                if (!fieldsConfig.startsWith("[") || !fieldsConfig.endsWith("]")) {
                    return ApiResponse.error(400, "字段配置格式错误，必须是JSON数组格式");
                }
            } catch (Exception e) {
                return ApiResponse.error(400, "字段配置格式错误，必须是有效的JSON字符串: " + e.getMessage());
            }
            
            RegistrationConfig config;
            
            Long requestId = request.getId();
            if (requestId != null) {
                // 更新模式：查找现有配置
                Optional<RegistrationConfig> existingOpt = registrationConfigRepository.findById(requestId);
                if (existingOpt.isEmpty()) {
                    return ApiResponse.error(404, "报名配置不存在");
                }
                
                config = existingOpt.get();
                
                // 验证机构ID是否匹配
                if (config.getEnterpriseId() == null || !config.getEnterpriseId().equals(enterpriseId)) {
                    return ApiResponse.error(403, "无权操作该报名配置");
                }
                
                // 验证configType是否匹配
                if (!config.getConfigType().equals(trimmedConfigType)) {
                    return ApiResponse.error(400, "报名类型不能修改");
                }
                
                // 更新字段
                config.setName(request.getName().trim());
                config.setFieldsConfig(request.getFieldsConfig().trim());
                // 更新启用/禁用状态
                config.setEnabled(request.getEnabled() != null ? request.getEnabled() : 1);
                // 更新付费配置
                config.setIsPaid(request.getIsPaid() != null ? request.getIsPaid() : 0);
                config.setFeeAmount(request.getFeeAmount() != null ? request.getFeeAmount() : null);
                // 更新考试配置
                config.setIsExam(isExam);
                config.setExamId(request.getExamId() != null ? request.getExamId() : null);
                config.setProcessOrder(processOrder);
                // 更新背景图URL
                config.setBackgroundImageUrl(StringUtils.hasText(request.getBackgroundImageUrl()) 
                    ? request.getBackgroundImageUrl().trim() : null);
                
            } else {
                // 新增模式：对于 system 类型，检查是否已存在相同类型的配置
                // 对于 course 类型，允许一个企业有多个配置（每个课程/章节可以有自己的配置）
                if ("system".equals(trimmedConfigType)) {
                    Optional<RegistrationConfig> existingOpt = registrationConfigRepository.findByEnterpriseIdAndConfigType(enterpriseId, trimmedConfigType);
                    if (existingOpt.isPresent()) {
                        return ApiResponse.error(409, "该类型的报名配置已存在，请使用更新接口");
                    }
                }
                // course 类型不检查唯一性，允许创建多个
                
                // 创建新配置
                config = new RegistrationConfig();
                config.setEnterpriseId(enterpriseId);
                config.setConfigType(trimmedConfigType);
                config.setName(request.getName().trim());
                config.setFieldsConfig(request.getFieldsConfig().trim());
                // 设置启用/禁用状态
                config.setEnabled(request.getEnabled() != null ? request.getEnabled() : 1);
                // 设置付费配置
                config.setIsPaid(request.getIsPaid() != null ? request.getIsPaid() : 0);
                config.setFeeAmount(request.getFeeAmount() != null ? request.getFeeAmount() : null);
                // 设置考试配置
                config.setIsExam(isExam);
                config.setExamId(request.getExamId() != null ? request.getExamId() : null);
                config.setProcessOrder(processOrder);
                // 设置背景图URL
                config.setBackgroundImageUrl(StringUtils.hasText(request.getBackgroundImageUrl()) 
                    ? request.getBackgroundImageUrl().trim() : null);
            }
            
            RegistrationConfig saved = registrationConfigRepository.save(config);
            
            // 处理课程章节关联（支持单个和多个）
            if ("course".equals(trimmedConfigType)) {
                List<Long> chapterIdsToLink = new ArrayList<>();
                
                // 优先使用 courseChapterIds（多个），如果没有则使用 courseChapterId（单个，向后兼容）
                if (request.getCourseChapterIds() != null && !request.getCourseChapterIds().isEmpty()) {
                    chapterIdsToLink.addAll(request.getCourseChapterIds());
                } else if (request.getCourseChapterId() != null && request.getCourseChapterId() > 0) {
                    chapterIdsToLink.add(request.getCourseChapterId());
                }
                
                // 如果是更新模式，需要先清除旧的关联（可选：如果需要支持取消关联）
                if (requestId != null && !chapterIdsToLink.isEmpty()) {
                    // 查找之前关联的课程章节
                    List<CourseChapter> previouslyLinkedChapters = courseChapterRepository
                        .findByRegistrationConfigId(saved.getId());
                    
                    // 清除不再关联的课程章节的配置ID
                    for (CourseChapter prevChapter : previouslyLinkedChapters) {
                        if (!chapterIdsToLink.contains(prevChapter.getId())) {
                            prevChapter.setRegistrationConfigId(null);
                            courseChapterService.updateCourseChapter(prevChapter.getId(), prevChapter);
                            logger.info("已清除课程章节 {} 的报名配置关联", prevChapter.getId());
                        }
                    }
                }
                
                // 关联新的课程章节
                for (Long chapterId : chapterIdsToLink) {
                    try {
                        Objects.requireNonNull(chapterId, "chapterId 不能为空");
                        Optional<CourseChapter> chapterOpt = courseChapterRepository.findById(chapterId);
                        if (chapterOpt.isPresent()) {
                            CourseChapter chapter = chapterOpt.get();
                            // 验证机构ID是否匹配
                            if (chapter.getEnterpriseId() != null && chapter.getEnterpriseId().equals(enterpriseId)) {
                                chapter.setRegistrationConfigId(saved.getId());
                                courseChapterService.updateCourseChapter(chapterId, chapter);
                                logger.info("已更新课程章节 {} 的报名配置ID为 {}", chapterId, saved.getId());
                            } else {
                                logger.warn("课程章节 {} 的机构ID不匹配，跳过更新", chapterId);
                            }
                        } else {
                            logger.warn("课程章节 {} 不存在，跳过更新", chapterId);
                        }
                    } catch (Exception e) {
                        logger.error("更新课程章节 {} 的报名配置ID失败", chapterId, e);
                        // 不抛出异常，因为配置已经保存成功
                    }
                }
            }
            
            return ApiResponse.success(saved);
            
        } catch (Exception e) {
            logger.error("保存报名配置失败", e);
            return ApiResponse.error(500, "保存报名配置失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取报名表单配置（公开接口，用户端）
     * GET /v1/registration-config/public/{configType}?enterpriseId=100
     * 
     * @param configType 报名类型：system-系统报名，course-课程报名
     * @param enterpriseId 机构ID（必填）
     * @return 报名配置信息
     */
    @GetMapping("/public/{configType}")
    public ApiResponse<RegistrationConfig> getPublicRegistrationConfig(
            @PathVariable String configType,
            @RequestParam Long enterpriseId,
            HttpServletRequest httpRequest) {
        try {
            // 验证参数
            if (enterpriseId == null || enterpriseId <= 0) {
                return ApiResponse.error(400, "机构ID不能为空且必须大于0");
            }
            
            // 验证并规范化configType参数
            String trimmedConfigType = validateAndTrimConfigType(configType);
            if (trimmedConfigType == null) {
                return ApiResponse.error(400, "报名类型参数错误，必须是 system 或 course");
            }
            
            // 查询配置
            Optional<RegistrationConfig> configOpt = registrationConfigRepository.findByEnterpriseIdAndConfigType(enterpriseId, trimmedConfigType);
            
            if (configOpt.isEmpty()) {
                return ApiResponse.error(404, "报名配置不存在");
            }
            
            RegistrationConfig config = configOpt.get();
            
            return ApiResponse.success(translateConfig(config, httpRequest));
            
        } catch (Exception e) {
            logger.error("获取公开报名配置失败", e);
            return ApiResponse.error(500, "获取报名配置失败: " + e.getMessage());
        }
    }
    
    /**
     * 根据配置ID获取报名配置（公开接口，用户端）
     * GET /v1/registration-config/public/id/{configId}
     * 
     * @param configId 配置ID
     * @return 报名配置信息
     */
    @GetMapping("/public/id/{configId}")
    public ApiResponse<RegistrationConfig> getPublicRegistrationConfigById(
            @PathVariable Long configId,
            HttpServletRequest httpRequest) {
        try {
            Objects.requireNonNull(configId, "configId 不能为空");
            // 验证参数
            if (configId == null || configId <= 0) {
                return ApiResponse.error(400, "配置ID不能为空且必须大于0");
            }
            
            // 查询配置
            Optional<RegistrationConfig> configOpt = registrationConfigRepository.findById(configId);
            
            if (configOpt.isEmpty()) {
                return ApiResponse.error(404, "报名配置不存在");
            }
            
            RegistrationConfig config = configOpt.get();
            
            // 检查配置是否启用
            if (config.getEnabled() == null || config.getEnabled() != 1) {
                return ApiResponse.error(404, "报名配置未启用");
            }
            
            return ApiResponse.success(translateConfig(config, httpRequest));
            
        } catch (Exception e) {
            logger.error("根据配置ID获取公开报名配置失败", e);
            return ApiResponse.error(500, "获取报名配置失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取课程报名配置列表（机构端）
     * GET /v1/registration-config/course/list
     * 
     * @param httpRequest HTTP请求对象
     * @return 课程报名配置列表（包含关联的课程章节信息）
     */
    @GetMapping("/course/list")
    public ApiResponse<List<RegistrationConfigWithChapterInfo>> getCourseConfigList(
            HttpServletRequest httpRequest) {
        try {
            Long enterpriseId = getEnterpriseIdFromToken(httpRequest);
            
            // 查询所有课程类型的配置
            List<RegistrationConfig> configs = registrationConfigRepository
                .findByEnterpriseIdAndConfigTypeOrderByIdDesc(enterpriseId, "course");
            
            // 查询每个配置关联的课程章节信息
            List<RegistrationConfigWithChapterInfo> result = new ArrayList<>();
            for (RegistrationConfig config : configs) {
                RegistrationConfigWithChapterInfo info = new RegistrationConfigWithChapterInfo();
                info.setConfig(translateConfig(config, httpRequest));
                
                // 查询关联的课程章节
                List<CourseChapter> chapters = courseChapterRepository
                    .findByRegistrationConfigId(config.getId());
                info.setChapters(chapters);
                info.setChapterCount(chapters != null ? chapters.size() : 0);
                
                result.add(info);
            }
            
            return ApiResponse.success(result);
        } catch (Exception e) {
            logger.error("获取课程配置列表失败", e);
            return ApiResponse.error(500, "获取配置列表失败: " + e.getMessage());
        }
    }
    
    /**
     * 删除报名配置（机构端）
     * DELETE /v1/registration-config/{configId}
     * 
     * @param configId 配置ID
     * @param httpRequest HTTP请求对象
     * @return 删除结果
     */
    @DeleteMapping("/{configId}")
    @Transactional
    public ApiResponse<Void> deleteRegistrationConfig(
            @PathVariable Long configId,
            HttpServletRequest httpRequest) {
        try {
            Objects.requireNonNull(configId, "configId 不能为空");
            Long enterpriseId = getEnterpriseIdFromToken(httpRequest);
            
            // 查询配置
            Optional<RegistrationConfig> configOpt = registrationConfigRepository.findById(configId);
            if (configOpt.isEmpty()) {
                return ApiResponse.error(404, "报名配置不存在");
            }
            
            RegistrationConfig config = configOpt.get();
            
            // 验证机构ID是否匹配
            if (config.getEnterpriseId() == null || !config.getEnterpriseId().equals(enterpriseId)) {
                return ApiResponse.error(403, "无权删除该报名配置");
            }
            
            // 如果是课程类型配置，需要清除关联的课程章节的配置ID
            if ("course".equals(config.getConfigType())) {
                List<CourseChapter> linkedChapters = courseChapterRepository
                    .findByRegistrationConfigId(configId);
                for (CourseChapter chapter : linkedChapters) {
                    chapter.setRegistrationConfigId(null);
                    courseChapterService.updateCourseChapter(chapter.getId(), chapter);
                    logger.info("已清除课程章节 {} 的报名配置关联", chapter.getId());
                }
            }
            
            // 删除配置
            registrationConfigRepository.deleteById(configId);
            
            logger.info("已删除报名配置: {}", configId);
            return ApiResponse.success(null);
            
        } catch (Exception e) {
            logger.error("删除报名配置失败", e);
            return ApiResponse.error(500, "删除报名配置失败: " + e.getMessage());
        }
    }
    
    /**
     * 从token中获取enterpriseId，如果为null则返回0L
     */
    private Long getEnterpriseIdFromToken(HttpServletRequest httpRequest) {
        Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
        return enterpriseId != null ? enterpriseId : 0L;
    }
    
    /**
     * 验证并规范化configType参数
     * @param configType 原始configType参数
     * @return 规范化后的configType，如果无效则返回null
     */
    private String validateAndTrimConfigType(String configType) {
        if (!StringUtils.hasText(configType)) {
            return null;
        }
        String trimmed = configType.trim();
        if ("system".equals(trimmed) || "course".equals(trimmed)) {
            return trimmed;
        }
        return null;
    }

    private RegistrationConfig translateConfig(RegistrationConfig config, HttpServletRequest request) {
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
    
    /**
     * 报名配置保存请求DTO
     */
    public static class RegistrationConfigRequest {
        private Long id;
        private String configType;
        private String name;
        private String fieldsConfig;
        private Integer enabled; // 是否启用：1-启用，0-禁用
        private Integer isPaid;
        private java.math.BigDecimal feeAmount;
        private Integer isExam;
        private Long examId;
        private String processOrder;
        private String backgroundImageUrl; // 表单背景图URL
        private Long courseChapterId; // 关联的课程章节ID（仅course类型配置使用，向后兼容）
        private List<Long> courseChapterIds; // 关联的课程章节ID列表（仅course类型配置使用，支持多个）
        
        // Getters and Setters
        
        public Long getId() {
            return id;
        }
        
        public void setId(Long id) {
            this.id = id;
        }
        
        public String getConfigType() {
            return configType;
        }
        
        public void setConfigType(String configType) {
            this.configType = configType;
        }
        
        public String getName() {
            return name;
        }
        
        public void setName(String name) {
            this.name = name;
        }
        
        public String getFieldsConfig() {
            return fieldsConfig;
        }
        
        public void setFieldsConfig(String fieldsConfig) {
            this.fieldsConfig = fieldsConfig;
        }

        public Integer getEnabled() {
            return enabled;
        }

        public void setEnabled(Integer enabled) {
            this.enabled = enabled;
        }

        public Integer getIsPaid() {
            return isPaid;
        }

        public void setIsPaid(Integer isPaid) {
            this.isPaid = isPaid;
        }

        public java.math.BigDecimal getFeeAmount() {
            return feeAmount;
        }

        public void setFeeAmount(java.math.BigDecimal feeAmount) {
            this.feeAmount = feeAmount;
        }
        
        /**
         * 兼容旧字段名（向后兼容）
         */
        public java.math.BigDecimal getPaymentAmount() {
            return feeAmount;
        }

        public void setPaymentAmount(java.math.BigDecimal paymentAmount) {
            this.feeAmount = paymentAmount;
        }

        public Integer getIsExam() {
            return isExam;
        }

        public void setIsExam(Integer isExam) {
            this.isExam = isExam;
        }

        public Long getExamId() {
            return examId;
        }

        public void setExamId(Long examId) {
            this.examId = examId;
        }

        public String getProcessOrder() {
            return processOrder;
        }

        public void setProcessOrder(String processOrder) {
            this.processOrder = processOrder;
        }

        public String getBackgroundImageUrl() {
            return backgroundImageUrl;
        }

        public void setBackgroundImageUrl(String backgroundImageUrl) {
            this.backgroundImageUrl = backgroundImageUrl;
        }
        
        public Long getCourseChapterId() {
            return courseChapterId;
        }
        
        public void setCourseChapterId(Long courseChapterId) {
            this.courseChapterId = courseChapterId;
        }
        
        public List<Long> getCourseChapterIds() {
            return courseChapterIds;
        }
        
        public void setCourseChapterIds(List<Long> courseChapterIds) {
            this.courseChapterIds = courseChapterIds;
        }
    }
    
    /**
     * 配置与课程章节关联信息DTO
     */
    public static class RegistrationConfigWithChapterInfo {
        private RegistrationConfig config;
        private List<CourseChapter> chapters;
        private Integer chapterCount;
        
        public RegistrationConfig getConfig() {
            return config;
        }
        
        public void setConfig(RegistrationConfig config) {
            this.config = config;
        }
        
        public List<CourseChapter> getChapters() {
            return chapters;
        }
        
        public void setChapters(List<CourseChapter> chapters) {
            this.chapters = chapters;
        }
        
        public Integer getChapterCount() {
            return chapterCount;
        }
        
        public void setChapterCount(Integer chapterCount) {
            this.chapterCount = chapterCount;
        }
    }
}

