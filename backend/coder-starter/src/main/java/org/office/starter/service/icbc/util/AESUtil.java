package org.office.starter.service.icbc.util;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import javax.crypto.Cipher;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.Base64;

/**
 * AES 加密工具类
 * 用于 AES 加密和解密
 * 
 * @author system
 * @date 2025-01
 */
public class AESUtil {
    
    private static final Logger logger = LoggerFactory.getLogger(AESUtil.class);
    private static final String ALGORITHM = "AES";
    private static final String TRANSFORMATION = "AES/ECB/PKCS5Padding";
    
    /**
     * AES 加密
     * 
     * @param content 待加密内容
     * @param keyBytes 密钥字节数组
     * @return Base64编码的加密结果
     * @throws Exception 加密失败时抛出异常
     */
    public static String aesEncrypt(String content, byte[] keyBytes) throws Exception {
        try {
            SecretKeySpec secretKey = new SecretKeySpec(keyBytes, ALGORITHM);
            Cipher cipher = Cipher.getInstance(TRANSFORMATION);
            cipher.init(Cipher.ENCRYPT_MODE, secretKey);
            byte[] encrypted = cipher.doFinal(content.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(encrypted);
        } catch (Exception e) {
            logger.error("AES encrypt failed", e);
            throw new Exception("AES encrypt failed: " + e.getMessage());
        }
    }
    
    /**
     * AES 解密
     * 
     * @param encryptedContent Base64编码的加密内容
     * @param keyBytes 密钥字节数组
     * @return 解密后的原始内容
     * @throws Exception 解密失败时抛出异常
     */
    public static String aesDecrypt(String encryptedContent, byte[] keyBytes) throws Exception {
        try {
            SecretKeySpec secretKey = new SecretKeySpec(keyBytes, ALGORITHM);
            Cipher cipher = Cipher.getInstance(TRANSFORMATION);
            cipher.init(Cipher.DECRYPT_MODE, secretKey);
            byte[] decrypted = cipher.doFinal(Base64.getDecoder().decode(encryptedContent));
            return new String(decrypted, StandardCharsets.UTF_8);
        } catch (Exception e) {
            logger.error("AES decrypt failed", e);
            throw new Exception("AES decrypt failed: " + e.getMessage());
        }
    }
}

