package org.office.starter.util;

import org.office.starter.entity.ServiceFeeConfig;
import org.office.starter.entity.UserBusinessProcess;
import org.office.starter.exception.BusinessProcessExistsException;
import org.office.starter.repository.ServiceFeeConfigRepository;
import org.office.starter.repository.UserBusinessProcessRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;

/**
 * 业务流程工具类
 * 提供创建业务流程的验证、检查、创建等功能
 * 
 * 使用示例：
 * <pre>
 * // 创建业务流程请求
 * BusinessProcessUtils.CreateRequest request = new BusinessProcessUtils.CreateRequest();
 * request.setEnterpriseId(enterpriseId);
 * request.setUserId(userId);
 * request.setProjectCode("profile_register");
 * request.setAttach("{\"key\":\"value\"}");
 * 
 * // 创建业务流程
 * BusinessProcessUtils.CreateResult result = BusinessProcessUtils.createProcess(
 *     request, serviceFeeConfigRepository, userBusinessProcessRepository);
 * 
 * if (result.isSuccess()) {
 *     UserBusinessProcess process = result.getProcess();
 *     // 使用业务流程...
 * } else {
 *     String error = result.getErrorMessage();
 *     // 处理错误...
 * }
 * </pre>
 * 
 * @author system
 * @date 2025-01
 */
public class BusinessProcessUtils {
    
    private static final Logger logger = LoggerFactory.getLogger(BusinessProcessUtils.class);
    
    /**
     * 创建业务流程请求参数
     */
    public static class CreateRequest {
        private Long enterpriseId;
        private Long userId;
        private String projectCode;
        private String attach;
        
        public Long getEnterpriseId() {
            return enterpriseId;
        }
        
        public void setEnterpriseId(Long enterpriseId) {
            this.enterpriseId = enterpriseId;
        }
        
        public Long getUserId() {
            return userId;
        }
        
        public void setUserId(Long userId) {
            this.userId = userId;
        }
        
        public String getProjectCode() {
            return projectCode;
        }
        
        public void setProjectCode(String projectCode) {
            this.projectCode = projectCode;
        }
        
        public String getAttach() {
            return attach;
        }
        
        public void setAttach(String attach) {
            this.attach = attach;
        }
    }
    
    /**
     * 创建业务流程结果
     */
    public static class CreateResult {
        private boolean success;
        private UserBusinessProcess process;
        private String errorMessage;
        private BusinessProcessExistsException existsException; // 如果已存在未完成的业务流程
        
        public CreateResult(boolean success, UserBusinessProcess process, String errorMessage) {
            this.success = success;
            this.process = process;
            this.errorMessage = errorMessage;
        }
        
        public CreateResult(boolean success, UserBusinessProcess process, String errorMessage, 
                           BusinessProcessExistsException existsException) {
            this.success = success;
            this.process = process;
            this.errorMessage = errorMessage;
            this.existsException = existsException;
        }
        
        public static CreateResult success(UserBusinessProcess process) {
            return new CreateResult(true, process, null);
        }
        
        public static CreateResult failure(String errorMessage) {
            return new CreateResult(false, null, errorMessage);
        }
        
        public static CreateResult exists(BusinessProcessExistsException exception) {
            return new CreateResult(false, exception.getExistingProcess(), 
                "业务进行中", exception);
        }
        
        public boolean isSuccess() {
            return success;
        }
        
        public UserBusinessProcess getProcess() {
            return process;
        }
        
        public String getErrorMessage() {
            return errorMessage;
        }
        
        public BusinessProcessExistsException getExistsException() {
            return existsException;
        }
        
        public boolean hasExistingProcess() {
            return existsException != null;
        }
    }
    
    /**
     * 验证结果
     */
    public static class ValidationResult {
        private boolean valid;
        private String errorMessage;
        
        public ValidationResult(boolean valid, String errorMessage) {
            this.valid = valid;
            this.errorMessage = errorMessage;
        }
        
        public static ValidationResult success() {
            return new ValidationResult(true, null);
        }
        
        public static ValidationResult failure(String errorMessage) {
            return new ValidationResult(false, errorMessage);
        }
        
        public boolean isValid() {
            return valid;
        }
        
        public String getErrorMessage() {
            return errorMessage;
        }
    }
    
