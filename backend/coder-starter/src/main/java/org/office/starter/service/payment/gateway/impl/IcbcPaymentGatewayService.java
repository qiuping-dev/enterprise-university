package org.office.starter.service.payment.gateway.impl;

import jakarta.servlet.http.HttpServletRequest;
import org.office.starter.entity.PaymentMain;
import org.office.starter.service.icbc.IcbcService;
import org.office.starter.service.icbc.constant.IcbcConstants;
import org.office.starter.service.icbc.util.IcbcSignatureUtil;
import org.office.starter.service.payment.gateway.PaymentGatewayService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

/**
 * ICBC工行支付网关服务实现
 * 
 * @author system
 * @date 2025-01
 */
@Service
public class IcbcPaymentGatewayService implements PaymentGatewayService {
    
    private static final Logger logger = LoggerFactory.getLogger(IcbcPaymentGatewayService.class);
    
    private static final Integer PAYMENT_TYPE = 1; // ICBC工行
    
    @Autowired
    private IcbcService icbcService;
    
    @Override
    public Integer getPaymentType() {
        return PAYMENT_TYPE;
    }
    
    @Override
    public Map<String, Object> generatePayQRcode(PaymentMain paymentMain, String outTradeNo, Long totalAmt, 
                                                  String notifyUrl, HttpServletRequest request) {
        return icbcService.generatePayQRcode(paymentMain, outTradeNo, totalAmt, notifyUrl, request);
    }
    
    @Override
    public String generateOutTradeNo(Long userId, String prefix) {
        return icbcService.generateOutTradeNo(userId, prefix);
    }
    
    @Override
    public boolean verifyCallbackSignature(Map<String, Object> callbackData) {
        try {
            logger.error("ICBC回调签名验证失败：未提供PaymentMain，拒绝默认放行。请调用verifyCallbackSignature(callbackData, paymentMain)");
            // 旧逻辑（保留说明，不删除）：
            // logger.warn("ICBC回调签名验证：无法获取PaymentMain，跳过签名验证（安全风险）");
            // return true;
            return false;
        } catch (Exception e) {
            logger.error("ICBC回调签名验证异常", e);
            return false;
        }
    }
    
