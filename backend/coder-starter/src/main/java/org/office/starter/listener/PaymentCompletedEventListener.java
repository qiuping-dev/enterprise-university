package org.office.starter.listener;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.office.starter.entity.*;
import org.office.starter.event.PaymentCompletedEvent;
import org.office.starter.repository.*;
import org.office.starter.service.BusinessProcessService;
import org.office.starter.service.ExamAttemptService;
import org.office.starter.util.PaymentUtils;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.List;

/**
 * 支付完成事件监听器
 * 处理支付完成后的业务逻辑：创建支付交易记录、处理捆绑业务、完成业务流程
 */
@Component
public class PaymentCompletedEventListener {
    
    private static final Logger logger = LoggerFactory.getLogger(PaymentCompletedEventListener.class);
    private static final ObjectMapper objectMapper = new ObjectMapper();
    
    private final PaymentOrderRepository paymentOrderRepository;
    private final UserBusinessProcessRepository userBusinessProcessRepository;
    private final ServiceFeeConfigRepository serviceFeeConfigRepository;
    private final PaymentMainRepository paymentMainRepository;
    private final PaymentCategoryRepository paymentCategoryRepository;
    private final CurrencyRatesRepository currencyRatesRepository;
    private final PaymentTransactionRepository paymentTransactionRepository;
    private final UserBusinessProcessLogRepository userBusinessProcessLogRepository;
    private final BusinessProcessService businessProcessService;
    private final RegistrationRecordRepository registrationRecordRepository;
    private final RegistrationConfigRepository registrationConfigRepository;
    private final CourseChapterRepository courseChapterRepository;
    private final UserCourseRepository userCourseRepository;
    private final EnterpriseApplicationRepository enterpriseApplicationRepository;
    private final ExamAttemptService examAttemptService;
    
    public PaymentCompletedEventListener(
            PaymentOrderRepository paymentOrderRepository,
            UserBusinessProcessRepository userBusinessProcessRepository,
            ServiceFeeConfigRepository serviceFeeConfigRepository,
            PaymentMainRepository paymentMainRepository,
            PaymentCategoryRepository paymentCategoryRepository,
            CurrencyRatesRepository currencyRatesRepository,
            PaymentTransactionRepository paymentTransactionRepository,
            UserBusinessProcessLogRepository userBusinessProcessLogRepository,
            BusinessProcessService businessProcessService,
            RegistrationRecordRepository registrationRecordRepository,
            RegistrationConfigRepository registrationConfigRepository,
            CourseChapterRepository courseChapterRepository,
            UserCourseRepository userCourseRepository,
            EnterpriseApplicationRepository enterpriseApplicationRepository,
            ExamAttemptService examAttemptService) {
        this.paymentOrderRepository = paymentOrderRepository;
        this.userBusinessProcessRepository = userBusinessProcessRepository;
        this.serviceFeeConfigRepository = serviceFeeConfigRepository;
        this.paymentMainRepository = paymentMainRepository;
        this.paymentCategoryRepository = paymentCategoryRepository;
        this.currencyRatesRepository = currencyRatesRepository;
        this.paymentTransactionRepository = paymentTransactionRepository;
        this.userBusinessProcessLogRepository = userBusinessProcessLogRepository;
        this.businessProcessService = businessProcessService;
        this.registrationRecordRepository = registrationRecordRepository;
        this.registrationConfigRepository = registrationConfigRepository;
        this.courseChapterRepository = courseChapterRepository;
        this.userCourseRepository = userCourseRepository;
        this.enterpriseApplicationRepository = enterpriseApplicationRepository;
        this.examAttemptService = examAttemptService;
    }
    
