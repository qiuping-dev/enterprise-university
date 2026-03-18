package org.office.starter.util;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import org.office.starter.entity.PaymentMain;
import org.office.starter.entity.PaymentOrder;
import org.office.starter.entity.ServiceFeeConfig;
import org.office.starter.service.payment.gateway.PaymentGatewayService;
import org.office.starter.repository.CurrencyRatesRepository;
import org.office.starter.repository.PaymentMainRepository;
import org.office.starter.repository.PaymentOrderRepository;
import org.office.starter.repository.ServiceFeeConfigRepository;
import org.office.starter.service.payment.gateway.PaymentGatewayFactory;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import com.fasterxml.jackson.core.type.TypeReference;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/**
 * 支付工具类
 * 提供独立的支付功能，不依赖业务流程体系
 * 适用于简单支付场景（如课程报名、考试付费等）
 * 
 * 使用方式：
 * <pre>
 * // 方式1：使用业务配置（需要ServiceFeeConfigRepository）
 * PaymentUtils.PaymentRequest request = new PaymentUtils.PaymentRequest();
 * request.setEnterpriseId(enterpriseId);
 * request.setUserId(userId);
 * request.setServiceCode("course_123"); // 从配置获取价格和收款主体
 * PaymentUtils.PaymentResponse response = PaymentUtils.createPayment(
 *     request, paymentGatewayFactory, paymentOrderRepository, 
 *     paymentMainRepository, serviceFeeConfigRepository, currencyRatesRepository, httpRequest);
 * 
 * // 方式2：独立使用（不依赖业务配置）
 * PaymentUtils.PaymentRequest request = new PaymentUtils.PaymentRequest();
 * request.setEnterpriseId(enterpriseId);
 * request.setUserId(userId);
 * request.setAmount(new BigDecimal("100.00")); // 直接指定金额
 * request.setPaymentMainId(paymentMainId); // 或使用 merchantId + appId
 * PaymentUtils.PaymentResponse response = PaymentUtils.createPayment(
 *     request, paymentGatewayFactory, paymentOrderRepository, 
 *     paymentMainRepository, null, null, httpRequest); // 业务配置Repository可以传null
 * </pre>
 * 
 * @author system
 * @date 2025-01
 */
public class PaymentUtils {
    
    private static final Logger logger = LoggerFactory.getLogger(PaymentUtils.class);
    private static final ObjectMapper objectMapper = new ObjectMapper();
    /**
     * 支付回调固定域名（生产环境）
     * 仅固定域名部分；路径仍由 contextPath + notifyPath 拼接（例如 /api + /v1/payment/notify）
     */
    public static final String PAYMENT_NOTIFY_DOMAIN = "https://api.wcu.corporate-advisory.cn";
    
    /**
     * 支付请求参数
     */
    public static class PaymentRequest {
        /** 机构ID */
        private Long enterpriseId;
        /** 用户ID */
        private Long userId;
        /** 支付金额（元） */
        private BigDecimal amount;
        /** 订单类型：1=ICBC，2=微信，3=支付宝 4*/
        private Integer orderType = 1;
        /** 服务代码（可选，如果提供则从配置获取价格和收款主体） */
        private String serviceCode;
        /** 服务配置ID（可选，如果提供则从配置获取价格和收款主体） */
        private Long serviceConfigId;
        /** 收款主体ID（可选，如果提供则直接使用） */
        private Long paymentMainId;
        /** 商户ID（可选，如果提供则直接使用） */
        private String merchantId;
        /** 应用ID（可选，如果提供则直接使用） */
        private String appId;
        /** 订单备注 */
        private String remark;
        /** 附加信息（JSON格式） */
        private String attach;
        /** 业务流程ID（可选，如果提供则关联业务流程） */
        private Long processId;
        /** 捆绑项目ID（可选，多个用逗号分隔） */
        private String mergeProjectId;
        /** 回调通知地址（可选，如果提供则使用，否则使用默认地址） */
        private String notifyUrl;
        
        // Getters and Setters
        public Long getEnterpriseId() { return enterpriseId; }
        public void setEnterpriseId(Long enterpriseId) { this.enterpriseId = enterpriseId; }
        
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        
        public BigDecimal getAmount() { return amount; }
        public void setAmount(BigDecimal amount) { this.amount = amount; }
        
        public Integer getOrderType() { return orderType; }
        public void setOrderType(Integer orderType) { this.orderType = orderType; }
        
        public String getServiceCode() { return serviceCode; }
        public void setServiceCode(String serviceCode) { this.serviceCode = serviceCode; }
        
        public Long getServiceConfigId() { return serviceConfigId; }
        public void setServiceConfigId(Long serviceConfigId) { this.serviceConfigId = serviceConfigId; }
        
        public Long getPaymentMainId() { return paymentMainId; }
        public void setPaymentMainId(Long paymentMainId) { this.paymentMainId = paymentMainId; }
        
        public String getMerchantId() { return merchantId; }
        public void setMerchantId(String merchantId) { this.merchantId = merchantId; }
        
        public String getAppId() { return appId; }
        public void setAppId(String appId) { this.appId = appId; }
        
        public String getRemark() { return remark; }
        public void setRemark(String remark) { this.remark = remark; }
        
        public String getAttach() { return attach; }
        public void setAttach(String attach) { this.attach = attach; }
        
        public Long getProcessId() { return processId; }
        public void setProcessId(Long processId) { this.processId = processId; }
        
        public String getMergeProjectId() { return mergeProjectId; }
        public void setMergeProjectId(String mergeProjectId) { this.mergeProjectId = mergeProjectId; }
        
        public String getNotifyUrl() { return notifyUrl; }
        public void setNotifyUrl(String notifyUrl) { this.notifyUrl = notifyUrl; }
    }
    
