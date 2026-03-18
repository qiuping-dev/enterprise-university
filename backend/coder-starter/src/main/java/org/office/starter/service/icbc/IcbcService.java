package org.office.starter.service.icbc;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import org.office.starter.config.IcbcProperties;
import org.office.starter.entity.PaymentMain;
import org.office.starter.service.icbc.client.DefaultIcbcClient;
import org.office.starter.util.DebugLogUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ResourceLoader;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

/**
 * ICBC 支付服务类
 * 提供生成支付二维码、查询支付状态、退款等功能
 * 
 * @author system
 * @date 2025-01
 */
@Service
public class IcbcService {
    
    private static final Logger logger = LoggerFactory.getLogger(IcbcService.class);
    private static final ObjectMapper objectMapper = new ObjectMapper();
    
    // API 端点常量
    private static final String API_QRGENERATE_V3 = 
        "https://gw.open.icbc.com.cn/api/cardbusiness/qrcode/qrgenerate/V3";
    private static final String API_QRCODE_SCANNED_PAY_V5 = 
        "https://gw.open.icbc.com.cn/api/mybank/pay/qrcode/scanned/pay/V5";
    private static final String API_QRCODE_PAYSTATUS_V4 = 
        "https://gw.open.icbc.com.cn/api/mybank/pay/qrcode/scanned/paystatus/V4";
    private static final String API_QRCODE_SCANNED_RETURN_V2 = 
        "https://gw.open.icbc.com.cn/api/mybank/pay/qrcode/scanned/return/V2";
    private static final String API_QRCODE_SCANNED_RETURN_V3 = 
        "https://gw.open.icbc.com.cn/api/mybank/pay/qrcode/scanned/return/V3";
    
    @Autowired
    private IcbcProperties icbcProperties;
    
    @Autowired
    private ResourceLoader resourceLoader;

    /**
     * 调试日志（写入 wcu_debug_log）
     * 用于排查“工行下单请求/响应、notify_url、out_trade_no”等关键问题
     */
    @Autowired(required = false)
    private DebugLogUtils debugLogUtils;
    
    private DefaultIcbcClient defaultIcbcClient;
    
    /**
     * 初始化ICBC客户端（使用配置文件）
     * 
     * @deprecated 已废弃：现在优先使用数据库配置（PaymentMain），此方法仅作为备用
     * 建议所有调用都使用 createIcbcClient(PaymentMain) 方法
     */
    @Deprecated
    private DefaultIcbcClient getDefaultIcbcClient() throws IOException {
        if (defaultIcbcClient == null) {
            String privateKey = getPrivateKey();
            String publicKey = getPublicKey();
            defaultIcbcClient = new DefaultIcbcClient(
                icbcProperties.getAppId(),
                privateKey,
                icbcProperties.getSignType(),
                icbcProperties.getCharset(),
                icbcProperties.getFormat(),
                publicKey,
                icbcProperties.getEncryptKey(),
                icbcProperties.getEncryptType(),
                icbcProperties.getCa(),
                icbcProperties.getPassword()
            );
        }
        return defaultIcbcClient;
    }
    
    /**
     * 根据PaymentMain动态创建ICBC客户端
     * 
     * @param paymentMain 收款主体信息
     * @return ICBC客户端实例
     */
    public DefaultIcbcClient createIcbcClient(PaymentMain paymentMain) {
        if (paymentMain == null) {
            throw new IllegalArgumentException("PaymentMain不能为空");
        }
        if (paymentMain.getIcbcAppId() == null || paymentMain.getIcbcAppId().trim().isEmpty()) {
            throw new IllegalArgumentException("ICBC应用ID不能为空");
        }
        if (paymentMain.getPrivateKey() == null || paymentMain.getPrivateKey().trim().isEmpty()) {
            throw new IllegalArgumentException("私钥不能为空");
        }
        
        String appId = paymentMain.getIcbcAppId();
        String privateKey = paymentMain.getPrivateKey();
        String publicKey = paymentMain.getPublicKey() != null ? paymentMain.getPublicKey() : "";
        
        return new DefaultIcbcClient(
            appId,
            privateKey,
            icbcProperties.getSignType(),
            icbcProperties.getCharset(),
            icbcProperties.getFormat(),
            publicKey,
            icbcProperties.getEncryptKey(),
            icbcProperties.getEncryptType(),
            icbcProperties.getCa(),
            icbcProperties.getPassword()
        );
    }
    