    @EventListener
    @Async
    @Transactional
    public void handlePaymentCompleted(PaymentCompletedEvent event) {
        Long orderId = event.getOrderId();
        logger.info("开始处理支付完成事件: orderId={}", orderId);
        
        try {
            // 1. 获取订单信息
            Optional<PaymentOrder> orderOpt = paymentOrderRepository.findById(orderId);
            if (orderOpt.isEmpty()) {
                logger.error("支付完成事件：订单不存在, orderId={}", orderId);
                return;
            }
            
            PaymentOrder order = orderOpt.get();
            
            // 验证订单状态
            if (order.getPayStatus() == null || order.getPayStatus() != 1) {
                logger.warn("支付完成事件：订单状态不正确, orderId={}, payStatus={}", 
                    orderId, order.getPayStatus());
                return;
            }
            
            // 2. 获取业务流程
            UserBusinessProcess process = null;
            if (order.getProcessId() != null && order.getProcessId() > 0) {
                Optional<UserBusinessProcess> processOpt = userBusinessProcessRepository.findById(order.getProcessId());
                if (processOpt.isPresent()) {
                    process = processOpt.get();
                    // 更新业务流程的pay_id
                    if (process.getPayId() == null || !process.getPayId().equals(orderId)) {
                        process.setPayId(orderId);
                        userBusinessProcessRepository.save(process);
                    }
                }
            }
            
            // 2.1 如果没有业务流程，根据attach字段的type值处理不同的业务类型
            if (process == null) {
                PaymentUtils.AttachInfo attachInfo = extractAttachInfo(order);
                if (attachInfo != null) {
                    int attachType = attachInfo.getType();
                    Long typeValue = attachInfo.getTypeValueAsLong();
                    
                    switch (attachType) {
                        case PaymentUtils.TYPE_ENTERPRISE_APPLICATION:
                            if (typeValue != null) {
                                logger.info("支付完成事件：检测到企业入驻申请支付, orderId={}, enterpriseApplicationId={}", 
                                    orderId, typeValue);
                                handleEnterpriseApplicationPaymentCompleted(order, typeValue);
                                try { createGenericPaymentTransaction(order, "企业入驻申请"); } catch (Exception ex) { logger.error("创建流水记录失败: orderId={}", orderId, ex); }
                                return; // 企业入驻申请支付不需要处理业务流程，直接返回
                            }
                            break;
                            
                        case PaymentUtils.TYPE_COURSE_REGISTRATION:
                        case PaymentUtils.TYPE_CUSTOM_START: // 机构报名支付（type=4）
                            if (typeValue != null) {
                                logger.info("支付完成事件：检测到报名支付, orderId={}, registrationRecordId={}, attachType={}", 
                                    orderId, typeValue, attachType);
                                handleRegistrationPaymentCompleted(order, typeValue);
                                try { createGenericPaymentTransaction(order, "报名支付"); } catch (Exception ex) { logger.error("创建流水记录失败: orderId={}", orderId, ex); }
                                return; // 报名支付不需要处理业务流程，直接返回
                            }
                            break;
                            
                        case PaymentUtils.TYPE_EXAM_REGISTRATION:
                            if (typeValue != null) {
                                logger.info("支付完成事件：检测到考试报名支付, orderId={}, examRegistrationId={}", 
                                    orderId, typeValue);
                                // TODO: 处理考试报名支付完成逻辑
                                logger.warn("考试报名支付完成逻辑待实现: orderId={}, examRegistrationId={}",
                                    orderId, typeValue);
                                try { createGenericPaymentTransaction(order, "考试报名"); } catch (Exception ex) { logger.error("创建流水记录失败: orderId={}", orderId, ex); }
                                return;
                            }
                            break;
                            
                        default:
                            logger.info("支付完成事件：检测到未知业务类型, orderId={}, attachType={}, typeValue={}",
                                orderId, attachType, typeValue);
                            try { createGenericPaymentTransaction(order, "未知业务类型"); } catch (Exception ex) { logger.error("创建流水记录失败: orderId={}", orderId, ex); }
                            break;
                    }
                } else {
                    // 兼容旧格式：检查attach字段中是否有企业入驻申请ID或报名记录ID
                    Long enterpriseApplicationId = extractEnterpriseApplicationId(order);
                    if (enterpriseApplicationId != null) {
                        logger.info("支付完成事件：检测到企业入驻申请支付（旧格式）, orderId={}, enterpriseApplicationId={}", 
                            orderId, enterpriseApplicationId);
                        handleEnterpriseApplicationPaymentCompleted(order, enterpriseApplicationId);
                        try { createGenericPaymentTransaction(order, "企业入驻申请"); } catch (Exception ex) { logger.error("创建流水记录失败: orderId={}", orderId, ex); }
                        return;
                    }
                    
                    Long registrationRecordId = extractRegistrationRecordId(order);
                    if (registrationRecordId != null) {
                        logger.info("支付完成事件：检测到课程报名支付（旧格式）, orderId={}, registrationRecordId={}", 
                            orderId, registrationRecordId);
                        handleRegistrationPaymentCompleted(order, registrationRecordId);
                        try { createGenericPaymentTransaction(order, "报名支付"); } catch (Exception ex) { logger.error("创建流水记录失败: orderId={}", orderId, ex); }
                        return;
                    }
                }
                
                logger.warn("支付完成事件：业务流程不存在且attach字段无法识别业务类型, orderId={}, processId={}, attach={}",
                    orderId, order.getProcessId(), order.getAttach());
                try { createGenericPaymentTransaction(order, "其他支付"); } catch (Exception ex) { logger.error("创建流水记录失败: orderId={}", orderId, ex); }
                return;
            }
            
            // 3. 获取项目配置信息
            Optional<ServiceFeeConfig> configOpt = serviceFeeConfigRepository.findById(order.getProjectId());
            if (configOpt.isEmpty()) {
                logger.error("支付完成事件：项目配置不存在, orderId={}, projectId={}", 
                    orderId, order.getProjectId());
                return;
            }
            
            ServiceFeeConfig config = configOpt.get();
            
            // 关联查询币种信息（项目分类ID已从ServiceFeeConfig中移除，不再查询）
            Optional<CurrencyRates> currencyOpt = currencyRatesRepository.findById(config.getCurrencyId());
            Optional<CurrencyRates> payCurrencyOpt = currencyRatesRepository.findById(config.getSetCurrencyId());
            Optional<PaymentCategory> categoryOpt = Optional.empty(); // ServiceFeeConfig已移除projectId字段
            
            // 4. 获取收款主体信息
            Optional<PaymentMain> paymentMainOpt = paymentMainRepository
                .findByEnterpriseIdAndIcbcAppId(order.getEnterpriseId(), order.getAppId());
            
            if (paymentMainOpt.isEmpty()) {
                logger.error("支付完成事件：收款主体不存在, orderId={}, appId={}", 
                    orderId, order.getAppId());
                return;
            }
            
            PaymentMain paymentMain = paymentMainOpt.get();
            
            // 5. 创建主业务支付交易记录
            createMainPaymentTransaction(order, process, config, 
                currencyOpt.orElse(null), payCurrencyOpt.orElse(null), paymentMain);
            
            // 6. 处理捆绑业务
            if (order.getMergeProjectId() != null && !order.getMergeProjectId().trim().isEmpty()) {
                handleMergeProjects(order, process, paymentMain, order.getEnterpriseId());
            }
            
            // 7. 完成业务流程
            businessProcessService.finishBusinessProcess(process);
            
            // 8. 记录日志
            UserBusinessProcessLog log = new UserBusinessProcessLog();
            log.setEnterpriseId(order.getEnterpriseId());
            log.setUserBusinessProcessId(process.getId());
            log.setContent(String.format("支付完成，金额：%.2f元", order.getTotalAmt() / 100.0));
            log.setOperatorId(order.getUserId());
            userBusinessProcessLogRepository.save(log);
            
            logger.info("支付完成事件处理成功: orderId={}, processId={}", orderId, process.getId());
            
        } catch (Exception e) {
            logger.error("支付完成事件处理失败: orderId={}", orderId, e);
            throw e; // 重新抛出异常，触发事务回滚
        }
    }
    
