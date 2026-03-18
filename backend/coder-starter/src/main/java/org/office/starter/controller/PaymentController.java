package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.repository.CurrencyRatesRepository;
import org.office.starter.repository.PaymentMainRepository;
import org.office.starter.repository.PaymentOrderRepository;
import org.office.starter.repository.ServiceFeeConfigRepository;
import org.office.starter.repository.RegistrationRecordRepository;
import org.office.starter.repository.RegistrationConfigRepository;
import org.office.starter.repository.CourseChapterRepository;
import org.office.starter.repository.UserCourseRepository;
import org.office.starter.repository.EnterpriseApplicationRepository;
import org.office.starter.entity.*;
import org.office.starter.service.PaymentOrderService;
import org.office.starter.service.payment.gateway.PaymentGatewayFactory;
import org.office.starter.service.payment.gateway.PaymentGatewayService;
import org.office.starter.util.PaymentUtils;
import org.office.starter.util.TokenUtil;
import org.office.starter.util.DebugLogUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.List;

/**
 * 支付订单控制器
 * 提供支付二维码生成等接口
 */
@RestController
@RequestMapping("/v1/payment")
public class PaymentController {
    
    private static final Logger logger = LoggerFactory.getLogger(PaymentController.class);
    
    private final PaymentOrderService paymentOrderService;
    private final TokenUtil tokenUtil;
    private final PaymentGatewayFactory paymentGatewayFactory;
    private final PaymentOrderRepository paymentOrderRepository;
    private final PaymentMainRepository paymentMainRepository;
    private final ServiceFeeConfigRepository serviceFeeConfigRepository;
    private final CurrencyRatesRepository currencyRatesRepository;
    private final RegistrationRecordRepository registrationRecordRepository;
    private final RegistrationConfigRepository registrationConfigRepository;
    private final CourseChapterRepository courseChapterRepository;
    private final UserCourseRepository userCourseRepository;
    private final EnterpriseApplicationRepository enterpriseApplicationRepository;
    private final DebugLogUtils debugLogUtils;
    private static final ObjectMapper objectMapper = new ObjectMapper();
    
    /**
     * 支付接口固定秘钥串（硬编码）
     * 用于 /v1/payment/create 开放式接口的验证
     */
    private static final String PAYMENT_API_SECRET_KEY = "WCU_PAY_2024_A8F3E9B2C7D1A4E6F8B3C5D7E9A2B4C6";
    
    public PaymentController(PaymentOrderService paymentOrderService, TokenUtil tokenUtil,
                           PaymentGatewayFactory paymentGatewayFactory,
                           PaymentOrderRepository paymentOrderRepository,
                           PaymentMainRepository paymentMainRepository,
                           ServiceFeeConfigRepository serviceFeeConfigRepository,
                           CurrencyRatesRepository currencyRatesRepository,
                           RegistrationRecordRepository registrationRecordRepository,
                           RegistrationConfigRepository registrationConfigRepository,
                           CourseChapterRepository courseChapterRepository,
                           UserCourseRepository userCourseRepository,
                           EnterpriseApplicationRepository enterpriseApplicationRepository,
                           DebugLogUtils debugLogUtils) {
        this.paymentOrderService = paymentOrderService;
        this.tokenUtil = tokenUtil;
        this.paymentGatewayFactory = paymentGatewayFactory;
        this.paymentOrderRepository = paymentOrderRepository;
        this.paymentMainRepository = paymentMainRepository;
        this.serviceFeeConfigRepository = serviceFeeConfigRepository;
        this.currencyRatesRepository = currencyRatesRepository;
        this.registrationRecordRepository = registrationRecordRepository;
        this.registrationConfigRepository = registrationConfigRepository;
        this.courseChapterRepository = courseChapterRepository;
        this.userCourseRepository = userCourseRepository;
        this.enterpriseApplicationRepository = enterpriseApplicationRepository;
        this.debugLogUtils = debugLogUtils;
    }
    
    /**
     * 生成支付二维码
     * POST /v1/payment/generate-qrcode
     * 
     * @param request 请求参数
     * @param httpRequest HTTP请求对象
     * @return 支付二维码信息
     */
    @PostMapping("/generate-qrcode")
    public ApiResponse<Map<String, Object>> generatePayQRCode(
            @RequestBody GenerateQRCodeRequest request,
            HttpServletRequest httpRequest) {
        try {
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            Long userId = tokenUtil.getUserId(httpRequest);
            
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            if (request.getServiceCode() == null || request.getServiceCode().trim().isEmpty()) {
                return ApiResponse.error(400, "项目代码不能为空");
            }
            
            Integer orderType = request.getOrderType();
            if (orderType == null) {
                orderType = 1; // 默认ICBC
            }
            
            Map<String, Object> result = paymentOrderService.generatePayQRCode(
                enterpriseId, userId, request.getServiceCode(), orderType, httpRequest);
            
            return ApiResponse.success(result);
        } catch (IllegalArgumentException e) {
            return ApiResponse.error(400, e.getMessage());
        } catch (UnsupportedOperationException e) {
            return ApiResponse.error(400, e.getMessage());
        } catch (Exception e) {
            logger.error("生成支付二维码失败", e);
            return ApiResponse.error(500, "生成支付二维码失败: " + e.getMessage());
        }
    }
    
