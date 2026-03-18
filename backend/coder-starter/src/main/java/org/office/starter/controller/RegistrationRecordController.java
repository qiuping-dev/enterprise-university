package org.office.starter.controller;

import jakarta.persistence.criteria.Predicate;
import jakarta.servlet.http.HttpServletRequest;
import org.office.starter.common.ApiResponse;
import org.office.starter.common.PageResponse;
import org.office.starter.entity.RegistrationConfig;
import org.office.starter.entity.RegistrationRecord;
import org.office.starter.entity.PaymentOrder;
import org.office.starter.entity.CourseChapter;
import org.office.starter.entity.UserCourse;
import org.office.starter.repository.PaymentOrderRepository;
import org.office.starter.repository.PaymentMainRepository;
import org.office.starter.repository.RegistrationConfigRepository;
import org.office.starter.repository.RegistrationRecordRepository;
import org.office.starter.repository.CourseChapterRepository;
import org.office.starter.repository.UserCourseRepository;
import org.office.starter.repository.EnterpriseRepository;
import org.office.starter.entity.Enterprise;
import org.office.starter.entity.PaymentMain;
import org.office.starter.service.RegistrationPaymentService;
import org.office.starter.service.ExamAttemptService;
import org.office.starter.service.UserService;
import org.office.starter.service.EmailService;
import org.office.starter.entity.User;
import org.office.starter.util.PaymentUtils;
import org.office.starter.util.DebugLogUtils;
import org.office.starter.util.TokenUtil;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.data.jpa.domain.Specification;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import java.util.Map;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.math.BigDecimal;

/**
 * 报名记录管理控制器
 */
@RestController
@RequestMapping("/v1/registration-record")
public class RegistrationRecordController {
    
    private static final Logger logger = LoggerFactory.getLogger(RegistrationRecordController.class);
    
    private final RegistrationRecordRepository registrationRecordRepository;
    private final RegistrationConfigRepository registrationConfigRepository;
    private final TokenUtil tokenUtil;
    private final RegistrationPaymentService registrationPaymentService;
    private final PaymentOrderRepository paymentOrderRepository;
    private final PaymentMainRepository paymentMainRepository;
    private final ExamAttemptService examAttemptService;
    private final UserService userService;
    private final EmailService emailService;
    private final CourseChapterRepository courseChapterRepository;
    private final UserCourseRepository userCourseRepository;
    private final EnterpriseRepository enterpriseRepository;
    private final DebugLogUtils debugLogUtils;
    private static final ObjectMapper objectMapper = new ObjectMapper();
    
    public RegistrationRecordController(RegistrationRecordRepository registrationRecordRepository, 
                                      RegistrationConfigRepository registrationConfigRepository,
                                      TokenUtil tokenUtil,
                                      RegistrationPaymentService registrationPaymentService,
                                      PaymentOrderRepository paymentOrderRepository,
                                      PaymentMainRepository paymentMainRepository,
                                      ExamAttemptService examAttemptService,
                                      UserService userService,
                                      EmailService emailService,
                                      CourseChapterRepository courseChapterRepository,
                                      UserCourseRepository userCourseRepository,
                                      EnterpriseRepository enterpriseRepository,
                                      DebugLogUtils debugLogUtils) {
        this.registrationRecordRepository = registrationRecordRepository;
        this.registrationConfigRepository = registrationConfigRepository;
        this.tokenUtil = tokenUtil;
        this.registrationPaymentService = registrationPaymentService;
        this.paymentOrderRepository = paymentOrderRepository;
        this.paymentMainRepository = paymentMainRepository;
        this.examAttemptService = examAttemptService;
        this.userService = userService;
        this.emailService = emailService;
        this.courseChapterRepository = courseChapterRepository;
        this.userCourseRepository = userCourseRepository;
        this.enterpriseRepository = enterpriseRepository;
        this.debugLogUtils = debugLogUtils;
    }
    