    /**
     * 创建主业务支付交易记录
     */
    private void createMainPaymentTransaction(PaymentOrder order, UserBusinessProcess process,
                                             ServiceFeeConfig config,
                                             CurrencyRates currency, CurrencyRates payCurrency,
                                             PaymentMain paymentMain) {
        PaymentTransaction transaction = new PaymentTransaction();
        
        transaction.setEnterpriseId(order.getEnterpriseId());
        transaction.setUserId(order.getUserId());
        transaction.setType(1); // 业务收入
        transaction.setProjectId(0L); // ServiceFeeConfig已移除projectId字段，设置为0
        transaction.setDetailId(order.getProjectId());
        transaction.setCompanyId(0L); // TODO: 从用户信息获取公司ID
        transaction.setFee(config.getPrice());
        transaction.setPutAmount(BigDecimal.valueOf(order.getTotalAmt()).divide(new BigDecimal("100"))); // 分转元
        transaction.setPayType(3); // 网银
        transaction.setOrderId(order.getId());
        transaction.setProcessId(process.getId());
        transaction.setProcessPid(0L); // 主业务
        transaction.setMainName(paymentMain.getName());
        transaction.setMainIcbcAppId(paymentMain.getIcbcAppId());
        transaction.setMainIcbcMerId(paymentMain.getIcbcMerId());
        transaction.setProjectName(""); // 项目分类ID字段已移除，设置为空字符串
        transaction.setDetailName(config.getTitle());
        transaction.setCurrency(currency != null ? currency.getCurrency() : "");
        transaction.setCurrencyCode(currency != null ? currency.getCurrencyCode() : "");
        transaction.setCurrencyRate(currency != null ? currency.getRate() : BigDecimal.ONE);
        transaction.setPayCurrency(payCurrency != null ? payCurrency.getCurrency() : "");
        transaction.setPayCurrencyCode(payCurrency != null ? payCurrency.getCurrencyCode() : "");
        transaction.setPayCurrencyRate(payCurrency != null ? payCurrency.getRate() : BigDecimal.ONE);
        transaction.setPaytime(order.getPayTime());
        transaction.setIsShow(config.getIsShow());
        
        // 生成支付单号
        transaction.setPaymentNumber(generatePaymentNumber(1)); // SKD开头
        
        paymentTransactionRepository.save(transaction);
        logger.info("创建主业务支付交易记录成功: paymentNumber={}, orderId={}",
            transaction.getPaymentNumber(), order.getId());
    }