    /**
     * 独立调起支付（不依赖业务配置）
     * POST /v1/payment/create
     * 
     * 适用于简单支付场景，直接指定支付金额和收款主体，不依赖业务流程和业务配置
     * 使用场景：课程报名、商品购买、临时支付等
     * 
     * @param request 支付请求参数
     * @param httpRequest HTTP请求对象
     * @return 支付二维码信息
     */
    @PostMapping("/create")
    public ApiResponse<Map<String, Object>> createPayment(
            @RequestBody CreatePaymentRequest request,
            HttpServletRequest httpRequest) {
        try {
            // 开放式接口：使用固定秘钥串验证
            String providedSecret = extractSecretFromHeader(httpRequest);
            if (providedSecret == null || !PAYMENT_API_SECRET_KEY.equals(providedSecret)) {
                logger.warn("支付接口固定秘钥验证失败: 提供的秘钥={}, 期望的秘钥长度={}", 
                    providedSecret != null ? "***" : "null", PAYMENT_API_SECRET_KEY.length());
                return ApiResponse.error(401, "固定秘钥验证失败");
            }
            
            // 从请求参数中获取userId和enterpriseId，如果没有则使用默认值
            Long enterpriseId = request.getEnterpriseId();
            Long userId = request.getUserId();
            
            // 如果请求参数中没有提供，尝试从token中获取（向后兼容）
            if (userId == null) {
                userId = tokenUtil.getUserId(httpRequest);
            }
            if (enterpriseId == null) {
                enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            }
            
            // 如果仍然为空，使用默认值（开放式接口允许）
            if (userId == null) {
                userId = 1L;  // 默认用户ID
                logger.info("支付接口：使用默认用户ID={}", userId);
            }
            if (enterpriseId == null) {
                enterpriseId = 1L;  // 默认企业ID
                logger.info("支付接口：使用默认企业ID={}", enterpriseId);
            }
            
            // 参数验证
            if (request.getAmount() == null || request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
                return ApiResponse.error(400, "支付金额必须大于0");
            }
            
            // 验证收款主体参数：必须提供 paymentMainId（出于安全考虑，不允许前端直接传递merchantId和appId）
            if (request.getPaymentMainId() == null || request.getPaymentMainId() <= 0) {
                return ApiResponse.error(400, "收款主体ID不能为空");
            }
            
            // 构建 PaymentUtils 请求
            PaymentUtils.PaymentRequest paymentRequest = new PaymentUtils.PaymentRequest();
            paymentRequest.setEnterpriseId(enterpriseId);
            paymentRequest.setUserId(userId);
            paymentRequest.setAmount(request.getAmount());
            paymentRequest.setOrderType(request.getOrderType() != null ? request.getOrderType() : 1); // 默认ICBC
            paymentRequest.setPaymentMainId(request.getPaymentMainId());
            
            // 设置可选参数
            if (request.getRemark() != null) {
                paymentRequest.setRemark(request.getRemark());
            }
            if (request.getAttach() != null) {
                paymentRequest.setAttach(request.getAttach());
            }
            if (request.getProcessId() != null) {
                paymentRequest.setProcessId(request.getProcessId());
            }
            if (request.getNotifyUrl() != null) {
                paymentRequest.setNotifyUrl(request.getNotifyUrl());
            }
            
            // 调用 PaymentUtils 创建支付订单（独立使用，不依赖业务配置）
            PaymentUtils.PaymentResponse response = PaymentUtils.createPayment(
                paymentRequest,
                paymentGatewayFactory,
                paymentOrderRepository,
                paymentMainRepository,
                null,  // 不需要业务配置
                null,  // 不需要汇率转换
                httpRequest
            );
            
            if (!response.isSuccess()) {
                return ApiResponse.error(400, response.getErrorMessage());
            }
            
            // 构建返回结果
            Map<String, Object> result = new HashMap<>();
            result.put("orderId", response.getOrderId());
            result.put("outTradeNo", response.getOutTradeNo());
            result.put("qrcode", response.getQrcode());
            result.put("msgId", response.getMsgId());
            
            logger.info("独立支付创建成功: orderId={}, outTradeNo={}, userId={}, amount={}", 
                response.getOrderId(), response.getOutTradeNo(), userId, request.getAmount());
            
            return ApiResponse.success(result);
        } catch (IllegalArgumentException e) {
            logger.warn("创建支付订单参数错误: {}", e.getMessage(), e);
            return ApiResponse.error(400, e.getMessage());
        } catch (Exception e) {
            logger.error("创建支付订单失败: userId={}, amount={}, paymentMainId={}", 
                tokenUtil.getUserId(httpRequest), 
                request != null ? request.getAmount() : null,
                request != null ? request.getPaymentMainId() : null, e);
            
            // 返回详细的错误信息（包含异常类型和消息）
            String errorMessage = e.getMessage();
            if (errorMessage == null || errorMessage.trim().isEmpty()) {
                errorMessage = e.getClass().getSimpleName();
            } else {
                errorMessage = e.getClass().getSimpleName() + ": " + errorMessage;
            }
            
            return ApiResponse.error(500, "创建支付订单失败: " + errorMessage);
        }
    }
    