    /**
     * 验证ICBC回调签名（需要PaymentMain）
     * 
     * @param callbackData 回调数据
     * @param paymentMain 收款主体信息（包含公钥）
     * @return 验证是否通过
     */
    public boolean verifyCallbackSignature(Map<String, Object> callbackData, PaymentMain paymentMain) {
        try {
            logger.info("=== ICBC签名验证调试：开始验证 ===");
            logger.info("PaymentMain ID: {}, appId: {}, merId: {}", 
                paymentMain.getId(), paymentMain.getIcbcAppId(), paymentMain.getIcbcMerId());
            
            // 1. 获取签名和签名类型
            String sign = (String) callbackData.get("sign");
            String signType = (String) callbackData.get("sign_type");
            
            logger.info("=== ICBC签名验证调试：签名信息 ===");
            logger.info("sign是否为null: {}", sign == null);
            if (sign != null) {
                logger.info("sign长度: {}", sign.length());
                logger.info("sign完整内容: {}", sign);
                logger.info("sign前100字符: {}", sign.length() > 100 ? sign.substring(0, 100) + "..." : sign);
                logger.info("sign后50字符: {}", sign.length() > 50 ? sign.substring(sign.length() - 50) : sign);
                logger.info("sign包含特殊字符 - +号: {}, /号: {}, =号: {}", 
                    sign.contains("+"), sign.contains("/"), sign.contains("="));
                try {
                    byte[] signBytes = java.util.Base64.getDecoder().decode(sign);
                    logger.info("sign Base64解码后字节长度: {}", signBytes.length);
                    logger.info("sign Base64解码后字节数组(Hex前64字节): {}", bytesToHex(signBytes));
                } catch (Exception e) {
                    logger.error("sign Base64解码失败", e);
                }
            }
            
            logger.info("sign_type原始值: {}", signType);
            
            if (sign == null || sign.trim().isEmpty()) {
                logger.error("ICBC回调签名验证失败：签名为空");
                return false;
            }
            
            if (signType == null || signType.trim().isEmpty()) {
                signType = IcbcConstants.SIGN_TYPE_RSA; // 默认RSA
                logger.info("sign_type为空，使用默认值: {}", signType);
            }
            
            logger.info("最终使用的signType: {}", signType);
            
            // 2. 获取biz_content（需要验证签名的原始数据）
            Object bizContentObj = callbackData.get("biz_content");
            String bizContentStr = null;
            
            logger.info("=== ICBC签名验证调试：biz_content信息 ===");
            logger.info("bizContentObj是否为null: {}", bizContentObj == null);
            if (bizContentObj != null) {
                logger.info("bizContentObj类型: {}", bizContentObj.getClass().getName());
            }
            
            if (bizContentObj instanceof String) {
                bizContentStr = (String) bizContentObj;
                logger.info("biz_content是String类型，直接使用");
            } else if (bizContentObj != null) {
                // 如果是Map，转换为JSON字符串
                logger.info("biz_content不是String类型，尝试序列化为JSON字符串");
                try {
                    com.fasterxml.jackson.databind.ObjectMapper objectMapper = new com.fasterxml.jackson.databind.ObjectMapper();
                    bizContentStr = objectMapper.writeValueAsString(bizContentObj);
                    logger.info("biz_content序列化成功");
                } catch (Exception e) {
                    logger.error("ICBC回调签名验证失败：无法序列化biz_content", e);
                    return false;
                }
            }
            
            if (bizContentStr == null || bizContentStr.trim().isEmpty()) {
                logger.error("ICBC回调签名验证失败：biz_content为空");
                return false;
            }
            
            logger.info("=== ICBC签名验证调试：biz_content详细信息 ===");
            logger.info("bizContentStr长度: {}", bizContentStr.length());
            logger.info("bizContentStr完整内容: {}", bizContentStr);
            logger.info("bizContentStr前300字符: {}", 
                bizContentStr.length() > 300 ? bizContentStr.substring(0, 300) + "..." : bizContentStr);
            logger.info("bizContentStr后200字符: {}", 
                bizContentStr.length() > 200 ? bizContentStr.substring(bizContentStr.length() - 200) : bizContentStr);
            logger.info("bizContentStr字符编码: UTF-8");
            byte[] bizContentBytes = bizContentStr.getBytes("UTF-8");
            logger.info("bizContentStr字节长度: {}", bizContentBytes.length);
            logger.info("bizContentStr字节数组(Hex前64字节): {}", bytesToHex(bizContentBytes));
            
            // 3. 获取公钥
            String publicKey = paymentMain.getPublicKey();
            if (publicKey == null || publicKey.trim().isEmpty()) {
                logger.error("ICBC回调签名验证失败：PaymentMain公钥为空");
                return false;
            }
            
            logger.info("=== ICBC签名验证调试：公钥信息 ===");
            logger.info("publicKey长度: {}", publicKey.length());
            logger.info("publicKey完整内容: {}", publicKey);
            logger.info("publicKey前100字符: {}", publicKey.length() > 100 ? publicKey.substring(0, 100) + "..." : publicKey);
            logger.info("publicKey后100字符: {}", publicKey.length() > 100 ? publicKey.substring(publicKey.length() - 100) : publicKey);
            logger.info("publicKey包含BEGIN标记: {}", publicKey.contains("BEGIN"));
            logger.info("publicKey包含END标记: {}", publicKey.contains("END"));
            logger.info("publicKey包含换行符: {}", publicKey.contains("\n") || publicKey.contains("\r"));
            logger.info("publicKey包含空格: {}", publicKey.contains(" "));
            logger.info("publicKey包含制表符: {}", publicKey.contains("\t"));
            
            // 检查公钥格式
            String trimmedKey = publicKey.trim();
            logger.info("去除首尾空格后长度: {}", trimmedKey.length());
            if (trimmedKey.startsWith("-----BEGIN")) {
                logger.info("公钥格式: PEM格式（包含BEGIN/END标记）");
            } else if (trimmedKey.matches("^[A-Za-z0-9+/=]+$")) {
                logger.info("公钥格式: Base64格式（纯Base64字符串）");
            } else {
                logger.warn("公钥格式: 未知格式");
            }
            
            // 4. 验证签名
            String charset = "UTF-8";
            logger.info("=== ICBC签名验证调试：开始调用IcbcSignatureUtil.verify ===");
            logger.info("参数 - bizContentStr长度: {}, signType: {}, charset: {}, sign长度: {}", 
                bizContentStr.length(), signType, charset, sign.length());
            
            boolean verified = IcbcSignatureUtil.verify(
                bizContentStr,
                signType,
                publicKey,
                charset,
                sign,
                ""
            );
            
            logger.info("=== ICBC签名验证调试：验证结果 ===");
            logger.info("验证结果: {}", verified);
            
            if (!verified) {
                logger.error("ICBC回调签名验证失败：签名不匹配, appId={}, signType={}", 
                    paymentMain.getIcbcAppId(), signType);
                logger.error("验证失败详情 - bizContentStr长度: {}, sign长度: {}, publicKey长度: {}", 
                    bizContentStr.length(), sign.length(), publicKey.length());
            } else {
                logger.info("ICBC回调签名验证成功: appId={}, signType={}", 
                    paymentMain.getIcbcAppId(), signType);
            }
            
            return verified;
            
        } catch (Exception e) {
            logger.error("ICBC回调签名验证异常", e);
            logger.error("异常详情 - 异常类型: {}, 异常消息: {}", 
                e.getClass().getName(), e.getMessage(), e);
            return false;
        }
    }
    