    /**
     * 报名记录列表查询（支持分页）
     * GET /v1/registration-record/list
     * 
     * @param enterpriseIdParam 机构ID搜索（可选）
     *                          - 当token中的enterpriseId=0（总平台）时：可传此参数查询指定机构，不传则查询所有机构
     *                          - 当token中的enterpriseId!=0（普通机构）时：此参数无效，强制查询本机构
     * @param configId 报名配置ID（可选）
     * @param configType 报名类型：system-系统报名，course-课程报名（可选）
     * @param userId 用户ID（可选）
     * @param name 姓名模糊搜索（可选）
     * @param phone 手机号模糊搜索（可选）
     * @param email 邮箱模糊搜索（可选）
     * @param status 状态搜索（可选，0-待审核，1-已通过，2-已拒绝）
     * @param page 页码，从1开始（可选，默认1）
     * @param pageSize 每页数量（可选，默认10）
     * @param enablePagination 是否启用分页（可选，默认true）
     * @param httpRequest HTTP请求对象
     * @return 报名记录列表（分页模式返回PageResponse，非分页模式返回List）
     */
    @GetMapping("/list")
    public ApiResponse<?> getRegistrationRecordList(
            @RequestParam(name = "enterpriseId", required = false) Long enterpriseIdParam,
            @RequestParam(required = false) Long configId,
            @RequestParam(required = false) String configType,
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String phone,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @RequestParam(required = false, defaultValue = "true") Boolean enablePagination,
            HttpServletRequest httpRequest) {
        try {
            // 从token中获取enterpriseId
            Long enterpriseIdFromToken = tokenUtil.getEnterpriseId(httpRequest);
            logger.info("查询报名记录列表 - token中的enterpriseId: {}, 请求参数enterpriseId: {}, configId: {}, configType: {}, userId: {}, name: {}, phone: {}, email: {}, status: {}, page: {}, pageSize: {}, enablePagination: {}", 
                enterpriseIdFromToken, enterpriseIdParam, configId, configType, userId, name, phone, email, status, page, pageSize, enablePagination);
            
            // 权限控制逻辑
            Long finalEnterpriseId;
            if (enterpriseIdFromToken == null || enterpriseIdFromToken == 0) {
                // 总平台（enterpriseId = 0）：可以查询所有机构，也可以指定机构查询
                finalEnterpriseId = enterpriseIdParam;
                logger.info("总平台用户，最终使用的enterpriseId: {}", finalEnterpriseId);
            } else {
                // 普通机构（enterpriseId != 0）：只能查询本机构，忽略enterpriseIdParam参数
                finalEnterpriseId = enterpriseIdFromToken;
                if (enterpriseIdParam != null && !enterpriseIdParam.equals(enterpriseIdFromToken)) {
                    logger.warn("普通机构用户尝试跨机构查询，已忽略enterpriseIdParam参数: tokenEnterpriseId={}, paramEnterpriseId={}", 
                        enterpriseIdFromToken, enterpriseIdParam);
                }
                logger.info("普通机构用户，强制使用token中的enterpriseId: {}", finalEnterpriseId);
            }
            
            // 使用Specification动态构建查询条件
            Specification<RegistrationRecord> spec = (root, query, cb) -> {
                List<Predicate> predicates = new ArrayList<>();
                
                // enterpriseId条件：如果finalEnterpriseId不为null，则必须匹配
                if (finalEnterpriseId != null) {
                    predicates.add(cb.equal(root.get("enterpriseId"), finalEnterpriseId));
                }
                
                // configId精确匹配条件
                if (configId != null) {
                    predicates.add(cb.equal(root.get("configId"), configId));
                }
                
                // configType精确匹配条件
                if (StringUtils.hasText(configType)) {
                    predicates.add(cb.equal(root.get("configType"), configType.trim()));
                }
                
                // userId精确匹配条件
                if (userId != null) {
                    predicates.add(cb.equal(root.get("userId"), userId));
                }
                
                // name模糊搜索条件
                if (StringUtils.hasText(name)) {
                    predicates.add(cb.like(root.get("name"), "%" + name.trim() + "%"));
                }
                
                // phone模糊搜索条件
                if (StringUtils.hasText(phone)) {
                    predicates.add(cb.like(root.get("phone"), "%" + phone.trim() + "%"));
                }
                
                // email模糊搜索条件
                if (StringUtils.hasText(email)) {
                    predicates.add(cb.like(root.get("email"), "%" + email.trim() + "%"));
                }
                
                // status精确匹配条件
                if (status != null) {
                    predicates.add(cb.equal(root.get("status"), status));
                }
                
                return cb.and(predicates.toArray(new Predicate[0]));
            };
            
            // 根据enablePagination参数决定是否分页
            if (enablePagination != null && !enablePagination) {
                // 不分页模式：返回所有匹配的记录（按创建时间倒序）
                List<RegistrationRecord> records = registrationRecordRepository.findAll(spec, Sort.by(Sort.Direction.DESC, "createdAt"));
                // 构建响应列表（包含付费信息）
                List<RegistrationRecordResponse> responseList = records.stream()
                    .map(record -> buildRecordResponse(record, httpRequest))
                    .collect(java.util.stream.Collectors.toList());
                return ApiResponse.success(responseList);
            } else {
                // 分页模式：返回分页结果
                // 创建分页请求，page从0开始，按创建时间倒序
                Pageable pageable = PageRequest.of(page - 1, pageSize, Sort.by(Sort.Direction.DESC, "createdAt"));
                Page<RegistrationRecord> pageResult = registrationRecordRepository.findAll(spec, pageable);
                
                // 构建响应列表（包含付费信息）
                List<RegistrationRecordResponse> responseList = pageResult.getContent().stream()
                    .map(record -> buildRecordResponse(record, httpRequest))
                    .collect(java.util.stream.Collectors.toList());
                
                PageResponse<RegistrationRecordResponse> pageResponse = new PageResponse<>(
                    pageResult.getTotalElements(),
                    page,
                    pageSize,
                    responseList
                );
                
                logger.info("分页查询结果 - 总数: {}, 当前页: {}, 每页数量: {}, 实际返回数量: {}", 
                    pageResult.getTotalElements(), page, pageSize, responseList.size());
                
                return ApiResponse.success(pageResponse);
            }
        } catch (Exception e) {
            logger.error("查询报名记录列表失败", e);
            return ApiResponse.error(500, "查询报名记录列表失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取报名记录详情
     * GET /v1/registration-record/{id}
     * 
     * @param id 报名记录ID
     * @param httpRequest HTTP请求对象
     * @return 报名记录详情（包含付费信息）
     */
    @GetMapping("/{id}")
    public ApiResponse<RegistrationRecordResponse> getRegistrationRecord(@PathVariable Long id, 
                                                    HttpServletRequest httpRequest) {
        try {
            // 从token中获取enterpriseId
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            
            Optional<RegistrationRecord> recordOpt = registrationRecordRepository.findById(id);
            if (recordOpt.isEmpty()) {
                return ApiResponse.error(404, "报名记录不存在");
            }
            
            RegistrationRecord record = recordOpt.get();
            
            // 权限验证：
            // 1. 如果有token且是总平台（enterpriseId = 0），可以访问所有机构
            // 2. 如果有token且是普通机构，只能访问本机构的记录
            // 3. 如果没有token（未登录用户），允许查询（用户需要查询自己的报名状态和支付信息）
            if (enterpriseId != null) {
                if (enterpriseId != 0) {
                    // 普通机构：验证机构ID是否匹配
                    if (!record.getEnterpriseId().equals(enterpriseId)) {
                        return ApiResponse.error(403, "无权访问该报名记录");
                    }
                }
                // 总平台（enterpriseId = 0）可以访问所有机构，无需验证
            }
            // 如果没有token（enterpriseId == null），允许查询，不进行机构验证
            
            // 根据配置ID查询付费信息
            RegistrationRecordResponse response = buildRecordResponse(record, httpRequest);
            
            return ApiResponse.success(response);
        } catch (Exception e) {
            logger.error("获取报名记录详情失败: id={}", id, e);
            return ApiResponse.error(500, "获取报名记录详情失败: " + e.getMessage());
        }
    }
    
    /**
     * 创建报名记录
     * POST /v1/registration-record/create
     * 
     * 注意：此接口token可选，未登录用户也可以提交报名
     * - 如果有token：从token中获取enterpriseId和userId
     * - 如果没有token：从configId对应的配置中获取enterpriseId，userId为0或使用请求中的userId
     * 
     * 支付相关说明：
     * - 如果报名配置需要付费（isPaid=1），系统会自动创建支付订单
     * - 支付订单的attach字段使用统一格式：{"type":1,"type_value":registrationRecordId}
     *   - type=1表示课程报名支付（PaymentUtils.TYPE_COURSE_REGISTRATION）
     *   - type_value为报名记录ID
     * - 支付回调统一使用：/v1/payment/notify
     * - 回调处理会根据attach.type值自动识别为课程报名支付并处理课程关系绑定
     * 
     * @param request 请求体，包含报名记录信息
     * @param httpRequest HTTP请求对象
     * @return 创建后的报名记录信息
     */
    @PostMapping("/create")
    @Transactional
    public ApiResponse<RegistrationRecordResponse> createRegistrationRecord(@RequestBody RegistrationRecordRequest request, 
                                                    HttpServletRequest httpRequest) {
        try {
            final String traceId = java.util.UUID.randomUUID().toString();
            // 入口日志：记录本次请求的关键入参（脱敏/不记录大字段）
            try {
                Map<String, Object> dbg = new java.util.HashMap<>();
                dbg.put("traceId", traceId);
                dbg.put("action", "registration_create_entry");
                dbg.put("configId", request != null ? request.getConfigId() : null);
                dbg.put("configType", request != null ? request.getConfigType() : null);
                dbg.put("orderType", request != null ? request.getOrderType() : null);
                dbg.put("paymentMainId", request != null ? request.getPaymentMainId() : null);
                dbg.put("userId_body", request != null ? request.getUserId() : null);
                // 简单脱敏
                String email = request != null ? request.getEmail() : null;
                if (email != null && email.length() > 6 && email.contains("@")) {
                    dbg.put("email", email.substring(0, 2) + "***" + email.substring(email.indexOf("@")));
                } else {
                    dbg.put("email", email);
                }
                String phone = request != null ? request.getPhone() : null;
                if (phone != null && phone.length() >= 7) {
                    dbg.put("phone", phone.substring(0, 3) + "****" + phone.substring(phone.length() - 4));
                } else {
                    dbg.put("phone", phone);
                }
                if (httpRequest != null) {
                    dbg.put("path", httpRequest.getRequestURI());
                    dbg.put("contextPath", httpRequest.getContextPath());
                    dbg.put("host", httpRequest.getHeader("Host"));
                    dbg.put("xForwardedHost", httpRequest.getHeader("X-Forwarded-Host"));
                    dbg.put("xForwardedProto", httpRequest.getHeader("X-Forwarded-Proto"));
                }
                debugLogUtils.logObjectAsync("报名创建-入口", dbg);
            } catch (Exception ignore) {
                // ignore
            }

            // requestBody为空时直接返回（同时避免后续NPE）
            if (request == null) {
                try {
                    Map<String, Object> dbg = new java.util.HashMap<>();
                    dbg.put("traceId", traceId);
                    dbg.put("action", "registration_create_validation_failed");
                    dbg.put("reason", "requestBody_null");
                    debugLogUtils.logObjectAsync("报名创建-校验失败", dbg);
                } catch (Exception ignore) {}
                return ApiResponse.error(400, "请求体不能为空");
            }

            // 验证必填字段
            if (request.getConfigId() == null) {
                try {
                    Map<String, Object> dbg = new java.util.HashMap<>();
                    dbg.put("traceId", traceId);
                    dbg.put("action", "registration_create_validation_failed");
                    dbg.put("reason", "configId_missing");
                    debugLogUtils.logObjectAsync("报名创建-校验失败", dbg);
                } catch (Exception ignore) {}
                return ApiResponse.error(400, "报名配置ID不能为空");
            }
            if (request.getConfigType() == null || request.getConfigType().trim().isEmpty()) {
                try {
                    Map<String, Object> dbg = new java.util.HashMap<>();
                    dbg.put("traceId", traceId);
                    dbg.put("action", "registration_create_validation_failed");
                    dbg.put("reason", "configType_missing");
                    dbg.put("configId", request.getConfigId());
                    debugLogUtils.logObjectAsync("报名创建-校验失败", dbg);
                } catch (Exception ignore) {}
                return ApiResponse.error(400, "报名类型不能为空");
            }
            
            // 尝试从token中获取enterpriseId和userId（token可选）
            // 注意：getEnterpriseId和getUserId在token无效时返回null或0L，不会抛出异常
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            Long userId = tokenUtil.getUserId(httpRequest);

            try {
                Map<String, Object> dbg = new java.util.HashMap<>();
                dbg.put("traceId", traceId);
                dbg.put("action", "registration_create_token_resolved");
                dbg.put("enterpriseId_token", enterpriseId);
                dbg.put("userId_token", userId);
                debugLogUtils.logObjectAsync("报名创建-解析token", dbg);
            } catch (Exception ignore) {}
            
            // 如果没有token或enterpriseId为0，从配置中获取enterpriseId
            if (enterpriseId == null || enterpriseId == 0L) {
                Optional<RegistrationConfig> configOpt = registrationConfigRepository.findById(request.getConfigId());
                if (configOpt.isEmpty()) {
                    try {
                        Map<String, Object> dbg = new java.util.HashMap<>();
                        dbg.put("traceId", traceId);
                        dbg.put("action", "registration_create_config_not_found_for_enterprise");
                        dbg.put("configId", request.getConfigId());
                        debugLogUtils.logObjectAsync("报名创建-配置缺失", dbg);
                    } catch (Exception ignore) {}
                    return ApiResponse.error(404, "报名配置不存在");
                }
                RegistrationConfig config = configOpt.get();
                Long configEnterpriseId = config.getEnterpriseId();
                if (configEnterpriseId != null && configEnterpriseId != 0L) {
                    enterpriseId = configEnterpriseId;
                    logger.info("未提供token，从配置中获取enterpriseId: configId={}, enterpriseId={}", 
                        request.getConfigId(), enterpriseId);
                } else {
                    logger.warn("配置中的enterpriseId无效，使用默认值0: configId={}", request.getConfigId());
                    enterpriseId = 0L;
                }

                try {
                    Map<String, Object> dbg = new java.util.HashMap<>();
                    dbg.put("traceId", traceId);
                    dbg.put("action", "registration_create_enterprise_fallback");
                    dbg.put("configId", request.getConfigId());
                    dbg.put("configEnterpriseId", configEnterpriseId);
                    dbg.put("enterpriseId_final", enterpriseId);
                    debugLogUtils.logObjectAsync("报名创建-机构ID兜底", dbg);
                } catch (Exception ignore) {}
            }
            
            // 如果没有userId，尝试从X-User-Id请求头获取（作为备用）
            if (userId == null) {
                String userIdHeader = httpRequest.getHeader("X-User-Id");
                if (userIdHeader != null && !userIdHeader.trim().isEmpty()) {
                    try {
                        userId = Long.parseLong(userIdHeader.trim());
                        logger.info("从X-User-Id请求头获取userId: {}", userId);
                    } catch (NumberFormatException e) {
                        logger.warn("X-User-Id请求头格式无效: {}", userIdHeader);
                    }
                }
            }
            
            // 如果仍然没有userId，使用请求中的userId或默认为0
            if (userId == null) {
                userId = request.getUserId() != null ? request.getUserId() : 0L;
            }
            
            // 确保enterpriseId不为null
            Long finalEnterpriseId = enterpriseId != null ? enterpriseId : 0L;

            try {
                Map<String, Object> dbg = new java.util.HashMap<>();
                dbg.put("traceId", traceId);
                dbg.put("action", "registration_create_identity_final");
                dbg.put("enterpriseId_final", finalEnterpriseId);
                dbg.put("userId_pre_sync", userId);
                debugLogUtils.logObjectAsync("报名创建-身份确定", dbg);
            } catch (Exception ignore) {}
            
            // 同步用户信息到用户表（根据email判断）
            Long finalUserId = userId;
            if (StringUtils.hasText(request.getEmail())) {
                String email = request.getEmail().trim();
                try {
                    // 根据email查询用户
                    User existingUser = userService.getUserByEmail(email);
                    
                    if (existingUser != null) {
                        // 用户已存在，使用现有用户ID
                        finalUserId = existingUser.getId();
                        logger.info("用户已存在，使用现有用户ID: email={}, userId={}", email, finalUserId);
                    } else {
                        // 用户不存在，创建新用户
                        // 确定用户类型：系统报名默认为scholar（学者）
                        String userType = "scholar";
                        if ("course".equals(request.getConfigType())) {
                            // 课程报名也使用scholar类型
                            userType = "scholar";
                        }
                        
                        // 转换enterpriseId为String类型（User表的enterpriseId是String类型）
                        String userEnterpriseId = finalEnterpriseId != null && finalEnterpriseId != 0L 
                            ? String.valueOf(finalEnterpriseId) 
                            : null;
                        
                        // 创建新用户
                        User newUser = userService.createOrUpdateUser(
                            request.getName() != null ? request.getName().trim() : null,
                            request.getPhone() != null ? request.getPhone().trim() : null,
                            email,
                            userType,
                            userEnterpriseId
                        );
                        
                        finalUserId = newUser.getId();
                        logger.info("创建新用户成功: email={}, userId={}, userType={}", email, finalUserId, userType);
                    }
                } catch (Exception e) {
                    logger.error("同步用户信息失败: email={}", email, e);
                    // 如果同步失败，继续使用原有的userId，不影响报名记录的创建
                }
            }

            try {
                Map<String, Object> dbg = new java.util.HashMap<>();
                dbg.put("traceId", traceId);
                dbg.put("action", "registration_create_user_sync_done");
                dbg.put("enterpriseId_final", finalEnterpriseId);
                dbg.put("userId_final", finalUserId);
                debugLogUtils.logObjectAsync("报名创建-用户同步完成", dbg);
            } catch (Exception ignore) {}
            
            // 创建新记录
            RegistrationRecord record = new RegistrationRecord();
            record.setEnterpriseId(finalEnterpriseId);
            record.setConfigId(request.getConfigId());
            record.setConfigType(request.getConfigType().trim());
            record.setUserId(finalUserId != null ? finalUserId : 0L);
            
            // 设置基础字段
            if (StringUtils.hasText(request.getName())) {
                record.setName(request.getName().trim());
            }
            if (StringUtils.hasText(request.getPhone())) {
                record.setPhone(request.getPhone().trim());
            }
            if (StringUtils.hasText(request.getEmail())) {
                record.setEmail(request.getEmail().trim());
            }
            
            // 设置地址字段
            if (request.getAddressProvinceId() != null) {
                record.setAddressProvinceId(request.getAddressProvinceId());
            }
            if (request.getAddressCityId() != null) {
                record.setAddressCityId(request.getAddressCityId());
            }
            if (request.getAddressDistrictId() != null) {
                record.setAddressDistrictId(request.getAddressDistrictId());
            }
            if (request.getAddressStreetId() != null) {
                record.setAddressStreetId(request.getAddressStreetId());
            }
            if (StringUtils.hasText(request.getAddressDetail())) {
                record.setAddressDetail(request.getAddressDetail().trim());
            }
            if (StringUtils.hasText(request.getAddressFull())) {
                record.setAddressFull(request.getAddressFull().trim());
            }
            
            // 设置表单数据（JSON格式）
            if (StringUtils.hasText(request.getFormData())) {
                record.setFormData(request.getFormData().trim());
            }
            
            // 设置状态（默认待审核）
            if (request.getStatus() != null) {
                record.setStatus(request.getStatus());
            } else {
                record.setStatus(0); // 默认待审核
            }
            
            RegistrationRecord saved = registrationRecordRepository.save(record);
            
            logger.info("报名记录创建成功: id={}, enterpriseId={}, configId={}, configType={}", 
                saved.getId(), saved.getEnterpriseId(), saved.getConfigId(), saved.getConfigType());

            try {
                Map<String, Object> dbg = new java.util.HashMap<>();
                dbg.put("traceId", traceId);
                dbg.put("action", "registration_create_saved");
                dbg.put("registrationRecordId", saved.getId());
                dbg.put("enterpriseId", saved.getEnterpriseId());
                dbg.put("configId", saved.getConfigId());
                dbg.put("configType", saved.getConfigType());
                dbg.put("userId", saved.getUserId());
                debugLogUtils.logObjectAsync("报名创建-保存成功", dbg);
            } catch (Exception ignore) {}
            
            // 查询报名配置
            Optional<RegistrationConfig> configOpt = registrationConfigRepository.findById(saved.getConfigId());
            RegistrationConfig config = configOpt.orElse(null);
            
            if (config == null) {
                logger.warn("报名配置不存在: configId={}", saved.getConfigId());
                try {
                    Map<String, Object> dbg = new java.util.HashMap<>();
                    dbg.put("traceId", traceId);
                    dbg.put("action", "registration_create_config_missing_after_save");
                    dbg.put("registrationRecordId", saved.getId());
                    dbg.put("configId", saved.getConfigId());
                    debugLogUtils.logObjectAsync("报名创建-配置缺失", dbg);
                } catch (Exception ignore) {}
                // 构建响应（不包含付费信息和支付信息）
                RegistrationRecordResponse response = buildRecordResponse(saved, httpRequest);
                return ApiResponse.success(response);
            }
            
            // 解析流程顺序
            List<String> processOrder = parseProcessOrder(config.getProcessOrder(), config);

            try {
                Map<String, Object> dbg = new java.util.HashMap<>();
                dbg.put("traceId", traceId);
                dbg.put("action", "registration_create_process_order_parsed");
                dbg.put("registrationRecordId", saved.getId());
                dbg.put("configId", config.getId());
                dbg.put("isPaid", config.getIsPaid());
                dbg.put("feeAmount", config.getFeeAmount());
                dbg.put("processOrder_raw", config.getProcessOrder());
                dbg.put("processOrder_parsed", processOrder);
                dbg.put("firstStep", !processOrder.isEmpty() ? processOrder.get(0) : null);
                debugLogUtils.logObjectAsync("报名创建-流程解析", dbg);
            } catch (Exception ignore) {}
            
            // 根据流程顺序执行相应操作
            // 如果第一个步骤是 "payment"，则立即创建支付订单
            // 如果第一个步骤是 "exam"，则立即开始考试
            if (!processOrder.isEmpty()) {
                String firstStep = processOrder.get(0);
                
                if ("payment".equals(firstStep)) {
                    // 先付费：立即创建支付订单
                    boolean paidRegistration = registrationPaymentService.isPaidRegistration(config);
                    try {
                        Map<String, Object> dbg = new java.util.HashMap<>();
                        dbg.put("traceId", traceId);
                        dbg.put("action", "registration_create_payment_branch");
                        dbg.put("registrationRecordId", saved.getId());
                        dbg.put("paidRegistration", paidRegistration);
                        dbg.put("isPaid", config.getIsPaid());
                        dbg.put("feeAmount", config.getFeeAmount());
                        debugLogUtils.logObjectAsync("报名创建-支付分支判断", dbg);
                    } catch (Exception ignore) {}

                    if (paidRegistration) {
                        // 获取支付类型（从前端请求获取，默认ICBC）
                        Integer orderType = request.getOrderType() != null ? request.getOrderType() : 1;
                        // 获取收款主体ID（从前端请求获取）
                        Long paymentMainId = request.getPaymentMainId();
                        String paymentMainSource = (paymentMainId != null && paymentMainId > 0) ? "request" : "auto";
                        
                        // 如果未提供收款主体ID，查找默认收款主体
                        if (paymentMainId == null || paymentMainId <= 0) {
                            // 优先级：1. 查找对应机构的收款主体（状态为启用，过滤软删除） 2. 使用id=1的收款主体（系统默认，过滤软删除）
                            List<PaymentMain> defaultPaymentMainList = paymentMainRepository
                                .findByEnterpriseIdAndStatusAndDeletedAtIsNull(saved.getEnterpriseId(), 1);
                            
                            if (!defaultPaymentMainList.isEmpty()) {
                                paymentMainId = defaultPaymentMainList.get(0).getId();
                                paymentMainSource = "enterprise_default";
                                logger.info("使用机构默认收款主体: enterpriseId={}, paymentMainId={}", 
                                    saved.getEnterpriseId(), paymentMainId);
                            } else {
                                // 如果找不到对应机构的收款主体，尝试使用id=1的收款主体作为系统默认值（过滤软删除）
                                Optional<PaymentMain> systemDefaultOpt = paymentMainRepository.findByIdAndDeletedAtIsNull(1L);
                                if (systemDefaultOpt.isPresent() && systemDefaultOpt.get().getStatus() == 1) {
                                    paymentMainId = 1L;
                                    paymentMainSource = "system_default_id_1";
                                    logger.info("使用系统默认收款主体（id=1）: enterpriseId={}, paymentMainId=1", 
                                        saved.getEnterpriseId());
                                } else {
                                    paymentMainSource = "not_found";
                                    logger.error("未找到收款主体: enterpriseId={}, 请确保存在id=1的启用收款主体", 
                                        saved.getEnterpriseId());
                                    // 注意：这里不返回错误，而是继续执行，返回报名记录（支付信息为空）
                                    // 前端可以根据是否有支付信息来判断是否需要支付
                                }
                            }
                        }

                        try {
                            Map<String, Object> dbg = new java.util.HashMap<>();
                            dbg.put("traceId", traceId);
                            dbg.put("action", "registration_create_payment_main_selected");
                            dbg.put("registrationRecordId", saved.getId());
                            dbg.put("orderType", orderType);
                            dbg.put("paymentMainId", paymentMainId);
                            dbg.put("paymentMainSource", paymentMainSource);
                                if (httpRequest != null) {
                                    dbg.put("notifyUrl_expected", PaymentUtils.PAYMENT_NOTIFY_DOMAIN + httpRequest.getContextPath() + "/v1/payment/notify");
                                }
                            debugLogUtils.logObjectAsync("报名创建-收款主体选择", dbg);
                        } catch (Exception ignore) {}
                        
                        // 创建支付订单（使用try-catch确保不会抛出异常导致返回500错误）
                        try {
                            try {
                                Map<String, Object> dbg = new java.util.HashMap<>();
                                dbg.put("traceId", traceId);
                                dbg.put("action", "call_createPaymentForRegistration");
                                dbg.put("entry", "/v1/registration-record/create:firstStep=payment");
                                dbg.put("registrationRecordId", saved.getId());
                                dbg.put("configId", config.getId());
                                dbg.put("orderType", orderType);
                                dbg.put("paymentMainId", paymentMainId);
                                dbg.put("paymentMainSource", paymentMainSource);
                                if (httpRequest != null) {
                                    dbg.put("notifyUrl_expected", PaymentUtils.PAYMENT_NOTIFY_DOMAIN + httpRequest.getContextPath() + "/v1/payment/notify");
                                    dbg.put("host", httpRequest.getHeader("Host"));
                                    dbg.put("xForwardedHost", httpRequest.getHeader("X-Forwarded-Host"));
                                    dbg.put("xForwardedProto", httpRequest.getHeader("X-Forwarded-Proto"));
                                }
                                debugLogUtils.logObjectAsync("报名支付-调用前", dbg);
                            } catch (Exception ignore) {
                                // ignore
                            }

                            PaymentUtils.PaymentResponse paymentResponse = registrationPaymentService.createPaymentForRegistration(
                                saved, config, orderType, paymentMainId, httpRequest);

                            try {
                                Map<String, Object> dbg = new java.util.HashMap<>();
                                dbg.put("traceId", traceId);
                                dbg.put("action", "call_createPaymentForRegistration_result");
                                dbg.put("entry", "/v1/registration-record/create:firstStep=payment");
                                dbg.put("registrationRecordId", saved.getId());
                                dbg.put("success", paymentResponse != null && paymentResponse.isSuccess());
                                dbg.put("orderId", paymentResponse != null ? paymentResponse.getOrderId() : null);
                                dbg.put("outTradeNo", paymentResponse != null ? paymentResponse.getOutTradeNo() : null);
                                dbg.put("errorMessage", paymentResponse != null ? paymentResponse.getErrorMessage() : null);
                                debugLogUtils.logObjectAsync("报名支付-调用后", dbg);
                            } catch (Exception ignore) {
                                // ignore
                            }
                            
                            if (paymentResponse != null && paymentResponse.isSuccess()) {
                                logger.info("报名支付订单创建成功（先付费流程）: registrationRecordId={}, orderId={}, outTradeNo={}", 
                                    saved.getId(), paymentResponse.getOrderId(), paymentResponse.getOutTradeNo());
                            } else {
                                String errorMsg = paymentResponse != null ? paymentResponse.getErrorMessage() : "创建支付订单失败";
                                logger.warn("报名支付订单创建失败（先付费流程）: registrationRecordId={}, error={}", 
                                    saved.getId(), errorMsg);
                                // 注意：这里不返回错误，而是返回报名记录，但支付信息为空
                                // 前端可以根据是否有支付信息来判断是否需要支付
                            }
                        } catch (Exception e) {
                            // 捕获所有异常，确保不会导致返回500错误
                            logger.error("报名支付订单创建异常（先付费流程）: registrationRecordId={}, error={}", 
                                saved.getId(), e.getMessage(), e);
                            // 继续执行，返回报名记录（支付信息为空）
                        }
                    } else {
                        try {
                            Map<String, Object> dbg = new java.util.HashMap<>();
                            dbg.put("traceId", traceId);
                            dbg.put("action", "registration_create_skip_payment");
                            dbg.put("reason", "isPaidRegistration=false");
                            dbg.put("registrationRecordId", saved.getId());
                            dbg.put("isPaid", config.getIsPaid());
                            dbg.put("feeAmount", config.getFeeAmount());
                            debugLogUtils.logObjectAsync("报名创建-跳过支付", dbg);
                        } catch (Exception ignore) {}
                    }
                } else if ("exam".equals(firstStep)) {
                    try {
                        Map<String, Object> dbg = new java.util.HashMap<>();
                        dbg.put("traceId", traceId);
                        dbg.put("action", "registration_create_first_step_exam");
                        dbg.put("registrationRecordId", saved.getId());
                        dbg.put("isPaid", config.getIsPaid());
                        dbg.put("feeAmount", config.getFeeAmount());
                        debugLogUtils.logObjectAsync("报名创建-流程首步考试", dbg);
                    } catch (Exception ignore) {}
                    // 先考试：立即开始考试
                    if (config.getIsExam() != null && config.getIsExam() == 1 && config.getExamId() != null) {
                        try {
                            // 将 userId 转换为 Integer（ExamAttemptService 使用 Integer）
                            Integer examUserId = saved.getUserId() != null ? saved.getUserId().intValue() : 0;
                            Integer examId = config.getExamId() != null ? config.getExamId().intValue() : null;
                            
                            if (examId != null && examUserId > 0) {
                                org.office.starter.entity.ExamAttempt examAttempt = examAttemptService.startExam(examUserId, examId);
                                logger.info("报名考试开始成功（先考试流程）: registrationRecordId={}, examAttemptId={}, examId={}, userId={}", 
                                    saved.getId(), examAttempt.getId(), examId, examUserId);
                            } else {
                                logger.warn("报名考试开始失败：参数无效: registrationRecordId={}, examId={}, userId={}", 
                                    saved.getId(), examId, examUserId);
                            }
                        } catch (Exception e) {
                            logger.error("报名考试开始失败（先考试流程）: registrationRecordId={}, examId={}", 
                                saved.getId(), config.getExamId(), e);
                            // 注意：这里不返回错误，而是返回报名记录
                            // 考试失败不影响报名记录的创建
                        }
                    }
                }
            } else {
                // 如果没有流程顺序，使用旧逻辑：如果需要付费，创建支付订单
                boolean paidRegistration = registrationPaymentService.isPaidRegistration(config);
                try {
                    Map<String, Object> dbg = new java.util.HashMap<>();
                    dbg.put("traceId", traceId);
                    dbg.put("action", "registration_create_legacy_branch");
                    dbg.put("registrationRecordId", saved.getId());
                    dbg.put("paidRegistration", paidRegistration);
                    dbg.put("isPaid", config.getIsPaid());
                    dbg.put("feeAmount", config.getFeeAmount());
                    debugLogUtils.logObjectAsync("报名创建-旧逻辑判断", dbg);
                } catch (Exception ignore) {}

                if (paidRegistration) {
                    // 获取支付类型（从前端请求获取，默认ICBC）
                    Integer orderType = request.getOrderType() != null ? request.getOrderType() : 1;
                    // 获取收款主体ID（从前端请求获取）
                    Long paymentMainId = request.getPaymentMainId();
                    String paymentMainSource = (paymentMainId != null && paymentMainId > 0) ? "request" : "auto";
                    
                    // 如果未提供收款主体ID，查找默认收款主体
                    if (paymentMainId == null || paymentMainId <= 0) {
                        // 优先级：1. 查找对应机构的收款主体（状态为启用，过滤软删除） 2. 使用id=1的收款主体（系统默认，过滤软删除）
                        List<PaymentMain> defaultPaymentMainList = paymentMainRepository
                            .findByEnterpriseIdAndStatusAndDeletedAtIsNull(saved.getEnterpriseId(), 1);
                        
                        if (!defaultPaymentMainList.isEmpty()) {
                            paymentMainId = defaultPaymentMainList.get(0).getId();
                            paymentMainSource = "enterprise_default";
                            logger.info("使用机构默认收款主体: enterpriseId={}, paymentMainId={}", 
                                saved.getEnterpriseId(), paymentMainId);
                        } else {
                            // 如果找不到对应机构的收款主体，尝试使用id=1的收款主体作为系统默认值（过滤软删除）
                            Optional<PaymentMain> systemDefaultOpt = paymentMainRepository.findByIdAndDeletedAtIsNull(1L);
                            if (systemDefaultOpt.isPresent() && systemDefaultOpt.get().getStatus() == 1) {
                                paymentMainId = 1L;
                                paymentMainSource = "system_default_id_1";
                                logger.info("使用系统默认收款主体（id=1）: enterpriseId={}, paymentMainId=1", 
                                    saved.getEnterpriseId());
                            } else {
                                paymentMainSource = "not_found";
                                logger.error("未找到收款主体: enterpriseId={}, 请确保存在id=1的启用收款主体", 
                                    saved.getEnterpriseId());
                                // 注意：这里不返回错误，而是继续执行，返回报名记录（支付信息为空）
                                // 前端可以根据是否有支付信息来判断是否需要支付
                            }
                        }
                    }

                    try {
                        Map<String, Object> dbg = new java.util.HashMap<>();
                        dbg.put("traceId", traceId);
                        dbg.put("action", "registration_create_payment_main_selected");
                        dbg.put("registrationRecordId", saved.getId());
                        dbg.put("orderType", orderType);
                        dbg.put("paymentMainId", paymentMainId);
                        dbg.put("paymentMainSource", paymentMainSource);
                        if (httpRequest != null) {
                            dbg.put("notifyUrl_expected", PaymentUtils.PAYMENT_NOTIFY_DOMAIN + httpRequest.getContextPath() + "/v1/payment/notify");
                        }
                        debugLogUtils.logObjectAsync("报名创建-收款主体选择", dbg);
                    } catch (Exception ignore) {}
                    
                    // 创建支付订单（使用try-catch确保不会抛出异常导致返回500错误）
                    try {
                        try {
                            Map<String, Object> dbg = new java.util.HashMap<>();
                            dbg.put("traceId", traceId);
                            dbg.put("action", "call_createPaymentForRegistration");
                            dbg.put("entry", "/v1/registration-record/create:legacy");
                            dbg.put("registrationRecordId", saved.getId());
                            dbg.put("configId", config.getId());
                            dbg.put("orderType", orderType);
                            dbg.put("paymentMainId", paymentMainId);
                            dbg.put("paymentMainSource", paymentMainSource);
                            if (httpRequest != null) {
                                dbg.put("notifyUrl_expected", PaymentUtils.PAYMENT_NOTIFY_DOMAIN + httpRequest.getContextPath() + "/v1/payment/notify");
                                dbg.put("host", httpRequest.getHeader("Host"));
                                dbg.put("xForwardedHost", httpRequest.getHeader("X-Forwarded-Host"));
                                dbg.put("xForwardedProto", httpRequest.getHeader("X-Forwarded-Proto"));
                            }
                            debugLogUtils.logObjectAsync("报名支付-调用前", dbg);
                        } catch (Exception ignore) {
                            // ignore
                        }

                        PaymentUtils.PaymentResponse paymentResponse = registrationPaymentService.createPaymentForRegistration(
                            saved, config, orderType, paymentMainId, httpRequest);

                        try {
                            Map<String, Object> dbg = new java.util.HashMap<>();
                            dbg.put("traceId", traceId);
                            dbg.put("action", "call_createPaymentForRegistration_result");
                            dbg.put("entry", "/v1/registration-record/create:legacy");
                            dbg.put("registrationRecordId", saved.getId());
                            dbg.put("success", paymentResponse != null && paymentResponse.isSuccess());
                            dbg.put("orderId", paymentResponse != null ? paymentResponse.getOrderId() : null);
                            dbg.put("outTradeNo", paymentResponse != null ? paymentResponse.getOutTradeNo() : null);
                            dbg.put("errorMessage", paymentResponse != null ? paymentResponse.getErrorMessage() : null);
                            debugLogUtils.logObjectAsync("报名支付-调用后", dbg);
                        } catch (Exception ignore) {
                            // ignore
                        }
                        
                        if (paymentResponse != null && paymentResponse.isSuccess()) {
                            logger.info("报名支付订单创建成功: registrationRecordId={}, orderId={}, outTradeNo={}", 
                                saved.getId(), paymentResponse.getOrderId(), paymentResponse.getOutTradeNo());
                        } else {
                            String errorMsg = paymentResponse != null ? paymentResponse.getErrorMessage() : "创建支付订单失败";
                            logger.warn("报名支付订单创建失败: registrationRecordId={}, error={}", 
                                saved.getId(), errorMsg);
                        }
                    } catch (Exception e) {
                        // 捕获所有异常，确保不会导致返回500错误
                        logger.error("报名支付订单创建异常: registrationRecordId={}, error={}", 
                            saved.getId(), e.getMessage(), e);
                        // 继续执行，返回报名记录（支付信息为空）
                    }
                } else {
                    try {
                        Map<String, Object> dbg = new java.util.HashMap<>();
                        dbg.put("traceId", traceId);
                        dbg.put("action", "registration_create_skip_payment");
                        dbg.put("reason", "legacy_branch_isPaidRegistration=false");
                        dbg.put("registrationRecordId", saved.getId());
                        dbg.put("isPaid", config.getIsPaid());
                        dbg.put("feeAmount", config.getFeeAmount());
                        debugLogUtils.logObjectAsync("报名创建-跳过支付", dbg);
                    } catch (Exception ignore) {}
                }
            }
            
            // 构建响应（包含付费信息和支付信息）
            RegistrationRecordResponse response = buildRecordResponse(saved, httpRequest);

            try {
                Map<String, Object> dbg = new java.util.HashMap<>();
                dbg.put("traceId", traceId);
                dbg.put("action", "registration_create_response_built");
                dbg.put("registrationRecordId", saved.getId());
                dbg.put("isPaid", response != null ? response.getIsPaid() : null);
                dbg.put("feeAmount", response != null ? response.getFeeAmount() : null);
                PayInfo payInfo = response != null ? response.getPayInfo() : null;
                boolean hasPayInfo = payInfo != null;
                dbg.put("hasPayInfo", hasPayInfo);
                if (hasPayInfo) {
                    dbg.put("paymentOrderId", payInfo.getPaymentOrderId());
                    dbg.put("outTradeNo", payInfo.getOutTradeNo());
                    dbg.put("paymentStatus", payInfo.getPaymentStatus());
                    dbg.put("notifyUrl", payInfo.getNotifyUrl());
                }
                debugLogUtils.logObjectAsync("报名创建-响应构建完成", dbg);
            } catch (Exception ignore) {}
            
            return ApiResponse.success(response);
            
        } catch (Exception e) {
            logger.error("创建报名记录失败", e);
            return ApiResponse.error(500, "创建报名记录失败: " + e.getMessage());
        }
    }
    
    /**
     * 更新报名记录
     * POST /v1/registration-record/update
     * 
     * @param request 请求体，包含报名记录信息
     * @param httpRequest HTTP请求对象
     * @return 更新后的报名记录信息
     */
    @PostMapping("/update")
    @Transactional
    public ApiResponse<RegistrationRecordResponse> updateRegistrationRecord(@RequestBody RegistrationRecordRequest request, 
                                                    HttpServletRequest httpRequest) {
        try {
            // 从token中获取enterpriseId
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            
            if (request.getId() == null) {
                return ApiResponse.error(400, "报名记录ID不能为空");
            }
            
            Optional<RegistrationRecord> existingOpt = registrationRecordRepository.findById(request.getId());
            if (existingOpt.isEmpty()) {
                return ApiResponse.error(404, "报名记录不存在");
            }
            
            RegistrationRecord record = existingOpt.get();
            
            // 验证机构ID是否匹配
            if (enterpriseId != null && enterpriseId != 0) {
                // 普通机构：验证机构ID是否匹配
                if (!record.getEnterpriseId().equals(enterpriseId)) {
                    return ApiResponse.error(403, "无权操作该报名记录");
                }
            }
            
            // 更新字段（只更新提供的字段）
            if (request.getConfigId() != null) {
                record.setConfigId(request.getConfigId());
            }
            if (StringUtils.hasText(request.getConfigType())) {
                record.setConfigType(request.getConfigType().trim());
            }
            if (request.getUserId() != null) {
                record.setUserId(request.getUserId());
            }
            
            // 更新基础字段
            if (request.getName() != null) {
                record.setName(StringUtils.hasText(request.getName()) ? request.getName().trim() : null);
            }
            if (request.getPhone() != null) {
                record.setPhone(StringUtils.hasText(request.getPhone()) ? request.getPhone().trim() : null);
            }
            if (request.getEmail() != null) {
                record.setEmail(StringUtils.hasText(request.getEmail()) ? request.getEmail().trim() : null);
            }
            
            // 更新地址字段
            if (request.getAddressProvinceId() != null) {
                record.setAddressProvinceId(request.getAddressProvinceId());
            }
            if (request.getAddressCityId() != null) {
                record.setAddressCityId(request.getAddressCityId());
            }
            if (request.getAddressDistrictId() != null) {
                record.setAddressDistrictId(request.getAddressDistrictId());
            }
            if (request.getAddressStreetId() != null) {
                record.setAddressStreetId(request.getAddressStreetId());
            }
            if (request.getAddressDetail() != null) {
                record.setAddressDetail(StringUtils.hasText(request.getAddressDetail()) ? request.getAddressDetail().trim() : null);
            }
            if (request.getAddressFull() != null) {
                record.setAddressFull(StringUtils.hasText(request.getAddressFull()) ? request.getAddressFull().trim() : null);
            }
            
            // 更新表单数据
            if (request.getFormData() != null) {
                record.setFormData(StringUtils.hasText(request.getFormData()) ? request.getFormData().trim() : null);
            }
            
            // 更新状态
            if (request.getStatus() != null) {
                record.setStatus(request.getStatus());
                // 如果状态变为已通过或已拒绝，设置审核时间
                if (request.getStatus() == 1 || request.getStatus() == 2) {
                    record.setReviewTime(LocalDateTime.now());
                }
            }
            
            // 更新审核意见
            if (request.getReviewComment() != null) {
                record.setReviewComment(StringUtils.hasText(request.getReviewComment()) ? request.getReviewComment().trim() : null);
            }
            
            RegistrationRecord saved = registrationRecordRepository.save(record);
            
            logger.info("报名记录更新成功: id={}, enterpriseId={}, status={}", 
                saved.getId(), saved.getEnterpriseId(), saved.getStatus());
            
            // 如果状态变为已通过，发送邮件通知并创建用户课程关联记录
            if (request.getStatus() != null && request.getStatus() == 1) {
                // 异步发送邮件，避免阻塞审核流程
                try {
                    if (saved.getEmail() != null && !saved.getEmail().trim().isEmpty()) {
                        emailService.sendApprovalNotification(saved);
                        logger.info("审核通过邮件通知已发送: recordId={}, email={}", 
                            saved.getId(), saved.getEmail());
                    } else {
                        logger.warn("报名记录无邮箱地址，跳过邮件通知: recordId={}", saved.getId());
                    }
                } catch (Exception e) {
                    // 邮件发送失败不影响审核流程
                    logger.error("发送审核通过邮件通知失败: recordId={}, email={}", 
                        saved.getId(), saved.getEmail(), e);
                }
                
                // 如果是课程报名，创建用户课程关联记录
                if ("course".equals(saved.getConfigType())) {
                    try {
                        createUserCourseForApprovedRegistration(saved);
                    } catch (Exception e) {
                        // 创建用户课程关联失败不影响审核流程，但需要记录日志
                        logger.error("审核通过后创建用户课程关联记录失败: recordId={}, userId={}, courseId={}", 
                            saved.getId(), saved.getUserId(), e);
                    }
                }
            }
            
            // 如果状态变为已拒绝，也可以发送拒绝通知（可选）
            if (request.getStatus() != null && request.getStatus() == 2) {
                try {
                    if (saved.getEmail() != null && !saved.getEmail().trim().isEmpty()) {
                        emailService.sendRejectionNotification(saved);
                        logger.info("审核拒绝邮件通知已发送: recordId={}, email={}", 
                            saved.getId(), saved.getEmail());
                    }
                } catch (Exception e) {
                    logger.error("发送审核拒绝邮件通知失败: recordId={}, email={}", 
                        saved.getId(), saved.getEmail(), e);
                }
            }
            
            // 构建响应（包含付费信息）
            RegistrationRecordResponse response = buildRecordResponse(saved, httpRequest);
            
            return ApiResponse.success(response);
            
        } catch (Exception e) {
            logger.error("更新报名记录失败", e);
            return ApiResponse.error(500, "更新报名记录失败: " + e.getMessage());
        }
    }
    
    /**
     * 为报名记录创建支付订单（用于考试完成后支付场景）
     * POST /v1/registration-record/{id}/create-payment
     * 
     * 系统报名使用的支付交易类型是4（TYPE_CUSTOM_START），此接口已加入白名单，无需token认证
     * 
     * @param id 报名记录ID
     * @param request 创建支付订单请求（包含orderType和paymentMainId）
     * @param httpRequest HTTP请求对象
     * @return 更新后的报名记录（包含支付信息）
     */
    @PostMapping("/{id}/create-payment")
    @Transactional
    public ApiResponse<RegistrationRecordResponse> createPaymentForRecord(
            @PathVariable Long id,
            @RequestBody(required = false) CreatePaymentRequest request,
            HttpServletRequest httpRequest) {
        try {
            // 查询报名记录
            Optional<RegistrationRecord> recordOpt = registrationRecordRepository.findById(id);
            if (recordOpt.isEmpty()) {
                return ApiResponse.error(400, "报名记录不存在");
            }
            
            RegistrationRecord record = recordOpt.get();
            
            // 查询报名配置
            Optional<RegistrationConfig> configOpt = registrationConfigRepository.findById(record.getConfigId());
            if (configOpt.isEmpty()) {
                return ApiResponse.error(400, "报名配置不存在");
            }
            
            RegistrationConfig config = configOpt.get();
            
            // 检查是否需要付费
            if (!registrationPaymentService.isPaidRegistration(config)) {
                return ApiResponse.error(400, "该报名配置不需要付费");
            }
            
            // 检查费用金额是否有效
            if (config.getFeeAmount() == null || config.getFeeAmount().compareTo(BigDecimal.ZERO) <= 0) {
                return ApiResponse.error(400, "费用金额无效或未设置");
            }
            
            // 检查是否已有支付订单
            Optional<PaymentOrder> existingOrderOpt = findPaymentOrderByRegistrationRecordId(
                record.getId(), record.getEnterpriseId(), record.getConfigType());
            
            if (existingOrderOpt.isPresent()) {
                // 已有支付订单，返回现有订单信息
                logger.info("报名记录已有支付订单: registrationRecordId={}, orderId={}", 
                    record.getId(), existingOrderOpt.get().getId());
                
                RegistrationRecordResponse response = buildRecordResponse(record, httpRequest);
                return ApiResponse.success(response);
            }
            
            // 获取支付类型（从前端请求获取，默认ICBC）
            Integer orderType = (request != null && request.getOrderType() != null) 
                ? request.getOrderType() : 1;
            
            // 获取收款主体ID（从前端请求获取，如果不提供则使用默认收款主体）
            Long paymentMainId = (request != null) ? request.getPaymentMainId() : null;
            
            // 如果未提供收款主体ID，查找默认收款主体
            if (paymentMainId == null || paymentMainId <= 0) {
                // 优先级：1. 查找对应机构的收款主体（状态为启用，过滤软删除） 2. 使用id=1的收款主体（系统默认，过滤软删除）
                List<PaymentMain> defaultPaymentMainList = paymentMainRepository
                    .findByEnterpriseIdAndStatusAndDeletedAtIsNull(record.getEnterpriseId(), 1);
                
                if (!defaultPaymentMainList.isEmpty()) {
                    paymentMainId = defaultPaymentMainList.get(0).getId();
                    logger.info("使用机构默认收款主体: enterpriseId={}, paymentMainId={}", 
                        record.getEnterpriseId(), paymentMainId);
                } else {
                    // 如果找不到对应机构的收款主体，尝试使用id=1的收款主体作为系统默认值（过滤软删除）
                    Optional<PaymentMain> systemDefaultOpt = paymentMainRepository.findByIdAndDeletedAtIsNull(1L);
                    if (systemDefaultOpt.isPresent() && systemDefaultOpt.get().getStatus() == 1) {
                        paymentMainId = 1L;
                        logger.info("使用系统默认收款主体（id=1）: enterpriseId={}, paymentMainId=1", 
                            record.getEnterpriseId());
                    } else {
                        logger.error("未找到收款主体: enterpriseId={}, 请确保存在id=1的启用收款主体", 
                            record.getEnterpriseId());
                        return ApiResponse.error(500, "未找到收款主体，请联系管理员配置");
                    }
                }
            }
            
            // 创建支付订单
            try {
                Map<String, Object> dbg = new java.util.HashMap<>();
                dbg.put("action", "call_createPaymentForRegistration");
                dbg.put("entry", "/v1/registration-record/{id}/create-payment");
                dbg.put("registrationRecordId", record.getId());
                dbg.put("configId", config.getId());
                dbg.put("orderType", orderType);
                dbg.put("paymentMainId", paymentMainId);
                dbg.put("notifyUrl_expected", PaymentUtils.PAYMENT_NOTIFY_DOMAIN + httpRequest.getContextPath() + "/v1/payment/notify");
                dbg.put("host", httpRequest.getHeader("Host"));
                dbg.put("xForwardedHost", httpRequest.getHeader("X-Forwarded-Host"));
                dbg.put("xForwardedProto", httpRequest.getHeader("X-Forwarded-Proto"));
                debugLogUtils.logObjectAsync("报名支付-调用前", dbg);
            } catch (Exception ignore) {
                // ignore
            }

            PaymentUtils.PaymentResponse paymentResponse = registrationPaymentService.createPaymentForRegistration(
                record, config, orderType, paymentMainId, httpRequest);

            try {
                Map<String, Object> dbg = new java.util.HashMap<>();
                dbg.put("action", "call_createPaymentForRegistration_result");
                dbg.put("entry", "/v1/registration-record/{id}/create-payment");
                dbg.put("registrationRecordId", record.getId());
                dbg.put("success", paymentResponse != null && paymentResponse.isSuccess());
                dbg.put("orderId", paymentResponse != null ? paymentResponse.getOrderId() : null);
                dbg.put("outTradeNo", paymentResponse != null ? paymentResponse.getOutTradeNo() : null);
                dbg.put("errorMessage", paymentResponse != null ? paymentResponse.getErrorMessage() : null);
                debugLogUtils.logObjectAsync("报名支付-调用后", dbg);
            } catch (Exception ignore) {
                // ignore
            }
            
            if (paymentResponse == null || !paymentResponse.isSuccess()) {
                String errorMsg = paymentResponse != null ? paymentResponse.getErrorMessage() : "创建支付订单失败";
                logger.error("为报名记录创建支付订单失败: registrationRecordId={}, error={}", 
                    record.getId(), errorMsg);
                return ApiResponse.error(500, "创建支付订单失败: " + errorMsg);
            }
            
            logger.info("为报名记录创建支付订单成功: registrationRecordId={}, orderId={}, outTradeNo={}", 
                record.getId(), paymentResponse.getOrderId(), paymentResponse.getOutTradeNo());
            
            // 重新查询报名记录（包含新创建的支付订单信息）
            Optional<RegistrationRecord> updatedRecordOpt = registrationRecordRepository.findById(id);
            RegistrationRecord updatedRecord = updatedRecordOpt.orElse(record);
            
            // 构建响应（包含支付信息）
            RegistrationRecordResponse response = buildRecordResponse(updatedRecord, httpRequest);
            
            return ApiResponse.success(response);
            
        } catch (Exception e) {
            logger.error("为报名记录创建支付订单异常: registrationRecordId={}", id, e);
            return ApiResponse.error(500, "创建支付订单失败: " + e.getMessage());
        }
    }
    
    /**
     * 创建支付订单请求DTO
     */
    public static class CreatePaymentRequest {
        /** 支付类型：1=ICBC工行，2=微信，3=支付宝，默认1 */
        private Integer orderType;
        /** 收款主体ID，如果不提供则使用机构默认收款主体 */
        private Long paymentMainId;
        
        public Integer getOrderType() {
            return orderType;
        }
        
        public void setOrderType(Integer orderType) {
            this.orderType = orderType;
        }
        
        public Long getPaymentMainId() {
            return paymentMainId;
        }
        
        public void setPaymentMainId(Long paymentMainId) {
            this.paymentMainId = paymentMainId;
        }
    }
    
    /**
     * 删除报名记录
     * DELETE /v1/registration-record/{id}
     * 
     * @param id 报名记录ID
     * @param httpRequest HTTP请求对象
     * @return 删除结果
     */
    @DeleteMapping("/{id}")
    @Transactional
    public ApiResponse<Void> deleteRegistrationRecord(@PathVariable Long id, 
                                                    HttpServletRequest httpRequest) {
        try {
            // 从token中获取enterpriseId
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            
            Optional<RegistrationRecord> recordOpt = registrationRecordRepository.findById(id);
            if (recordOpt.isEmpty()) {
                return ApiResponse.error(404, "报名记录不存在");
            }
            
            RegistrationRecord record = recordOpt.get();
            
            // 权限验证：总平台（enterpriseId = 0）可以删除所有机构，普通机构只能删除本机构
            if (enterpriseId == null || enterpriseId != 0) {
                // 普通机构：验证机构ID是否匹配
                if (!record.getEnterpriseId().equals(enterpriseId)) {
                    return ApiResponse.error(403, "无权删除该报名记录");
                }
            }
            
            registrationRecordRepository.delete(record);
            
            logger.info("报名记录删除成功: id={}, enterpriseId={}", id, enterpriseId);
            
            return ApiResponse.success();
            
        } catch (Exception e) {
            logger.error("删除报名记录失败: id={}", id, e);
            return ApiResponse.error(500, "删除报名记录失败: " + e.getMessage());
        }
    }
    
    /**
     * 根据配置ID查询付费信息并构建响应对象
     * 
     * @param record 报名记录
     * @param httpRequest HTTP请求对象（可选，用于构建回调地址）
     */
    private RegistrationRecordResponse buildRecordResponse(RegistrationRecord record, HttpServletRequest httpRequest) {
        RegistrationRecordResponse response = new RegistrationRecordResponse();
        
        // 复制记录的所有字段
        response.setId(record.getId());
        response.setEnterpriseId(record.getEnterpriseId());
        response.setConfigId(record.getConfigId());
        response.setConfigType(record.getConfigType());
        response.setUserId(record.getUserId());
        response.setName(record.getName());
        response.setPhone(record.getPhone());
        response.setEmail(record.getEmail());
        response.setAddressProvinceId(record.getAddressProvinceId());
        response.setAddressCityId(record.getAddressCityId());
        response.setAddressDistrictId(record.getAddressDistrictId());
        response.setAddressStreetId(record.getAddressStreetId());
        response.setAddressDetail(record.getAddressDetail());
        response.setAddressFull(record.getAddressFull());
        response.setFormData(record.getFormData());
        response.setStatus(record.getStatus());
        response.setReviewComment(record.getReviewComment());
        response.setReviewTime(record.getReviewTime());
        response.setCreatedAt(record.getCreatedAt());
        response.setUpdatedAt(record.getUpdatedAt());
        
        // 根据配置ID查询付费信息
        if (record.getConfigId() != null && record.getConfigId() > 0) {
            Optional<RegistrationConfig> configOpt = registrationConfigRepository.findById(record.getConfigId());
            if (configOpt.isPresent()) {
                RegistrationConfig config = configOpt.get();
                response.setIsPaid(config.getIsPaid() != null ? config.getIsPaid() : 0);
                response.setFeeAmount(config.getFeeAmount());
            } else {
                // 配置不存在，默认为免费
                response.setIsPaid(0);
                response.setFeeAmount(null);
            }
        } else {
            // 配置ID无效，默认为免费
            response.setIsPaid(0);
            response.setFeeAmount(null);
        }
        
        // 查询关联的支付订单信息，封装到 payInfo 字段
        Optional<PaymentOrder> paymentOrderOpt = findPaymentOrderByRegistrationRecordId(record.getId(), record.getEnterpriseId(), record.getConfigType());
        if (paymentOrderOpt.isPresent()) {
            PaymentOrder paymentOrder = paymentOrderOpt.get();
            PayInfo payInfo = new PayInfo();
            payInfo.setPaymentOrderId(paymentOrder.getId());
            payInfo.setOutTradeNo(paymentOrder.getOutTradeNo());
            payInfo.setPaymentStatus(paymentOrder.getPayStatus());
            
            // 从extra_data中解析二维码信息
            if (paymentOrder.getExtraData() != null && !paymentOrder.getExtraData().trim().isEmpty()) {
                try {
                    Map<String, Object> extraData = objectMapper.readValue(paymentOrder.getExtraData(), Map.class);
                    payInfo.setQrcode((String) extraData.get("qrcode"));
                    Object msgId = extraData.get("qrcode_msg_id");
                    if (msgId != null) {
                        payInfo.setMsgId(msgId.toString());
                    }
                } catch (Exception e) {
                    logger.warn("解析支付订单extra_data失败: orderId={}", paymentOrder.getId(), e);
                }
            }
            
            // 构建支付回调地址（固定使用 https，不包含端口号）
            if (httpRequest != null) {
                try {
                    // 固定使用生产环境域名（不包含端口号）
                    String domain = PaymentUtils.PAYMENT_NOTIFY_DOMAIN;
                    String notifyUrl = domain + httpRequest.getContextPath() + "/v1/payment/notify";
                    payInfo.setNotifyUrl(notifyUrl);
                } catch (Exception e) {
                    logger.warn("构建支付回调地址失败: orderId={}", paymentOrder.getId(), e);
                }
            }
            
            response.setPayInfo(payInfo);
        }
        
        // 根据报名类型查询课程名称或企业名称
        try {
            if ("course".equals(record.getConfigType())) {
                // 课程报名：先尝试从用户课程关联表查找课程名称
                String courseName = null;
                if (record.getUserId() != null && record.getUserId() > 0) {
                    // 根据用户ID和企业ID查找用户课程关联
                    List<UserCourse> userCourses = userCourseRepository.findByEnterpriseIdAndUserId(
                        record.getEnterpriseId(), record.getUserId());
                    if (!userCourses.isEmpty()) {
                        // 取第一个关联的课程ID
                        Long courseId = userCourses.get(0).getCourseId();
                        if (courseId != null && courseId > 0) {
                            Optional<CourseChapter> courseOpt = courseChapterRepository.findById(courseId);
                            if (courseOpt.isPresent()) {
                                courseName = courseOpt.get().getName();
                            }
                        }
                    }
                }
                
                // 如果用户课程关联表中没有找到，则通过报名配置ID查找课程
                if (courseName == null && record.getConfigId() != null && record.getConfigId() > 0) {
                    List<CourseChapter> courses = courseChapterRepository.findByRegistrationConfigId(record.getConfigId());
                    if (!courses.isEmpty()) {
                        // 查找type=0的课程（排除章节目录）
                        for (CourseChapter course : courses) {
                            if (course.getType() != null && course.getType() == 0) {
                                courseName = course.getName();
                                break;
                            }
                        }
                    }
                }
                
                response.setCourseName(courseName);
            } else if ("system".equals(record.getConfigType())) {
                // 系统报名：根据企业ID查找企业名称
                if (record.getEnterpriseId() != null && record.getEnterpriseId() > 0) {
                    try {
                        // 先尝试根据主键ID查找
                        Optional<Enterprise> enterpriseOpt = enterpriseRepository.findById(record.getEnterpriseId());
                        
                        // 如果主键ID查找不到，尝试根据业务唯一标识（enterprise_id字段）查找
                        if (!enterpriseOpt.isPresent()) {
                            String enterpriseIdStr = String.valueOf(record.getEnterpriseId());
                            enterpriseOpt = enterpriseRepository.findByEnterpriseId(enterpriseIdStr);
                        }
                        
                        if (enterpriseOpt.isPresent()) {
                            Enterprise enterprise = enterpriseOpt.get();
                            response.setEnterpriseName(enterprise.getName());
                        }
                    } catch (Exception e) {
                        // 查询失败，不设置企业名称
                    }
                }
            }
        } catch (Exception e) {
            logger.warn("查询课程名称或企业名称失败: recordId={}, configType={}, error={}", 
                record.getId(), record.getConfigType(), e.getMessage());
        }
        
        return response;
    }
    
    /**
     * 根据报名记录ID查询关联的支付订单
     * 通过查询attach字段中包含registrationRecordId的支付订单
     * 兼容新格式（type + type_value）和旧格式（registrationRecordId）
     * 
     * @param registrationRecordId 报名记录ID
     * @param enterpriseId 机构ID
     * @param configType 报名类型：system-系统报名（type=4），course-课程报名（type=1）
     */
    private Optional<PaymentOrder> findPaymentOrderByRegistrationRecordId(Long registrationRecordId, Long enterpriseId, String configType) {
        try {
            // 根据 configType 确定 type 值
            // 系统报名 (system): type = 4 (TYPE_CUSTOM_START)
            // 课程报名 (course): type = 1 (TYPE_COURSE_REGISTRATION)
            int expectedType;
            if ("system".equals(configType)) {
                expectedType = PaymentUtils.TYPE_CUSTOM_START; // 4
            } else {
                expectedType = PaymentUtils.TYPE_COURSE_REGISTRATION; // 1
            }
            
            // 构建attach字段的JSON字符串（用于模糊匹配）
            // 新格式：{"type":expectedType,"type_value":registrationRecordId}
            String newAttachPattern = "\"type\":" + expectedType + ",\"type_value\":" + registrationRecordId;
            // 旧格式：{"registrationRecordId":registrationRecordId}
            String oldAttachPattern = "\"registrationRecordId\":" + registrationRecordId;
            
            // 使用Specification查询attach字段包含指定内容的订单
            Specification<PaymentOrder> spec = (root, query, cb) -> {
                List<Predicate> predicates = new ArrayList<>();
                
                // enterpriseId条件
                if (enterpriseId != null) {
                    predicates.add(cb.equal(root.get("enterpriseId"), enterpriseId));
                }
                
                // attach字段包含新格式或旧格式的registrationRecordId
                Predicate newFormatPredicate = cb.like(root.get("attach"), "%" + newAttachPattern + "%");
                Predicate oldFormatPredicate = cb.like(root.get("attach"), "%" + oldAttachPattern + "%");
                predicates.add(cb.or(newFormatPredicate, oldFormatPredicate));
                
                return cb.and(predicates.toArray(new Predicate[0]));
            };
            
            // 查询订单列表，按创建时间倒序，取第一个（最新的）
            List<PaymentOrder> orders = paymentOrderRepository.findAll(spec, Sort.by(Sort.Direction.DESC, "createdAt"));
            
            if (!orders.isEmpty()) {
                logger.debug("查询到支付订单: registrationRecordId={}, configType={}, expectedType={}, orderId={}", 
                    registrationRecordId, configType, expectedType, orders.get(0).getId());
                return Optional.of(orders.get(0));
            }
            
            logger.warn("未查询到支付订单: registrationRecordId={}, configType={}, expectedType={}, enterpriseId={}", 
                registrationRecordId, configType, expectedType, enterpriseId);
            return Optional.empty();
            
        } catch (Exception e) {
            logger.warn("查询报名记录关联的支付订单失败: registrationRecordId={}, enterpriseId={}, configType={}", 
                registrationRecordId, enterpriseId, configType, e);
            return Optional.empty();
        }
    }
    
    /**
     * 为审核通过的课程报名记录创建用户课程关联记录
     * 
     * @param record 审核通过的报名记录
     */
    private void createUserCourseForApprovedRegistration(RegistrationRecord record) {
        try {
            // 1. 验证必填字段
            if (record.getUserId() == null || record.getUserId() <= 0) {
                logger.warn("审核通过后创建用户课程关联失败：用户ID无效, recordId={}, userId={}", 
                    record.getId(), record.getUserId());
                return;
            }
            
            if (record.getEnterpriseId() == null || record.getEnterpriseId() <= 0) {
                logger.warn("审核通过后创建用户课程关联失败：机构ID无效, recordId={}, enterpriseId={}", 
                    record.getId(), record.getEnterpriseId());
                return;
            }
            
            // 2. 查询报名配置
            Optional<RegistrationConfig> configOpt = registrationConfigRepository.findById(record.getConfigId());
            if (configOpt.isEmpty()) {
                logger.warn("审核通过后创建用户课程关联失败：报名配置不存在, recordId={}, configId={}", 
                    record.getId(), record.getConfigId());
                return;
            }
            
            RegistrationConfig config = configOpt.get();
            
            // 3. 根据报名配置ID查询课程（type=0表示课程）
            List<CourseChapter> courses = courseChapterRepository.findByRegistrationConfigId(config.getId());
            if (courses.isEmpty()) {
                logger.warn("审核通过后创建用户课程关联失败：未找到关联的课程, recordId={}, configId={}", 
                    record.getId(), config.getId());
                return;
            }
            
            // 4. 查找type=0的课程（排除章节目录）
            CourseChapter course = null;
            for (CourseChapter c : courses) {
                if (c.getType() != null && c.getType() == 0) {
                    course = c;
                    break;
                }
            }
            
            if (course == null) {
                logger.warn("审核通过后创建用户课程关联失败：未找到有效的课程（type=0）, recordId={}, configId={}", 
                    record.getId(), config.getId());
                return;
            }
            
            // 5. 检查是否已存在用户课程关联记录（避免重复创建）
            Optional<UserCourse> existingUserCourseOpt = userCourseRepository
                .findByUserIdAndCourseIdAndDeletedAtIsNull(record.getUserId(), course.getId());
            
            if (existingUserCourseOpt.isPresent()) {
                UserCourse existingUserCourse = existingUserCourseOpt.get();
                // 如果已存在且状态为已取消，更新为进行中
                if (existingUserCourse.getStatus() != null && existingUserCourse.getStatus() == 0) {
                    existingUserCourse.setStatus(1); // 进行中
                    // 检查是否有支付订单，如果有则更新支付订单ID和加入类型
                    Optional<PaymentOrder> paymentOrderOpt = findPaymentOrderByRegistrationRecordId(
                        record.getId(), record.getEnterpriseId(), record.getConfigType());
                    if (paymentOrderOpt.isPresent()) {
                        PaymentOrder order = paymentOrderOpt.get();
                        // 只有支付成功的订单才设置
                        if (order.getPayStatus() != null && order.getPayStatus() == 1) {
                            existingUserCourse.setPaymentOrderId(order.getId());
                            existingUserCourse.setJoinType(1); // 支付
                        }
                    }
                    userCourseRepository.save(existingUserCourse);
                    logger.info("更新已存在的用户课程关联记录: recordId={}, courseId={}, userCourseId={}", 
                        record.getId(), course.getId(), existingUserCourse.getId());
                } else {
                    logger.info("用户课程关联记录已存在，跳过创建: recordId={}, courseId={}, userCourseId={}", 
                        record.getId(), course.getId(), existingUserCourse.getId());
                }
                return;
            }
            
            // 6. 检查是否有支付订单，确定加入类型
            Integer joinType = 0; // 默认普通类型
            Long paymentOrderId = null;
            Optional<PaymentOrder> paymentOrderOpt = findPaymentOrderByRegistrationRecordId(
                record.getId(), record.getEnterpriseId(), record.getConfigType());
            if (paymentOrderOpt.isPresent()) {
                PaymentOrder order = paymentOrderOpt.get();
                // 只有支付成功的订单才设置为支付类型
                if (order.getPayStatus() != null && order.getPayStatus() == 1) {
                    joinType = 1; // 支付
                    paymentOrderId = order.getId();
                }
            }
            
            // 7. 创建用户课程关联记录
            UserCourse userCourse = new UserCourse();
            userCourse.setUserId(record.getUserId());
            userCourse.setEnterpriseId(record.getEnterpriseId());
            userCourse.setCourseId(course.getId());
            userCourse.setJoinType(joinType);
            userCourse.setPaymentOrderId(paymentOrderId);
            userCourse.setStatus(1); // 进行中
            
            userCourseRepository.save(userCourse);
            
            logger.info("审核通过后创建用户课程关联记录成功: recordId={}, courseId={}, userCourseId={}, userId={}, joinType={}", 
                record.getId(), course.getId(), userCourse.getId(), record.getUserId(), joinType);
                
        } catch (Exception e) {
            logger.error("审核通过后创建用户课程关联记录异常: recordId={}, userId={}", 
                record.getId(), record.getUserId(), e);
            throw e; // 重新抛出异常，让调用方处理
        }
    }
    
    /**
     * 解析流程顺序
     * 如果 processOrder 为空，根据 isExam 和 isPaid 自动生成默认顺序
     */
    private List<String> parseProcessOrder(String processOrderStr, RegistrationConfig config) {
        List<String> orderList = new java.util.ArrayList<>();
        
        if (StringUtils.hasText(processOrderStr)) {
            try {
                orderList = objectMapper.readValue(processOrderStr, List.class);
            } catch (Exception e) {
                logger.warn("解析流程顺序失败，使用默认顺序: processOrder={}, error={}", processOrderStr, e.getMessage());
                orderList = generateDefaultProcessOrder(config);
            }
        } else {
            // 如果 processOrder 为空，根据 isExam 和 isPaid 自动生成默认顺序
            orderList = generateDefaultProcessOrder(config);
        }
        
        return orderList;
    }
    
    /**
     * 根据配置生成默认流程顺序
     */
    private List<String> generateDefaultProcessOrder(RegistrationConfig config) {
        List<String> defaultOrder = new java.util.ArrayList<>();
        
        Integer isExam = config.getIsExam() != null ? config.getIsExam() : 0;
        Integer isPaid = config.getIsPaid() != null ? config.getIsPaid() : 0;
        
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
        
        return defaultOrder;
    }
    
    /**
     * 报名记录保存请求DTO
     */
    public static class RegistrationRecordRequest {
        private Long id;
        private Long configId;
        private String configType;
        private Long userId;
        private String name;
        private String phone;
        private String email;
        private Integer addressProvinceId;
        private Integer addressCityId;
        private Integer addressDistrictId;
        private Integer addressStreetId;
        private String addressDetail;
        private String addressFull;
        private String formData;
        private Integer status;
        private String reviewComment;
        /** 支付类型：1=ICBC，2=微信，3=支付宝（可选，如果需要付费时建议提供） */
        private Integer orderType;
        /** 收款主体ID（可选，如果需要付费时建议提供） */
        private Long paymentMainId;
        
        // Getters and Setters
        
        public Long getId() {
            return id;
        }
        
        public void setId(Long id) {
            this.id = id;
        }
        
        public Long getConfigId() {
            return configId;
        }
        
        public void setConfigId(Long configId) {
            this.configId = configId;
        }
        
        public String getConfigType() {
            return configType;
        }
        
        public void setConfigType(String configType) {
            this.configType = configType;
        }
        
        public Long getUserId() {
            return userId;
        }
        
        public void setUserId(Long userId) {
            this.userId = userId;
        }
        
        public String getName() {
            return name;
        }
        
        public void setName(String name) {
            this.name = name;
        }
        
        public String getPhone() {
            return phone;
        }
        
        public void setPhone(String phone) {
            this.phone = phone;
        }
        
        public String getEmail() {
            return email;
        }
        
        public void setEmail(String email) {
            this.email = email;
        }
        
        public Integer getAddressProvinceId() {
            return addressProvinceId;
        }
        
        public void setAddressProvinceId(Integer addressProvinceId) {
            this.addressProvinceId = addressProvinceId;
        }
        
        public Integer getAddressCityId() {
            return addressCityId;
        }
        
        public void setAddressCityId(Integer addressCityId) {
            this.addressCityId = addressCityId;
        }
        
        public Integer getAddressDistrictId() {
            return addressDistrictId;
        }
        
        public void setAddressDistrictId(Integer addressDistrictId) {
            this.addressDistrictId = addressDistrictId;
        }
        
        public Integer getAddressStreetId() {
            return addressStreetId;
        }
        
        public void setAddressStreetId(Integer addressStreetId) {
            this.addressStreetId = addressStreetId;
        }
        
        public String getAddressDetail() {
            return addressDetail;
        }
        
        public void setAddressDetail(String addressDetail) {
            this.addressDetail = addressDetail;
        }
        
        public String getAddressFull() {
            return addressFull;
        }
        
        public void setAddressFull(String addressFull) {
            this.addressFull = addressFull;
        }
        
        public String getFormData() {
            return formData;
        }
        
        public void setFormData(String formData) {
            this.formData = formData;
        }
        
        public Integer getStatus() {
            return status;
        }
        
        public void setStatus(Integer status) {
            this.status = status;
        }
        
        public String getReviewComment() {
            return reviewComment;
        }
        
        public void setReviewComment(String reviewComment) {
            this.reviewComment = reviewComment;
        }
        
        public Integer getOrderType() {
            return orderType;
        }
        
        public void setOrderType(Integer orderType) {
            this.orderType = orderType;
        }
        
        public Long getPaymentMainId() {
            return paymentMainId;
        }
        
        public void setPaymentMainId(Long paymentMainId) {
            this.paymentMainId = paymentMainId;
        }
    }
    
    /**
     * 报名记录响应DTO（包含付费信息）
     */
    public static class RegistrationRecordResponse {
        private Long id;
        private Long enterpriseId;
        private Long configId;
        private String configType;
        private Long userId;
        private String name;
        private String phone;
        private String email;
        private Integer addressProvinceId;
        private Integer addressCityId;
        private Integer addressDistrictId;
        private Integer addressStreetId;
        private String addressDetail;
        private String addressFull;
        private String formData;
        private Integer status;
        private String reviewComment;
        private LocalDateTime reviewTime;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private Integer isPaid;
        private java.math.BigDecimal feeAmount;
        /** 支付信息（如果需要付费且有支付订单） */
        private PayInfo payInfo;
        /** 课程名称（课程报名时使用） */
        private String courseName;
        /** 企业名称（系统报名时使用） */
        private String enterpriseName;
        
        // Getters and Setters
        
        public Long getId() {
            return id;
        }
        
        public void setId(Long id) {
            this.id = id;
        }
        
        public Long getEnterpriseId() {
            return enterpriseId;
        }
        
        public void setEnterpriseId(Long enterpriseId) {
            this.enterpriseId = enterpriseId;
        }
        
        public Long getConfigId() {
            return configId;
        }
        
        public void setConfigId(Long configId) {
            this.configId = configId;
        }
        
        public String getConfigType() {
            return configType;
        }
        
        public void setConfigType(String configType) {
            this.configType = configType;
        }
        
        public Long getUserId() {
            return userId;
        }
        
        public void setUserId(Long userId) {
            this.userId = userId;
        }
        
        public String getName() {
            return name;
        }
        
        public void setName(String name) {
            this.name = name;
        }
        
        public String getPhone() {
            return phone;
        }
        
        public void setPhone(String phone) {
            this.phone = phone;
        }
        
        public String getEmail() {
            return email;
        }
        
        public void setEmail(String email) {
            this.email = email;
        }
        
        public Integer getAddressProvinceId() {
            return addressProvinceId;
        }
        
        public void setAddressProvinceId(Integer addressProvinceId) {
            this.addressProvinceId = addressProvinceId;
        }
        
        public Integer getAddressCityId() {
            return addressCityId;
        }
        
        public void setAddressCityId(Integer addressCityId) {
            this.addressCityId = addressCityId;
        }
        
        public Integer getAddressDistrictId() {
            return addressDistrictId;
        }
        
        public void setAddressDistrictId(Integer addressDistrictId) {
            this.addressDistrictId = addressDistrictId;
        }
        
        public Integer getAddressStreetId() {
            return addressStreetId;
        }
        
        public void setAddressStreetId(Integer addressStreetId) {
            this.addressStreetId = addressStreetId;
        }
        
        public String getAddressDetail() {
            return addressDetail;
        }
        
        public void setAddressDetail(String addressDetail) {
            this.addressDetail = addressDetail;
        }
        
        public String getAddressFull() {
            return addressFull;
        }
        
        public void setAddressFull(String addressFull) {
            this.addressFull = addressFull;
        }
        
        public String getFormData() {
            return formData;
        }
        
        public void setFormData(String formData) {
            this.formData = formData;
        }
        
        public Integer getStatus() {
            return status;
        }
        
        public void setStatus(Integer status) {
            this.status = status;
        }
        
        public String getReviewComment() {
            return reviewComment;
        }
        
        public void setReviewComment(String reviewComment) {
            this.reviewComment = reviewComment;
        }
        
        public LocalDateTime getReviewTime() {
            return reviewTime;
        }
        
        public void setReviewTime(LocalDateTime reviewTime) {
            this.reviewTime = reviewTime;
        }
        
        public LocalDateTime getCreatedAt() {
            return createdAt;
        }
        
        public void setCreatedAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
        }
        
        public LocalDateTime getUpdatedAt() {
            return updatedAt;
        }
        
        public void setUpdatedAt(LocalDateTime updatedAt) {
            this.updatedAt = updatedAt;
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
        
        public PayInfo getPayInfo() {
            return payInfo;
        }
        
        public void setPayInfo(PayInfo payInfo) {
            this.payInfo = payInfo;
        }
        
        public String getCourseName() {
            return courseName;
        }
        
        public void setCourseName(String courseName) {
            this.courseName = courseName;
        }
        
        public String getEnterpriseName() {
            return enterpriseName;
        }
        
        public void setEnterpriseName(String enterpriseName) {
            this.enterpriseName = enterpriseName;
        }
    }
    
    /**
     * 支付信息DTO
     */
    public static class PayInfo {
        /** 支付订单ID */
        private Long paymentOrderId;
        /** 商户订单号 */
        private String outTradeNo;
        /** 支付二维码URL */
        private String qrcode;
        /** 二维码消息ID */
        private String msgId;
        /** 支付状态：0=未支付，1=已支付，2=已退款 */
        private Integer paymentStatus;
        /** 支付回调地址 */
        private String notifyUrl;
        
        public Long getPaymentOrderId() {
            return paymentOrderId;
        }
        
        public void setPaymentOrderId(Long paymentOrderId) {
            this.paymentOrderId = paymentOrderId;
        }
        
        public String getOutTradeNo() {
            return outTradeNo;
        }
        
        public void setOutTradeNo(String outTradeNo) {
            this.outTradeNo = outTradeNo;
        }
        
        public String getQrcode() {
            return qrcode;
        }
        
        public void setQrcode(String qrcode) {
            this.qrcode = qrcode;
        }
        
        public String getMsgId() {
            return msgId;
        }
        
        public void setMsgId(String msgId) {
            this.msgId = msgId;
        }
        
        public Integer getPaymentStatus() {
            return paymentStatus;
        }
        
        public void setPaymentStatus(Integer paymentStatus) {
            this.paymentStatus = paymentStatus;
        }
        
        public String getNotifyUrl() {
            return notifyUrl;
        }
        
        public void setNotifyUrl(String notifyUrl) {
            this.notifyUrl = notifyUrl;
        }
    }
}