    /**
     * 获取私钥内容（从配置文件读取）
     * 
     * @deprecated 已废弃：现在优先使用数据库配置（PaymentMain），此方法仅作为备用
     */
    @Deprecated
    public String getPrivateKey() throws IOException {
        String privateKeyPath = icbcProperties.getPrivateKeyPath();
        if (privateKeyPath.startsWith("classpath:")) {
            return new String(resourceLoader.getResource(privateKeyPath).getInputStream().readAllBytes());
        } else {
            return new String(Files.readAllBytes(Paths.get(privateKeyPath)));
        }
    }
    
    /**
     * 获取公钥内容（从配置文件读取）
     * 
     * @deprecated 已废弃：现在优先使用数据库配置（PaymentMain），此方法仅作为备用
     */
    @Deprecated
    public String getPublicKey() throws IOException {
        String publicKeyPath = icbcProperties.getPublicKeyPath();
        try {
            if (publicKeyPath != null && publicKeyPath.startsWith("classpath:")) {
                var resource = resourceLoader.getResource(publicKeyPath);
                if (resource.exists()) {
                    return new String(resource.getInputStream().readAllBytes());
                } else {
                    logger.warn("ICBC public key file not found: {}, signature verification may fail", publicKeyPath);
                    return ""; // 返回空字符串，如果公钥不存在，签名验证会失败
                }
            } else if (publicKeyPath != null && !publicKeyPath.isEmpty()) {
                java.nio.file.Path path = Paths.get(publicKeyPath);
                if (Files.exists(path)) {
                    return new String(Files.readAllBytes(path));
                } else {
                    logger.warn("ICBC public key file not found: {}, signature verification may fail", publicKeyPath);
                    return ""; // 返回空字符串，如果公钥不存在，签名验证会失败
                }
            } else {
                logger.warn("ICBC public key path is not configured, signature verification may fail");
                return "";
            }
        } catch (Exception e) {
            logger.error("Failed to load ICBC public key from: {}", publicKeyPath, e);
            return "";
        }
    }
    
    /**
     * 生成支付二维码（使用配置文件）
     * 
     * @param outTradeNo 商户订单号
     * @param total 订单金额（分）
     * @param notifyUrl 回调通知地址
     * @param request HTTP请求对象
     * @return 响应结果Map，包含qrcode等字段
     */
    public Map<String, Object> generatePayQRcode(String outTradeNo, Long total, String notifyUrl, 
                                                   HttpServletRequest request) {
        return generatePayQRcode(null, outTradeNo, total, notifyUrl, request);
    }
    
