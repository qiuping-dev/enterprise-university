package org.office.starter.service.icbc.util;

import org.office.starter.service.icbc.constant.IcbcConstants;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * ICBC 签名工具类
 * 用于签名和验签
 * 
 * @author system
 * @date 2025-01
 */
public class IcbcSignatureUtil {
    
    private static final Logger logger = LoggerFactory.getLogger(IcbcSignatureUtil.class);
    
    /**
     * 签名
     * 
     * @param strToSign 待签名字符串
     * @param signType 签名类型（RSA、RSA2、CA）
     * @param privateKey 私钥
     * @param charset 字符集
     * @param password 密码（CA签名时需要）
     * @return Base64编码的签名结果
     * @throws Exception 签名失败时抛出异常
     */
    public static String sign(String strToSign, String signType, String privateKey, 
                             String charset, String password) throws Exception {
        if (IcbcConstants.SIGN_TYPE_CA.equals(signType)) {
            // CA签名暂未实现，可根据需要添加
            throw new Exception("CA signature not implemented yet");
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
     * 
     * @param strToSign 原始字符串
     * @param signType 签名类型（RSA、RSA2、CA）
     * @param publicKey 公钥
     * @param charset 字符集
     * @param signedStr Base64编码的签名
     * @param password 密码（CA验签时需要）
     * @return 验签是否通过
     * @throws Exception 验签失败时抛出异常
     */
    public static boolean verify(String strToSign, String signType, String publicKey, 
                                String charset, String signedStr, String password) throws Exception {
        if (IcbcConstants.SIGN_TYPE_CA.equals(signType)) {
            // CA验签暂未实现，可根据需要添加
            throw new Exception("CA signature verify not implemented yet");
        } else if (IcbcConstants.SIGN_TYPE_RSA.equals(signType)) {
            return RSAUtil.verify(strToSign, signedStr, publicKey, IcbcConstants.SIGN_SHA1RSA_ALGORITHMS);
        } else if (IcbcConstants.SIGN_TYPE_RSA2.equals(signType)) {
            return RSAUtil.verify(strToSign, signedStr, publicKey, IcbcConstants.SIGN_SHA256RSA_ALGORITHMS);
        } else {
            throw new Exception("Only support CA or RSA signature verify!");
        }
    }
}

