package org.office.starter.service.impl;

import jakarta.servlet.http.HttpServletRequest;
import org.office.starter.entity.PaymentMain;
import org.office.starter.entity.RegistrationConfig;
import org.office.starter.entity.RegistrationRecord;
import org.office.starter.repository.CurrencyRatesRepository;
import org.office.starter.repository.PaymentMainRepository;
import org.office.starter.repository.PaymentOrderRepository;
import org.office.starter.repository.ServiceFeeConfigRepository;
import org.office.starter.service.RegistrationPaymentService;
import org.office.starter.util.DebugLogUtils;
import org.office.starter.service.payment.gateway.PaymentGatewayFactory;
import org.office.starter.util.PaymentUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * 报名支付服务实现类
 * 处理报名记录相关的支付逻辑
 */
@Service
public class RegistrationPaymentServiceImpl implements RegistrationPaymentService {
    
    private static final Logger logger = LoggerFactory.getLogger(RegistrationPaymentServiceImpl.class);
    
    private final PaymentGatewayFactory paymentGatewayFactory;
    private final PaymentOrderRepository paymentOrderRepository;
    private final PaymentMainRepository paymentMainRepository;
    private final ServiceFeeConfigRepository serviceFeeConfigRepository;
    private final CurrencyRatesRepository currencyRatesRepository;
    private final DebugLogUtils debugLogUtils;
    
    public RegistrationPaymentServiceImpl(
            PaymentGatewayFactory paymentGatewayFactory,
            PaymentOrderRepository paymentOrderRepository,
            PaymentMainRepository paymentMainRepository,
            ServiceFeeConfigRepository serviceFeeConfigRepository,
            CurrencyRatesRepository currencyRatesRepository,
            DebugLogUtils debugLogUtils) {
        this.paymentGatewayFactory = paymentGatewayFactory;
        this.paymentOrderRepository = paymentOrderRepository;
        this.paymentMainRepository = paymentMainRepository;
        this.serviceFeeConfigRepository = serviceFeeConfigRepository;
        this.currencyRatesRepository = currencyRatesRepository;
        this.debugLogUtils = debugLogUtils;
    }
    