    /**
     * 生成支付二维码（支持动态配置）
     * 
     * @param paymentMain 收款主体信息（如果为null，则使用配置文件）
     * @param outTradeNo 商户订单号
     * @param total 订单金额（分）
     * @param notifyUrl 回调通知地址
     * @param request HTTP请求对象
     * @return 响应结果Map，包含qrcode等字段
     */
    public Map<String, Object> generatePayQRcode(PaymentMain paymentMain, String outTradeNo, Long total, 
                                                   String notifyUrl, HttpServletRequest request) {
        try {
            String ip = getClientIp(request);
            LocalDateTime now = LocalDateTime.now();
            
            // 根据paymentMain获取mer_id和description
            String merId;
            String description;
            DefaultIcbcClient client;
            
            try {
                if (paymentMain != null) {
                    merId = paymentMain.getIcbcMerId();
                    description = paymentMain.getName(); // 使用主体名称作为描述
                    logger.debug("使用PaymentMain创建ICBC客户端: paymentMainId={}, merId={}", 
                        paymentMain.getId(), merId);
                    client = createIcbcClient(paymentMain);
                } else {
                    merId = icbcProperties.getMerId();
                    description = icbcProperties.getDescription();
                    logger.debug("使用默认配置创建ICBC客户端: merId={}", merId);
                    client = getDefaultIcbcClient();
                }
            } catch (Exception e) {
                logger.error("创建ICBC客户端失败: outTradeNo={}, paymentMain={}, error={}", 
                    outTradeNo, paymentMain != null ? paymentMain.getId() : "null", e.getMessage(), e);
                return null;
            }
            
            Map<String, Object> bizContent = new HashMap<>();
            bizContent.put("mer_id", merId);
            bizContent.put("store_code", "");
            bizContent.put("out_trade_no", outTradeNo);
            bizContent.put("order_amt", String.valueOf(total));
            bizContent.put("trade_date", now.format(DateTimeFormatter.ofPattern("yyyyMMdd")));
            bizContent.put("trade_time", now.format(DateTimeFormatter.ofPattern("HHmmss")));
            bizContent.put("attach", description);
            bizContent.put("pay_expire", "1200");
            bizContent.put("notify_url", notifyUrl);
            bizContent.put("tporder_create_ip", ip);
            bizContent.put("sp_flag", "0");
            bizContent.put("notify_flag", "1");
            
            Map<String, Object> requestMap = new HashMap<>();
            requestMap.put("serviceUrl", API_QRGENERATE_V3);
            requestMap.put("method", "POST");
            requestMap.put("isNeedEncrypt", false);
            requestMap.put("biz_content", bizContent);

            // 写入debug_log：工行下单请求参数（不包含任何密钥）
            if (debugLogUtils != null) {
                try {
                    Map<String, Object> debugReq = new HashMap<>();
                    debugReq.put("action", "icbc_qrgenerate_request");
                    debugReq.put("serviceUrl", API_QRGENERATE_V3);
                    debugReq.put("outTradeNo", outTradeNo);
                    debugReq.put("totalAmtFen", total);
                    debugReq.put("notifyUrl", notifyUrl);
                    debugReq.put("clientIp", ip);
                    debugReq.put("paymentMainId", paymentMain != null ? paymentMain.getId() : null);
                    debugReq.put("merId", merId);
                    debugReq.put("appId", paymentMain != null ? paymentMain.getIcbcAppId() : icbcProperties.getAppId());
                    debugReq.put("bizContent", bizContent);
                    debugLogUtils.logObjectAsync("ICBC下单-请求", debugReq);
                } catch (Exception ignore) {
                    // debug日志失败不影响主流程
                }
            }
            
            String response;
            try {
                response = client.execute(requestMap, "Oikeclo001", "");
            } catch (Exception e) {
                logger.error("ICBC generatePayQRcode execute failed: outTradeNo={}, paymentMain={}, error={}", 
                    outTradeNo, paymentMain != null ? paymentMain.getId() : "null", e.getMessage(), e);
                if (debugLogUtils != null) {
                    try {
                        debugLogUtils.logAsync("【ICBC下单-异常】outTradeNo=" + outTradeNo + "\n" +
                            "notifyUrl=" + notifyUrl + "\n" +
                            "error=" + e.getClass().getSimpleName() + ": " + e.getMessage());
                    } catch (Exception ignore) {
                        // ignore
                    }
                }
                // 不重新抛出异常，而是返回null，让上层统一处理
                return null;
            }
            
            // 记录原始响应，便于调试（使用INFO级别确保能看到）
            logger.info("ICBC generatePayQRcode raw response: outTradeNo={}, response={}", outTradeNo, response);
            if (debugLogUtils != null) {
                try {
                debugLogUtils.logAsync("【ICBC下单-原始响应】outTradeNo=" + outTradeNo + "\n" + response);
                } catch (Exception ignore) {
                    // ignore
                }
            }
            
            if (response == null || response.trim().isEmpty()) {
                logger.error("ICBC generatePayQRcode response is empty: outTradeNo={}, paymentMain={}", 
                    outTradeNo, paymentMain != null ? paymentMain.getId() : "null");
                return null;
            }
            
            Map<String, Object> respObj = parseJsonResponse(response);
            if (debugLogUtils != null) {
                try {
                    Map<String, Object> debugResp = new HashMap<>();
                    debugResp.put("action", "icbc_qrgenerate_response");
                    debugResp.put("outTradeNo", outTradeNo);
                    debugResp.put("parsed", respObj);
                    debugLogUtils.logObjectAsync("ICBC下单-解析响应", debugResp);
                } catch (Exception ignore) {
                    // ignore
                }
            }
            
            // 记录解析后的完整响应内容，便于调试字段问题
            logger.info("ICBC generatePayQRcode parsed response: outTradeNo={}, parsedObj={}, paymentMain={}", 
                outTradeNo, respObj, paymentMain != null ? paymentMain.getId() : "null");
            
            if (respObj == null || respObj.isEmpty()) {
                logger.error("ICBC generatePayQRcode failed to parse response: outTradeNo={}, response={}, paymentMain={}", 
                    outTradeNo, response, paymentMain != null ? paymentMain.getId() : "null");
                return null;
            }
            
            // 打印所有字段名，便于排查字段问题
            logger.info("ICBC generatePayQRcode response fields: outTradeNo={}, fields={}, paymentMain={}", 
                outTradeNo, respObj.keySet(), paymentMain != null ? paymentMain.getId() : "null");
            
            Object returnCodeObj = respObj.get("return_code");
            if (returnCodeObj == null) {
                logger.error("ICBC generatePayQRcode response missing return_code: outTradeNo={}, response={}, parsedObj={}, paymentMain={}", 
                    outTradeNo, response, respObj, paymentMain != null ? paymentMain.getId() : "null");
                return null;
            }
            
            int returnCode;
            try {
                returnCode = Integer.parseInt(returnCodeObj.toString());
            } catch (NumberFormatException e) {
                logger.error("ICBC generatePayQRcode invalid return_code format: outTradeNo={}, returnCodeObj={}, response={}, paymentMain={}", 
                    outTradeNo, returnCodeObj, response, paymentMain != null ? paymentMain.getId() : "null");
                return null;
            }
            
            if (returnCode == 0) {
                logger.info("ICBC generatePayQRcode success: outTradeNo={}, qrcode={}", 
                    outTradeNo, respObj.get("qrcode"));
                return respObj;
            } else {
                Object returnMsg = respObj.get("return_msg");
                logger.error("ICBC generatePayQRcode error: outTradeNo={}, return_code={}, return_msg={}, response={}, paymentMain={}", 
                    outTradeNo, returnCode, returnMsg, response, paymentMain != null ? paymentMain.getId() : "null");
                return null;
            }
        } catch (Exception e) {
            logger.error("Failed to generate QR code: outTradeNo={}, paymentMain={}, error={}", 
                outTradeNo, paymentMain != null ? paymentMain.getId() : "null", e.getMessage(), e);
            return null;
        }
    }
    