    /**
     * 创建通用支付交易记录（用于无业务流程的支付场景：企业入驻、报名、考试等）
     */
    private void createGenericPaymentTransaction(PaymentOrder order, String businessType) {
        // 检查是否已存在对应的流水记录，避免重复创建
        List<PaymentTransaction> existing = paymentTransactionRepository
            .findByEnterpriseIdAndOrderId(order.getEnterpriseId(), order.getId());
        if (existing != null && !existing.isEmpty()) {
            logger.info("支付交易记录已存在，跳过创建: orderId={}, businessType={}", order.getId(), businessType);
            return;
        }

        PaymentTransaction transaction = new PaymentTransaction();

        transaction.setEnterpriseId(order.getEnterpriseId());
        transaction.setUserId(order.getUserId());
        transaction.setType(1); // 业务收入
        transaction.setProjectId(0L);
        transaction.setDetailId(order.getProjectId() != null ? order.getProjectId() : 0L);
        transaction.setCompanyId(0L);

        // 分转元
        BigDecimal amountYuan = BigDecimal.valueOf(order.getTotalAmt())
            .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
        transaction.setFee(amountYuan);
        transaction.setPutAmount(amountYuan);

        // orderType 映射到 payType: 1(ICBC)→3(网银), 2(微信)→1, 3(支付宝)→2
        int payType = 3; // 默认网银
        if (order.getOrderType() != null) {
            switch (order.getOrderType()) {
                case 2 -> payType = 1; // 微信
                case 3 -> payType = 2; // 支付宝
                default -> payType = 3; // ICBC/网银
            }
        }
        transaction.setPayType(payType);

        transaction.setOrderId(order.getId());
        transaction.setProcessId(0L);
        transaction.setProcessPid(0L);
        transaction.setDetailName(businessType);
        transaction.setIsShow(1);
        transaction.setPaymentNumber(generatePaymentNumber(1));
        transaction.setPaytime(order.getPayTime());

        paymentTransactionRepository.save(transaction);
        logger.info("创建通用支付交易记录成功: paymentNumber={}, orderId={}, businessType={}",
            transaction.getPaymentNumber(), order.getId(), businessType);
    }