    @Override
    @Transactional
    public PaymentUtils.PaymentResponse createPaymentForRegistration(
            RegistrationRecord registrationRecord,
            RegistrationConfig registrationConfig,
            Integer orderType,
            Long paymentMainId,
            HttpServletRequest httpRequest) {
        
        try {
            if (registrationRecord == null || registrationConfig == null) {
                PaymentUtils.PaymentResponse response = new PaymentUtils.PaymentResponse(false);
                response.setErrorMessage("registrationRecord或registrationConfig为空");
                return response;
            }

            // 0. 记录创建支付的关键入参（便于排查回调域名/金额/收款主体）
            try {
                Map<String, Object> debugReq = new HashMap<>();
                debugReq.put("action", "registration_create_payment");
                debugReq.put("registrationRecordId", registrationRecord.getId());
                debugReq.put("configId", registrationConfig.getId());
                debugReq.put("configType", registrationRecord.getConfigType());
                debugReq.put("enterpriseId", registrationRecord.getEnterpriseId());
                debugReq.put("userId", registrationRecord.getUserId());
                debugReq.put("orderType", orderType);
                debugReq.put("paymentMainId", paymentMainId);
                debugReq.put("feeAmount", registrationConfig.getFeeAmount());

                if (httpRequest != null) {
                    String ctx = httpRequest.getContextPath();
                    debugReq.put("contextPath", ctx);
                    debugReq.put("notifyUrl_expected", PaymentUtils.PAYMENT_NOTIFY_DOMAIN + ctx + "/v1/payment/notify");
                    debugReq.put("requestHost", httpRequest.getHeader("Host"));
                    debugReq.put("xForwardedHost", httpRequest.getHeader("X-Forwarded-Host"));
                    debugReq.put("xForwardedProto", httpRequest.getHeader("X-Forwarded-Proto"));
                }

                debugLogUtils.logObjectAsync("报名创建支付-请求", debugReq);
            } catch (Exception ignore) {
                // debug日志失败不影响主流程
            }

            // 1. 验证是否需要付费
            if (!isPaidRegistration(registrationConfig)) {
                logger.warn("报名配置不需要付费: configId={}", registrationConfig.getId());
                return null;
            }
            
            // 2. 验证支付金额
            BigDecimal feeAmount = registrationConfig.getFeeAmount();
            if (feeAmount == null || feeAmount.compareTo(BigDecimal.ZERO) <= 0) {
                logger.warn("报名配置费用金额无效: configId={}, feeAmount={}", 
                    registrationConfig.getId(), feeAmount);
                return null;
            }
            
            // 3. 确定收款主体ID
            Long finalPaymentMainId = paymentMainId;
            if (finalPaymentMainId == null || finalPaymentMainId <= 0) {
                // 如果未提供收款主体ID，尝试查找默认收款主体
                // 优先级：1. 查找对应机构的收款主体（过滤软删除） 2. 查找id=1的收款主体（系统默认，过滤软删除）
                List<PaymentMain> defaultPaymentMainList = paymentMainRepository
                    .findByEnterpriseIdAndStatusAndDeletedAtIsNull(registrationRecord.getEnterpriseId(), 1);
                
                if (!defaultPaymentMainList.isEmpty()) {
                    finalPaymentMainId = defaultPaymentMainList.get(0).getId();
                    logger.info("使用机构默认收款主体: enterpriseId={}, paymentMainId={}", 
                        registrationRecord.getEnterpriseId(), finalPaymentMainId);
                } else {
                    // 如果找不到对应机构的收款主体，尝试使用id=1的收款主体作为系统默认值（过滤软删除）
                    Optional<PaymentMain> systemDefaultOpt = paymentMainRepository.findByIdAndDeletedAtIsNull(1L);
                    if (systemDefaultOpt.isPresent() && systemDefaultOpt.get().getStatus() == 1) {
                        finalPaymentMainId = 1L;
                        logger.info("使用系统默认收款主体（id=1）: enterpriseId={}, paymentMainId=1", 
                            registrationRecord.getEnterpriseId());
                    } else {
                        logger.error("未找到收款主体: enterpriseId={}, paymentMainId={}", 
                            registrationRecord.getEnterpriseId(), paymentMainId);
                        PaymentUtils.PaymentResponse response = new PaymentUtils.PaymentResponse(false);
                        response.setErrorMessage("未找到收款主体，请联系管理员配置");
                        return response;
                    }
                }
            }
            
            // 4. 构建支付请求
            PaymentUtils.PaymentRequest paymentRequest = new PaymentUtils.PaymentRequest();
            paymentRequest.setEnterpriseId(registrationRecord.getEnterpriseId());
            paymentRequest.setUserId(registrationRecord.getUserId());
            paymentRequest.setAmount(feeAmount);
            paymentRequest.setOrderType(orderType != null ? orderType : 1); // 默认ICBC
            paymentRequest.setPaymentMainId(finalPaymentMainId);
            paymentRequest.setRemark("报名费用 - " + registrationConfig.getName());
            
            // 5. 构建attach字段，关联报名记录
            String attach = buildPaymentAttach(registrationRecord.getId(), registrationRecord.getConfigType());
            paymentRequest.setAttach(attach);
            
            // 6. 调用PaymentUtils创建支付订单
            PaymentUtils.PaymentResponse paymentResponse = PaymentUtils.createPayment(
                paymentRequest,
                paymentGatewayFactory,
                paymentOrderRepository,
                paymentMainRepository,
                serviceFeeConfigRepository,
                currencyRatesRepository,
                httpRequest
            );

            // 7. 记录创建支付的关键回参（便于排查是否生成了正确的out_trade_no/notify_url）
            try {
                Map<String, Object> debugResp = new HashMap<>();
                debugResp.put("action", "registration_create_payment_result");
                debugResp.put("registrationRecordId", registrationRecord.getId());
                debugResp.put("success", paymentResponse != null && paymentResponse.isSuccess());
                debugResp.put("orderId", paymentResponse != null ? paymentResponse.getOrderId() : null);
                debugResp.put("outTradeNo", paymentResponse != null ? paymentResponse.getOutTradeNo() : null);
                debugResp.put("msgId", paymentResponse != null ? paymentResponse.getMsgId() : null);
                debugResp.put("qrcode", paymentResponse != null ? paymentResponse.getQrcode() : null);
                debugResp.put("errorMessage", paymentResponse != null ? paymentResponse.getErrorMessage() : null);
                if (httpRequest != null) {
                    String ctx = httpRequest.getContextPath();
                    debugResp.put("notifyUrl_expected", PaymentUtils.PAYMENT_NOTIFY_DOMAIN + ctx + "/v1/payment/notify");
                }
                debugLogUtils.logObjectAsync("报名创建支付-响应", debugResp);
            } catch (Exception ignore) {
                // debug日志失败不影响主流程
            }
            
            if (paymentResponse != null && paymentResponse.isSuccess()) {
                logger.info("为报名记录创建支付订单成功: registrationRecordId={}, orderId={}, outTradeNo={}", 
                    registrationRecord.getId(), paymentResponse.getOrderId(), paymentResponse.getOutTradeNo());
            } else {
                logger.error("为报名记录创建支付订单失败: registrationRecordId={}, error={}", 
                    registrationRecord.getId(), paymentResponse != null ? paymentResponse.getErrorMessage() : "paymentResponse=null");
            }
            
            return paymentResponse;
            
        } catch (Exception e) {
            logger.error("为报名记录创建支付订单异常: registrationRecordId={}", 
                registrationRecord != null ? registrationRecord.getId() : null, e);
            PaymentUtils.PaymentResponse response = new PaymentUtils.PaymentResponse(false);
            response.setErrorMessage("创建支付订单失败: " + e.getMessage());
            return response;
        }
    }
    
    @Override
    public boolean isPaidRegistration(RegistrationConfig config) {
        if (config == null) {
            return false;
        }
        
        // 检查是否需要付费
        if (config.getIsPaid() == null || config.getIsPaid() != 1) {
            return false;
        }
        
        // 检查费用金额是否有效
        BigDecimal feeAmount = config.getFeeAmount();
        if (feeAmount == null || feeAmount.compareTo(BigDecimal.ZERO) <= 0) {
            return false;
        }
        
        return true;
    }
    
    @Override
    public String buildPaymentAttach(Long registrationRecordId, String configType) {
        // 根据 configType 选择正确的 type 值
        // 机构报名 (system): type = 4
        // 课程报名 (course): type = 1
        int attachType;
        if ("system".equals(configType)) {
            // 机构报名使用 type = 4 (TYPE_CUSTOM_START)
            attachType = PaymentUtils.TYPE_CUSTOM_START; // 4
        } else {
            // 课程报名使用 type = 1 (TYPE_COURSE_REGISTRATION)
            attachType = PaymentUtils.TYPE_COURSE_REGISTRATION; // 1
        }
        
        // 使用统一的attach格式：{type: 类型数字, type_value: 类型对应记录id}
        return PaymentUtils.buildAttach(attachType, registrationRecordId);
    }
}

