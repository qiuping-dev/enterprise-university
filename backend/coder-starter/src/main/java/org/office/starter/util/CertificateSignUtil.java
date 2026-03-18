package org.office.starter.util;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Base64;

/**
 * 证书签名工具类
 * 使用HMAC-SHA256对证书核心字段进行签名和验证，防止证书内容被篡改
 *
 * 参考 MatchTokenUtil 实现模式
 */
@Component
public class CertificateSignUtil {

    private static final Logger logger = LoggerFactory.getLogger(CertificateSignUtil.class);

    @Value("${certificate.hmac-secret:WCU_CERTIFICATE_HMAC_SECRET_2026}")
    private String secretKey;

    /**
     * 生成证书签名
     *
     * @param certificateNumber 证书编号
     * @param holderName        持证人姓名
     * @param courseName        课程名称
     * @param issuedAt          颁发时间
     * @return Base64Url编码的HMAC-SHA256签名
     */
    public String sign(String certificateNumber, String holderName,
                       String courseName, LocalDateTime issuedAt) {
        try {
            String payload = certificateNumber + "|" + holderName + "|" + courseName
                    + "|" + issuedAt.toEpochSecond(ZoneOffset.UTC);

            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec keySpec = new SecretKeySpec(
                    secretKey.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(keySpec);
            byte[] signature = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));

            return Base64.getUrlEncoder().withoutPadding().encodeToString(signature);
        } catch (Exception e) {
            logger.error("生成证书签名失败: certificateNumber={}", certificateNumber, e);
            throw new RuntimeException("生成证书签名失败", e);
        }
    }

    /**
     * 验证证书签名
     * 使用 MessageDigest.isEqual() 进行时间安全的比较，防止时序攻击
     *
     * @param existingSignature 存储的签名
     * @param certificateNumber 证书编号
     * @param holderName        持证人姓名
     * @param courseName        课程名称
     * @param issuedAt          颁发时间
     * @return 签名是否有效
     */
    public boolean verify(String existingSignature, String certificateNumber,
                          String holderName, String courseName, LocalDateTime issuedAt) {
        try {
            String expectedSignature = sign(certificateNumber, holderName, courseName, issuedAt);
            return MessageDigest.isEqual(
                    existingSignature.getBytes(StandardCharsets.UTF_8),
                    expectedSignature.getBytes(StandardCharsets.UTF_8));
        } catch (Exception e) {
            logger.error("验证证书签名失败: certificateNumber={}", certificateNumber, e);
            return false;
        }
    }
}
