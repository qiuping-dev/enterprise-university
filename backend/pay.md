# ICBC 支付服务从 Laravel PHP 迁移到 Spring Boot Java 框架说明文档

## 一、功能概述

`ICBCService.php` 是一个工商银行（ICBC）支付服务类，主要提供以下功能：

1. **生成支付二维码** - 调用工行接口生成支付二维码
2. **查询支付状态** - 查询订单支付状态
3. **退款处理** - 处理订单退款
4. **订单号生成** - 生成唯一商户订单号
5. **密钥管理** - 管理 RSA 公私钥文件
6. **HTTP 请求封装** - 封装安全的 HTTP POST 请求

## 二、文件结构映射

### PHP Laravel 结构 → Spring Boot Java 结构

```
app/Services/ICBC/
├── ICBCService.php                    → com.company.service.icbc.IcbcService.java
├── Lib/
│   ├── DefaultIcbcClient.php          → com.company.service.icbc.client.DefaultIcbcClient.java
│   ├── IcbcConstants.php              → com.company.service.icbc.constant.IcbcConstants.java
│   ├── IcbcSignature.php              → com.company.service.icbc.util.IcbcSignatureUtil.java
│   ├── WebUtils.php                   → com.company.service.icbc.util.WebUtils.java
│   ├── IcbcEncrypt.php                → com.company.service.icbc.util.IcbcEncryptUtil.java
│   └── RSA.php                        → com.company.service.icbc.util.RSAUtil.java
└── icbc_key/
    ├── yourname.pri                   → src/main/resources/icbc/yourname.pri
    └── public_cna_pro.pem             → src/main/resources/icbc/public_cna_pro.pem

app/Models/
└── IcbcOrderModel.php                 → com.company.entity.IcbcOrder.java
                                    → com.company.repository.IcbcOrderRepository.java

config/
└── icbc.php                           → src/main/resources/application.yml (icbc配置段)
```

## 三、依赖项映射

### PHP 依赖 → Java Maven/Gradle 依赖

| PHP 依赖 | Java 依赖 | 说明 |
|---------|----------|------|
| `Illuminate\Support\Facades\Log` | `org.slf4j:slf4j-api` | 日志记录 |
| `Illuminate\Support\Facades\Storage` | `org.springframework:spring-core` | 文件操作 |
| `Firebase\JWT\JWT` | `io.jsonwebtoken:jjwt` | JWT 处理（如需要） |
| `openssl_*` 函数 | `org.bouncycastle:bcprov-jdk15on` | RSA 加密签名 |
| `curl_*` 函数 | `org.springframework:spring-web` (RestTemplate) 或 `com.squareup.okhttp3:okhttp` | HTTP 请求 |
| `json_encode/json_decode` | `com.fasterxml.jackson.core:jackson-databind` | JSON 处理 |
| `date()` | `java.time.*` | 日期时间处理 |
| `random_bytes()` | `java.security.SecureRandom` | 随机数生成 |

### Maven 依赖示例 (pom.xml)

```xml
<dependencies>
    <!-- Spring Boot Starter -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    
    <!-- HTTP Client -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-webflux</artifactId>
    </dependency>
    <!-- 或使用 OkHttp -->
    <dependency>
        <groupId>com.squareup.okhttp3</groupId>
        <artifactId>okhttp</artifactId>
        <version>4.11.0</version>
    </dependency>
    
    <!-- JSON 处理 -->
    <dependency>
        <groupId>com.fasterxml.jackson.core</groupId>
        <artifactId>jackson-databind</artifactId>
    </dependency>
    
    <!-- RSA 加密 -->
    <dependency>
        <groupId>org.bouncycastle</groupId>
        <artifactId>bcprov-jdk15on</artifactId>
        <version>1.70</version>
    </dependency>
    
    <!-- AES 加密 -->
    <dependency>
        <groupId>org.bouncycastle</groupId>
        <artifactId>bcpkix-jdk15on</artifactId>
        <version>1.70</version>
    </dependency>
    
    <!-- 日志 -->
    <dependency>
        <groupId>org.slf4j</groupId>
        <artifactId>slf4j-api</artifactId>
    </dependency>
    
    <!-- JPA 数据库操作 -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    
    <!-- 配置处理 -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-configuration-processor</artifactId>
        <optional>true</optional>
    </dependency>
</dependencies>
```

## 四、核心类迁移说明

### 4.1 ICBCService.java (主服务类)

**PHP 原文件**: `app/Services/ICBC/ICBCService.php`

**Java 实现要点**:

```java
package com.company.service.icbc;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ResourceLoader;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Service
public class IcbcService {
    
    private static final Logger logger = LoggerFactory.getLogger(IcbcService.class);
    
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
    private DefaultIcbcClient defaultIcbcClient;
    
    @Autowired
    private ResourceLoader resourceLoader;
    
    @Value("${icbc.app-id}")
    private String appId;
    
    @Value("${icbc.mer-id}")
    private String merId;
    
    @Value("${icbc.description}")
    private String description;
    
    /**
     * 获取私钥内容
     * PHP: getPrivateKey()
     */
    public String getPrivateKey() throws IOException {
        String privateKeyPath = "classpath:icbc/yourname.pri";
        return new String(Files.readAllBytes(
            resourceLoader.getResource(privateKeyPath).getFile().toPath()
        ));
    }
    
    /**
     * 获取公钥内容
     * PHP: getPublicKey()
     */
    public String getPublicKey() throws IOException {
        String publicKeyPath = "classpath:icbc/public_cna_pro.pem";
        return new String(Files.readAllBytes(
            resourceLoader.getResource(publicKeyPath).getFile().toPath()
        ));
    }
    
    /**
     * 生成支付二维码
     * PHP: generatePayQRcode($outTradeNo, $total, $notify_url)
     */
    public Map<String, Object> generatePayQRcode(String outTradeNo, Long total, String notifyUrl, 
                                                   HttpServletRequest request) {
        String ip = getClientIp(request);
        LocalDateTime now = LocalDateTime.now();
        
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
        
        try {
            String response = defaultIcbcClient.execute(requestMap, "Oikeclo001", "");
            Map<String, Object> respObj = parseJsonResponse(response);
            
            if (Integer.parseInt(respObj.get("return_code").toString()) == 0) {
                return respObj;
            } else {
                logger.error("ICBC error: {}", respObj.get("return_msg"));
                return null;
            }
        } catch (Exception e) {
            logger.error("Failed to generate QR code", e);
            return null;
        }
    }
    
    /**
     * 查询支付状态
     * PHP: payStatusQRcode($outTradeNo, $order_id)
     */
    public Map<String, Object> payStatusQRcode(String outTradeNo, String orderId, 
                                                LocalDateTime payTime) {
        String tradeDate = payTime.format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        
        Map<String, Object> bizContent = new HashMap<>();
        bizContent.put("mer_id", merId);
        bizContent.put("out_trade_no", outTradeNo);
        bizContent.put("trade_date", tradeDate);
        bizContent.put("order_id", orderId);
        bizContent.put("deal_flag", "0");
        
        Map<String, Object> requestMap = new HashMap<>();
        requestMap.put("serviceUrl", API_QRCODE_PAYSTATUS_V4);
        requestMap.put("method", "POST");
        requestMap.put("isNeedEncrypt", false);
        requestMap.put("biz_content", bizContent);
        
        try {
            String response = defaultIcbcClient.execute(requestMap, "Oikeclo001", "");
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
     * PHP: returnQRcodeScanned($outTradeNo, $order_id, $reject_no, $reject_amt)
     */
    public Map<String, Object> returnQRcodeScanned(String outTradeNo, String orderId, 
                                                    String rejectNo, String rejectAmt,
                                                    HttpServletRequest request) {
        if ((outTradeNo == null || outTradeNo.isEmpty()) && 
            (orderId == null || orderId.isEmpty())) {
            return null;
        }
        
        String ip = getClientIp(request);
        // 金额转换为分（乘以100）
        String rejectAmtInCents = String.valueOf(Long.parseLong(rejectAmt) * 100);
        
        Map<String, Object> bizContent = new HashMap<>();
        bizContent.put("mer_id", merId);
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
        
        try {
            String response = defaultIcbcClient.execute(requestMap, "Oikeclo001", "");
            Map<String, Object> respObj = parseJsonResponse(response);
            
            if (Integer.parseInt(respObj.get("return_code").toString()) == 0) {
                return respObj;
            } else {
                return respObj; // 返回错误信息
            }
        } catch (Exception e) {
            logger.error("Failed to process refund", e);
            return null;
        }
    }
    
    /**
     * 生成随机字符串
     * PHP: generateRandomString($length)
     */
    public String generateRandomString(int length) {
        SecureRandom random = new SecureRandom();
        byte[] bytes = new byte[length];
        random.nextBytes(bytes);
        return bytesToHex(bytes);
    }
    
    /**
     * 生成订单号
     * PHP: generateOutTradeNo($userId, $orderType)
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
     * 安全的 POST 请求
     * PHP: secureCurlPostRequest($url, $data, $options)
     */
    public Map<String, Object> secureCurlPostRequest(String url, Map<String, String> data, 
                                                     Map<String, Object> options) {
        // 使用 RestTemplate 或 OkHttp 实现
        // 实现细节见 WebUtils.java
        return null;
    }
    
    // 辅助方法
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
        return ip;
    }
    
    private Map<String, Object> parseJsonResponse(String json) {
        ObjectMapper mapper = new ObjectMapper();
        try {
            return mapper.readValue(json, new TypeReference<Map<String, Object>>() {});
        } catch (Exception e) {
            logger.error("Failed to parse JSON response", e);
            return new HashMap<>();
        }
    }
    
    private String bytesToHex(byte[] bytes) {
        StringBuilder result = new StringBuilder();
        for (byte b : bytes) {
            result.append(String.format("%02x", b));
        }
        return result.toString();
    }
}
```