    /**
     * 统一支付回调接口
     * POST /v1/payment/notify
     * 根据订单的order_type字段自动分流到对应的第三方支付处理
     * 
     * @param httpRequest HTTP请求对象
     * @return 业务处理成功返回"true"，其他情况返回"fail"
     */
    @PostMapping("/notify")
    public String handlePaymentNotify(HttpServletRequest httpRequest) {
        try {
            // 1. 读取请求体
            String requestBody = readRequestBody(httpRequest);
            String callbackPayload = requestBody;
            // 兼容部分回调可能通过queryString传参：请求体为空时尝试使用queryString
            if (callbackPayload == null || callbackPayload.trim().isEmpty()) {
                String queryString = httpRequest.getQueryString();
                if (queryString != null && !queryString.trim().isEmpty()) {
                    callbackPayload = queryString;
                    logger.warn("支付回调：请求体为空，使用queryString作为回调参数");
                } else {
                    logger.warn("支付回调：请求体和queryString都为空，继续记录并按失败处理");
                }
            }

            logger.info("=== 支付回调调试：原始请求体 ===");
            logger.info("内容: {}", callbackPayload);
            logger.info("请求体前500字符: {}", callbackPayload != null && callbackPayload.length() > 500 ? callbackPayload.substring(0, 500) + "..." : callbackPayload);
            logger.info("请求体后200字符: {}", callbackPayload != null && callbackPayload.length() > 200 ? callbackPayload.substring(callbackPayload.length() - 200) : callbackPayload);
            // 无论后续解析是否成功，都先把原始回调参数写入debug_log，便于完整追踪第三方回调
            debugLogUtils.log("【支付回调】通用支付回调原始请求\n" + callbackPayload);
            // 2. 尝试解析请求体（可能是URL编码的查询字符串，也可能是JSON）
            Map<String, Object> rawCallbackData = new HashMap<>();
            if (callbackPayload != null && !callbackPayload.trim().isEmpty()) {
                try {
                    rawCallbackData = parseRequestBody(callbackPayload);
                    // 2.1. 将请求体内容 JSON 化后存入 debug_log
                    String jsonContent = objectMapper.writerWithDefaultPrettyPrinter().writeValueAsString(rawCallbackData);
                    debugLogUtils.log("【支付回调】通用支付回调请求\n" + jsonContent);
                } catch (Exception e) {
                    // 如果解析失败，直接记录原始请求体并按失败处理
                    debugLogUtils.log("【支付回调】通用支付回调请求（原始格式）\n" + callbackPayload);
                    logger.error("支付回调：解析请求体失败", e);
                    return "fail";
                }
            }
            
            // 3. 从回调数据中提取商户订单号（out_trade_no）
            // 不同支付方式的回调数据格式可能不同，需要尝试多种方式提取
            String outTradeNo = extractOutTradeNo(rawCallbackData);
            if (outTradeNo == null || outTradeNo.isEmpty()) {
                logger.error("支付回调：无法提取商户订单号，回调数据: {}", callbackPayload);
                return "fail";
            }
            
            // 4. 根据商户订单号查询订单，获取order_type
            // 商户订单号全局唯一，可以直接查询
            // 如果订单不存在，返回success避免重复回调
            java.util.Optional<org.office.starter.entity.PaymentOrder> orderOpt = 
                paymentOrderService.getPaymentOrderByOutTradeNo(outTradeNo);
            
            if (orderOpt.isEmpty()) {
                logger.warn("支付回调：订单不存在, outTradeNo={}", outTradeNo);
                return "fail";
            }
            
            org.office.starter.entity.PaymentOrder order = orderOpt.get();
            Integer orderType = order.getOrderType();
            Long enterpriseId = order.getEnterpriseId();
            
            if (orderType == null) {
                logger.error("支付回调：订单order_type为空, outTradeNo={}", outTradeNo);
                return "fail";
            }
            
            // 5. 根据order_type获取对应的支付网关服务
            PaymentGatewayService paymentGateway;
            try {
                paymentGateway = paymentGatewayFactory.getPaymentGateway(orderType);
            } catch (IllegalArgumentException e) {
                logger.error("支付回调：不支持的支付方式, orderType={}, outTradeNo={}", orderType, outTradeNo, e);
                return "fail";
            }
            
            // 6. 使用支付网关服务解析回调数据
            Map<String, Object> parsedCallbackData = paymentGateway.parseCallbackData(rawCallbackData);
            
            // 7. 验证签名（ICBC需要PaymentMain的公钥）
            // boolean signatureValid = false;
            // if (orderType == 1) {
            //     // ICBC支付，需要查询PaymentMain获取公钥
            //     Optional<PaymentMain> paymentMainOpt = paymentMainRepository
            //         .findByEnterpriseIdAndIcbcAppId(enterpriseId, order.getAppId());
            //     if (paymentMainOpt.isPresent()) {
            //         PaymentMain paymentMain = paymentMainOpt.get();
            //         // 使用重载方法验证签名（需要PaymentMain）
            //         if (paymentGateway instanceof org.office.starter.service.payment.gateway.impl.IcbcPaymentGatewayService) {
            //             org.office.starter.service.payment.gateway.impl.IcbcPaymentGatewayService icbcGateway = 
            //                 (org.office.starter.service.payment.gateway.impl.IcbcPaymentGatewayService) paymentGateway;
            //             signatureValid = icbcGateway.verifyCallbackSignature(parsedCallbackData, paymentMain);
            //         } else {
            //             signatureValid = paymentGateway.verifyCallbackSignature(parsedCallbackData);
            //         }
            //     } else {
            //         logger.error("支付回调：无法查询到PaymentMain, enterpriseId={}, appId={}", enterpriseId, order.getAppId());
            //         return "fail";
            //     }
            // } else {
            //     // 其他支付方式，使用默认验证方法
            //     signatureValid = paymentGateway.verifyCallbackSignature(parsedCallbackData);
            // }
            
            // if (!signatureValid) {
            //     logger.error("支付回调：签名验证失败, orderType={}, outTradeNo={}", orderType, outTradeNo);
            //     return "fail";
            // }
            boolean signatureValid = verifyUnifiedNotifySignature(
                orderType, enterpriseId, order, paymentGateway, parsedCallbackData);
            if (!signatureValid) {
                logger.error("支付回调：签名验证失败, orderType={}, outTradeNo={}", orderType, outTradeNo);
                return "fail";
            }
            
            // 8. 处理支付回调
            boolean success = paymentOrderService.handlePaymentCallback(enterpriseId, parsedCallbackData);
            
            if (success) {
                logger.info("支付回调处理成功: orderType={}, outTradeNo={}", orderType, outTradeNo);
            } else {
                logger.error("支付回调处理失败: orderType={}, outTradeNo={}", orderType, outTradeNo);
            }
            
            return success ? "true" : "fail";
        } catch (Exception e) {
            logger.error("支付回调处理异常", e);
            return "fail";
        }
    }