    /**
     * 处理捆绑业务
     */
    private void handleMergeProjects(PaymentOrder order, UserBusinessProcess process,
                                     PaymentMain paymentMain, Long enterpriseId) {
        String mergeProjectIds = order.getMergeProjectId();
        if (mergeProjectIds == null || mergeProjectIds.trim().isEmpty()) {
            return;
        }
        
        // 解析捆绑项目ID
        String[] projectIdArray = mergeProjectIds.split(",");
        List<Long> mergeProjectIdList = new ArrayList<>();
        
        for (String idStr : projectIdArray) {
            try {
                Long id = Long.parseLong(idStr.trim());
                if (id > 0) {
                    mergeProjectIdList.add(id);
                }
            } catch (NumberFormatException e) {
                logger.warn("无效的捆绑项目ID: {}", idStr);
            }
        }
        
        // 遍历创建捆绑业务支付交易
        for (Long mergeProjectId : mergeProjectIdList) {
            try {
                Optional<ServiceFeeConfig> mergeConfigOpt = serviceFeeConfigRepository.findById(mergeProjectId);
                if (mergeConfigOpt.isEmpty()) {
                    logger.warn("捆绑项目配置不存在: mergeProjectId={}", mergeProjectId);
                    continue;
                }
                
                ServiceFeeConfig mergeConfig = mergeConfigOpt.get();
                
                // 验证机构ID
                if (!mergeConfig.getEnterpriseId().equals(enterpriseId)) {
                    logger.warn("捆绑项目配置机构ID不匹配: mergeProjectId={}", mergeProjectId);
                    continue;
                }
                
                // 关联查询币种信息（项目分类ID已从ServiceFeeConfig中移除，不再查询）
                Optional<CurrencyRates> mergeCurrencyOpt = currencyRatesRepository.findById(mergeConfig.getCurrencyId());
                Optional<CurrencyRates> mergePayCurrencyOpt = currencyRatesRepository.findById(mergeConfig.getSetCurrencyId());
                
                // 创建捆绑业务支付交易记录
                PaymentTransaction mergeTransaction = new PaymentTransaction();
                
                mergeTransaction.setEnterpriseId(order.getEnterpriseId());
                mergeTransaction.setUserId(order.getUserId());
                mergeTransaction.setType(1); // 业务收入
                mergeTransaction.setProjectId(0L); // ServiceFeeConfig已移除projectId字段，设置为0
                mergeTransaction.setDetailId(mergeProjectId);
                mergeTransaction.setCompanyId(0L);
                mergeTransaction.setFee(mergeConfig.getPrice());
                mergeTransaction.setPutAmount(BigDecimal.ZERO); // 捆绑业务不单独收费
                mergeTransaction.setPayType(3); // 网银
                mergeTransaction.setOrderId(order.getId());
                mergeTransaction.setProcessId(process.getId());
                mergeTransaction.setProcessPid(process.getId()); // 主业务流程ID
                mergeTransaction.setMainName(paymentMain.getName());
                mergeTransaction.setMainIcbcAppId(paymentMain.getIcbcAppId());
                mergeTransaction.setMainIcbcMerId(paymentMain.getIcbcMerId());
                mergeTransaction.setProjectName(""); // 项目分类ID字段已移除，设置为空字符串
                mergeTransaction.setDetailName(mergeConfig.getTitle());
                mergeTransaction.setCurrency(mergeCurrencyOpt.map(CurrencyRates::getCurrency).orElse(""));
                mergeTransaction.setCurrencyCode(mergeCurrencyOpt.map(CurrencyRates::getCurrencyCode).orElse(""));
                mergeTransaction.setCurrencyRate(mergeCurrencyOpt.map(CurrencyRates::getRate).orElse(BigDecimal.ONE));
                mergeTransaction.setPayCurrency(mergePayCurrencyOpt.map(CurrencyRates::getCurrency).orElse(""));
                mergeTransaction.setPayCurrencyCode(mergePayCurrencyOpt.map(CurrencyRates::getCurrencyCode).orElse(""));
                mergeTransaction.setPayCurrencyRate(mergePayCurrencyOpt.map(CurrencyRates::getRate).orElse(BigDecimal.ONE));
                mergeTransaction.setPaytime(order.getPayTime());
                mergeTransaction.setIsShow(mergeConfig.getIsShow());
                
                // 生成支付单号
                mergeTransaction.setPaymentNumber(generatePaymentNumber(1)); // SKD开头
                
                paymentTransactionRepository.save(mergeTransaction);
                logger.info("创建捆绑业务支付交易记录成功: paymentNumber={}, mergeProjectId={}", 
                    mergeTransaction.getPaymentNumber(), mergeProjectId);
                
            } catch (Exception e) {
                logger.error("创建捆绑业务支付交易记录失败: mergeProjectId={}", mergeProjectId, e);
                // 继续处理其他捆绑项目，不中断整个流程
            }
        }
    }
    
