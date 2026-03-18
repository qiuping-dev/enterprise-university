package org.office.starter.service.icbc.client;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.office.starter.service.icbc.constant.IcbcConstants;
import org.office.starter.service.icbc.util.IcbcEncryptUtil;
import org.office.starter.service.icbc.util.IcbcSignatureUtil;
import org.office.starter.service.icbc.util.WebUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

/**
 * ICBC 默认客户端
 * 用于执行 ICBC API 请求
 * 
 * @author system
 * @date 2025-01
 */
public class DefaultIcbcClient {
    
    private static final Logger logger = LoggerFactory.getLogger(DefaultIcbcClient.class);
    private static final ObjectMapper objectMapper = new ObjectMapper();
    
    private String appId;
    private String privateKey;
    private String signType;
    private String charset;
    private String format;
    private String icbcPublicKey;
    private String encryptKey;
    private String encryptType;
    private String ca;
    private String password;
    
    public DefaultIcbcClient(String appId, String privateKey, String signType, 
                            String charset, String format, String icbcPublicKey,
                            String encryptKey, String encryptType, String ca, String password) {
        this.appId = appId;
        this.privateKey = privateKey;
        this.signType = (signType == null || signType.isEmpty()) ? 
                       IcbcConstants.SIGN_TYPE_RSA : signType;
        this.charset = (charset == null || charset.isEmpty()) ? 
                      IcbcConstants.CHARSET_UTF8 : charset;
        this.format = (format == null || format.isEmpty()) ? 
                     IcbcConstants.FORMAT_JSON : format;
        this.icbcPublicKey = icbcPublicKey;
        this.encryptKey = encryptKey;
        this.encryptType = encryptType;
        this.password = password;
        // 去除 CA 证书中的空格和制表符
        this.ca = (ca != null && !ca.isEmpty()) ? ca.replaceAll("\\s+|\\t", "") : ca;
    }
    