    /**
     * 读取请求体内容
     */
    private String readRequestBody(HttpServletRequest request) throws java.io.IOException {
        StringBuilder sb = new StringBuilder();
        try (java.io.BufferedReader reader = request.getReader()) {
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }
        }
        String requestBody = sb.toString();
        logger.info("=== 支付回调调试：原始请求体 ===");
        logger.info("请求体长度: {}", requestBody.length());
        logger.info("请求体前500字符: {}", requestBody.length() > 500 ? requestBody.substring(0, 500) + "..." : requestBody);
        logger.info("请求体后200字符: {}", requestBody.length() > 200 ? requestBody.substring(requestBody.length() - 200) : requestBody);
        return requestBody;
    }
    
    /**
     * 解析请求体（支持URL编码的查询字符串和JSON格式）
     */
    private Map<String, Object> parseRequestBody(String requestBody) throws Exception {
        com.fasterxml.jackson.databind.ObjectMapper objectMapper = new com.fasterxml.jackson.databind.ObjectMapper();
        Map<String, Object> result = new java.util.HashMap<>();
        
        // 尝试作为JSON解析
        try {
            Map<String, Object> jsonData = objectMapper.readValue(requestBody, 
                new com.fasterxml.jackson.core.type.TypeReference<Map<String, Object>>() {});
            result.putAll(jsonData);
            return result;
        } catch (Exception e) {
            // 如果不是JSON，尝试作为URL编码的查询字符串解析
            logger.debug("请求体不是JSON格式，尝试作为查询字符串解析");
        }
        
        // URL解码
        String decodedBody = requestBody;
        try {
            decodedBody = java.net.URLDecoder.decode(requestBody, "UTF-8");
            logger.info("=== 支付回调调试：URL解码后 ===");
            logger.info("解码后长度: {}", decodedBody.length());
            logger.info("解码后前500字符: {}", decodedBody.length() > 500 ? decodedBody.substring(0, 500) + "..." : decodedBody);
        } catch (Exception e) {
            logger.warn("URL解码失败", e);
        }
        
        // 解析查询字符串参数
        String[] pairs = decodedBody.split("&");
        logger.info("=== 支付回调调试：解析查询参数 ===");
        logger.info("参数对数量: {}", pairs.length);
        for (String pair : pairs) {
            String[] keyValue = pair.split("=", 2);
            if (keyValue.length == 2) {
                String key = keyValue[0];
                String value = keyValue[1];
                
                // 特殊处理：biz_content字段可能需要再次URL解码（因为它是嵌套在查询字符串中的）
                if ("biz_content".equals(key)) {
                    try {
                        // 检查是否包含URL编码字符，如果是则再次解码
                        if (value.contains("%") || value.contains("+")) {
                            String decodedBizContent = java.net.URLDecoder.decode(value, "UTF-8");
                            logger.info("biz_content检测到URL编码字符，进行二次解码");
                            logger.info("解码前长度: {}, 解码后长度: {}", value.length(), decodedBizContent.length());
                            value = decodedBizContent;
                        }
                    } catch (Exception e) {
                        logger.warn("biz_content二次URL解码失败，使用原始值", e);
                    }
                }
                
                result.put(key, value);
                
                // 记录关键字段
                if ("biz_content".equals(key)) {
                    logger.info("biz_content长度: {}", value.length());
                    logger.info("biz_content完整内容: {}", value);
                    logger.info("biz_content前300字符: {}", value.length() > 300 ? value.substring(0, 300) + "..." : value);
                    logger.info("biz_content后200字符: {}", value.length() > 200 ? value.substring(value.length() - 200) : value);
                    logger.info("biz_content是否包含URL编码字符: {}", 
                        value.contains("%") || value.contains("+") || value.contains("&") || value.contains("="));
                } else if ("sign".equals(key)) {
                    logger.info("sign长度: {}", value.length());
                    logger.info("sign完整内容: {}", value);
                    logger.info("sign前100字符: {}", value.length() > 100 ? value.substring(0, 100) + "..." : value);
                    logger.info("sign后50字符: {}", value.length() > 50 ? value.substring(value.length() - 50) : value);
                    logger.info("sign是否包含URL编码字符: {}", 
                        value.contains("%") || value.contains("+") || value.contains("/") || value.contains("="));
                } else if ("sign_type".equals(key)) {
                    logger.info("sign_type: {}", value);
                } else if ("app_id".equals(key)) {
                    logger.info("app_id: {}", value);
                }
            } else if (keyValue.length == 1 && !keyValue[0].isEmpty()) {
                result.put(keyValue[0], "");
            }
        }
        
        logger.info("=== 支付回调调试：解析结果 ===");
        logger.info("解析后的Map包含的key: {}", result.keySet());
        logger.info("biz_content类型: {}", result.get("biz_content") != null ? result.get("biz_content").getClass().getName() : "null");
        logger.info("sign类型: {}", result.get("sign") != null ? result.get("sign").getClass().getName() : "null");
        
        return result;
    }
    
    /**
     * 从回调数据中提取商户订单号（out_trade_no）
     * 支持多种格式：
     * 1. 直接包含 out_trade_no 字段
     * 2. 包含 biz_content 字段（ICBC格式），需要解析JSON字符串
     */
    private String extractOutTradeNo(Map<String, Object> callbackData) {
        // 方式1：直接获取 out_trade_no
        Object outTradeNoObj = callbackData.get("out_trade_no");
        if (outTradeNoObj != null) {
            return outTradeNoObj.toString();
        }
        
        // 方式2：从 biz_content 中提取（ICBC格式）
        Object bizContentObj = callbackData.get("biz_content");
        if (bizContentObj != null) {
            try {
                Map<String, Object> bizContent;
                if (bizContentObj instanceof String) {
                    // biz_content 是JSON字符串，需要解析
                    com.fasterxml.jackson.databind.ObjectMapper objectMapper = new com.fasterxml.jackson.databind.ObjectMapper();
                    bizContent = objectMapper.readValue((String) bizContentObj, 
                        new com.fasterxml.jackson.core.type.TypeReference<Map<String, Object>>() {});
                } else if (bizContentObj instanceof Map) {
                    bizContent = (Map<String, Object>) bizContentObj;
                } else {
                    return null;
                }
                
                Object outTradeNoInBizContent = bizContent.get("out_trade_no");
                if (outTradeNoInBizContent != null) {
                    return outTradeNoInBizContent.toString();
                }
            } catch (Exception e) {
                logger.warn("解析biz_content失败", e);
            }
        }
        
        return null;
    }

    /**
     * 统一支付回调签名验证（启用逻辑）
     * 保留上方旧注释版逻辑，此方法为实际执行入口。
     */
    private boolean verifyUnifiedNotifySignature(
            Integer orderType,
            Long enterpriseId,
            PaymentOrder order,
            PaymentGatewayService paymentGateway,
            Map<String, Object> parsedCallbackData) {
        try {
            // ICBC支付：必须使用PaymentMain公钥执行签名验证
            if (orderType != null && orderType == 1) {
                Optional<PaymentMain> paymentMainOpt = paymentMainRepository
                    .findByEnterpriseIdAndIcbcAppId(enterpriseId, order.getAppId());
                if (paymentMainOpt.isEmpty()) {
                    logger.error("支付回调：签名验证失败，无法查询到PaymentMain, enterpriseId={}, appId={}",
                        enterpriseId, order.getAppId());
                    return false;
                }
                PaymentMain paymentMain = paymentMainOpt.get();
                if (paymentGateway instanceof org.office.starter.service.payment.gateway.impl.IcbcPaymentGatewayService) {
                    org.office.starter.service.payment.gateway.impl.IcbcPaymentGatewayService icbcGateway =
                        (org.office.starter.service.payment.gateway.impl.IcbcPaymentGatewayService) paymentGateway;
                    return icbcGateway.verifyCallbackSignature(parsedCallbackData, paymentMain);
                }
                return paymentGateway.verifyCallbackSignature(parsedCallbackData);
            }
            // 非ICBC支付：使用网关默认签名验证
            return paymentGateway.verifyCallbackSignature(parsedCallbackData);
        } catch (Exception e) {
            logger.error("支付回调：签名验证异常, orderType={}, enterpriseId={}, orderId={}",
                orderType, enterpriseId, order != null ? order.getId() : null, e);
            return false;
        }
    }
    
    /**
     * 课程报名支付回调接口
     * POST /v1/payment/notify-course-registration
     * 专门用于处理课程报名支付完成后的用户课程关系绑定
     * 
     * @param httpRequest HTTP请求对象
     * @return 成功返回"success"，失败返回"fail"
     */
    @PostMapping("/notify-course-registration")
    @Transactional
    public String handleCourseRegistrationPaymentNotify(HttpServletRequest httpRequest) {
        try {
            // 1. 读取请求体
            String requestBody = readRequestBody(httpRequest);
            if (requestBody == null || requestBody.trim().isEmpty()) {
                logger.error("课程报名支付回调：请求体为空");
                return "fail";
            }
            
            // 2. 解析请求体
            Map<String, Object> rawCallbackData;
            try {
                rawCallbackData = parseRequestBody(requestBody);
                // 2.1. 将请求体内容 JSON 化后存入 debug_log
                String jsonContent = objectMapper.writerWithDefaultPrettyPrinter().writeValueAsString(rawCallbackData);
                debugLogUtils.log("【支付回调】课程报名支付回调请求\n" + jsonContent);
            } catch (Exception e) {
                // 如果解析失败，直接记录原始请求体
                debugLogUtils.log("【支付回调】课程报名支付回调请求（原始格式）\n" + requestBody);
                logger.error("课程报名支付回调：解析请求体失败", e);
                return "fail";
            }
            
            // 3. 提取商户订单号
            String outTradeNo = extractOutTradeNo(rawCallbackData);
            if (outTradeNo == null || outTradeNo.isEmpty()) {
                logger.error("课程报名支付回调：无法提取商户订单号，回调数据: {}", requestBody);
                return "fail";
            }
            
            // 4. 查询订单
            Optional<PaymentOrder> orderOpt = paymentOrderService.getPaymentOrderByOutTradeNo(outTradeNo);
            if (orderOpt.isEmpty()) {
                logger.warn("课程报名支付回调：订单不存在, outTradeNo={}", outTradeNo);
                return "success";
            }
            
            PaymentOrder order = orderOpt.get();
            Integer orderType = order.getOrderType();
            Long enterpriseId = order.getEnterpriseId();
            
            if (orderType == null) {
                logger.error("课程报名支付回调：订单order_type为空, outTradeNo={}", outTradeNo);
                return "fail";
            }
            
            // 5. 获取支付网关服务并解析回调数据
            PaymentGatewayService paymentGateway;
            try {
                paymentGateway = paymentGatewayFactory.getPaymentGateway(orderType);
            } catch (IllegalArgumentException e) {
                logger.error("课程报名支付回调：不支持的支付方式, orderType={}, outTradeNo={}", orderType, outTradeNo, e);
                return "fail";
            }
            
            // 6. 解析回调数据
            Map<String, Object> parsedCallbackData = paymentGateway.parseCallbackData(rawCallbackData);
            
            // 7. 验证签名（ICBC需要PaymentMain的公钥）
            boolean signatureValid = false;
            if (orderType == 1) {
                // ICBC支付，需要查询PaymentMain获取公钥
                Optional<PaymentMain> paymentMainOpt = paymentMainRepository
                    .findByEnterpriseIdAndIcbcAppId(enterpriseId, order.getAppId());
                if (paymentMainOpt.isPresent()) {
                    PaymentMain paymentMain = paymentMainOpt.get();
                    // 使用重载方法验证签名（需要PaymentMain）
                    if (paymentGateway instanceof org.office.starter.service.payment.gateway.impl.IcbcPaymentGatewayService) {
                        org.office.starter.service.payment.gateway.impl.IcbcPaymentGatewayService icbcGateway = 
                            (org.office.starter.service.payment.gateway.impl.IcbcPaymentGatewayService) paymentGateway;
                        signatureValid = icbcGateway.verifyCallbackSignature(parsedCallbackData, paymentMain);
                    } else {
                        signatureValid = paymentGateway.verifyCallbackSignature(parsedCallbackData);
                    }
                } else {
                    logger.error("课程报名支付回调：无法查询到PaymentMain, enterpriseId={}, appId={}", enterpriseId, order.getAppId());
                    return "fail";
                }
            } else {
                // 其他支付方式，使用默认验证方法
                signatureValid = paymentGateway.verifyCallbackSignature(parsedCallbackData);
            }
            
            if (!signatureValid) {
                logger.error("课程报名支付回调：签名验证失败, orderType={}, outTradeNo={}", orderType, outTradeNo);
                return "fail";
            }
            
            // 8. 更新订单状态
            boolean orderUpdateSuccess = paymentOrderService.handlePaymentCallback(enterpriseId, parsedCallbackData);
            if (!orderUpdateSuccess) {
                logger.error("课程报名支付回调：更新订单状态失败, outTradeNo={}", outTradeNo);
                return "fail";
            }
            
            // 9. 从订单attach字段提取报名记录ID
            Long registrationRecordId = extractRegistrationRecordId(order);
            if (registrationRecordId == null) {
                logger.warn("课程报名支付回调：订单attach字段中未找到报名记录ID, orderId={}, outTradeNo={}", 
                    order.getId(), outTradeNo);
                return "success";
            }
            
            // 10. 处理用户课程关系绑定
            boolean success = handleCourseRegistrationBinding(order, registrationRecordId);
            
            if (success) {
                logger.info("课程报名支付回调处理成功: orderId={}, outTradeNo={}, registrationRecordId={}", 
                    order.getId(), outTradeNo, registrationRecordId);
            } else {
                logger.error("课程报名支付回调处理失败: orderId={}, outTradeNo={}, registrationRecordId={}", 
                    order.getId(), outTradeNo, registrationRecordId);
            }
            
            return success ? "success" : "fail";
        } catch (Exception e) {
            logger.error("课程报名支付回调处理异常", e);
            return "fail";
        }
    }
    
    /**
     * 从支付订单的attach字段中提取企业入驻申请ID
     */
    private Long extractEnterpriseApplicationId(PaymentOrder order) {
        if (order.getAttach() == null || order.getAttach().trim().isEmpty()) {
            return null;
        }
        
        try {
            Map<String, Object> attachData = objectMapper.readValue(order.getAttach(), 
                new TypeReference<Map<String, Object>>() {});
            Object enterpriseApplicationIdObj = attachData.get("enterpriseApplicationId");
            if (enterpriseApplicationIdObj != null) {
                return Long.parseLong(enterpriseApplicationIdObj.toString());
            }
        } catch (Exception e) {
            logger.warn("解析支付订单attach字段失败: orderId={}, attach={}", 
                order.getId(), order.getAttach(), e);
        }
        
        return null;
    }
    
    /**
     * 从支付订单的attach字段中提取报名记录ID
     */
    private Long extractRegistrationRecordId(PaymentOrder order) {
        if (order.getAttach() == null || order.getAttach().trim().isEmpty()) {
            return null;
        }
        
        try {
            Map<String, Object> attachData = objectMapper.readValue(order.getAttach(), 
                new TypeReference<Map<String, Object>>() {});
            Object registrationRecordIdObj = attachData.get("registrationRecordId");
            if (registrationRecordIdObj != null) {
                return Long.parseLong(registrationRecordIdObj.toString());
            }
        } catch (Exception e) {
            logger.warn("解析支付订单attach字段失败: orderId={}, attach={}", 
                order.getId(), order.getAttach(), e);
        }
        
        return null;
    }
    
    /**
     * 独立的课程关系绑定回调接口
     * POST /v1/payment/notify-course-binding
     * 
     * 专门用于处理支付成功后的课程关系绑定，独立于通用支付回调
     * 适用于：支付订单已确认成功，只需要进行课程关系绑定的场景
     * 
     * 请求参数（JSON格式）：
     * {
     *   "orderId": 123,           // 支付订单ID（可选，与outTradeNo二选一）
     *   "outTradeNo": "xxx",      // 商户订单号（可选，与orderId二选一）
     *   "registrationRecordId": 456 // 报名记录ID（可选，如果不提供则从订单attach字段提取）
     * }
     * 
     * @param request 绑定请求参数
     * @return 成功返回"success"，失败返回"fail"
     */
    @PostMapping("/notify-course-binding")
    @Transactional
    public String handleCourseBindingNotify(@RequestBody(required = false) CourseBindingRequest request) {
        try {
            Long orderId = null;
            String outTradeNo = null;
            Long registrationRecordId = null;
            
            // 1. 解析请求参数
            if (request != null) {
                orderId = request.getOrderId();
                outTradeNo = request.getOutTradeNo();
                registrationRecordId = request.getRegistrationRecordId();
            }
            
            // 2. 查询订单（优先使用orderId，其次使用outTradeNo）
            Optional<PaymentOrder> orderOpt = Optional.empty();
            if (orderId != null && orderId > 0) {
                orderOpt = paymentOrderRepository.findById(orderId);
            } else if (outTradeNo != null && !outTradeNo.trim().isEmpty()) {
                orderOpt = paymentOrderService.getPaymentOrderByOutTradeNo(outTradeNo);
            } else {
                logger.error("课程关系绑定回调：订单ID和商户订单号都为空");
                return "fail";
            }
            
            if (orderOpt.isEmpty()) {
                logger.warn("课程关系绑定回调：订单不存在, orderId={}, outTradeNo={}", orderId, outTradeNo);
                return "fail";
            }
            
            PaymentOrder order = orderOpt.get();
            
            // 3. 验证订单支付状态（必须已支付）
            if (order.getPayStatus() == null || order.getPayStatus() != 1) {
                logger.warn("课程关系绑定回调：订单未支付或支付状态异常, orderId={}, payStatus={}", 
                    order.getId(), order.getPayStatus());
                return "fail";
            }
            
            // 4. 提取报名记录ID（优先使用请求参数，其次从订单attach字段提取）
            if (registrationRecordId == null) {
                registrationRecordId = extractRegistrationRecordId(order);
            }
            
            if (registrationRecordId == null) {
                logger.warn("课程关系绑定回调：无法获取报名记录ID, orderId={}, outTradeNo={}", 
                    order.getId(), outTradeNo);
                return "fail";
            }
            
            // 5. 执行课程关系绑定
            boolean success = handleCourseRegistrationBinding(order, registrationRecordId);
            
            if (success) {
                logger.info("课程关系绑定成功: orderId={}, outTradeNo={}, registrationRecordId={}", 
                    order.getId(), outTradeNo, registrationRecordId);
                return "success";
            } else {
                logger.error("课程关系绑定失败: orderId={}, outTradeNo={}, registrationRecordId={}", 
                    order.getId(), outTradeNo, registrationRecordId);
                return "fail";
            }
            
        } catch (Exception e) {
            logger.error("课程关系绑定回调处理异常", e);
            return "fail";
        }
    }
    
    /**
     * 处理课程报名支付完成后的用户课程关系绑定
     */
    private boolean handleCourseRegistrationBinding(PaymentOrder order, Long registrationRecordId) {
        try {
            // 0. 参数验证
            if (registrationRecordId == null || registrationRecordId <= 0) {
                logger.warn("课程关系绑定：报名记录ID无效, orderId={}, registrationRecordId={}", 
                    order.getId(), registrationRecordId);
                return false;
            }
            
            // 1. 查询报名记录
            Optional<RegistrationRecord> recordOpt = registrationRecordRepository.findById(registrationRecordId);
            if (recordOpt.isEmpty()) {
                logger.warn("课程报名支付回调：报名记录不存在, orderId={}, registrationRecordId={}", 
                    order.getId(), registrationRecordId);
                return false;
            }
            
            RegistrationRecord record = recordOpt.get();
            
            // 2. 只处理课程报名（configType = "course"）
            if (!"course".equals(record.getConfigType())) {
                logger.info("课程报名支付回调：非课程报名，跳过创建用户课程关联, orderId={}, registrationRecordId={}, configType={}", 
                    order.getId(), registrationRecordId, record.getConfigType());
                return true;
            }
            
            // 3. 查询报名配置
            Long configId = record.getConfigId();
            if (configId == null || configId <= 0) {
                logger.warn("课程关系绑定：报名配置ID无效, orderId={}, registrationRecordId={}, configId={}", 
                    order.getId(), registrationRecordId, configId);
                return false;
            }
            
            Optional<RegistrationConfig> configOpt = registrationConfigRepository.findById(configId);
            if (configOpt.isEmpty()) {
                logger.warn("课程报名支付回调：报名配置不存在, orderId={}, registrationRecordId={}, configId={}", 
                    order.getId(), registrationRecordId, record.getConfigId());
                return false;
            }
            
            RegistrationConfig config = configOpt.get();
            
            // 4. 根据报名配置ID查询课程（type=0表示课程）
            List<CourseChapter> courses = courseChapterRepository.findByRegistrationConfigId(config.getId());
            if (courses.isEmpty()) {
                logger.warn("课程报名支付回调：未找到关联的课程, orderId={}, registrationRecordId={}, configId={}", 
                    order.getId(), registrationRecordId, config.getId());
                return false;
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
                logger.warn("课程报名支付回调：未找到有效的课程（type=0）, orderId={}, registrationRecordId={}, configId={}", 
                    order.getId(), registrationRecordId, config.getId());
                return false;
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
                return true;
            }
            
            // 7. 创建用户课程关联记录
            UserCourse userCourse = new UserCourse();
            Long userId = record.getUserId();
            Long enterpriseId = record.getEnterpriseId();
            Long courseId = course.getId();
            
            if (userId == null || enterpriseId == null || courseId == null) {
                logger.error("课程报名支付回调：关键字段为空, userId={}, enterpriseId={}, courseId={}", 
                    userId, enterpriseId, courseId);
                return false;
            }
            
            userCourse.setUserId(userId);
            userCourse.setEnterpriseId(enterpriseId);
            userCourse.setCourseId(courseId);
            userCourse.setJoinType(1); // 支付
            userCourse.setPaymentOrderId(order.getId());
            userCourse.setStatus(1); // 进行中
            
            userCourseRepository.save(userCourse);
            
            logger.info("创建用户课程关联记录成功: orderId={}, registrationRecordId={}, courseId={}, userCourseId={}, userId={}", 
                order.getId(), registrationRecordId, courseId, userCourse.getId(), userId);
            
            return true;
        } catch (Exception e) {
            logger.error("处理课程报名支付完成失败: orderId={}, registrationRecordId={}", 
                order.getId(), registrationRecordId, e);
            return false;
        }
    }
    
    /**
     * 处理企业入驻申请支付完成后的状态更新
     */
    private boolean handleEnterpriseApplicationBinding(PaymentOrder order, Long enterpriseApplicationId) {
        try {
            // 1. 查询企业入驻申请
            Optional<EnterpriseApplication> applicationOpt = enterpriseApplicationRepository.findById(enterpriseApplicationId);
            if (applicationOpt.isEmpty()) {
                logger.warn("企业入驻申请支付回调：企业入驻申请不存在, orderId={}, enterpriseApplicationId={}", 
                    order.getId(), enterpriseApplicationId);
                return false;
            }
            
            EnterpriseApplication application = applicationOpt.get();
            
            // 2. 检查申请状态，如果已经是已通过状态，跳过处理
            if (application.getStatus() != null && application.getStatus() == 1) {
                logger.info("企业入驻申请支付回调：企业入驻申请已通过，跳过处理, orderId={}, enterpriseApplicationId={}, status={}", 
                    order.getId(), enterpriseApplicationId, application.getStatus());
                return true;
            }
            
            // 3. 更新企业入驻申请状态为已通过（1）
            application.setStatus(1); // 1-通过
            application.setReviewComments("支付成功，自动审核通过");
            enterpriseApplicationRepository.save(application);
            
            logger.info("企业入驻申请支付完成，状态已更新为已通过: orderId={}, enterpriseApplicationId={}, companyName={}, userId={}", 
                order.getId(), enterpriseApplicationId, application.getCompanyName(), application.getUserId());
            
            return true;
        } catch (Exception e) {
            logger.error("处理企业入驻申请支付完成失败: orderId={}, enterpriseApplicationId={}", 
                order.getId(), enterpriseApplicationId, e);
            return false;
        }
    }
    
    /**
     * 独立的企业入驻申请支付回调接口
     * POST /v1/payment/notify-enterprise-application
     * 
     * 专门用于处理支付成功后的企业入驻申请状态更新，独立于通用支付回调
     * 适用于：支付订单已确认成功，只需要更新企业入驻申请状态的场景
     * 
     * 请求参数（JSON格式）：
     * {
     *   "orderId": 123,                    // 支付订单ID（可选，与outTradeNo二选一）
     *   "outTradeNo": "xxx",               // 商户订单号（可选，与orderId二选一）
     *   "enterpriseApplicationId": 456      // 企业入驻申请ID（可选，如果不提供则从订单attach字段提取）
     * }
     * 
     * @param request 绑定请求参数
     * @return 成功返回"success"，失败返回"fail"
     */
    @PostMapping("/notify-enterprise-application")
    @Transactional
    public String handleEnterpriseApplicationBindingNotify(@RequestBody(required = false) EnterpriseApplicationBindingRequest request) {
        try {
            Long orderId = null;
            String outTradeNo = null;
            Long enterpriseApplicationId = null;
            
            // 1. 解析请求参数
            if (request != null) {
                orderId = request.getOrderId();
                outTradeNo = request.getOutTradeNo();
                enterpriseApplicationId = request.getEnterpriseApplicationId();
            }
            
            // 2. 查询订单（优先使用orderId，其次使用outTradeNo）
            Optional<PaymentOrder> orderOpt = Optional.empty();
            if (orderId != null && orderId > 0) {
                orderOpt = paymentOrderRepository.findById(orderId);
            } else if (outTradeNo != null && !outTradeNo.trim().isEmpty()) {
                orderOpt = paymentOrderService.getPaymentOrderByOutTradeNo(outTradeNo);
            } else {
                logger.error("企业入驻申请绑定回调：订单ID和商户订单号都为空");
                return "fail";
            }
            
            if (orderOpt.isEmpty()) {
                logger.warn("企业入驻申请绑定回调：订单不存在, orderId={}, outTradeNo={}", orderId, outTradeNo);
                return "fail";
            }
            
            PaymentOrder order = orderOpt.get();
            
            // 3. 验证订单支付状态（必须已支付）
            if (order.getPayStatus() == null || order.getPayStatus() != 1) {
                logger.warn("企业入驻申请绑定回调：订单未支付或支付状态异常, orderId={}, payStatus={}", 
                    order.getId(), order.getPayStatus());
                return "fail";
            }
            
            // 4. 提取企业入驻申请ID（优先使用请求参数，其次从订单attach字段提取）
            if (enterpriseApplicationId == null) {
                enterpriseApplicationId = extractEnterpriseApplicationId(order);
            }
            
            if (enterpriseApplicationId == null) {
                logger.warn("企业入驻申请绑定回调：无法获取企业入驻申请ID, orderId={}, outTradeNo={}", 
                    order.getId(), outTradeNo);
                return "fail";
            }
            
            // 5. 执行企业入驻申请状态更新
            boolean success = handleEnterpriseApplicationBinding(order, enterpriseApplicationId);
            
            if (success) {
                logger.info("企业入驻申请绑定成功: orderId={}, outTradeNo={}, enterpriseApplicationId={}", 
                    order.getId(), outTradeNo, enterpriseApplicationId);
                return "success";
            } else {
                logger.error("企业入驻申请绑定失败: orderId={}, outTradeNo={}, enterpriseApplicationId={}", 
                    order.getId(), outTradeNo, enterpriseApplicationId);
                return "fail";
            }
            
        } catch (Exception e) {
            logger.error("企业入驻申请绑定回调处理异常", e);
            return "fail";
        }
    }
    
    /**
     * 生成支付二维码请求DTO（使用业务配置）
     */
    public static class GenerateQRCodeRequest {
        private String serviceCode;
        private Integer orderType; // 1=ICBC，2=微信，3=支付宝
        
        public String getServiceCode() {
            return serviceCode;
        }
        
        public void setServiceCode(String serviceCode) {
            this.serviceCode = serviceCode;
        }
        
        public Integer getOrderType() {
            return orderType;
        }
        
        public void setOrderType(Integer orderType) {
            this.orderType = orderType;
        }
    }
    
    /**
     * 企业入驻申请绑定请求DTO
     */
    public static class EnterpriseApplicationBindingRequest {
        /** 支付订单ID（与outTradeNo二选一） */
        private Long orderId;
        /** 商户订单号（与orderId二选一） */
        private String outTradeNo;
        /** 企业入驻申请ID（可选，如果不提供则从订单attach字段提取） */
        private Long enterpriseApplicationId;
        
        public Long getOrderId() {
            return orderId;
        }
        
        public void setOrderId(Long orderId) {
            this.orderId = orderId;
        }
        
        public String getOutTradeNo() {
            return outTradeNo;
        }
        
        public void setOutTradeNo(String outTradeNo) {
            this.outTradeNo = outTradeNo;
        }
        
        public Long getEnterpriseApplicationId() {
            return enterpriseApplicationId;
        }
        
        public void setEnterpriseApplicationId(Long enterpriseApplicationId) {
            this.enterpriseApplicationId = enterpriseApplicationId;
        }
    }
    
    /**
     * 课程关系绑定请求DTO
     */
    public static class CourseBindingRequest {
        /** 支付订单ID（与outTradeNo二选一） */
        private Long orderId;
        /** 商户订单号（与orderId二选一） */
        private String outTradeNo;
        /** 报名记录ID（可选，如果不提供则从订单attach字段提取） */
        private Long registrationRecordId;
        
        public Long getOrderId() {
            return orderId;
        }
        
        public void setOrderId(Long orderId) {
            this.orderId = orderId;
        }
        
        public String getOutTradeNo() {
            return outTradeNo;
        }
        
        public void setOutTradeNo(String outTradeNo) {
            this.outTradeNo = outTradeNo;
        }
        
        public Long getRegistrationRecordId() {
            return registrationRecordId;
        }
        
        public void setRegistrationRecordId(Long registrationRecordId) {
            this.registrationRecordId = registrationRecordId;
        }
    }
    
    /**
     * 独立创建支付请求DTO（不依赖业务配置）
     * 注意：出于安全考虑，不允许前端直接传递merchantId和appId，统一使用paymentMainId
     */
    public static class CreatePaymentRequest {
        /** 支付金额（元） */
        private BigDecimal amount;
        /** 订单类型：1=ICBC，2=微信，3=支付宝，默认1 */
        private Integer orderType;
        /** 收款主体ID（必填，出于安全考虑，不允许前端直接传递merchantId和appId） */
        private Long paymentMainId;
        /** 用户ID（可选，如果不提供则使用默认值） */
        private Long userId;
        /** 企业ID（可选，如果不提供则使用默认值） */
        private Long enterpriseId;
        /** 订单备注 */
        private String remark;
        /** 附加信息（JSON格式） */
        private String attach;
        /** 业务流程ID（可选） */
        private Long processId;
        /** 回调通知地址（可选） */
        private String notifyUrl;
        
        public BigDecimal getAmount() {
            return amount;
        }
        
        public void setAmount(BigDecimal amount) {
            this.amount = amount;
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
        
        public String getRemark() {
            return remark;
        }
        
        public void setRemark(String remark) {
            this.remark = remark;
        }
        
        public String getAttach() {
            return attach;
        }
        
        public void setAttach(String attach) {
            this.attach = attach;
        }
        
        public Long getProcessId() {
            return processId;
        }
        
        public void setProcessId(Long processId) {
            this.processId = processId;
        }
        
        public String getNotifyUrl() {
            return notifyUrl;
        }
        
        public void setNotifyUrl(String notifyUrl) {
            this.notifyUrl = notifyUrl;
        }
        
        public Long getUserId() {
            return userId;
        }
        
        public void setUserId(Long userId) {
            this.userId = userId;
        }
        
        public Long getEnterpriseId() {
            return enterpriseId;
        }
        
        public void setEnterpriseId(Long enterpriseId) {
            this.enterpriseId = enterpriseId;
        }
    }
    
    /**
     * 从请求头提取固定秘钥串
     * 支持两种方式：
     * 1. Authorization: Bearer {secret}（标准方式）
     * 2. X-Payment-Secret: {secret}（自定义请求头）
     */
    private String extractSecretFromHeader(HttpServletRequest request) {
        // 方式1：从Authorization头提取（Bearer格式）
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7); // 移除"Bearer "前缀
        }
        
        // 方式2：从自定义请求头提取
        String secretHeader = request.getHeader("X-Payment-Secret");
        if (secretHeader != null && !secretHeader.trim().isEmpty()) {
            return secretHeader.trim();
        }
        
        return null;
    }
}