    /**
     * 生成支付单号
     * 格式：SKD/FKD + YYYYMMDD + 6位序号
     * 
     * @param type 交易类型：1=业务收入/豁免/津贴支出（SKD），2=业务支出/津贴收入（FKD）
     * @return 支付单号
     */
    private String generatePaymentNumber(Integer type) {
        String prefix = (type == 1) ? "SKD" : "FKD";
        String date = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        
        // TODO: 序号需要从数据库序列或Redis获取，这里先使用时间戳后6位作为临时方案
        String sequence = String.format("%06d", System.currentTimeMillis() % 1000000);
        
        return prefix + date + sequence;
    }
    
    /**
     * 从支付订单的attach字段中提取业务信息
     * 使用统一的attach格式解析
     * 
     * @param order 支付订单
     * @return AttachInfo对象，如果解析失败返回null
     */
    private PaymentUtils.AttachInfo extractAttachInfo(PaymentOrder order) {
        if (order.getAttach() == null || order.getAttach().trim().isEmpty()) {
            return null;
        }
        
        return PaymentUtils.parseAttach(order.getAttach());
    }
    
    /**
     * 从支付订单的attach字段中提取企业入驻申请ID（兼容旧格式）
     */
    private Long extractEnterpriseApplicationId(PaymentOrder order) {
        PaymentUtils.AttachInfo attachInfo = extractAttachInfo(order);
        if (attachInfo != null && attachInfo.getType() == PaymentUtils.TYPE_ENTERPRISE_APPLICATION) {
            return attachInfo.getTypeValueAsLong();
        }
        
        // 兼容旧格式
        return PaymentUtils.extractTypeValue(order.getAttach(), "enterpriseApplicationId");
    }
    
    /**
     * 从支付订单的attach字段中提取报名记录ID（兼容旧格式）
     */
    private Long extractRegistrationRecordId(PaymentOrder order) {
        PaymentUtils.AttachInfo attachInfo = extractAttachInfo(order);
        if (attachInfo != null && attachInfo.getType() == PaymentUtils.TYPE_COURSE_REGISTRATION) {
            return attachInfo.getTypeValueAsLong();
        }
        
        // 兼容旧格式
        return PaymentUtils.extractTypeValue(order.getAttach(), "registrationRecordId");
    }
    