### 4.2 DefaultIcbcClient.java (ICBC 客户端)

**PHP 原文件**: `app/Services/ICBC/Lib/DefaultIcbcClient.php`

**Java 实现要点**:

```java
package com.company.service.icbc.client;

import com.company.service.icbc.constant.IcbcConstants;
import com.company.service.icbc.util.IcbcSignatureUtil;
import com.company.service.icbc.util.WebUtils;
import com.company.service.icbc.util.IcbcEncryptUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

public class DefaultIcbcClient {
    
    private static final Logger logger = LoggerFactory.getLogger(DefaultIcbcClient.class);
    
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
     * PHP: execute($request, $msgId, $appAuthToken)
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
        
        // 解析响应
        Map<String, Object> respMap = parseJsonResponse(respStr);
        String respBizContentStr = toJsonString(respMap.get(IcbcConstants.RESPONSE_BIZ_CONTENT));
        String sign = (String) respMap.get(IcbcConstants.SIGN);
        
        // 验证签名
        boolean passed = IcbcSignatureUtil.verify(
            respBizContentStr, 
            IcbcConstants.SIGN_TYPE_RSA, 
            icbcPublicKey, 
            charset, 
            sign, 
            ""
        );
        
        if (!passed) {
            throw new Exception("ICBC sign verify not passed!");
        }
        
        // 解密（如果需要）
        Boolean isNeedEncrypt = (Boolean) request.get("isNeedEncrypt");
        if (isNeedEncrypt != null && isNeedEncrypt) {
            respBizContentStr = IcbcEncryptUtil.decryptContent(
                respBizContentStr.substring(1, respBizContentStr.length() - 1),
                encryptType,
                encryptKey,
                charset
            );
        }
        
        return respBizContentStr;
    }
    
    /**
     * 准备请求参数
     * PHP: prepareParams($request, $msgId, $appAuthToken)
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
                   LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
        
        // 处理业务内容
        Boolean isNeedEncrypt = (Boolean) request.get("isNeedEncrypt");
        if (isNeedEncrypt != null && isNeedEncrypt) {
            if (bizContentStr != null) {
                params.put(IcbcConstants.ENCRYPT_TYPE, encryptType);
                params.put(IcbcConstants.BIZ_CONTENT_KEY, 
                           IcbcEncryptUtil.encryptContent(bizContentStr, encryptType, encryptKey, charset));
            }
        } else {
            params.put(IcbcConstants.BIZ_CONTENT_KEY, bizContentStr);
        }
        
        // 生成签名
        String strToSign = WebUtils.buildOrderedSignStr(path, params);
        String signedStr = IcbcSignatureUtil.sign(strToSign, signType, privateKey, charset, password);
        params.put(IcbcConstants.SIGN, signedStr);
        
        return params;
    }
    
    private String extractPath(String url) {
        try {
            java.net.URL urlObj = new java.net.URL(url);
            return urlObj.getPath();
        } catch (Exception e) {
            return "";
        }
    }
    
    private String toJsonString(Object obj) {
        ObjectMapper mapper = new ObjectMapper();
        try {
            return mapper.writeValueAsString(obj);
        } catch (Exception e) {
            logger.error("Failed to convert to JSON", e);
            return "";
        }
    }
    
    private Map<String, Object> parseJsonResponse(String json) {
        ObjectMapper mapper = new ObjectMapper();
        try {
            return mapper.readValue(json, new TypeReference<Map<String, Object>>() {});
        } catch (Exception e) {
            logger.error("Failed to parse JSON response", e);
            return new HashMap<>();
        }
    }
}
```

### 4.3 IcbcConstants.java (常量类)

