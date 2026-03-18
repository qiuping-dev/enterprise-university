package org.office.starter.service.icbc.util;

import org.bouncycastle.jce.provider.BouncyCastleProvider;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.security.*;
import java.security.spec.PKCS8EncodedKeySpec;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;

/**
 * RSA 工具类
 * 用于 RSA 签名和验签
 * 
 * @author system
 * @date 2025-01
 */
public class RSAUtil {
    
    private static final Logger logger = LoggerFactory.getLogger(RSAUtil.class);
    
    static {
        Security.addProvider(new BouncyCastleProvider());
    }
    
    /**
     * RSA 签名
     * 
     * @param content 待签名内容
     * @param privateKey 私钥
     * @param algorithm 签名算法（SHA1withRSA 或 SHA256withRSA）
     * @return Base64编码的签名结果
     * @throws Exception 签名失败时抛出异常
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
            String signAlgorithm = "SHA1withRSA".equals(algorithm) || "SHA1WithRSA".equals(algorithm) 
                ? "SHA1withRSA" : "SHA256withRSA";
            Signature signature = Signature.getInstance(signAlgorithm);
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
     * 
     * @param content 原始内容
     * @param signature Base64编码的签名
     * @param publicKey 公钥
     * @param algorithm 签名算法（SHA1withRSA 或 SHA256withRSA）
     * @return 验签是否通过
     */
    public static boolean verify(String content, String signature, String publicKey, String algorithm) {
        try {
            // 基础参数校验，避免 NPE（同时也避免误导性的“验签失败”日志）
            if (content == null) {
                logger.warn("RSA验签参数content为空，直接返回false");
                return false;
            }
            if (signature == null || signature.trim().isEmpty()) {
                logger.warn("RSA验签参数signature为空，直接返回false");
                return false;
            }
            if (publicKey == null || publicKey.trim().isEmpty()) {
                logger.warn("RSA验签参数publicKey为空，直接返回false");
                return false;
            }
            if (algorithm == null || algorithm.trim().isEmpty()) {
                // 兼容：未传算法时默认按 SHA256WithRSA 处理
                algorithm = "SHA256WithRSA";
            }

            // 注意：验签失败（result=false）不一定代表业务失败，很多场景上层会选择“业务成功则继续”。
            // 因此这里默认不使用 ERROR 级别刷屏；详细排查信息放到 DEBUG。
            if (logger.isDebugEnabled()) {
                logger.debug("=== RSA验证调试：开始RSA验证 ===");
                logger.debug("content长度: {}, signature长度: {}, publicKey长度: {}, algorithm: {}",
                    content.length(),
                    signature.length(),
                    publicKey.length(),
                    algorithm);
            }
            
            // 格式化公钥
            String formattedKey = formatPublicKey(publicKey);
            if (logger.isDebugEnabled()) {
                logger.debug("格式化后的公钥长度: {}", formattedKey.length());
                logger.debug("格式化后的公钥前50字符: {}", formattedKey.length() > 50 ? formattedKey.substring(0, 50) + "..." : formattedKey);
            }
            
            // 解析公钥
            byte[] keyBytes = Base64.getDecoder().decode(formattedKey);
            if (logger.isDebugEnabled()) {
                logger.debug("公钥Base64解码成功，keyBytes长度: {}", keyBytes.length);
            }
            
            X509EncodedKeySpec keySpec = new X509EncodedKeySpec(keyBytes);
            KeyFactory keyFactory = KeyFactory.getInstance("RSA");
            PublicKey pk = keyFactory.generatePublic(keySpec);
            if (logger.isDebugEnabled()) {
                logger.debug("公钥解析成功，PublicKey算法: {}, 格式: {}", pk.getAlgorithm(), pk.getFormat());
            }
            
            // 验签
            String signAlgorithm = "SHA1withRSA".equals(algorithm) || "SHA1WithRSA".equals(algorithm) 
                ? "SHA1withRSA" : "SHA256withRSA";
            if (logger.isDebugEnabled()) {
                logger.debug("使用的签名算法: {}", signAlgorithm);
            }
            
            Signature sig = Signature.getInstance(signAlgorithm);
            sig.initVerify(pk);
            
            byte[] contentBytes = content.getBytes("UTF-8");
            if (logger.isDebugEnabled()) {
                logger.debug("content字节数组长度: {}", contentBytes.length);
            }
            sig.update(contentBytes);
            
            byte[] signatureBytes;
            try {
                signatureBytes = Base64.getDecoder().decode(signature);
                if (logger.isDebugEnabled()) {
                    logger.debug("signature Base64解码成功，signatureBytes长度: {}", signatureBytes.length);
                }
            } catch (Exception e) {
                logger.error("signature Base64解码失败", e);
                logger.error("signature值: {}", signature);
                return false;
            }
            
            boolean result = sig.verify(signatureBytes);
            if (logger.isDebugEnabled()) {
                logger.debug("=== RSA验证调试：验证结果 ===");
                logger.debug("RSA验证结果: {}", result);
            }
            
            if (!result) {
                // 默认只给出简要 WARN，避免“验签失败但业务成功仍继续”时产生误报警。
                logger.warn("RSA验签未通过(result=false)，algorithm={}, signAlgorithm={}, contentLen={}, signatureLen={}, publicKeyLen={}。如需详细排查请打开DEBUG日志。",
                    algorithm, signAlgorithm,
                    content != null ? content.length() : 0,
                    signature != null ? signature.length() : 0,
                    publicKey != null ? publicKey.length() : 0);
                
                if (logger.isDebugEnabled()) {
                    logger.debug("RSA验证失败详情:");
                    logger.debug("  - content长度: {}", content.length());
                    logger.debug("  - content完整内容: {}", content);
                    logger.debug("  - content前200字符: {}", content.length() > 200 ? content.substring(0, 200) + "..." : content);
                    logger.debug("  - content后200字符: {}", content.length() > 200 ? content.substring(content.length() - 200) : content);
                    logger.debug("  - content字节数组长度: {}", contentBytes.length);
                    logger.debug("  - content字节数组(Hex前64字节): {}", bytesToHex(contentBytes));
                    logger.debug("  - signature长度: {}", signature.length());
                    logger.debug("  - signature完整内容: {}", signature);
                    logger.debug("  - signature前100字符: {}", signature.length() > 100 ? signature.substring(0, 100) + "..." : signature);
                    logger.debug("  - signatureBytes长度: {}", signatureBytes.length);
                    logger.debug("  - signatureBytes(Hex前64字节): {}", bytesToHex(signatureBytes));
                    logger.debug("  - algorithm: {}", algorithm);
                    logger.debug("  - signAlgorithm: {}", signAlgorithm);
                    logger.debug("  - publicKey长度: {}", publicKey.length());
                    logger.debug("  - formattedKey长度: {}", formattedKey.length());
                    logger.debug("  - keyBytes长度: {}", keyBytes.length);
                    logger.debug("  - PublicKey算法: {}, 格式: {}", pk.getAlgorithm(), pk.getFormat());
                
                    // 尝试用公钥重新编码content，看看是否能匹配
                    try {
                        java.security.MessageDigest md = java.security.MessageDigest.getInstance("SHA1");
                        byte[] contentHash = md.digest(contentBytes);
                        logger.debug("  - content的SHA1摘要(Hex): {}", bytesToHex(contentHash));
                    } catch (Exception e) {
                        logger.debug("  - 计算SHA1摘要失败", e);
                    }
                }
            }
            
            return result;
        } catch (Exception e) {
            logger.error("RSA verify failed", e);
            logger.error("RSA验证异常详情:");
            logger.error("  - 异常类型: {}", e.getClass().getName());
            logger.error("  - 异常消息: {}", e.getMessage());
            logger.error("  - content长度: {}", content != null ? content.length() : 0);
            logger.error("  - signature长度: {}", signature != null ? signature.length() : 0);
            logger.error("  - publicKey长度: {}", publicKey != null ? publicKey.length() : 0);
            logger.error("  - algorithm: {}", algorithm);
            return false;
        }
    }
    
    /**
     * 格式化私钥，移除 BEGIN/END 标记和换行符
     */
    private static String formatPrivateKey(String privateKey) {
        return privateKey.replace("-----BEGIN PRIVATE KEY-----", "")
                        .replace("-----END PRIVATE KEY-----", "")
                        .replaceAll("\\s", "");
    }
    
    /**
     * 格式化公钥，移除 BEGIN/END 标记和换行符
     */
    private static String formatPublicKey(String publicKey) {
        String formatted = publicKey.replace("-----BEGIN PUBLIC KEY-----", "")
                       .replace("-----END PUBLIC KEY-----", "")
                       .replace("-----BEGIN RSA PUBLIC KEY-----", "")
                       .replace("-----END RSA PUBLIC KEY-----", "")
                       .replaceAll("\\s", "");
        if (logger.isDebugEnabled()) {
            logger.debug("公钥格式化 - 原始长度: {}, 格式化后长度: {}", publicKey.length(), formatted.length());
        }
        return formatted;
    }
    
    /**
     * 字节数组转Hex字符串的工具方法（用于调试）
     */
    private static String bytesToHex(byte[] bytes) {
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