    /**
     * 创建业务流程
     * 
     * @param request 创建请求参数
     * @param serviceFeeConfigRepository 业务费用配置Repository
     * @param userBusinessProcessRepository 业务流程Repository
     * @return 创建结果
     */
    public static CreateResult createProcess(
            CreateRequest request,
            ServiceFeeConfigRepository serviceFeeConfigRepository,
            UserBusinessProcessRepository userBusinessProcessRepository) {
        
        try {
            // 1. 参数验证
            ValidationResult validationResult = validateCreateRequest(request);
            if (!validationResult.isValid()) {
                return CreateResult.failure(validationResult.getErrorMessage());
            }
            
            // 2. 查询并验证项目配置
            ServiceFeeUtils.ConfigResult configResult = ServiceFeeUtils.getAndValidateConfig(
                serviceFeeConfigRepository, request.getProjectCode(), 1);
            
            if (!configResult.isValid()) {
                return CreateResult.failure(configResult.getErrorMessage());
            }
            
            ServiceFeeConfig config = configResult.getConfig();
            
            // 3. 业务规则检查
            CreateResult checkResult = checkBusinessRules(
                request, config, userBusinessProcessRepository);
            
            if (!checkResult.isSuccess()) {
                return checkResult;
            }
            
            // 4. 创建业务流程
            UserBusinessProcess process = buildBusinessProcess(request, config);
            
            // 5. 生成流程单号
            process.setProcessOrderNo(generateProcessOrderNo());
            
            // 6. 保存业务流程
            UserBusinessProcess savedProcess = userBusinessProcessRepository.save(process);
            
            logger.info("创建业务流程成功: processOrderNo={}, userId={}, serviceCode={}", 
                savedProcess.getProcessOrderNo(), request.getUserId(), request.getProjectCode());
            
            return CreateResult.success(savedProcess);
            
        } catch (BusinessProcessExistsException e) {
            return CreateResult.exists(e);
        } catch (Exception e) {
            logger.error("创建业务流程失败: userId={}, projectCode={}, error={}", 
                request.getUserId(), request.getProjectCode(), e.getMessage(), e);
            return CreateResult.failure("创建业务流程失败: " + e.getMessage());
        }
    }
    
    /**
     * 验证创建请求参数
     * 
     * @param request 创建请求参数
     * @return 验证结果
     */
    public static ValidationResult validateCreateRequest(CreateRequest request) {
        if (request == null) {
            return ValidationResult.failure("创建请求参数不能为空");
        }
        
        if (request.getEnterpriseId() == null) {
            return ValidationResult.failure("机构ID不能为空");
        }
        
        if (request.getUserId() == null) {
            return ValidationResult.failure("用户ID不能为空");
        }
        
        if (request.getProjectCode() == null || request.getProjectCode().trim().isEmpty()) {
            return ValidationResult.failure("项目代码不能为空");
        }
        
        return ValidationResult.success();
    }
    
    /**
     * 检查业务规则
     * 
     * @param request 创建请求参数
     * @param config 业务费用配置
     * @param userBusinessProcessRepository 业务流程Repository
     * @return 检查结果
     */
    public static CreateResult checkBusinessRules(
            CreateRequest request,
            ServiceFeeConfig config,
            UserBusinessProcessRepository userBusinessProcessRepository) {
        
        // 1. is_once 校验：如果 is_once=1，检查用户是否已经完成过该业务流程
        if (ServiceFeeUtils.isOnce(config)) {
            List<UserBusinessProcess> completedProcesses = userBusinessProcessRepository
                .findByEnterpriseIdAndUserIdAndServiceCodeAndStatusOrderByCreatedAtDesc(
                    request.getEnterpriseId(), request.getUserId(), request.getProjectCode(), 1);
            
            if (completedProcesses != null && !completedProcesses.isEmpty()) {
                return CreateResult.failure("该业务只能进行一次，您已完成过该业务流程");
            }
        }
        
        // 2. is_can_many 校验：如果 is_can_many=0，检查是否已存在未完成的业务流程
        if (!ServiceFeeUtils.isCanMany(config)) {
            Optional<UserBusinessProcess> existingProcessOpt = userBusinessProcessRepository
                .findByEnterpriseIdAndUserIdAndServiceCodeAndStatus(
                    request.getEnterpriseId(), request.getUserId(), request.getProjectCode(), 0);
            
            if (existingProcessOpt.isPresent()) {
                // 如果存在未完成的业务流程，抛出异常，包含已存在的业务流程
                throw new BusinessProcessExistsException(existingProcessOpt.get());
            }
        }
        
        // 3. 业务规则检查（根据project_code执行不同的业务规则检查）
        // TODO: 根据不同的project_code实现不同的业务规则检查
        // 例如：某些项目需要检查用户状态，避免重复创建业务流程
        
        return CreateResult.success(null);
    }
    
