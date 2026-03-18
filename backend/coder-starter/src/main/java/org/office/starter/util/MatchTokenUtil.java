package org.office.starter.util;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;

/**
 * 匹配Token工具类
 * 用于生成和验证邮件链接中的token
 */
@Component
public class MatchTokenUtil {
    
    private static final Logger logger = LoggerFactory.getLogger(MatchTokenUtil.class);
    
    // Token密钥（实际应该从配置文件读取）
    private static final String SECRET_KEY = "WCU_MATCH_TOKEN_SECRET_KEY_2024";
    
    // Token有效期（7天，单位：秒）
    private static final long TOKEN_EXPIRY_SECONDS = 7 * 24 * 60 * 60;
    
    /**
     * 生成匹配token
     * @param matchId 匹配ID
     * @param teacherInfoId 讲师信息ID
     * @return token字符串
     */
    public String generateToken(Long matchId, Integer teacherInfoId) {
        try {
            // 计算过期时间
            long expiryTime = Instant.now().getEpochSecond() + TOKEN_EXPIRY_SECONDS;
            
            // 构建payload: matchId|teacherInfoId|expiryTime
            String payload = matchId + "|" + teacherInfoId + "|" + expiryTime;
            
            // 使用HMAC-SHA256签名
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKeySpec = new SecretKeySpec(
                    SECRET_KEY.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(secretKeySpec);
            byte[] signature = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
            
            // 组合payload和签名
            String token = payload + "|" + Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(signature);
            
            return token;
        } catch (Exception e) {
            logger.error("生成匹配token失败: matchId={}, teacherInfoId={}", matchId, teacherInfoId, e);
            throw new RuntimeException("生成token失败", e);
        }
    }
    
    /**
     * 验证并解析token
     * @param token token字符串
     * @return TokenInfo对象，包含matchId和teacherInfoId，如果验证失败返回null
     */
    public TokenInfo verifyToken(String token) {
        try {
            if (token == null || token.trim().isEmpty()) {
                return null;
            }
            
            // 分割token
            String[] parts = token.split("\\|");
            if (parts.length != 4) {
                logger.warn("Token格式错误: parts.length={}", parts.length);
                return null;
            }
            
            Long matchId = Long.parseLong(parts[0]);
            Integer teacherInfoId = Integer.parseInt(parts[1]);
            long expiryTime = Long.parseLong(parts[2]);
            String signature = parts[3];
            
            // 检查是否过期
            long currentTime = Instant.now().getEpochSecond();
            if (currentTime > expiryTime) {
                logger.warn("Token已过期: matchId={}, expiryTime={}, currentTime={}", 
                        matchId, expiryTime, currentTime);
                return null;
            }
            
            // 验证签名
            String payload = matchId + "|" + teacherInfoId + "|" + expiryTime;
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKeySpec = new SecretKeySpec(
                    SECRET_KEY.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(secretKeySpec);
            byte[] expectedSignature = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
            String expectedSignatureStr = Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(expectedSignature);
            
            // 使用MessageDigest比较签名（防止时序攻击）
            if (!MessageDigest.isEqual(
                    signature.getBytes(StandardCharsets.UTF_8),
                    expectedSignatureStr.getBytes(StandardCharsets.UTF_8))) {
                logger.warn("Token签名验证失败: matchId={}", matchId);
                return null;
            }
            
            return new TokenInfo(matchId, teacherInfoId);
        } catch (Exception e) {
            logger.error("验证token失败: token={}", token, e);
            return null;
        }
    }
    
    /**
     * Token信息类
     */
    public static class TokenInfo {
        private final Long matchId;
        private final Integer teacherInfoId;
        
        public TokenInfo(Long matchId, Integer teacherInfoId) {
            this.matchId = matchId;
            this.teacherInfoId = teacherInfoId;
        }
        
        public Long getMatchId() {
            return matchId;
        }
        
        public Integer getTeacherInfoId() {
            return teacherInfoId;
        }
    }
}