    /**
     * 处理报名支付完成逻辑
     */
    private void handleRegistrationPaymentCompleted(PaymentOrder order, Long registrationRecordId) {
        try {
            // 1. 查询报名记录
            Optional<RegistrationRecord> recordOpt = registrationRecordRepository.findById(registrationRecordId);
            if (recordOpt.isEmpty()) {
                logger.warn("支付完成事件：报名记录不存在, orderId={}, registrationRecordId={}", 
                    order.getId(), registrationRecordId);
                return;
            }
            
            RegistrationRecord record = recordOpt.get();
            
            // 2. 只处理课程报名（configType = "course"）
            if (!"course".equals(record.getConfigType())) {
                logger.info("支付完成事件：非课程报名，跳过创建用户课程关联, orderId={}, registrationRecordId={}, configType={}", 
                    order.getId(), registrationRecordId, record.getConfigType());
                return;
            }
            
            // 3. 查询报名配置
            Optional<RegistrationConfig> configOpt = registrationConfigRepository.findById(record.getConfigId());
            if (configOpt.isEmpty()) {
                logger.warn("支付完成事件：报名配置不存在, orderId={}, registrationRecordId={}, configId={}", 
                    order.getId(), registrationRecordId, record.getConfigId());
                return;
            }
            
            RegistrationConfig config = configOpt.get();
            
            // 4. 根据报名配置ID查询课程（type=0表示课程）
            List<CourseChapter> courses = courseChapterRepository.findByRegistrationConfigId(config.getId());
            if (courses.isEmpty()) {
                logger.warn("支付完成事件：未找到关联的课程, orderId={}, registrationRecordId={}, configId={}", 
                    order.getId(), registrationRecordId, config.getId());
                return;
            }
            
            // 5. 查找type=0的课程（排除章节目录）
            CourseChapter course = null;
            for (CourseChapter c : courses) {
                if (c.getType() != null && c.getType() == 0) {
                    course = c;
                    break;
                }
            }
            
            if (course == null) {
                logger.warn("支付完成事件：未找到有效的课程（type=0）, orderId={}, registrationRecordId={}, configId={}", 
                    order.getId(), registrationRecordId, config.getId());
                return;
            }
            
            // 6. 检查是否已存在用户课程关联记录（避免重复创建）
            Optional<UserCourse> existingUserCourseOpt = userCourseRepository
                .findByUserIdAndCourseIdAndDeletedAtIsNull(record.getUserId(), course.getId());
            
            if (existingUserCourseOpt.isPresent()) {
                UserCourse existingUserCourse = existingUserCourseOpt.get();
                // 如果已存在且状态为已取消，更新为进行中
                if (existingUserCourse.getStatus() != null && existingUserCourse.getStatus() == 0) {
                    existingUserCourse.setStatus(1); // 进行中
                    existingUserCourse.setPaymentOrderId(order.getId());
                    existingUserCourse.setJoinType(1); // 支付
                    userCourseRepository.save(existingUserCourse);
                    logger.info("更新已存在的用户课程关联记录: orderId={}, registrationRecordId={}, courseId={}, userCourseId={}", 
                        order.getId(), registrationRecordId, course.getId(), existingUserCourse.getId());
                } else {
                    logger.info("用户课程关联记录已存在，跳过创建: orderId={}, registrationRecordId={}, courseId={}, userCourseId={}", 
                        order.getId(), registrationRecordId, course.getId(), existingUserCourse.getId());
                }
                return;
            }
            
            // 7. 创建用户课程关联记录
            UserCourse userCourse = new UserCourse();
            userCourse.setUserId(record.getUserId());
            userCourse.setEnterpriseId(record.getEnterpriseId());
            userCourse.setCourseId(course.getId());
            userCourse.setJoinType(1); // 支付
            userCourse.setPaymentOrderId(order.getId());
            userCourse.setStatus(1); // 进行中
            
            userCourseRepository.save(userCourse);
            
            logger.info("创建用户课程关联记录成功: orderId={}, registrationRecordId={}, courseId={}, userCourseId={}, userId={}", 
                order.getId(), registrationRecordId, course.getId(), userCourse.getId(), record.getUserId());
            
            // handleAutoStartExamAfterPayment(record, config);
            
        } catch (Exception e) {
            logger.error("处理报名支付完成失败: orderId={}, registrationRecordId={}", 
                order.getId(), registrationRecordId, e);
            // 不抛出异常，避免影响其他支付完成事件的处理
        }
    }
    