    @Override
    public Map<String, Object> parseCallbackData(Map<String, Object> callbackData) {
        logger.info("=== ICBC回调数据解析调试：开始解析 ===");
        logger.info("callbackData包含的key: {}", callbackData.keySet());
        
        // ICBC回调数据解析逻辑
        // ICBC的回调数据格式：biz_content是JSON字符串
        Map<String, Object> result = new HashMap<>();
        
        // 保存原始的biz_content字符串（用于签名验证）
        String originalBizContent = null;
        
        // 如果callbackData包含biz_content，需要解析
        if (callbackData.containsKey("biz_content")) {
            Object bizContent = callbackData.get("biz_content");
            logger.info("biz_content存在，类型: {}", bizContent != null ? bizContent.getClass().getName() : "null");
            
            if (bizContent instanceof String) {
                // 保存原始的biz_content字符串
                originalBizContent = (String) bizContent;
                logger.info("biz_content是String类型，保存原始值");
                logger.info("originalBizContent长度: {}", originalBizContent.length());
                logger.info("originalBizContent前200字符: {}", 
                    originalBizContent.length() > 200 ? originalBizContent.substring(0, 200) + "..." : originalBizContent);
                
                // 解析JSON字符串
                try {
                    com.fasterxml.jackson.databind.ObjectMapper objectMapper = new com.fasterxml.jackson.databind.ObjectMapper();
                    Map<String, Object> bizContentMap = objectMapper.readValue(originalBizContent, 
                        new com.fasterxml.jackson.core.type.TypeReference<Map<String, Object>>() {});
                    logger.info("biz_content JSON解析成功，包含{}个字段", bizContentMap.size());
                    logger.info("biz_content解析后的字段: {}", bizContentMap.keySet());
                    
                    // 合并biz_content中的字段到结果中
                    result.putAll(bizContentMap);
                    // 保留其他字段（如sign等）
                    for (Map.Entry<String, Object> entry : callbackData.entrySet()) {
                        if (!"biz_content".equals(entry.getKey())) {
                            result.put(entry.getKey(), entry.getValue());
                        }
                    }
                    // 保留原始的biz_content字段（用于签名验证）
                    result.put("biz_content", originalBizContent);
                    logger.info("已保留原始biz_content字符串用于签名验证");
                } catch (Exception e) {
                    logger.error("解析ICBC回调biz_content失败", e);
                    logger.error("解析失败的biz_content内容: {}", originalBizContent);
                    // 解析失败，返回原始数据
                    result.putAll(callbackData);
                }
            } else if (bizContent instanceof Map) {
                logger.info("biz_content是Map类型，直接合并");
                // 已经是Map，直接合并
                result.putAll(callbackData);
                result.putAll((Map<String, Object>) bizContent);
                // 如果原始数据中有biz_content字符串，保留它
                if (callbackData.get("biz_content") instanceof String) {
                    result.put("biz_content", callbackData.get("biz_content"));
                    logger.info("已保留原始biz_content字符串");
                }
            } else {
                logger.info("biz_content是其他类型: {}", bizContent != null ? bizContent.getClass().getName() : "null");
                result.putAll(callbackData);
            }
        } else {
            logger.warn("callbackData中不包含biz_content字段");
            result.putAll(callbackData);
        }
        
        logger.info("=== ICBC回调数据解析调试：解析结果 ===");
        logger.info("解析后的result包含的key: {}", result.keySet());
        logger.info("result中的biz_content类型: {}", result.get("biz_content") != null ? result.get("biz_content").getClass().getName() : "null");
        if (result.get("biz_content") instanceof String) {
            String finalBizContent = (String) result.get("biz_content");
            logger.info("result中的biz_content长度: {}", finalBizContent.length());
            logger.info("result中的biz_content前200字符: {}", 
                finalBizContent.length() > 200 ? finalBizContent.substring(0, 200) + "..." : finalBizContent);
        }
        
        return result;
    }
    
    /**
     * 字节数组转Hex字符串的工具方法（用于调试）
     */
    private String bytesToHex(byte[] bytes) {
        if (bytes == null || bytes.length == 0) {
            return "";
        }
        StringBuilder sb = new StringBuilder();
        int maxLength = Math.min(bytes.length, 64); // 最多显示64字节
        for (int i = 0; i < maxLength; i++) {
            sb.append(String.format("%02x", bytes[i]));
        }
        if (bytes.length > maxLength) {
            sb.append("...");
        }
        return sb.toString();
    }
}

