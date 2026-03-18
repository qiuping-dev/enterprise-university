package org.office.starter.util;

import org.office.starter.entity.ServiceFeeConfig;
import org.office.starter.repository.CurrencyRatesRepository;
import org.office.starter.repository.ServiceFeeConfigRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.math.BigDecimal;
import java.util.Optional;

/**
 * 业务费用工具类
 * 提供业务费用配置的验证、查询、计算等功能
 * 
 * 使用示例：
 * <pre>
 * // 查询并验证业务费用配置
 * ServiceFeeUtils.ConfigResult result = ServiceFeeUtils.getAndValidateConfig(
 *     serviceFeeConfigRepository, "profile_register", 1);
 * if (result.isValid()) {
 *     ServiceFeeConfig config = result.getConfig();
 *     // 使用配置...
 * }
 * 
 * // 计算支付金额（包含汇率转换）
 * BigDecimal payAmount = ServiceFeeUtils.calculatePayAmount(
 *     config, currencyRatesRepository);
 * </pre>
 * 
 * @author system
 * @date 2025-01
 */
public class ServiceFeeUtils {
    
    private static final Logger logger = LoggerFactory.getLogger(ServiceFeeUtils.class);
    
    /**
     * 配置查询和验证结果
     */
    public static class ConfigResult {
        private boolean valid;
        private ServiceFeeConfig config;
        private String errorMessage;
        
        public ConfigResult(boolean valid, ServiceFeeConfig config, String errorMessage) {
            this.valid = valid;
            this.config = config;
            this.errorMessage = errorMessage;
        }
        
        public static ConfigResult success(ServiceFeeConfig config) {
            return new ConfigResult(true, config, null);
        }
        
        public static ConfigResult failure(String errorMessage) {
            return new ConfigResult(false, null, errorMessage);
        }
        
        public boolean isValid() {
            return valid;
        }
        
        public ServiceFeeConfig getConfig() {
            return config;
        }
        