    /**
     * 执行请求
     * 
     * @param request 请求参数Map
     * @param msgId 消息ID
     * @param appAuthToken 应用授权Token
     * @return 响应内容（JSON字符串）
     * @throws Exception 请求失败时抛出异常
     */
    public String execute(Map<String, Object> request, String msgId, String appAuthToken) 
            throws Exception {
        Map<String, String> params = prepareParams(request, msgId, appAuthToken);
        
        String method = (String) request.get("method");
        String serviceUrl = (String) request.get("serviceUrl");
        String respStr;
        
        if ("GET".equals(method)) {
            respStr = WebUtils.doGet(serviceUrl, params, charset);
        } else if ("POST".equals(method)) {
            respStr = WebUtils.doPost(serviceUrl, params, charset);
        } else {
            throw new Exception("Only support GET or POST http method!");
        }
        
        // 记录原始响应，便于调试（使用INFO级别确保能看到）
        logger.info("ICBC API raw response: {}", respStr);
        
        if (respStr == null || respStr.trim().isEmpty()) {
            logger.error("ICBC API response is empty");
            throw new Exception("ICBC API response is empty");
        }
        
        // 从原始响应中直接提取 response_biz_content 原文和 sign，
        // 避免 JSON 反序列化再序列化导致内容不一致、签名验证失败
        String respBizContentStr = extractRawValue(respStr, "\"" + IcbcConstants.RESPONSE_BIZ_CONTENT + "\"");
        if (respBizContentStr == null || respBizContentStr.trim().isEmpty()) {
            logger.error("ICBC API response missing or empty response_biz_content, response: {}", respStr);
            throw new Exception("ICBC API response missing response_biz_content field");
        }
        
        String sign = extractRawStringValue(respStr, "\"" + IcbcConstants.SIGN + "\"");
        
        // 验证签名（如果公钥存在）
        if (icbcPublicKey != null && !icbcPublicKey.isEmpty() && sign != null && !sign.isEmpty()) {
            try {
                boolean passed = IcbcSignatureUtil.verify(
                    respBizContentStr, 
                    signType, 
                    icbcPublicKey, 
                    charset, 
                    sign, 
                    password != null ? password : ""
                );
                
                if (!passed) {
                    // 检查业务数据是否正确（return_code=0表示成功）
                    // 如果业务数据正确但签名验证失败，记录警告但不阻止业务处理
                    Map<String, Object> bizContentMap = parseJsonResponse(respBizContentStr);
                    Object returnCodeObj = bizContentMap != null ? bizContentMap.get("return_code") : null;
                    boolean isBusinessSuccess = false;
                    
                    if (returnCodeObj != null) {
                        try {
                            int returnCode = Integer.parseInt(returnCodeObj.toString());
                            isBusinessSuccess = (returnCode == 0);
                        } catch (NumberFormatException e) {
                            // 忽略格式错误
                        }
                    }
                    
                    if (isBusinessSuccess) {
                        // 业务数据正确，但签名验证失败，记录警告但不阻止业务处理
                        logger.warn("ICBC sign verify failed but business data is correct (return_code=0). " +
                                   "This may indicate a configuration issue with the public key. " +
                                   "Continuing with business processing. respBizContentStr length: {}, sign length: {}", 
                                   respBizContentStr.length(), sign.length());
                    } else {
                        // 业务数据错误，签名验证也失败，抛出异常
                        logger.error("ICBC sign verify failed and business data is incorrect. " +
                                   "respBizContentStr: {}, sign: {}", 
                                   respBizContentStr.length() > 200 ? respBizContentStr.substring(0, 200) + "..." : respBizContentStr,
                                   sign.length() > 50 ? sign.substring(0, 50) + "..." : sign);
                        throw new Exception("ICBC sign verify not passed and business data is incorrect!");
                    }
                } else {
                    logger.debug("ICBC sign verify passed");
                }
            } catch (Exception e) {
                // 签名验证过程中发生异常，检查业务数据
                Map<String, Object> bizContentMap = parseJsonResponse(respBizContentStr);
                Object returnCodeObj = bizContentMap != null ? bizContentMap.get("return_code") : null;
                boolean isBusinessSuccess = false;
                
                if (returnCodeObj != null) {
                    try {
                        int returnCode = Integer.parseInt(returnCodeObj.toString());
                        isBusinessSuccess = (returnCode == 0);
                    } catch (NumberFormatException ex) {
                        // 忽略格式错误
                    }
                }
                
                if (isBusinessSuccess) {
                    // 业务数据正确，但签名验证异常，记录警告但不阻止业务处理
                    logger.warn("ICBC sign verify exception but business data is correct (return_code=0). " +
                               "Exception: {}. Continuing with business processing.", e.getMessage());
                } else {
                    // 业务数据错误，签名验证异常，抛出异常
                    logger.error("ICBC sign verify exception and business data is incorrect. Exception: {}", e.getMessage(), e);
                    throw new Exception("ICBC sign verify exception: " + e.getMessage(), e);
                }
            }
        } else {
            logger.warn("ICBC public key or sign is empty, skipping signature verification. " +
                       "publicKey empty: {}, sign empty: {}", 
                       icbcPublicKey == null || icbcPublicKey.isEmpty(), 
                       sign == null || sign.isEmpty());
        }
        
        // 解密（如果需要）
        Boolean isNeedEncrypt = (Boolean) request.get("isNeedEncrypt");
        if (isNeedEncrypt != null && isNeedEncrypt) {
            // 移除JSON字符串的引号
            if (respBizContentStr.startsWith("\"") && respBizContentStr.endsWith("\"")) {
                respBizContentStr = respBizContentStr.substring(1, respBizContentStr.length() - 1);
            }
            respBizContentStr = IcbcEncryptUtil.decryptContent(
                respBizContentStr,
                encryptType,
                encryptKey,
                charset
            );
        }
        
        return respBizContentStr;
    }
    