    /**
     * 查询支付状态
     * 
     * @param outTradeNo 商户订单号
     * @param orderId ICBC订单号
     * @param payTime 支付时间
     * @return 响应结果Map
     */
    public Map<String, Object> payStatusQRcode(String outTradeNo, String orderId, 
                                                LocalDateTime payTime) {
        try {
            String tradeDate = payTime.format(DateTimeFormatter.ofPattern("yyyyMMdd"));
            
            Map<String, Object> bizContent = new HashMap<>();
            bizContent.put("mer_id", icbcProperties.getMerId());
            bizContent.put("out_trade_no", outTradeNo);
            bizContent.put("trade_date", tradeDate);
            bizContent.put("order_id", orderId);
            bizContent.put("deal_flag", "0");
            
            Map<String, Object> requestMap = new HashMap<>();
            requestMap.put("serviceUrl", API_QRCODE_PAYSTATUS_V4);
            requestMap.put("method", "POST");
            requestMap.put("isNeedEncrypt", false);
            requestMap.put("biz_content", bizContent);
            
            String response = getDefaultIcbcClient().execute(requestMap, "Oikeclo001", "");
            Map<String, Object> respObj = parseJsonResponse(response);
            
            if (Integer.parseInt(respObj.get("return_code").toString()) == 0) {
                return respObj;
            } else {
                logger.error("ICBC error: {}", respObj.get("return_msg"));
                return null;
            }
        } catch (Exception e) {
            logger.error("Failed to query pay status", e);
            return null;
        }
    }
    