        public String getErrorMessage() {
            return errorMessage;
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
     * 根据项目代码查询并验证业务费用配置
     * 
     * @param repository 业务费用配置Repository
     * @param projectCode 项目代码
     * @param status 状态（1=启用，0=关闭）
     * @return 配置结果
     */
    public static ConfigResult getAndValidateConfig(
            ServiceFeeConfigRepository repository,
            String projectCode,
            Integer status) {
        
        // 1. 参数验证
        if (projectCode == null || projectCode.trim().isEmpty()) {
            return ConfigResult.failure("项目代码不能为空");
        }
        
        if (status == null) {
            status = 1; // 默认查询启用状态
        }
        
        // 2. 查询配置（projectCode全局唯一，直接根据code查询）
        Optional<ServiceFeeConfig> configOpt = repository.findByCodeAndStatus(projectCode, status);
        
        if (configOpt.isEmpty()) {
            return ConfigResult.failure("项目配置不存在或未启用: " + projectCode);
        }
        
        ServiceFeeConfig config = configOpt.get();
        
        // 3. 验证配置有效性
        ValidationResult validationResult = validateConfig(config);
        if (!validationResult.isValid()) {
            return ConfigResult.failure(validationResult.getErrorMessage());
        }
        
        return ConfigResult.success(config);
    }
    
    /**
     * 根据机构ID和项目代码查询并验证业务费用配置
     * 
     * @param repository 业务费用配置Repository
     * @param enterpriseId 机构ID
     * @param projectCode 项目代码
     * @param status 状态（1=启用，0=关闭）
     * @return 配置结果
     */
    public static ConfigResult getAndValidateConfig(
            ServiceFeeConfigRepository repository,
            Long enterpriseId,
            String projectCode,
            Integer status) {
        
        // 1. 参数验证
        if (enterpriseId == null) {
            return ConfigResult.failure("机构ID不能为空");
        }
        
        if (projectCode == null || projectCode.trim().isEmpty()) {
            return ConfigResult.failure("项目代码不能为空");
        }
        
        if (status == null) {
            status = 1; // 默认查询启用状态
        }
        
        // 2. 查询配置
        Optional<ServiceFeeConfig> configOpt = repository.findByEnterpriseIdAndCodeAndStatus(
            enterpriseId, projectCode, status);
        
        if (configOpt.isEmpty()) {
            return ConfigResult.failure("项目配置不存在或未启用: " + projectCode);
        }
        
        ServiceFeeConfig config = configOpt.get();
        
        // 3. 验证配置有效性
        ValidationResult validationResult = validateConfig(config);
        if (!validationResult.isValid()) {
            return ConfigResult.failure(validationResult.getErrorMessage());
        }
        
        return ConfigResult.success(config);
    }
    
    /**
     * 根据配置ID查询并验证业务费用配置
     * 
     * @param repository 业务费用配置Repository
     * @param configId 配置ID
     * @return 配置结果
     */
    public static ConfigResult getAndValidateConfigById(
            ServiceFeeConfigRepository repository,
            Long configId) {
        
        // 1. 参数验证
        if (configId == null || configId <= 0) {
            return ConfigResult.failure("配置ID无效");
        }
        
        // 2. 查询配置
        Optional<ServiceFeeConfig> configOpt = repository.findById(configId);
        
        if (configOpt.isEmpty()) {
            return ConfigResult.failure("项目配置不存在: " + configId);
        }
        
        ServiceFeeConfig config = configOpt.get();
        
        // 3. 验证配置有效性
        ValidationResult validationResult = validateConfig(config);
        if (!validationResult.isValid()) {
            return ConfigResult.failure(validationResult.getErrorMessage());
        }
        
        return ConfigResult.success(config);
    }
    
    /**
     * 验证业务费用配置的有效性
     * 
     * @param config 业务费用配置
     * @return 验证结果
     */
    public static ValidationResult validateConfig(ServiceFeeConfig config) {
        if (config == null) {
            return ValidationResult.failure("业务费用配置不能为空");
        }
        
        // 验证货币配置
        if (config.getCurrencyId() == null || config.getCurrencyId() <= 0) {
            return ValidationResult.failure("项目业务配置状态异常: 设定货币(currency_id)未配置或无效");
        }
        
        if (config.getSetCurrencyId() == null || config.getSetCurrencyId() <= 0) {
            return ValidationResult.failure("项目业务配置状态异常: 收款货币(set_currency_id)未配置或无效");
        }
        
        // 验证收款主体配置
        if (config.getPaymentMainId() == null || config.getPaymentMainId() <= 0) {
            return ValidationResult.failure("项目业务配置状态异常: 收款主体(payment_main_id)未配置或无效");
        }
        
        // 验证价格配置
        if (config.getPrice() == null) {
            return ValidationResult.failure("项目业务配置状态异常: 价格(price)不能为空");
        }
        
        if (config.getPrice().compareTo(BigDecimal.ZERO) < 0) {
            return ValidationResult.failure("项目业务配置状态异常: 价格(price)不能为负数");
        }
        
        return ValidationResult.success();
    }
    
    /**
     * 计算支付金额（包含汇率转换）
     * 如果设定货币(currencyId)和支付币种(setCurrencyId)不同，会自动进行汇率转换
     * 
     * @param config 业务费用配置
     * @param currencyRatesRepository 货币汇率Repository（如果需要进行汇率转换）
     * @return 支付金额（元）
     */
    public static BigDecimal calculatePayAmount(
            ServiceFeeConfig config,
            CurrencyRatesRepository currencyRatesRepository) {
        
        if (config == null) {
            throw new IllegalArgumentException("业务费用配置不能为空");
        }
        
        BigDecimal amount = config.getPrice();
        
        // 如果设定货币和支付币种不同，需要进行汇率转换
        if (config.getCurrencyId() != null && config.getCurrencyId() > 0 
            && config.getSetCurrencyId() != null && config.getSetCurrencyId() > 0
            && !config.getCurrencyId().equals(config.getSetCurrencyId())) {
            
            if (currencyRatesRepository == null) {
                logger.warn("汇率转换需要提供CurrencyRatesRepository，使用原金额: {}", amount);
                return amount;
            }
            
            try {
                amount = CurrencyConverter.convertByCurrencyId(
                    config.getPrice(),
                    config.getCurrencyId(),
                    config.getSetCurrencyId(),
                    currencyRatesRepository
                );
                logger.info("汇率转换成功: 设定货币ID={}, 支付币种ID={}, 原金额={}, 转换后金额={}",
                    config.getCurrencyId(), config.getSetCurrencyId(), config.getPrice(), amount);
            } catch (Exception e) {
                logger.error("汇率转换失败: 设定货币ID={}, 支付币种ID={}, 错误={}",
                    config.getCurrencyId(), config.getSetCurrencyId(), e.getMessage(), e);
                throw new IllegalArgumentException("汇率转换失败: " + e.getMessage());
            }
        }
        
        return amount;
    }
    
    /**
     * 检查业务费用配置是否豁免
     * 
     * @param config 业务费用配置
     * @return true=豁免，false=不豁免
     */
    public static boolean isExempt(ServiceFeeConfig config) {
        if (config == null) {
            return false;
        }
        
        Integer isExempt = config.getIsExempt();
        return isExempt != null && isExempt == 1;
    }
    
    /**
     * 检查业务费用配置是否只能进行一次
     * 
     * @param config 业务费用配置
     * @return true=只能进行一次，false=可以多次
     */
    public static boolean isOnce(ServiceFeeConfig config) {
        if (config == null) {
            return false;
        }
        
        Integer isOnce = config.getIsOnce();
        return isOnce != null && isOnce == 1;
    }
    
    /**
     * 检查业务费用配置是否允许同时进行多个
     * 
     * @param config 业务费用配置
     * @return true=允许同时进行多个，false=不允许
     */
    public static boolean isCanMany(ServiceFeeConfig config) {
        if (config == null) {
            return false;
        }
        
        Integer isCanMany = config.getIsCanMany();
        return isCanMany != null && isCanMany == 1;
    }
    
    /**
     * 检查业务费用配置是否启用
     * 
     * @param config 业务费用配置
     * @return true=启用，false=关闭
     */
    public static boolean isEnabled(ServiceFeeConfig config) {
        if (config == null) {
            return false;
        }
        
        Integer status = config.getStatus();
        return status != null && status == 1;
    }
    
    /**
     * 检查业务费用配置是否显示
     * 
     * @param config 业务费用配置
     * @return true=显示，false=不显示
     */
    public static boolean isShow(ServiceFeeConfig config) {
        if (config == null) {
            return false;
        }
        
        Integer isShow = config.getIsShow();
        return isShow != null && isShow == 1;
    }
}