**PHP 原文件**: `app/Services/ICBC/Lib/IcbcConstants.php`

**Java 实现**:

```java
package com.company.service.icbc.constant;

public class IcbcConstants {
    
    public static final String SIGN_TYPE = "sign_type";
    public static final String SIGN_TYPE_RSA = "RSA";
    public static final String SIGN_TYPE_RSA2 = "RSA2";
    public static final String SIGN_TYPE_SM2 = "SM2";
    public static final String SIGN_TYPE_CA = "CA";
    
    public static final String SIGN_SHA1RSA_ALGORITHMS = "SHA1WithRSA";
    public static final String SIGN_SHA256RSA_ALGORITHMS = "SHA256WithRSA";
    
    public static final String ENCRYPT_TYPE_AES = "AES";
    
    public static final String APP_ID = "app_id";
    public static final String FORMAT = "format";
    public static final String TIMESTAMP = "timestamp";
    public static final String SIGN = "sign";
    public static final String APP_AUTH_TOKEN = "app_auth_token";
    public static final String CHARSET = "charset";
    public static final String NOTIFY_URL = "notify_url";
    public static final String RETURN_URL = "return_url";
    public static final String ENCRYPT_TYPE = "encrypt_type";
    public static final String BIZ_CONTENT_KEY = "biz_content";
    
    public static final String DATE_TIME_FORMAT = "yyyy-MM-dd HH:mm:ss";
    public static final String DATE_TIMEZONE = "GMT+8";
    
    public static final String CHARSET_UTF8 = "UTF-8";
    public static final String CHARSET_GBK = "GBK";
    
    public static final String FORMAT_JSON = "json";
    public static final String FORMAT_XML = "xml";
    
    public static final String CA = "ca";
    public static final String PASSWORD = "password";
    public static final String RESPONSE_BIZ_CONTENT = "response_biz_content";
    public static final String MSG_ID = "msg_id";
    public static final String VERSION_HEADER_NAME = "APIGW-VERSION";
}
```

### 4.4 IcbcSignatureUtil.java (签名工具类)

**PHP 原文件**: `app/Services/ICBC/Lib/IcbcSignature.php`

**Java 实现要点**:

```java
package com.company.service.icbc.util;

import com.company.service.icbc.constant.IcbcConstants;
import org.bouncycastle.jce.provider.BouncyCastleProvider;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.security.*;
import java.security.spec.PKCS8EncodedKeySpec;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;

public class IcbcSignatureUtil {
    
    private static final Logger logger = LoggerFactory.getLogger(IcbcSignatureUtil.class);
    
    static {
        Security.addProvider(new BouncyCastleProvider());
    }
    
    /**
     * 签名
     * PHP: sign($strToSign, $signType, $privateKey, $charset, $password)
     */
    public static String sign(String strToSign, String signType, String privateKey, 
                             String charset, String password) throws Exception {
        if (IcbcConstants.SIGN_TYPE_CA.equals(signType)) {
            return IcbcCaUtil.sign(strToSign, privateKey, password);
        } else if (IcbcConstants.SIGN_TYPE_RSA.equals(signType)) {
            return RSAUtil.sign(strToSign, privateKey, IcbcConstants.SIGN_SHA1RSA_ALGORITHMS);
        } else if (IcbcConstants.SIGN_TYPE_RSA2.equals(signType)) {
            return RSAUtil.sign(strToSign, privateKey, IcbcConstants.SIGN_SHA256RSA_ALGORITHMS);
        } else {
            throw new Exception("Only support CA/RSA signature!");
        }
    }
    
    /**
     * 验签
     * PHP: verify($strToSign, $signType, $publicKey, $charset, $signedStr, $password)
     */
    public static boolean verify(String strToSign, String signType, String publicKey, 
                                String charset, String signedStr, String password) throws Exception {
        if (IcbcConstants.SIGN_TYPE_CA.equals(signType)) {
            return IcbcCaUtil.verify(strToSign, publicKey, password);
        } else if (IcbcConstants.SIGN_TYPE_RSA.equals(signType)) {
            return RSAUtil.verify(strToSign, signedStr, publicKey, IcbcConstants.SIGN_SHA1RSA_ALGORITHMS);
        } else if (IcbcConstants.SIGN_TYPE_RSA2.equals(signType)) {
            return RSAUtil.verify(strToSign, signedStr, publicKey, IcbcConstants.SIGN_SHA256RSA_ALGORITHMS);
        } else {
            throw new Exception("Only support CA or RSA signature verify!");
        }
    }
}
```

### 4.5 RSAUtil.java (RSA 工具类)