    /**
     * 退款接口
     * 
     * @param outTradeNo 商户订单号
     * @param orderId ICBC订单号
     * @param rejectNo 退款单号
     * @param rejectAmt 退款金额（元）
     * @param request HTTP请求对象
     * @return 响应结果Map
     */
    public Map<String, Object> returnQRcodeScanned(String outTradeNo, String orderId, 
                                                    String rejectNo, String rejectAmt,
                                                    HttpServletRequest request) {
        if ((outTradeNo == null || outTradeNo.isEmpty()) && 
            (orderId == null || orderId.isEmpty())) {
            return null;
        }
        
        try {
            String ip = getClientIp(request);
            // 金额转换为分（乘以100）
            String rejectAmtInCents = String.valueOf((long)(Double.parseDouble(rejectAmt) * 100));
            
            Map<String, Object> bizContent = new HashMap<>();
            bizContent.put("mer_id", icbcProperties.getMerId());
            bizContent.put("out_trade_no", outTradeNo != null ? outTradeNo : "");
            bizContent.put("order_id", orderId != null ? orderId : "");
            bizContent.put("reject_no", rejectNo);
            bizContent.put("reject_amt", rejectAmtInCents);
            bizContent.put("oper_id", "");
            bizContent.put("tporder_create_ip", ip);
            
            Map<String, Object> requestMap = new HashMap<>();
            requestMap.put("serviceUrl", API_QRCODE_SCANNED_RETURN_V3);
            requestMap.put("method", "POST");
            requestMap.put("isNeedEncrypt", false);
            requestMap.put("biz_content", bizContent);
            
            String response = getDefaultIcbcClient().execute(requestMap, "Oikeclo001", "");
            Map<String, Object> respObj = parseJsonResponse(response);
            
            // 无论成功失败都返回结果
            return respObj;
        } catch (Exception e) {
            logger.error("Failed to process refund", e);
            return null;
        }
    }
    
    /**
     * 生成随机字符串
     * 
     * @param length 长度
     * @return 十六进制字符串
     */
    public String generateRandomString(int length) {
        SecureRandom random = new SecureRandom();
        byte[] bytes = new byte[length];
        random.nextBytes(bytes);
        return bytesToHex(bytes);
    }
    
    /**
     * 生成订单号
     * 格式：日期时间（YYYYMMDDHHmmss）+ 毫秒（3位）+ 用户ID + 随机数（6位）
     * 
     * @param userId 用户ID
     * @param orderType 订单类型前缀（可选）
     * @return 商户订单号
     */
    public String generateOutTradeNo(Long userId, String orderType) {
        LocalDateTime now = LocalDateTime.now();
        String datetime = now.format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + 
                         String.format("%03d", System.currentTimeMillis() % 1000);
        
        SecureRandom random = new SecureRandom();
        int randomPart = 100000 + random.nextInt(900000);
        
        return (orderType != null ? orderType : "") + datetime + userId + randomPart;
    }
    
    /**
     * 获取客户端IP地址
     */
    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("WL-Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        // 处理多个IP的情况，取第一个
        if (ip != null && ip.contains(",")) {
            ip = ip.split(",")[0].trim();
        }
        return ip;
    }
    
    /**
     * 解析JSON响应
     */
    private Map<String, Object> parseJsonResponse(String json) {
        try {
            return objectMapper.readValue(json, new TypeReference<Map<String, Object>>() {});
        } catch (Exception e) {
            logger.error("Failed to parse JSON response", e);
            return new HashMap<>();
        }
    }
    
    /**
     * 字节数组转十六进制字符串
     */
    private String bytesToHex(byte[] bytes) {
        StringBuilder result = new StringBuilder();
        for (byte b : bytes) {
            result.append(String.format("%02x", b));
        }
        return result.toString();
    }
    
    // Getter方法
    public String getAppId() {
        return icbcProperties.getAppId();
    }
    
    public String getMerId() {
        return icbcProperties.getMerId();
    }
}

