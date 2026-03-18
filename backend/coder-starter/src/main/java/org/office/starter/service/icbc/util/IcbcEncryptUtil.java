package org.office.starter.service.icbc.util;

import org.office.starter.service.icbc.constant.IcbcConstants;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.Base64;

/**
 * ICBC 加密工具类
 * 用于加密和解密业务内容
 * 
 * @author system
 * @date 2025-01
 */
public class IcbcEncryptUtil {
    
    private static final Logger logger = LoggerFactory.getLogger(IcbcEncryptUtil.class);
    
    /**
     * 加密内容
     * 
     * @param content 待加密内容
     * @param encryptType 加密类型（目前仅支持 AES）
     * @param encryptKey Base64编码的加密密钥
     * @param charset 字符集
     * @return Base64编码的加密结果
     * @throws Exception 加密失败时抛出异常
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
     * 
     * @param encryptedContent Base64编码的加密内容
     * @param encryptType 加密类型（目前仅支持 AES）
     * @param encryptKey Base64编码的加密密钥
     * @param charset 字符集
     * @return 解密后的原始内容
     * @throws Exception 解密失败时抛出异常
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

