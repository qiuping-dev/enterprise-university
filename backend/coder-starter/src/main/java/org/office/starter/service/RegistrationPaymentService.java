package org.office.starter.service;

import org.office.starter.entity.RegistrationConfig;
import org.office.starter.entity.RegistrationRecord;
import org.office.starter.util.PaymentUtils;

import jakarta.servlet.http.HttpServletRequest;
import java.math.BigDecimal;

/**
 * 报名支付服务接口
 * 处理报名记录相关的支付逻辑
 */
public interface RegistrationPaymentService {
    
    /**
     * 为报名记录创建支付订单
     * 
     * @param registrationRecord 报名记录
     * @param registrationConfig 报名配置
     * @param orderType 支付类型：1=ICBC，2=微信，3=支付宝
     * @param paymentMainId 收款主体ID（可选，如果不提供则从配置中获取）
     * @param httpRequest HTTP请求对象
     * @return 支付响应结果，如果创建失败返回null
     */
    PaymentUtils.PaymentResponse createPaymentForRegistration(
            RegistrationRecord registrationRecord,
            RegistrationConfig registrationConfig,
            Integer orderType,
            Long paymentMainId,
            HttpServletRequest httpRequest);
    
    /**
     * 检查报名配置是否需要付费
     * 
     * @param config 报名配置
     * @return 如果需要付费返回true，否则返回false
     */
    boolean isPaidRegistration(RegistrationConfig config);
    
    /**
     * 构建支付订单的attach字段（JSON格式）
     * 用于关联报名记录和支付订单
     * 
     * @param registrationRecordId 报名记录ID
     * @param configType 报名类型：system-机构报名（type=4），course-课程报名（type=1）
     * @return JSON格式的attach字符串，格式：{"type":数字,"type_value":registrationRecordId}
     */
    String buildPaymentAttach(Long registrationRecordId, String configType);
}