    /**
     * 支付响应结果
     */
    public static class PaymentResponse {
        /** 是否成功 */
        private boolean success;
        /** 支付订单ID */
        private Long orderId;
        /** 商户订单号 */
        private String outTradeNo;
        /** 支付二维码URL */
        private String qrcode;
        /** 二维码消息ID */
        private String msgId;
        /** 错误信息 */
        private String errorMessage;
        
        public PaymentResponse(boolean success) {
            this.success = success;
        }
        
        // Getters and Setters
        public boolean isSuccess() { return success; }
        public void setSuccess(boolean success) { this.success = success; }
        
        public Long getOrderId() { return orderId; }
        public void setOrderId(Long orderId) { this.orderId = orderId; }
        
        public String getOutTradeNo() { return outTradeNo; }
        public void setOutTradeNo(String outTradeNo) { this.outTradeNo = outTradeNo; }
        
        public String getQrcode() { return qrcode; }
        public void setQrcode(String qrcode) { this.qrcode = qrcode; }
        
        public String getMsgId() { return msgId; }
        public void setMsgId(String msgId) { this.msgId = msgId; }
        
        public String getErrorMessage() { return errorMessage; }
        public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }
    }
    
    /**
     * 创建支付订单并生成支付二维码
     * 
     * @param request 支付请求参数
     * @param paymentGatewayFactory 支付网关工厂（用于获取对应的支付网关服务）
     * @param paymentOrderRepository 支付订单Repository
     * @param paymentMainRepository 收款主体Repository
     * @param serviceFeeConfigRepository 业务费用配置Repository（可选，如果提供serviceCode或serviceConfigId则需要）
     * @param currencyRatesRepository 货币汇率Repository（可选，用于汇率转换）
     * @param httpRequest HTTP请求对象（用于获取IP和构建回调地址）
     * @return 支付响应结果
     */
    public static PaymentResponse createPayment(
            PaymentRequest request,
            PaymentGatewayFactory paymentGatewayFactory,
            PaymentOrderRepository paymentOrderRepository,
            PaymentMainRepository paymentMainRepository,
            ServiceFeeConfigRepository serviceFeeConfigRepository,
            CurrencyRatesRepository currencyRatesRepository,
            HttpServletRequest httpRequest) {
        
        try {
            // 1. 参数验证
            validateRequest(request);
            
            // 2. 解析支付配置（从项目配置或直接参数）
            PaymentConfig config = resolvePaymentConfig(request, paymentMainRepository, serviceFeeConfigRepository, currencyRatesRepository);
            
            // 3. 获取支付网关服务（根据支付类型）
            Integer paymentType = request.getOrderType() != null ? request.getOrderType() : 1; // 默认ICBC
            PaymentGatewayService paymentGateway = paymentGatewayFactory.getPaymentGateway(paymentType);
            
            // 4. 生成商户订单号
            String outTradeNo = paymentGateway.generateOutTradeNo(request.getUserId(), "");
            
            // 5. 构建回调通知地址
            String notifyUrl = request.getNotifyUrl();
            if (notifyUrl == null || notifyUrl.trim().isEmpty()) {
                // 固定使用生产环境域名（不包含端口号）
                String domain = PAYMENT_NOTIFY_DOMAIN;
                
                // 根据支付类型构建不同的回调地址
                String notifyPath = getNotifyPath(paymentType);
                notifyUrl = domain + httpRequest.getContextPath() + notifyPath;
            }
            
            // 6. 调用支付网关生成二维码（传递PaymentMain以支持动态配置）
            return createPaymentOrder(request, config, outTradeNo, notifyUrl, 
                paymentGateway, paymentType, paymentOrderRepository, httpRequest);
            
        } catch (Exception e) {
            String errorMsg = e.getMessage();
            if (errorMsg == null || errorMsg.trim().isEmpty()) {
                errorMsg = e.getClass().getSimpleName();
            } else {
                errorMsg = e.getClass().getSimpleName() + ": " + errorMsg;
            }
            logger.error("创建支付订单失败: userId={}, orderType={}, error={}", 
                request.getUserId(), request.getOrderType(), errorMsg, e);
            PaymentResponse response = new PaymentResponse(false);
            response.setErrorMessage(errorMsg);
            return response;
        }
    }
    
    /**
     * 创建支付订单（统一处理所有支付方式）
     */
    private static PaymentResponse createPaymentOrder(
            PaymentRequest request, 
            PaymentConfig config, 
            String outTradeNo, 
            String notifyUrl,
            PaymentGatewayService paymentGateway,
            Integer paymentType,
            PaymentOrderRepository paymentOrderRepository,
            HttpServletRequest httpRequest) throws JsonProcessingException {
        
        // 计算支付金额（分）- 使用config中的金额，因为金额是从配置中解析出来的
        if (config.getAmount() == null) {
            throw new IllegalArgumentException("支付金额不能为空");
        }
        Long totalAmt = config.getAmount().multiply(new BigDecimal("100")).longValue();
        
        // 调用支付网关服务生成二维码（传递PaymentMain以支持动态配置）
        Map<String, Object> gatewayResult;
        try {
            logger.info("开始调用支付网关生成二维码: outTradeNo={}, paymentType={}, totalAmt={}, paymentMain={}", 
                outTradeNo, paymentType, totalAmt, 
                config.getPaymentMain() != null ? config.getPaymentMain().getId() : "null");
            gatewayResult = paymentGateway.generatePayQRcode(
                config.getPaymentMain(), outTradeNo, totalAmt, notifyUrl, httpRequest);
            
            // 记录支付网关返回的完整结果，包括所有字段
            if (gatewayResult != null) {
                logger.info("支付网关返回结果详情: outTradeNo={}, paymentType={}, resultSize={}, allFields={}, fullResult={}", 
                    outTradeNo, paymentType, gatewayResult.size(), gatewayResult.keySet(), gatewayResult);
            } else {
                logger.warn("支付网关返回结果为null: outTradeNo={}, paymentType={}", outTradeNo, paymentType);
            }
        } catch (Exception e) {
            logger.error("支付网关生成二维码异常: outTradeNo={}, paymentType={}, totalAmt={}, paymentMain={}, error={}", 
                outTradeNo, paymentType, totalAmt, 
                config.getPaymentMain() != null ? config.getPaymentMain().getId() : "null", 
                e.getMessage(), e);
            PaymentResponse response = new PaymentResponse(false);
            response.setErrorMessage("支付网关生成二维码失败: " + e.getMessage());
            return response;
        }
        
        if (gatewayResult == null || gatewayResult.isEmpty()) {
            logger.error("支付网关生成二维码失败: 返回结果为空, outTradeNo={}, paymentType={}, totalAmt={}, paymentMain={}, merchantId={}, appId={}", 
                outTradeNo, paymentType, totalAmt, 
                config.getPaymentMain() != null ? config.getPaymentMain().getId() : "null",
                config.getMerchantId(), config.getAppId());
            PaymentResponse response = new PaymentResponse(false);
            response.setErrorMessage("支付网关生成二维码失败: 返回结果为空，请检查支付配置和网络连接");
            return response;
        }
        
        // 检查返回码（不同支付方式的返回码格式可能不同，这里统一处理）
        Object returnCode = gatewayResult.get("return_code");
        if (returnCode != null) {
            try {
                int code = Integer.parseInt(returnCode.toString());
                if (code != 0) {
                    Object returnMsg = gatewayResult.get("return_msg");
                    logger.error("支付网关生成二维码失败: return_code={}, return_msg={}, outTradeNo={}, paymentType={}", 
                        code, returnMsg, outTradeNo, paymentType);
                    PaymentResponse response = new PaymentResponse(false);
                    response.setErrorMessage("支付网关生成二维码失败: " + (returnMsg != null ? returnMsg : "未知错误"));
                    return response;
                }
            } catch (NumberFormatException e) {
                logger.error("支付网关返回码格式错误: return_code={}, outTradeNo={}, paymentType={}", 
                    returnCode, outTradeNo, paymentType);
                PaymentResponse response = new PaymentResponse(false);
                response.setErrorMessage("支付网关生成二维码失败: 返回码格式错误");
                return response;
            }
        } else {
            logger.warn("支付网关返回结果缺少return_code字段: outTradeNo={}, paymentType={}, gatewayResult={}", 
                outTradeNo, paymentType, gatewayResult);
            // 如果没有return_code，但结果不为空，可能是某些支付方式的特殊格式，继续处理
        }

        // 校验二维码字段，避免网关返回成功但二维码为空导致前端无法支付
        Object qrcodeObj = gatewayResult.get("qrcode");
        if (qrcodeObj == null || qrcodeObj.toString().trim().isEmpty()) {
            logger.error("支付网关生成二维码失败: qrcode为空, outTradeNo={}, paymentType={}, gatewayResult={}",
                outTradeNo, paymentType, gatewayResult);
            PaymentResponse response = new PaymentResponse(false);
            response.setErrorMessage("支付网关生成二维码失败: 二维码为空");
            return response;
        }
        
        // 构建extra_data JSON（统一格式）
        Map<String, Object> extraData = new HashMap<>();
        extraData.put("qrcode", qrcodeObj);
        extraData.put("qrcode_msg_id", gatewayResult.get("msg_id"));
        // 其他支付方式特有的字段可以在这里添加
        
        // 创建支付订单
        PaymentOrder order = new PaymentOrder();
        order.setEnterpriseId(request.getEnterpriseId());
        order.setOrderType(paymentType);
        order.setMerchantId(config.getMerchantId());
        order.setAppId(config.getAppId());
        order.setUserId(request.getUserId());
        order.setOutTradeNo(outTradeNo);
        order.setTotalAmt(totalAmt);
        order.setProcessId(request.getProcessId() != null ? request.getProcessId() : 0L);
        order.setProjectId(config.getServiceConfigId() != null ? config.getServiceConfigId() : 0L);
        order.setMergeProjectId(request.getMergeProjectId());
        order.setPayStatus(0); // 未支付
        order.setRemark(request.getRemark());
        order.setAttach(request.getAttach());
        order.setExtraData(objectMapper.writeValueAsString(extraData));
        
        // 保存订单
        PaymentOrder savedOrder = paymentOrderRepository.save(order);
        
        // 返回结果
        PaymentResponse response = new PaymentResponse(true);
        response.setOrderId(savedOrder.getId());
        response.setOutTradeNo(outTradeNo);
        response.setQrcode(qrcodeObj.toString());
        Object msgId = gatewayResult.get("msg_id");
        response.setMsgId(msgId != null ? msgId.toString() : "");
        
        logger.info("创建支付订单成功: orderId={}, outTradeNo={}, paymentType={}", 
            savedOrder.getId(), outTradeNo, paymentType);
        return response;
    }
    
    /**
     * 根据支付类型获取回调通知路径
     * 统一使用 /v1/payment/notify 接口，根据订单的order_type字段自动分流
     */
    private static String getNotifyPath(Integer paymentType) {
        // 统一使用统一回调接口，不再区分支付方式
        // 统一回调接口会根据订单的order_type字段自动分流到对应的支付处理
        return "/v1/payment/notify";
    }
    
    /**
     * 解析支付配置
     */
    private static PaymentConfig resolvePaymentConfig(
            PaymentRequest request,
            PaymentMainRepository paymentMainRepository,
            ServiceFeeConfigRepository serviceFeeConfigRepository,
            CurrencyRatesRepository currencyRatesRepository) {
        
        PaymentConfig config = new PaymentConfig();
        
        // 优先从服务配置获取（需要业务配置Repository支持）
        if (request.getServiceCode() != null && !request.getServiceCode().trim().isEmpty()) {
            if (serviceFeeConfigRepository == null) {
                throw new IllegalArgumentException("使用服务代码时需要提供ServiceFeeConfigRepository");
            }
            Optional<ServiceFeeConfig> configOpt = serviceFeeConfigRepository
                .findByCodeAndStatus(request.getServiceCode(), 1);
            if (configOpt.isPresent()) {
                ServiceFeeConfig feeConfig = configOpt.get();
                
                // 处理汇率转换：如果设定货币(currencyId)和支付币种(setCurrencyId)不同，需要进行汇率转换
                BigDecimal amount = feeConfig.getPrice();
                if (feeConfig.getCurrencyId() != null && feeConfig.getCurrencyId() > 0 
                    && feeConfig.getSetCurrencyId() != null && feeConfig.getSetCurrencyId() > 0
                    && !feeConfig.getCurrencyId().equals(feeConfig.getSetCurrencyId())) {
                    // 需要进行汇率转换
                    if (currencyRatesRepository == null) {
                        throw new IllegalArgumentException("汇率转换需要提供CurrencyRatesRepository");
                    }
                    try {
                        amount = CurrencyConverter.convertByCurrencyId(
                            feeConfig.getPrice(),
                            feeConfig.getCurrencyId(),
                            feeConfig.getSetCurrencyId(),
                            currencyRatesRepository
                        );
                        logger.info("汇率转换: 服务代码={}, 设定货币ID={}, 支付币种ID={}, 原金额={}, 转换后金额={}",
                            request.getServiceCode(), feeConfig.getCurrencyId(), feeConfig.getSetCurrencyId(),
                            feeConfig.getPrice(), amount);
                    } catch (Exception e) {
                        logger.error("汇率转换失败: 服务代码={}, 设定货币ID={}, 支付币种ID={}, 错误={}",
                            request.getServiceCode(), feeConfig.getCurrencyId(), feeConfig.getSetCurrencyId(), e.getMessage());
                        throw new IllegalArgumentException("汇率转换失败: " + e.getMessage());
                    }
                }
                
                config.setAmount(amount);
                config.setServiceConfigId(feeConfig.getId());
                config.setMergeProjectId(feeConfig.getMergeProjectId());
                
                // 获取收款主体
                Optional<PaymentMain> paymentMainOpt = paymentMainRepository.findById(feeConfig.getPaymentMainId());
                if (paymentMainOpt.isPresent()) {
                    PaymentMain paymentMain = paymentMainOpt.get();
                    config.setPaymentMain(paymentMain);
                    config.setMerchantId(paymentMain.getIcbcMerId());
                    config.setAppId(paymentMain.getIcbcAppId());
                } else {
                    throw new IllegalArgumentException("收款主体不存在: " + feeConfig.getPaymentMainId());
                }
                return config;
            }
        }
        
        // 从服务配置ID获取（需要业务配置Repository支持）
        if (request.getServiceConfigId() != null && request.getServiceConfigId() > 0) {
            if (serviceFeeConfigRepository == null) {
                throw new IllegalArgumentException("使用服务配置ID时需要提供ServiceFeeConfigRepository");
            }
            Optional<ServiceFeeConfig> configOpt = serviceFeeConfigRepository.findById(request.getServiceConfigId());
            if (configOpt.isPresent()) {
                ServiceFeeConfig feeConfig = configOpt.get();
                
                // 处理汇率转换：如果设定货币(currencyId)和支付币种(setCurrencyId)不同，需要进行汇率转换
                BigDecimal amount = feeConfig.getPrice();
                if (feeConfig.getCurrencyId() != null && feeConfig.getCurrencyId() > 0 
                    && feeConfig.getSetCurrencyId() != null && feeConfig.getSetCurrencyId() > 0
                    && !feeConfig.getCurrencyId().equals(feeConfig.getSetCurrencyId())) {
                    // 需要进行汇率转换
                    if (currencyRatesRepository == null) {
                        throw new IllegalArgumentException("汇率转换需要提供CurrencyRatesRepository");
                    }
                    try {
                        amount = CurrencyConverter.convertByCurrencyId(
                            feeConfig.getPrice(),
                            feeConfig.getCurrencyId(),
                            feeConfig.getSetCurrencyId(),
                            currencyRatesRepository
                        );
                        logger.info("汇率转换: 服务配置ID={}, 设定货币ID={}, 支付币种ID={}, 原金额={}, 转换后金额={}",
                            request.getServiceConfigId(), feeConfig.getCurrencyId(), feeConfig.getSetCurrencyId(),
                            feeConfig.getPrice(), amount);
                    } catch (Exception e) {
                        logger.error("汇率转换失败: 服务配置ID={}, 设定货币ID={}, 支付币种ID={}, 错误={}",
                            request.getServiceConfigId(), feeConfig.getCurrencyId(), feeConfig.getSetCurrencyId(), e.getMessage());
                        throw new IllegalArgumentException("汇率转换失败: " + e.getMessage());
                    }
                }
                
                config.setAmount(amount);
                config.setServiceConfigId(feeConfig.getId());
                config.setMergeProjectId(feeConfig.getMergeProjectId());
                
                // 获取收款主体
                Optional<PaymentMain> paymentMainOpt = paymentMainRepository.findById(feeConfig.getPaymentMainId());
                if (paymentMainOpt.isPresent()) {
                    PaymentMain paymentMain = paymentMainOpt.get();
                    config.setPaymentMain(paymentMain);
                    config.setMerchantId(paymentMain.getIcbcMerId());
                    config.setAppId(paymentMain.getIcbcAppId());
                } else {
                    throw new IllegalArgumentException("收款主体不存在: " + feeConfig.getPaymentMainId());
                }
                return config;
            }
        }
        
        // 直接使用提供的参数
        if (request.getAmount() == null || request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("支付金额必须大于0");
        }
        config.setAmount(request.getAmount());
        
        if (request.getPaymentMainId() != null && request.getPaymentMainId() > 0) {
            Optional<PaymentMain> paymentMainOpt = paymentMainRepository.findById(request.getPaymentMainId());
            if (paymentMainOpt.isPresent()) {
                PaymentMain paymentMain = paymentMainOpt.get();
                config.setPaymentMain(paymentMain);
                config.setMerchantId(paymentMain.getIcbcMerId());
                config.setAppId(paymentMain.getIcbcAppId());
            } else {
                throw new IllegalArgumentException("收款主体不存在: " + request.getPaymentMainId());
            }
        } else if (request.getMerchantId() != null && request.getAppId() != null) {
            // 直接提供商户ID和应用ID时，PaymentMain为null，使用默认配置
            config.setPaymentMain(null);
            config.setMerchantId(request.getMerchantId());
            config.setAppId(request.getAppId());
        } else {
            throw new IllegalArgumentException("必须提供收款主体ID或商户ID和应用ID");
        }
        
        return config;
    }
    
    /**
     * 验证请求参数
     */
    private static void validateRequest(PaymentRequest request) {
        if (request.getEnterpriseId() == null) {
            throw new IllegalArgumentException("机构ID不能为空");
        }
        if (request.getUserId() == null) {
            throw new IllegalArgumentException("用户ID不能为空");
        }
    }
    
    /**
     * 支付配置内部类
     */
    private static class PaymentConfig {
        private BigDecimal amount;
        private String merchantId;
        private String appId;
        private Long serviceConfigId;
        private String mergeProjectId;
        private PaymentMain paymentMain; // 收款主体信息（用于动态配置）
        
        public BigDecimal getAmount() { return amount; }
        public void setAmount(BigDecimal amount) { this.amount = amount; }
        
        public String getMerchantId() { return merchantId; }
        public void setMerchantId(String merchantId) { this.merchantId = merchantId; }
        
        public String getAppId() { return appId; }
        public void setAppId(String appId) { this.appId = appId; }
        
        public Long getServiceConfigId() { return serviceConfigId; }
        public void setServiceConfigId(Long serviceConfigId) { this.serviceConfigId = serviceConfigId; }
        
        public String getMergeProjectId() { return mergeProjectId; }
        public void setMergeProjectId(String mergeProjectId) { this.mergeProjectId = mergeProjectId; }
        
        public PaymentMain getPaymentMain() { return paymentMain; }
        public void setPaymentMain(PaymentMain paymentMain) { this.paymentMain = paymentMain; }
    }
    
    /**
     * 查询支付订单
     */
    public static Optional<PaymentOrder> getPaymentOrder(
            Long enterpriseId, 
            String outTradeNo,
            PaymentOrderRepository paymentOrderRepository) {
        return paymentOrderRepository.findByEnterpriseIdAndOutTradeNo(enterpriseId, outTradeNo);
    }
    
    /**
     * 查询支付订单（根据订单ID）
     */
    public static Optional<PaymentOrder> getPaymentOrderById(
            Long orderId,
            PaymentOrderRepository paymentOrderRepository) {
        return paymentOrderRepository.findById(orderId);
    }
    
    // ==================== 支付订单attach字段类型常量 ====================
    
    /**
     * 业务流程支付（默认，processId不为空）
     */
    public static final int TYPE_BUSINESS_PROCESS = 0;
    
    /**
     * 课程报名支付
     */
    public static final int TYPE_COURSE_REGISTRATION = 1;
    
    /**
     * 企业入驻申请支付
     */
    public static final int TYPE_ENTERPRISE_APPLICATION = 2;
    
    /**
     * 考试报名支付
     */
    public static final int TYPE_EXAM_REGISTRATION = 3;
    
    /**
     * 其他自定义支付类型（从4开始）
     */
    public static final int TYPE_CUSTOM_START = 4;
    
    /**
     * 获取支付类型名称
     * 
     * @param type 支付类型常量
     * @return 类型名称
     */
    public static String getAttachTypeName(int type) {
        switch (type) {
            case TYPE_BUSINESS_PROCESS:
                return "业务流程支付";
            case TYPE_COURSE_REGISTRATION:
                return "课程报名支付";
            case TYPE_ENTERPRISE_APPLICATION:
                return "企业入驻申请支付";
            case TYPE_EXAM_REGISTRATION:
                return "考试报名支付";
            default:
                return "未知类型(" + type + ")";
        }
    }
    
    // ==================== 支付订单attach字段工具方法 ====================
    
    /**
     * 构建attach字段JSON字符串
     * 
     * attach字段统一格式：
     * {
     *   "type": 类型数字,
     *   "type_value": 类型对应记录id/内容值
     * }
     * 
     * @param type 业务类型（使用PaymentUtils的常量，如TYPE_COURSE_REGISTRATION）
     * @param typeValue 类型对应的记录ID或内容值
     * @return JSON字符串
     */
    public static String buildAttach(int type, Object typeValue) {
        try {
            Map<String, Object> attachData = new HashMap<>();
            attachData.put("type", type);
            attachData.put("type_value", typeValue);
            return objectMapper.writeValueAsString(attachData);
        } catch (Exception e) {
            logger.error("构建支付订单attach字段失败: type={}, typeValue={}", type, typeValue, e);
            // 如果JSON序列化失败，返回简单的字符串格式
            return String.format("{\"type\":%d,\"type_value\":%s}", type, typeValue);
        }
    }
    
    /**
     * 解析attach字段
     * 
     * @param attach JSON字符串
     * @return AttachInfo对象，如果解析失败返回null
     */
    public static AttachInfo parseAttach(String attach) {
        if (attach == null || attach.trim().isEmpty()) {
            return null;
        }
        
        try {
            Map<String, Object> attachData = objectMapper.readValue(attach, 
                new TypeReference<Map<String, Object>>() {});
            
            Object typeObj = attachData.get("type");
            Object typeValueObj = attachData.get("type_value");
            
            if (typeObj == null) {
                logger.warn("attach字段缺少type字段: attach={}", attach);
                return null;
            }
            
            int type;
            if (typeObj instanceof Number) {
                type = ((Number) typeObj).intValue();
            } else {
                type = Integer.parseInt(typeObj.toString());
            }
            
            return new AttachInfo(type, typeValueObj);
        } catch (Exception e) {
            logger.warn("解析支付订单attach字段失败: attach={}", attach, e);
            return null;
        }
    }
    
    /**
     * 从attach字段中提取类型值（兼容旧格式）
     * 优先使用新格式（type + type_value），如果不存在则尝试旧格式
     * 
     * @param attach JSON字符串
     * @param oldKey 旧格式的key（如"registrationRecordId"、"enterpriseApplicationId"）
     * @return 类型值，如果不存在返回null
     */
    public static Long extractTypeValue(String attach, String oldKey) {
        AttachInfo attachInfo = parseAttach(attach);
        if (attachInfo != null && attachInfo.getTypeValue() != null) {
            try {
                if (attachInfo.getTypeValue() instanceof Number) {
                    return ((Number) attachInfo.getTypeValue()).longValue();
                } else {
                    return Long.parseLong(attachInfo.getTypeValue().toString());
                }
            } catch (Exception e) {
                logger.warn("解析type_value失败: attach={}, typeValue={}", attach, attachInfo.getTypeValue(), e);
            }
        }
        
        // 兼容旧格式
        if (oldKey != null && !oldKey.isEmpty()) {
            try {
                Map<String, Object> attachData = objectMapper.readValue(attach, 
                    new TypeReference<Map<String, Object>>() {});
                Object valueObj = attachData.get(oldKey);
                if (valueObj != null) {
                    if (valueObj instanceof Number) {
                        return ((Number) valueObj).longValue();
                    } else {
                        return Long.parseLong(valueObj.toString());
                    }
                }
            } catch (Exception e) {
                logger.debug("尝试解析旧格式失败: attach={}, oldKey={}", attach, oldKey, e);
            }
        }
        
        return null;
    }
    
    /**
     * attach字段信息类
     */
    public static class AttachInfo {
        private final int type;
        private final Object typeValue;
        
        public AttachInfo(int type, Object typeValue) {
            this.type = type;
            this.typeValue = typeValue;
        }
        
        public int getType() {
            return type;
        }
        
        public Object getTypeValue() {
            return typeValue;
        }
        
        public Long getTypeValueAsLong() {
            if (typeValue == null) {
                return null;
            }
            try {
                if (typeValue instanceof Number) {
                    return ((Number) typeValue).longValue();
                } else {
                    return Long.parseLong(typeValue.toString());
                }
            } catch (Exception e) {
                logger.warn("转换type_value为Long失败: typeValue={}", typeValue, e);
                return null;
            }
        }
        
        public String getTypeValueAsString() {
            return typeValue != null ? typeValue.toString() : null;
        }
        
        @Override
        public String toString() {
            return String.format("AttachInfo{type=%d, typeValue=%s}", type, typeValue);
        }
    }
    
    // ==================== 支付订单状态更新工具方法 ====================
    
    /**
     * 支付订单状态更新结果
     */
    public static class OrderStatusUpdateResult {
        private final boolean success;
        private final PaymentOrder order;
        private final String errorMessage;
        private final boolean alreadyPaid; // 是否已支付（避免重复处理）
        private final boolean orderNotFound; // 订单是否存在
        
        private OrderStatusUpdateResult(boolean success, PaymentOrder order, String errorMessage, 
                                       boolean alreadyPaid, boolean orderNotFound) {
            this.success = success;
            this.order = order;
            this.errorMessage = errorMessage;
            this.alreadyPaid = alreadyPaid;
            this.orderNotFound = orderNotFound;
        }
        
        public static OrderStatusUpdateResult success(PaymentOrder order) {
            return new OrderStatusUpdateResult(true, order, null, false, false);
        }
        
        public static OrderStatusUpdateResult failure(String errorMessage) {
            return new OrderStatusUpdateResult(false, null, errorMessage, false, false);
        }
        
        public static OrderStatusUpdateResult alreadyPaid(PaymentOrder order) {
            return new OrderStatusUpdateResult(true, order, null, true, false);
        }
        
        public static OrderStatusUpdateResult orderNotFound() {
            return new OrderStatusUpdateResult(true, null, null, false, true);
        }
        
        public boolean isSuccess() {
            return success;
        }
        
        public PaymentOrder getOrder() {
            return order;
        }
        
        public String getErrorMessage() {
            return errorMessage;
        }
        
        public boolean isAlreadyPaid() {
            return alreadyPaid;
        }
        
        public boolean isOrderNotFound() {
            return orderNotFound;
        }
    }
    
    /**
     * 更新支付订单状态（核心逻辑）
     * 根据支付回调数据更新订单状态为已支付
     * 
     * @param order 支付订单
     * @param callbackData 支付回调数据
     * @return 更新结果
     */
    public static OrderStatusUpdateResult updatePaymentOrderStatus(PaymentOrder order, Map<String, Object> callbackData) {
        if (order == null) {
            return OrderStatusUpdateResult.failure("订单不能为空");
        }
        
        if (callbackData == null || callbackData.isEmpty()) {
            return OrderStatusUpdateResult.failure("回调数据不能为空");
        }
        
        // 1. 检查订单是否已支付（避免重复处理）
        if (order.getPayStatus() != null && order.getPayStatus() == 1) {
            logger.info("支付订单状态更新：订单已支付，跳过处理, outTradeNo={}, orderId={}", 
                order.getOutTradeNo(), order.getId());
            return OrderStatusUpdateResult.alreadyPaid(order);
        }
        
        // 2. 验证支付状态（检查return_code和return_msg）
        Object returnCodeObj = callbackData.get("return_code");
        Object returnMsgObj = callbackData.get("return_msg");
        
        boolean isPaymentSuccess = false;
        if (returnCodeObj != null) {
            try {
                // return_code可能是字符串"0"或数字0
                String returnCodeStr = returnCodeObj.toString().trim();
                if ("0".equals(returnCodeStr)) {
                    isPaymentSuccess = true;
                } else {
                    logger.warn("支付订单状态更新：支付状态为失败, return_code={}, return_msg={}, outTradeNo={}", 
                        returnCodeStr, returnMsgObj, order.getOutTradeNo());
                }
            } catch (Exception e) {
                logger.warn("支付订单状态更新：无法解析return_code, return_code={}, outTradeNo={}", 
                    returnCodeObj, order.getOutTradeNo(), e);
            }
        } else {
            // 如果没有return_code字段，记录警告但继续处理（向后兼容）
            logger.warn("支付订单状态更新：回调数据中缺少return_code字段, outTradeNo={}", order.getOutTradeNo());
            isPaymentSuccess = true; // 向后兼容，假设支付成功
        }
        
        if (!isPaymentSuccess) {
            String errorMsg = String.format("支付失败, return_code=%s, return_msg=%s", returnCodeObj, returnMsgObj);
            logger.error("支付订单状态更新：支付失败，不更新订单状态, outTradeNo={}, {}", order.getOutTradeNo(), errorMsg);
            return OrderStatusUpdateResult.failure(errorMsg);
        }
        
        // 3. 验证支付金额
        // 注意：对于ICBC支付，total_amt可能不是订单金额，应该优先使用payment_amt来验证
        Object totalAmtObj = callbackData.get("total_amt");
        Object paymentAmtObj = callbackData.get("payment_amt");
        
        // 判断是否为ICBC支付（orderType == 1）
        boolean isIcbcPayment = order.getOrderType() != null && order.getOrderType() == 1;
        
        // 对于ICBC支付，优先使用payment_amt验证；对于其他支付方式，优先使用total_amt验证
        if (isIcbcPayment && paymentAmtObj != null) {
            // ICBC支付：优先使用payment_amt验证订单金额
            try {
                Long paymentAmt = Long.parseLong(paymentAmtObj.toString());
                if (paymentAmt <= 0) {
                    String errorMsg = String.format("实际支付金额无效, payment_amt=%d", paymentAmt);
                    logger.error("支付订单状态更新：{}, outTradeNo={}", errorMsg, order.getOutTradeNo());
                    return OrderStatusUpdateResult.failure(errorMsg);
                }
                
                // 验证payment_amt是否与订单金额匹配
                Long orderTotalAmt = order.getTotalAmt();
                if (orderTotalAmt != null && !paymentAmt.equals(orderTotalAmt)) {
                    String errorMsg = String.format("订单金额不匹配, 订单金额=%d, 回调支付金额=%d", 
                        orderTotalAmt, paymentAmt);
                    logger.error("支付订单状态更新：{}, outTradeNo={}", errorMsg, order.getOutTradeNo());
                    return OrderStatusUpdateResult.failure(errorMsg);
                }
                
                logger.info("支付订单状态更新：ICBC支付金额验证通过, outTradeNo={}, payment_amt={}, orderTotalAmt={}", 
                    order.getOutTradeNo(), paymentAmt, orderTotalAmt);
            } catch (NumberFormatException e) {
                logger.warn("支付订单状态更新：无法解析payment_amt, payment_amt={}, outTradeNo={}", 
                    paymentAmtObj, order.getOutTradeNo(), e);
            }
        } else if (!isIcbcPayment && totalAmtObj != null) {
            // 非ICBC支付：使用total_amt验证订单金额
            try {
                Long callbackTotalAmt = Long.parseLong(totalAmtObj.toString());
                if (!callbackTotalAmt.equals(order.getTotalAmt())) {
                    String errorMsg = String.format("订单金额不匹配, 订单金额=%d, 回调金额=%d", 
                        order.getTotalAmt(), callbackTotalAmt);
                    logger.error("支付订单状态更新：{}, outTradeNo={}", errorMsg, order.getOutTradeNo());
                    return OrderStatusUpdateResult.failure(errorMsg);
                }
            } catch (NumberFormatException e) {
                logger.warn("支付订单状态更新：无法解析total_amt, total_amt={}, outTradeNo={}", 
                    totalAmtObj, order.getOutTradeNo(), e);
            }
        } else if (isIcbcPayment && paymentAmtObj == null && totalAmtObj != null) {
            // ICBC支付但没有payment_amt，尝试使用total_amt（向后兼容）
            try {
                Long callbackTotalAmt = Long.parseLong(totalAmtObj.toString());
                if (!callbackTotalAmt.equals(order.getTotalAmt())) {
                    logger.warn("支付订单状态更新：ICBC支付缺少payment_amt，使用total_amt验证但金额不匹配, 订单金额=%d, 回调金额=%d, outTradeNo={}", 
                        order.getTotalAmt(), callbackTotalAmt, order.getOutTradeNo());
                    // 对于ICBC，如果payment_amt不存在，只记录警告，不直接失败（因为total_amt可能不是订单金额）
                }
            } catch (NumberFormatException e) {
                logger.warn("支付订单状态更新：无法解析total_amt, total_amt={}, outTradeNo={}", 
                    totalAmtObj, order.getOutTradeNo(), e);
            }
        }
        
        // 验证实际支付金额（payment_amt应该大于0，且应该接近total_amt）
        // 对于非ICBC支付，额外验证payment_amt
        if (!isIcbcPayment && paymentAmtObj != null) {
            try {
                Long paymentAmt = Long.parseLong(paymentAmtObj.toString());
                if (paymentAmt <= 0) {
                    String errorMsg = String.format("实际支付金额无效, payment_amt=%d", paymentAmt);
                    logger.error("支付订单状态更新：{}, outTradeNo={}", errorMsg, order.getOutTradeNo());
                    return OrderStatusUpdateResult.failure(errorMsg);
                }
                
                // 检查 payment_amt 是否与 total_amt 接近（允许一定误差，如优惠券、折扣等）
                Long totalAmt = order.getTotalAmt();
                if (totalAmt != null && totalAmt > 0) {
                    // 如果 payment_amt 远小于 total_amt（如小于10%），记录警告
                    if (paymentAmt < totalAmt * 0.1) {
                        logger.warn("支付订单状态更新：实际支付金额异常小, outTradeNo={}, totalAmt={}, paymentAmt={}, 可能存在数据异常", 
                            order.getOutTradeNo(), totalAmt, paymentAmt);
                    }
                }
            } catch (NumberFormatException e) {
                logger.warn("支付订单状态更新：无法解析payment_amt, payment_amt={}, outTradeNo={}", 
                    paymentAmtObj, order.getOutTradeNo(), e);
            }
        }
        
        // 4. 更新订单状态
        order.setPayStatus(1); // 已支付
        
        // 5. 解析支付时间（支持多种格式）
        String payTimeStr = (String) callbackData.get("pay_time");
        if (payTimeStr != null && !payTimeStr.isEmpty()) {
            try {
                LocalDateTime payTime;
                if (payTimeStr.length() == 8) {
                    // 格式：yyyyMMdd（工行格式，只有日期）
                    payTime = LocalDate.parse(payTimeStr, DateTimeFormatter.ofPattern("yyyyMMdd"))
                        .atStartOfDay();
                } else if (payTimeStr.length() == 14) {
                    // 格式：yyyyMMddHHmmss（完整日期时间）
                    payTime = LocalDateTime.parse(payTimeStr, DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
                } else {
                    throw new IllegalArgumentException("不支持的支付时间格式: " + payTimeStr);
                }
                order.setPayTime(payTime);
            } catch (Exception e) {
                logger.warn("支付订单状态更新：解析支付时间失败, payTimeStr={}, outTradeNo={}", 
                    payTimeStr, order.getOutTradeNo(), e);
                order.setPayTime(LocalDateTime.now());
            }
        } else {
            order.setPayTime(LocalDateTime.now());
        }
        
        // 6. 更新第三方订单号
        String orderId = (String) callbackData.get("order_id");
        if (orderId != null && !orderId.isEmpty()) {
            order.setThirdPartyOrderId(orderId);
        }
        
        // 7. 更新银行信息
        order.setBankName((String) callbackData.get("bank_name"));
        order.setBankType((String) callbackData.get("bank_type"));
        
        // 8. 更新extra_data（合并现有数据）
        Map<String, Object> extraData = parseExtraData(order.getExtraData());
        extraData.put("pay_msg_id", callbackData.get("msg_id"));
        extraData.put("cust_id", callbackData.get("cust_id"));
        extraData.put("card_no", callbackData.get("card_no"));
        extraData.put("channel", callbackData.get("channel"));
        extraData.put("tp_cust_id", callbackData.get("tp_cust_id"));
        extraData.put("tp_order_id", callbackData.get("tp_order_id"));
        extraData.put("tp_user_id", callbackData.get("tp_user_id"));
        extraData.put("trx_ser_no", callbackData.get("trx_ser_no"));
        extraData.put("sub_open_id", callbackData.get("sub_open_id"));
        
        try {
            order.setExtraData(objectMapper.writeValueAsString(extraData));
        } catch (JsonProcessingException e) {
            logger.error("支付订单状态更新：序列化extra_data失败, outTradeNo={}", order.getOutTradeNo(), e);
            return OrderStatusUpdateResult.failure("序列化extra_data失败: " + e.getMessage());
        }
        
        logger.info("支付订单状态更新成功: outTradeNo={}, orderId={}, payStatus={}", 
            order.getOutTradeNo(), order.getId(), order.getPayStatus());
        
        return OrderStatusUpdateResult.success(order);
    }
    
    /**
     * 处理支付回调（完整流程）
     * 包括查询订单、验证、更新状态、保存订单
     * 
     * @param enterpriseId 机构ID
     * @param outTradeNo 商户订单号
     * @param callbackData 支付回调数据
     * @param paymentOrderRepository 支付订单Repository
     * @return 处理结果
     */
    public static OrderStatusUpdateResult handlePaymentCallback(
            Long enterpriseId,
            String outTradeNo,
            Map<String, Object> callbackData,
            PaymentOrderRepository paymentOrderRepository) {
        
        // 1. 参数验证
        if (outTradeNo == null || outTradeNo.isEmpty()) {
            logger.error("支付回调处理：商户订单号为空");
            return OrderStatusUpdateResult.failure("商户订单号不能为空");
        }
        
        if (enterpriseId == null) {
            logger.error("支付回调处理：机构ID为空");
            return OrderStatusUpdateResult.failure("机构ID不能为空");
        }
        
        // 2. 查询订单
        Optional<PaymentOrder> orderOpt = paymentOrderRepository
            .findByEnterpriseIdAndOutTradeNo(enterpriseId, outTradeNo);
        
        if (orderOpt.isEmpty()) {
            logger.warn("支付回调处理：订单不存在, enterpriseId={}, outTradeNo={}", enterpriseId, outTradeNo);
            return OrderStatusUpdateResult.orderNotFound();
        }
        
        PaymentOrder order = orderOpt.get();
        
        // 3. 更新订单状态
        return updatePaymentOrderStatus(order, callbackData);
    }
    
    /**
     * 解析extra_data JSON字符串
     */
    private static Map<String, Object> parseExtraData(String extraDataJson) {
        if (extraDataJson == null || extraDataJson.trim().isEmpty()) {
            return new HashMap<>();
        }
        
        try {
            return objectMapper.readValue(extraDataJson, new TypeReference<Map<String, Object>>() {});
        } catch (Exception e) {
            logger.warn("解析extra_data失败: {}", extraDataJson, e);
            return new HashMap<>();
        }
    }
}