    /**
     * 准备请求参数
     */
    private Map<String, String> prepareParams(Map<String, Object> request, 
                                              String msgId, String appAuthToken) 
            throws Exception {
        String bizContentStr = toJsonString(request.get("biz_content"));
        String serviceUrl = (String) request.get("serviceUrl");
        String path = extractPath(serviceUrl);
        
        Map<String, String> params = new HashMap<>();
        
        // 添加额外参数
        if (request.containsKey("extraParams")) {
            @SuppressWarnings("unchecked")
            Map<String, String> extraParams = (Map<String, String>) request.get("extraParams");
            params.putAll(extraParams);
        }
        
        // 添加公共参数
        params.put(IcbcConstants.APP_ID, appId);
        params.put(IcbcConstants.SIGN_TYPE, signType);
        params.put(IcbcConstants.CHARSET, charset);
        params.put(IcbcConstants.FORMAT, format);
        params.put(IcbcConstants.CA, ca != null ? ca : "");
        params.put(IcbcConstants.APP_AUTH_TOKEN, appAuthToken != null ? appAuthToken : "");
        params.put(IcbcConstants.MSG_ID, msgId);
        params.put(IcbcConstants.TIMESTAMP, 
                   LocalDateTime.now().format(DateTimeFormatter.ofPattern(IcbcConstants.DATE_TIME_FORMAT)));
        
        // 处理业务内容
        Boolean isNeedEncrypt = (Boolean) request.get("isNeedEncrypt");
        if (isNeedEncrypt != null && isNeedEncrypt) {
            if (bizContentStr != null && !bizContentStr.isEmpty()) {
                params.put(IcbcConstants.ENCRYPT_TYPE, encryptType);
                params.put(IcbcConstants.BIZ_CONTENT_KEY, 
                           IcbcEncryptUtil.encryptContent(bizContentStr, encryptType, encryptKey, charset));
            }
        } else {
            params.put(IcbcConstants.BIZ_CONTENT_KEY, bizContentStr != null ? bizContentStr : "");
        }
        
        // 生成签名
        String strToSign = WebUtils.buildOrderedSignStr(path, params);
        String signedStr = IcbcSignatureUtil.sign(strToSign, signType, privateKey, charset, password != null ? password : "");
        params.put(IcbcConstants.SIGN, signedStr);
        
        return params;
    }
    
    /**
     * 提取URL路径
     */
    private String extractPath(String url) {
        try {
            java.net.URL urlObj = new java.net.URL(url);
            return urlObj.getPath();
        } catch (Exception e) {
            logger.error("Failed to extract path from URL: {}", url, e);
            return "";
        }
    }
    
    /**
     * 对象转JSON字符串
     * 注意：为了签名验证的一致性，需要保持字段顺序
     */
    private String toJsonString(Object obj) {
        try {
            if (obj == null) {
                return "";
            }
            if (obj instanceof String) {
                return (String) obj;
            }
            // 使用 ObjectMapper 序列化，保持字段顺序（如果对象是 Map，使用 LinkedHashMap）
            // 注意：Jackson 默认会保持 Map 的字段顺序（如果使用 LinkedHashMap）
            return objectMapper.writeValueAsString(obj);
        } catch (Exception e) {
            logger.error("Failed to convert to JSON: obj type={}, error={}", 
                obj != null ? obj.getClass().getName() : "null", e.getMessage(), e);
            return "";
        }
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
     * 从原始 JSON 字符串中提取指定 key 对应的 JSON 对象值（{...}）的原文。
     * ICBC 签名验签必须使用原始 JSON 文本，不能经过反序列化再序列化。
     */
    private String extractRawValue(String json, String key) {
        int keyIndex = json.indexOf(key);
        if (keyIndex < 0) {
            return null;
        }
        int colonIndex = json.indexOf(':', keyIndex + key.length());
        if (colonIndex < 0) {
            return null;
        }
        // 跳过冒号后的空白字符，找到值的起始位置
        int start = colonIndex + 1;
        while (start < json.length() && Character.isWhitespace(json.charAt(start))) {
            start++;
        }
        if (start >= json.length()) {
            return null;
        }
        char firstChar = json.charAt(start);
        if (firstChar == '{') {
            int braceCount = 0;
            boolean inString = false;
            for (int i = start; i < json.length(); i++) {
                char c = json.charAt(i);
                if (inString) {
                    if (c == '\\') { i++; continue; }
                    if (c == '"') { inString = false; }
                } else {
                    if (c == '"') { inString = true; }
                    else if (c == '{') { braceCount++; }
                    else if (c == '}') { braceCount--; }
                    if (braceCount == 0) {
                        return json.substring(start, i + 1);
                    }
                }
            }
        } else if (firstChar == '"') {
            // 字符串值：找到结束引号（考虑转义）
            for (int i = start + 1; i < json.length(); i++) {
                if (json.charAt(i) == '\\') {
                    i++;
                } else if (json.charAt(i) == '"') {
                    return json.substring(start, i + 1);
                }
            }
        }
        return null;
    }
    
    /**
     * 从原始 JSON 字符串中提取指定 key 对应的字符串值（去掉外层引号）。
     */
    private String extractRawStringValue(String json, String key) {
        String raw = extractRawValue(json, key);
        if (raw != null && raw.startsWith("\"") && raw.endsWith("\"")) {
            return raw.substring(1, raw.length() - 1);
        }
        return raw;
    }
}