**PHP 原文件**: `app/Services/ICBC/Lib/RSA.php`

**Java 实现**:

```java
package com.company.service.icbc.util;

import com.company.service.icbc.constant.IcbcConstants;
import org.bouncycastle.jce.provider.BouncyCastleProvider;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.security.*;
import java.security.spec.PKCS8EncodedKeySpec;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;

public class RSAUtil {
    
    private static final Logger logger = LoggerFactory.getLogger(RSAUtil.class);
    
    static {
        Security.addProvider(new BouncyCastleProvider());
    }
    
    /**
     * RSA 签名
     * PHP: sign($content, $privateKey, $algorithm)
     */
    public static String sign(String content, String privateKey, String algorithm) throws Exception {
        try {
            // 格式化私钥
            String formattedKey = formatPrivateKey(privateKey);
            
            // 解析私钥
            byte[] keyBytes = Base64.getDecoder().decode(formattedKey);
            PKCS8EncodedKeySpec keySpec = new PKCS8EncodedKeySpec(keyBytes);
            KeyFactory keyFactory = KeyFactory.getInstance("RSA");
            PrivateKey pk = keyFactory.generatePrivate(keySpec);
            
            // 签名
            Signature signature = Signature.getInstance(
                IcbcConstants.SIGN_SHA1RSA_ALGORITHMS.equals(algorithm) ? "SHA1withRSA" : "SHA256withRSA"
            );
            signature.initSign(pk);
            signature.update(content.getBytes("UTF-8"));
            byte[] signedBytes = signature.sign();
            
            return Base64.getEncoder().encodeToString(signedBytes);
        } catch (Exception e) {
            logger.error("RSA sign failed", e);
            throw new Exception("RSA sign failed: " + e.getMessage());
        }
    }
    
    /**
     * RSA 验签
     * PHP: verify($content, $signature, $publicKey, $algorithm)
     */
    public static boolean verify(String content, String signature, String publicKey, String algorithm) throws Exception {
        try {
            // 格式化公钥
            String formattedKey = formatPublicKey(publicKey);
            
            // 解析公钥
            byte[] keyBytes = Base64.getDecoder().decode(formattedKey);
            X509EncodedKeySpec keySpec = new X509EncodedKeySpec(keyBytes);
            KeyFactory keyFactory = KeyFactory.getInstance("RSA");
            PublicKey pk = keyFactory.generatePublic(keySpec);
            
            // 验签
            Signature sig = Signature.getInstance(
                IcbcConstants.SIGN_SHA1RSA_ALGORITHMS.equals(algorithm) ? "SHA1withRSA" : "SHA256withRSA"
            );
            sig.initVerify(pk);
            sig.update(content.getBytes("UTF-8"));
            byte[] signatureBytes = Base64.getDecoder().decode(signature);
            
            return sig.verify(signatureBytes);
        } catch (Exception e) {
            logger.error("RSA verify failed", e);
            return false;
        }
    }
    
    private static String formatPrivateKey(String privateKey) {
        // 移除 BEGIN/END 标记和换行符
        return privateKey.replace("-----BEGIN PRIVATE KEY-----", "")
                        .replace("-----END PRIVATE KEY-----", "")
                        .replaceAll("\\s", "");
    }
    
    private static String formatPublicKey(String publicKey) {
        // 移除 BEGIN/END 标记和换行符
        return publicKey.replace("-----BEGIN PUBLIC KEY-----", "")
                       .replace("-----END PUBLIC KEY-----", "")
                       .replaceAll("\\s", "");
    }
}
```

### 4.6 WebUtils.java (HTTP 工具类)

**PHP 原文件**: `app/Services/ICBC/Lib/WebUtils.php`

**Java 实现要点**:

```java
package com.company.service.icbc.util;

import com.company.service.icbc.constant.IcbcConstants;
import okhttp3.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.TimeUnit;

public class WebUtils {
    
    private static final Logger logger = LoggerFactory.getLogger(WebUtils.class);
    private static final String VERSION = "v2_20170324";
    private static final OkHttpClient httpClient = new OkHttpClient.Builder()
            .connectTimeout(8, TimeUnit.SECONDS)
            .readTimeout(30, TimeUnit.SECONDS)
            .build();
    
    /**
     * GET 请求
     * PHP: doGet($url, $params, $charset)
     */
    public static String doGet(String url, Map<String, String> params, String charset) throws Exception {
        String getUrl = buildGetUrl(url, params, charset);
        
        Request request = new Request.Builder()
                .url(getUrl)
                .addHeader(IcbcConstants.VERSION_HEADER_NAME, VERSION)
                .get()
                .build();
        
        try (Response response = httpClient.newCall(request).execute()) {
            if (!response.isSuccessful()) {
                throw new Exception("Response status code is not valid. Status code: " + response.code());
            }
            return response.body().string();
        } catch (IOException e) {
            logger.error("GET request failed", e);
            throw new Exception("GET request failed: " + e.getMessage());
        }
    }
    
    /**
     * POST 请求
     * PHP: doPost($url, $params, $charset)
     */
    public static String doPost(String url, Map<String, String> params, String charset) throws Exception {
        FormBody.Builder formBuilder = new FormBody.Builder();
        for (Map.Entry<String, String> entry : params.entrySet()) {
            formBuilder.add(entry.getKey(), entry.getValue());
        }
        
        Request request = new Request.Builder()
                .url(url)
                .addHeader(IcbcConstants.VERSION_HEADER_NAME, VERSION)
                .post(formBuilder.build())
                .build();
        
        try (Response response = httpClient.newCall(request).execute()) {
            if (!response.isSuccessful()) {
                throw new Exception("Response status code is not valid. Status code: " + response.code());
            }
            return response.body().string();
        } catch (IOException e) {
            logger.error("POST request failed", e);
            throw new Exception("POST request failed: " + e.getMessage());
        }
    }
    
    /**
     * 构建 GET URL
     * PHP: buildGetUrl($strUrl, $params, $charset)
     */
    public static String buildGetUrl(String strUrl, Map<String, String> params, String charset) {
        if (params == null || params.isEmpty()) {
            return strUrl;
        }
        
        StringBuilder urlBuilder = new StringBuilder(strUrl);
        if (!strUrl.endsWith("?")) {
            urlBuilder.append("?");
        }
        
        boolean first = true;
        for (Map.Entry<String, String> entry : params.entrySet()) {
            if (!first) {
                urlBuilder.append("&");
            }
            first = false;
            try {
                urlBuilder.append(URLEncoder.encode(entry.getKey(), charset))
                         .append("=")
                         .append(URLEncoder.encode(entry.getValue(), charset));
            } catch (Exception e) {
                logger.error("URL encoding failed", e);
            }
        }
        
        return urlBuilder.toString();
    }
    
    /**
     * 构建有序签名字符串
     * PHP: buildOrderedSignStr($path, $params)
     */
    public static String buildOrderedSignStr(String path, Map<String, String> params) {
        TreeMap<String, String> sortedParams = new TreeMap<>(params);
        StringBuilder signStr = new StringBuilder(path).append("?");
        
        boolean hasParam = false;
        for (Map.Entry<String, String> entry : sortedParams.entrySet()) {
            String key = entry.getKey();
            String value = entry.getValue();
            
            if (key != null && !key.isEmpty() && value != null && !value.isEmpty()) {
                if (hasParam) {
                    signStr.append("&");
                } else {
                    hasParam = true;
                }
                signStr.append(key).append("=").append(value);
            }
        }
        
        return signStr.toString();
    }
}
```

### 4.7 IcbcEncryptUtil.java (加密工具类)

**PHP 原文件**: `app/Services/ICBC/Lib/IcbcEncrypt.php`

**Java 实现**:

```java
package com.company.service.icbc.util;

import com.company.service.icbc.constant.IcbcConstants;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import javax.crypto.Cipher;
import javax.crypto.spec.SecretKeySpec;
import java.util.Base64;

public class IcbcEncryptUtil {
    
    private static final Logger logger = LoggerFactory.getLogger(IcbcEncryptUtil.class);
    
    /**
     * 加密内容
     * PHP: encryptContent($content, $encryptType, $encryptKey, $charset)
     */
    public static String encryptContent(String content, String encryptType, 
                                        String encryptKey, String charset) throws Exception {
        if (IcbcConstants.ENCRYPT_TYPE_AES.equals(encryptType)) {
            byte[] keyBytes = Base64.getDecoder().decode(encryptKey);
            return AESUtil.aesEncrypt(content, keyBytes);
        } else {
            throw new Exception("Only support AES encrypt!");
        }
    }
    
    /**
     * 解密内容
     * PHP: decryptContent($encryptedContent, $encryptType, $encryptKey, $charset)
     */
    public static String decryptContent(String encryptedContent, String encryptType, 
                                       String encryptKey, String charset) throws Exception {
        if (IcbcConstants.ENCRYPT_TYPE_AES.equals(encryptType)) {
            byte[] keyBytes = Base64.getDecoder().decode(encryptKey);
            return AESUtil.aesDecrypt(encryptedContent, keyBytes);
        } else {
            throw new Exception("Only support AES decrypt!");
        }
    }
}
```

