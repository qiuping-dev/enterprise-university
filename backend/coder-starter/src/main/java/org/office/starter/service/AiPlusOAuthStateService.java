package org.office.starter.service;

import org.office.starter.config.AiPlusConfig;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 管理 OAuth2 登录的 state 与 PKCE verifier。
 *
 * state 格式：
 * - PKCE 启用（默认）：{randomPart}.{base64(app)}.{base64(redirectUrl)}.{base64(codeVerifier)}  4段
 * - PKCE 禁用（本地开发）：{randomPart}.{base64(app)}.{base64(redirectUrl)}  3段（兼容正式服务器）
 *
 * 公网和本地实例的 callback 都能从 state 本身解析出 redirectUrl，
 * 不再依赖单个进程的内存 Map，解决跨实例 state 丢失问题。
 */
@Service
public class AiPlusOAuthStateService {

    private static final Logger logger = LoggerFactory.getLogger(AiPlusOAuthStateService.class);

    private static final long STATE_TTL_MINUTES = 10;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    /** 分隔符：URL-safe Base64 不含此字符，可安全分割 */
    private static final String SEP = ".";

    private final AiPlusConfig aiPlusConfig;
    /** 仍保留内存 Map 存 codeVerifier，用 randomPart 作 key */
    private final Map<String, LoginState> states = new ConcurrentHashMap<>();

    public AiPlusOAuthStateService(AiPlusConfig aiPlusConfig) {
        this.aiPlusConfig = aiPlusConfig;
    }

    /**
     * 生成 AiPlus 登录链接。
     * PKCE 启用时生成 code_challenge，state 包含 codeVerifier（4段）。
     * PKCE 禁用时不生成 code_challenge，state 为 3段格式（兼容正式服务器旧代码）。
     */
    public String createLoginUrl(String app, String redirectUrl) {
        cleanupExpiredStates();
        String normalizedApp = aiPlusConfig.normalizeApp(app);
        String randomPart = randomUrlSafe(18);

        boolean pkce = aiPlusConfig.getPersonal().isPkceEnabled();
        String codeVerifier = pkce ? randomUrlSafe(64) : null;
        String codeChallenge = pkce ? buildS256CodeChallenge(codeVerifier) : null;

        String appEncoded = base64Encode(normalizedApp);
        String redirectEncoded = base64Encode(redirectUrl == null ? "" : redirectUrl);

        String state;
        if (pkce) {
            // 4段格式：包含 codeVerifier，支持跨实例 PKCE 验证
            String verifierEncoded = base64Encode(codeVerifier);
            state = randomPart + SEP + appEncoded + SEP + redirectEncoded + SEP + verifierEncoded;
        } else {
            // 3段格式：无 PKCE，兼容正式服务器现有代码
            state = randomPart + SEP + appEncoded + SEP + redirectEncoded;
        }

        states.put(randomPart, new LoginState(normalizedApp, redirectUrl, codeVerifier,
                LocalDateTime.now().plusMinutes(STATE_TTL_MINUTES)));

        logger.info("[AiPlusOAuth] createLoginUrl app={} redirectUrl={} randomPart={} pkce={}",
                normalizedApp, redirectUrl, randomPart, pkce);

        return aiPlusConfig.buildPersonalAuthorizationUrl(state, codeChallenge);
    }

    /**
     * 消费 state：优先从内存 Map 取（同实例），取不到则从 state 字符串本身解析（跨实例）。
     * 兼容 3段（无 PKCE）和 4段（含 PKCE codeVerifier）格式。
     */
    public LoginState consume(String state) {
        if (!StringUtils.hasText(state)) {
            logger.warn("[AiPlusOAuth] consume: state 为空");
            return null;
        }
        String trimmed = state.trim();
        String[] parts = trimmed.split("\\.");
        if (parts.length >= 3) {
            String randomPart = parts[0];
            // 1. 先尝试本地内存（同实例，含 codeVerifier）
            LoginState fromMemory = states.remove(randomPart);
            if (fromMemory != null && !fromMemory.isExpired()) {
                logger.info("[AiPlusOAuth] consume: 从内存取到 state, randomPart={} redirectUrl={}",
                        randomPart, fromMemory.redirectUrl());
                return fromMemory;
            }
            if (fromMemory != null) {
                logger.warn("[AiPlusOAuth] consume: 内存 state 已过期, randomPart={}", randomPart);
            } else {
                logger.info("[AiPlusOAuth] consume: 内存无此 state（跨实例），从 state 字符串解析, randomPart={}", randomPart);
            }
            // 2. 跨实例：从 state 字符串解析 app、redirectUrl 和可选的 codeVerifier
            try {
                String appDecoded = base64Decode(parts[1]);
                String redirectDecoded = base64Decode(parts[2]);
                // 4段包含 codeVerifier，3段无 codeVerifier
                String verifierDecoded = parts.length >= 4 ? base64Decode(parts[3]) : null;
                logger.info("[AiPlusOAuth] consume: 跨实例解析成功 app={} redirectUrl={} hasVerifier={}",
                        appDecoded, redirectDecoded, verifierDecoded != null);
                return new LoginState(appDecoded, redirectDecoded, verifierDecoded,
                        LocalDateTime.now().plusMinutes(1));
            } catch (Exception ex) {
                logger.warn("[AiPlusOAuth] consume: 跨实例解析失败 state={} err={}", trimmed, ex.getMessage());
            }
        } else {
            // 旧格式 state，仅尝试内存
            logger.warn("[AiPlusOAuth] consume: state 格式不符合新格式（可能是旧链接），直接内存查找: {}", trimmed);
            LoginState fromMemory = states.remove(trimmed);
            if (fromMemory != null && !fromMemory.isExpired()) {
                return fromMemory;
            }
        }
        logger.warn("[AiPlusOAuth] consume: 无法解析 state={}", trimmed);
        return null;
    }

    private void cleanupExpiredStates() {
        states.entrySet().removeIf(entry -> entry.getValue().isExpired());
    }

    private String randomUrlSafe(int bytes) {
        byte[] buffer = new byte[bytes];
        SECURE_RANDOM.nextBytes(buffer);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(buffer);
    }

    private String base64Encode(String value) {
        return Base64.getUrlEncoder().withoutPadding()
                .encodeToString((value == null ? "" : value).getBytes(StandardCharsets.UTF_8));
    }

    private String base64Decode(String encoded) {
        return new String(Base64.getUrlDecoder().decode(encoded), StandardCharsets.UTF_8);
    }

    private String buildS256CodeChallenge(String codeVerifier) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(codeVerifier.getBytes(StandardCharsets.US_ASCII));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(hash);
        } catch (Exception ex) {
            throw new IllegalStateException("生成 PKCE code_challenge 失败", ex);
        }
    }

    public record LoginState(String app, String redirectUrl, String codeVerifier, LocalDateTime expireAt) {
        public boolean isExpired() {
            return expireAt == null || expireAt.isBefore(LocalDateTime.now());
        }
    }
}