    /**
     * 处理支付完成后自动开始考试（已禁用）
     */
    private void handleAutoStartExamAfterPayment(RegistrationRecord record, RegistrationConfig config) {
        try {
            // 1. 检查配置是否需要考试
            if (config.getIsExam() == null || config.getIsExam() != 1) {
                return; // 不需要考试，直接返回
            }
            
            // 2. 检查是否有试卷ID
            if (config.getExamId() == null || config.getExamId() <= 0) {
                logger.warn("支付完成事件：配置需要考试但试卷ID无效, registrationRecordId={}, configId={}, examId={}", 
                    record.getId(), config.getId(), config.getExamId());
                return;
            }
            
            // 3. 解析流程顺序，检查是否是先付费后考试
            String processOrderStr = config.getProcessOrder();
            if (!StringUtils.hasText(processOrderStr)) {
                // 如果没有流程顺序，根据默认逻辑判断
                // 如果同时开启了考试和付费，默认是先考试后付费，所以支付完成后不需要开始考试
                return;
            }
            
            List<String> processOrder;
            try {
                @SuppressWarnings("unchecked")
                List<String> parsedOrder = objectMapper.readValue(processOrderStr, List.class);
                processOrder = parsedOrder;
            } catch (Exception e) {
                logger.warn("支付完成事件：解析流程顺序失败, registrationRecordId={}, processOrder={}, error={}", 
                    record.getId(), processOrderStr, e.getMessage());
                return;
            }
            
            // 4. 检查流程顺序是否是先付费后考试
            int paymentIndex = processOrder.indexOf("payment");
            int examIndex = processOrder.indexOf("exam");
            
            if (paymentIndex < 0 || examIndex < 0) {
                // 流程顺序中不包含 payment 或 exam
                return;
            }
            
            if (paymentIndex >= examIndex) {
                // 付费在考试之后，不是先付费后考试流程
                return;
            }
            
            // 5. 确认是先付费后考试流程，记录日志但不自动开始考试
            Integer examUserId = record.getUserId() != null ? record.getUserId().intValue() : 0;
            Integer examId = config.getExamId() != null ? config.getExamId().intValue() : null;
            
            if (examId != null && examUserId > 0) {
                // org.office.starter.entity.ExamAttempt examAttempt = examAttemptService.startExam(examUserId, examId);
                logger.info("支付完成，检测到先付费后考试流程，但不自动开始考试（已禁用）: registrationRecordId={}, examId={}, userId={}", 
                    record.getId(), examId, examUserId);
            } else {
                logger.warn("支付完成后自动开始考试失败：参数无效: registrationRecordId={}, examId={}, userId={}", 
                    record.getId(), examId, examUserId);
            }
            
        } catch (Exception e) {
            logger.error("检查自动开始考试失败: registrationRecordId={}, configId={}", 
                record.getId(), config.getId(), e);
            // 不抛出异常，避免影响其他支付完成事件的处理
        }
    }
    
    /**
     * 处理企业入驻申请支付完成逻辑
     */
    private void handleEnterpriseApplicationPaymentCompleted(PaymentOrder order, Long enterpriseApplicationId) {
        try {
            // 1. 查询企业入驻申请
            Optional<EnterpriseApplication> applicationOpt = enterpriseApplicationRepository.findById(enterpriseApplicationId);
            if (applicationOpt.isEmpty()) {
                logger.warn("支付完成事件：企业入驻申请不存在, orderId={}, enterpriseApplicationId={}", 
                    order.getId(), enterpriseApplicationId);
                return;
            }
            
            EnterpriseApplication application = applicationOpt.get();
            
            // 2. 检查申请状态，如果已经是已通过状态，跳过处理
            if (application.getStatus() != null && application.getStatus() == 1) {
                logger.info("支付完成事件：企业入驻申请已通过，跳过处理, orderId={}, enterpriseApplicationId={}, status={}", 
                    order.getId(), enterpriseApplicationId, application.getStatus());
                return;
            }
            
            // 3. 更新企业入驻申请状态为已通过（1）
            application.setStatus(1); // 1-通过
            application.setReviewComments("支付成功，自动审核通过");
            enterpriseApplicationRepository.save(application);
            
            logger.info("企业入驻申请支付完成，状态已更新为已通过: orderId={}, enterpriseApplicationId={}, companyName={}, userId={}", 
                order.getId(), enterpriseApplicationId, application.getCompanyName(), application.getUserId());
            
        } catch (Exception e) {
            logger.error("处理企业入驻申请支付完成失败: orderId={}, enterpriseApplicationId={}", 
                order.getId(), enterpriseApplicationId, e);
            // 不抛出异常，避免影响其他支付完成事件的处理
        }
    }
}