## 五、配置迁移

### 5.1 PHP 配置文件 (config/icbc.php)

```php
return [
    'app_id'      => '11000000000000050221',
    'mer_id'      => '201314010906',
    'oper_id'     => '',
    'description' => '陈玮伦国际咨询（广东）有限公司'
];
```

### 5.2 Java 配置文件 (application.yml)

```yaml
icbc:
  app-id: 11000000000000050221
  mer-id: 201314010906
  oper-id: ''
  description: 陈玮伦国际咨询（广东）有限公司
  private-key-path: classpath:icbc/yourname.pri
  public-key-path: classpath:icbc/public_cna_pro.pem
  sign-type: RSA2
  charset: UTF-8
  format: json
```

### 5.3 配置类 (IcbcProperties.java)

```java
package com.company.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "icbc")
public class IcbcProperties {
    private String appId;
    private String merId;
    private String operId;
    private String description;
    private String privateKeyPath;
    private String publicKeyPath;
    private String signType;
    private String charset;
    private String format;
    
    // Getters and Setters
    // ...
}
```

## 六、数据库模型迁移

### 6.1 PHP Model (IcbcOrderModel.php)

```php
class IcbcOrderModel extends Model
{
    protected $table = 'cna_icbc_orders';
    protected $guarded = [];
}
```

### 6.2 Java Entity (IcbcOrder.java)

```java
package com.company.entity;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "cna_icbc_orders")
public class IcbcOrder {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "mer_id")
    private String merId;
    
    @Column(name = "app_id")
    private String appId;
    
    @Column(name = "user_id")
    private Long userId;
    
    @Column(name = "out_trade_no")
    private String outTradeNo;
    
    @Column(name = "order_id")
    private String orderId;
    
    @Column(name = "total_amt")
    private Long totalAmt;
    
    @Column(name = "pay_status")
    private Integer payStatus;
    
    @Column(name = "pay_time")
    private LocalDateTime payTime;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    // Getters and Setters
    // ...
}
```

### 6.3 Repository (IcbcOrderRepository.java)

```java
package com.company.repository;

import com.company.entity.IcbcOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface IcbcOrderRepository extends JpaRepository<IcbcOrder, Long> {
    Optional<IcbcOrder> findByOutTradeNo(String outTradeNo);
}
```

## 七、API 接口迁移

### 7.1 PHP Controller → Java Controller

**PHP**: `app/Http/Controllers/Api/v1/ICBC/ICBCController.php`

**Java**: `com.company.controller.IcbcController.java`

```java
package com.company.controller;

import com.company.service.icbc.IcbcService;
import com.company.entity.IcbcOrder;
import com.company.repository.IcbcOrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/icbc")
public class IcbcController {
    
    @Autowired
    private IcbcService icbcService;
    
    @Autowired
    private IcbcOrderRepository icbcOrderRepository;
    
    /**
     * 生成支付二维码
     * PHP: registerPayQRCode()
     */
    @PostMapping("/native")
    public ResponseEntity<Map<String, Object>> registerPayQRCode(
            @RequestParam String token,
            HttpServletRequest request) {
        // JWT 验证逻辑
        // ...
        
        Long userId = getUserIdFromToken(token);
        Long total = Long.parseLong(System.getenv("WECHAT_FEE")) * 100;
        String outTradeNo = icbcService.generateOutTradeNo(userId, "");
        
        String domain = request.getScheme() + "://" + request.getServerName();
        String notifyUrl = domain + "/api/v1/icbc/notify";
        
        Map<String, Object> result = icbcService.generatePayQRcode(
            outTradeNo, total, notifyUrl, request
        );
        
        if (result != null) {
            // 创建订单
            IcbcOrder order = new IcbcOrder();
            order.setMerId(icbcService.getMerId());
            order.setAppId(icbcService.getAppId());
            order.setUserId(userId);
            order.setOutTradeNo(outTradeNo);
            order.setTotalAmt(total);
            // ... 设置其他字段
            icbcOrderRepository.save(order);
            
            // 生成二维码图片
            // ...
            
            Map<String, Object> response = new HashMap<>();
            response.put("qrcode", qrcodeImageBase64);
            return ResponseEntity.ok(response);
        }
        
        return ResponseEntity.badRequest().build();
    }
    
    /**
     * 支付回调
     * PHP: notify()
     */
    @PostMapping("/notify")
    public ResponseEntity<String> notify(HttpServletRequest request) {
        // 读取请求体
        String queryString = readRequestBody(request);
        
        // 解析参数
        Map<String, String> params = parseQueryString(queryString);
        String bizContent = params.get("biz_content");
        
        // 解析 JSON
        Map<String, Object> responseBizContent = parseJson(bizContent);
        
        if (responseBizContent != null && 
            Integer.parseInt(responseBizContent.get("return_code").toString()) == 0) {
            // 处理支付成功逻辑
            // ...
            return ResponseEntity.ok("success");
        }
        
        return ResponseEntity.ok("fail");
    }
    
    // 辅助方法
    // ...
}
```