    /**
     * 构建业务流程对象
     * 
     * @param request 创建请求参数
     * @param config 业务费用配置
     * @return 业务流程对象
     */
    public static UserBusinessProcess buildBusinessProcess(
            CreateRequest request,
            ServiceFeeConfig config) {
        
        UserBusinessProcess process = new UserBusinessProcess();
        process.setEnterpriseId(request.getEnterpriseId());
        process.setUserId(request.getUserId());
        process.setServiceConfigId(config.getId());
        process.setServiceCode(request.getProjectCode());
        process.setServiceRemark(config.getRemark());
        process.setProjectCode(request.getProjectCode()); // 设置项目代码
        process.setProjectId(config.getId()); // 设置项目ID
        process.setProjectRemark(config.getRemark()); // 设置项目备注
        process.setStatus(0); // 进行中
        process.setPayId(0L); // 未关联支付订单
        process.setIsExempt(config.getIsExempt());
        process.setAttach(request.getAttach());
        
        return process;
    }
    
    /**
     * 生成流程单号
     * 格式：日期（YYYYMMDD）+ 序号（6位数字）
     * 
     * @return 流程单号
     */
    public static String generateProcessOrderNo() {
        // 格式：日期（YYYYMMDD）+ 序号（6位数字）
        // 序号需要从数据库获取，这里先使用时间戳的后6位作为临时方案
        String date = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String sequence = String.format("%06d", System.currentTimeMillis() % 1000000);
        return date + sequence;
    }
    
    /**
     * 检查用户是否可以创建业务流程
     * 
     * @param enterpriseId 机构ID
     * @param userId 用户ID
     * @param projectCode 项目代码
     * @param config 业务费用配置
     * @param userBusinessProcessRepository 业务流程Repository
     * @return 检查结果，true=可以创建，false=不能创建
     */
    public static boolean canCreateProcess(
            Long enterpriseId,
            Long userId,
            String projectCode,
            ServiceFeeConfig config,
            UserBusinessProcessRepository userBusinessProcessRepository) {
        
        // 1. is_once 校验：如果 is_once=1，检查用户是否已经完成过该业务流程
        if (ServiceFeeUtils.isOnce(config)) {
            List<UserBusinessProcess> completedProcesses = userBusinessProcessRepository
                .findByEnterpriseIdAndUserIdAndServiceCodeAndStatusOrderByCreatedAtDesc(
                    enterpriseId, userId, projectCode, 1);
            
            if (completedProcesses != null && !completedProcesses.isEmpty()) {
                return false;
            }
        }
        
        // 2. is_can_many 校验：如果 is_can_many=0，检查是否已存在未完成的业务流程
        if (!ServiceFeeUtils.isCanMany(config)) {
            Optional<UserBusinessProcess> existingProcessOpt = userBusinessProcessRepository
                .findByEnterpriseIdAndUserIdAndServiceCodeAndStatus(
                    enterpriseId, userId, projectCode, 0);
            
            if (existingProcessOpt.isPresent()) {
                return false;
            }
        }
        
        return true;
    }
    
    /**
     * 查询用户是否存在未完成的业务流程
     * 
     * @param enterpriseId 机构ID
     * @param userId 用户ID
     * @param projectCode 项目代码
     * @param userBusinessProcessRepository 业务流程Repository
     * @return 未完成的业务流程，如果不存在则返回null
     */
    public static Optional<UserBusinessProcess> getUnfinishedProcess(
            Long enterpriseId,
            Long userId,
            String projectCode,
            UserBusinessProcessRepository userBusinessProcessRepository) {
        
        return userBusinessProcessRepository.findByEnterpriseIdAndUserIdAndServiceCodeAndStatus(
            enterpriseId, userId, projectCode, 0);
    }
    
    /**
     * 查询用户是否已完成过该业务流程
     * 
     * @param enterpriseId 机构ID
     * @param userId 用户ID
     * @param projectCode 项目代码
     * @param userBusinessProcessRepository 业务流程Repository
     * @return true=已完成过，false=未完成过
     */
    public static boolean hasCompletedProcess(
            Long enterpriseId,
            Long userId,
            String projectCode,
            UserBusinessProcessRepository userBusinessProcessRepository) {
        
        List<UserBusinessProcess> completedProcesses = userBusinessProcessRepository
            .findByEnterpriseIdAndUserIdAndServiceCodeAndStatusOrderByCreatedAtDesc(
                enterpriseId, userId, projectCode, 1);
        
        return completedProcesses != null && !completedProcesses.isEmpty();
    }
}