## 八、关键实现细节

### 8.1 日期时间处理

**PHP**:
```php
date('Ymd')        // 20231201
date('His')        // 143025
date('Y-m-d H:i:s') // 2023-12-01 14:30:25
```

**Java**:
```java
LocalDateTime now = LocalDateTime.now();
now.format(DateTimeFormatter.ofPattern("yyyyMMdd"))      // 20231201
now.format(DateTimeFormatter.ofPattern("HHmmss"))        // 143025
now.format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")) // 2023-12-01 14:30:25
```

### 8.2 JSON 处理

**PHP**:
```php
json_encode($array)
json_decode($json, true)
```

**Java**:
```java
ObjectMapper mapper = new ObjectMapper();
String json = mapper.writeValueAsString(object);
Map<String, Object> map = mapper.readValue(json, new TypeReference<Map<String, Object>>() {});
```

### 8.3 随机数生成

**PHP**:
```php
random_bytes($length)
random_int(100000, 999999)
```

**Java**:
```java
SecureRandom random = new SecureRandom();
byte[] bytes = new byte[length];
random.nextBytes(bytes);
int randomInt = 100000 + random.nextInt(900000);
```

### 8.4 文件读取

**PHP**:
```php
file_get_contents($path)
file_exists($path)
```

**Java**:
```java
Files.readAllBytes(Paths.get(path))
Files.exists(Paths.get(path))
// 或使用 ResourceLoader
resourceLoader.getResource("classpath:icbc/yourname.pri").getFile()
```

### 8.5 HTTP 请求

**PHP** (cURL):
```php
curl_init()
curl_setopt()
curl_exec()
```

**Java** (OkHttp 或 RestTemplate):
```java
OkHttpClient client = new OkHttpClient();
Request request = new Request.Builder().url(url).build();
Response response = client.newCall(request).execute();
```

## 九、注意事项

1. **密钥文件路径**: Java 中使用 `classpath:` 前缀访问资源文件，确保密钥文件放在 `src/main/resources/icbc/` 目录下

2. **字符编码**: 确保所有字符串操作使用 UTF-8 编码

3. **时区设置**: Java 中使用 `GMT+8` 时区，与 PHP 的 `Etc/GMT+8` 对应

4. **金额处理**: PHP 中使用 `bcmul($reject_amt, 100)` 处理金额，Java 中直接使用 `Long.parseLong(rejectAmt) * 100`

5. **异常处理**: Java 中需要显式处理异常，建议使用统一的异常处理机制

6. **日志记录**: 使用 SLF4J + Logback 替代 Laravel 的 Log Facade

7. **配置管理**: 使用 Spring Boot 的 `@ConfigurationProperties` 管理配置

8. **依赖注入**: 使用 Spring 的 `@Autowired` 或构造函数注入替代 PHP 的静态方法调用

## 十、测试建议

1. **单元测试**: 为每个工具类编写单元测试
2. **集成测试**: 测试与 ICBC API 的集成
3. **签名验证**: 确保 RSA 签名和验签逻辑正确
4. **金额精度**: 验证金额计算和转换的准确性
5. **异常场景**: 测试各种异常情况的处理

## 十一、迁移检查清单

- [ ] 所有 PHP 类已转换为 Java 类
- [ ] 配置文件已迁移到 application.yml
- [ ] 数据库模型已转换为 JPA Entity
- [ ] API 接口已迁移到 Spring Controller
- [ ] 密钥文件已放置在正确位置
- [ ] 依赖项已添加到 pom.xml
- [ ] 日志记录已配置
- [ ] 异常处理已实现
- [ ] 单元测试已编写
- [ ] 集成测试已通过

## 十二、参考资源

- Spring Boot 官方文档: https://spring.io/projects/spring-boot
- BouncyCastle 加密库: https://www.bouncycastle.org/
- OkHttp 文档: https://square.github.io/okhttp/
- Jackson JSON 处理: https://github.com/FasterXML/jackson

