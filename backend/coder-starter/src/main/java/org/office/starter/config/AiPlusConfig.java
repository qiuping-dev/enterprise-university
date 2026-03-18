package org.office.starter.config;

import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.StringUtils;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

/**
 * 新 AiPlus 个人侧配置。
 */
@Configuration
@ConfigurationProperties(prefix = "aiplus")
public class AiPlusConfig {

    private static final Logger logger = LoggerFactory.getLogger(AiPlusConfig.class);

    private String appId;
    private Personal personal = new Personal();
    private Frontend frontend = new Frontend();
    private boolean enabled = true;
    private String[] excludePaths = {"/auth/callback", "/auth/logout", "/auth/logout-callback", "/auth/current-user", "/auth/register", "/error"};

    public String getAppId() {
        return appId;
    }

    public void setAppId(String appId) {
        this.appId = appId;
    }

    public Personal getPersonal() {
        return personal;
    }

    public void setPersonal(Personal personal) {
        this.personal = personal;
    }

    public Frontend getFrontend() {
        return frontend;
    }

    public void setFrontend(Frontend frontend) {
        this.frontend = frontend;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public String[] getExcludePaths() {
        return excludePaths;
    }

    public void setExcludePaths(String[] excludePaths) {
        this.excludePaths = excludePaths;
    }

    @PostConstruct
    public void validateConfig() {
        if (!StringUtils.hasText(appId)) {
            logger.error("AiPlus appId 未配置");
        }
        if (!StringUtils.hasText(personal.getLoginUrl())) {
            logger.error("AiPlus personal.login-url 未配置");
        }
        if (!StringUtils.hasText(personal.getApiBaseUrl())) {
            logger.error("AiPlus personal.api-base-url 未配置");
        }
        if (!StringUtils.hasText(personal.getCallbackUrl())) {
            logger.error("AiPlus personal.callback-url 未配置");
        }
        if (!StringUtils.hasText(personal.getClientSecret())) {
            logger.warn("AiPlus personal.client-secret 未配置，但当前客户端可能要求 client_secret_basic/client_secret_post");
        }
    }

    public String buildPersonalAuthorizationUrl(String state, String codeChallenge) {
        return buildPersonalAuthorizationUrl(state, codeChallenge, null);
    }

    public String buildPersonalAuthorizationUrl(String state, String codeChallenge, String extraQuery) {
        if (!StringUtils.hasText(personal.getLoginUrl())) {
            throw new IllegalStateException("AiPlus personal.login-url 未配置");
        }
        if (!StringUtils.hasText(appId)) {
            throw new IllegalStateException("AiPlus app-id 未配置");
        }

        StringBuilder loginUrl = new StringBuilder(trimTrailingSlash(personal.getLoginUrl()));
        loginUrl.append("?client_id=").append(urlEncode(appId));
        loginUrl.append("&redirect_uri=").append(urlEncode(trimTrailingSlash(personal.getCallbackUrl())));
        String normalizedScope = normalizeScope(personal.getScope());
        if (StringUtils.hasText(normalizedScope)) {
            loginUrl.append("&scope=").append(urlEncode(normalizedScope));
        }
        if (StringUtils.hasText(state)) {
            loginUrl.append("&state=").append(urlEncode(state.trim()));
        }
        if (StringUtils.hasText(codeChallenge)) {
            loginUrl.append("&code_challenge=").append(urlEncode(codeChallenge.trim()));
            loginUrl.append("&code_challenge_method=S256");
        }
        if (StringUtils.hasText(personal.getEntry())) {
            loginUrl.append("&entry=").append(urlEncode(personal.getEntry().trim()));
        }
        if (StringUtils.hasText(personal.getTrafficSource())) {
            loginUrl.append("&traffic_source=").append(urlEncode(personal.getTrafficSource().trim()));
        }
        if (StringUtils.hasText(extraQuery)) {
            loginUrl.append("&").append(extraQuery);
        }
        return loginUrl.toString();
    }

    public String buildApiUrl(String apiPath) {
        String baseUrl = trimTrailingSlash(personal.getApiBaseUrl());
        if (!apiPath.startsWith("/")) {
            apiPath = "/" + apiPath;
        }
        return baseUrl + apiPath;
    }

    public String buildFrontLogoutUrl() {
        String loginBase = trimTrailingSlash(personal.getLoginUrl());
        int oauthLoginIndex = loginBase.indexOf("/oauth/login");
        if (oauthLoginIndex >= 0) {
            loginBase = loginBase.substring(0, oauthLoginIndex);
        }
        return loginBase + "/auth/logout";
    }

    public String resolveFrontendBaseUrl(String app, boolean local, boolean dev) {
        String normalizedApp = normalizeApp(app);
        if ("office".equals(normalizedApp)) {
            if (local && StringUtils.hasText(frontend.getLocalOfficeBaseUrl())) {
                return trimTrailingSlash(frontend.getLocalOfficeBaseUrl());
            }
            if (dev && StringUtils.hasText(frontend.getDevOfficeBaseUrl())) {
                return trimTrailingSlash(frontend.getDevOfficeBaseUrl());
            }
            return trimTrailingSlash(frontend.getOfficeBaseUrl());
        }
        if (local && StringUtils.hasText(frontend.getLocalUserBaseUrl())) {
            return trimTrailingSlash(frontend.getLocalUserBaseUrl());
        }
        if (dev && StringUtils.hasText(frontend.getDevUserBaseUrl())) {
            return trimTrailingSlash(frontend.getDevUserBaseUrl());
        }
        return trimTrailingSlash(frontend.getUserBaseUrl());
    }

    public boolean isAllowedRedirectUrl(String app, String redirectUrl) {
        if (!StringUtils.hasText(redirectUrl)) {
            return false;
        }
        // 本地开发：localhost / 127.0.0.1 任意端口均放行，无需配置白名单
        String lower = redirectUrl.trim().toLowerCase();
        if (lower.startsWith("http://localhost:") || lower.startsWith("http://127.0.0.1:")) {
            return true;
        }
        List<String> prefixes = new ArrayList<>();
        String normalizedApp = normalizeApp(app);
        if ("office".equals(normalizedApp)) {
            addPrefix(prefixes, frontend.getOfficeBaseUrl());
            addPrefix(prefixes, frontend.getDevOfficeBaseUrl());
            addPrefix(prefixes, frontend.getLocalOfficeBaseUrl());
        } else {
            addPrefix(prefixes, frontend.getUserBaseUrl());
            addPrefix(prefixes, frontend.getDevUserBaseUrl());
            addPrefix(prefixes, frontend.getLocalUserBaseUrl());
        }
        return prefixes.stream().map(String::toLowerCase).anyMatch(lower::startsWith);
    }

    public String normalizeApp(String app) {
        if (!StringUtils.hasText(app)) {
            return "user";
        }
        String normalized = app.trim().toLowerCase();
        if (!"office".equals(normalized)) {
            return "user";
        }
        return normalized;
    }

    private void addPrefix(List<String> prefixes, String value) {
        if (StringUtils.hasText(value)) {
            prefixes.add(trimTrailingSlash(value));
        }
    }

    private String urlEncode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8).replace("+", "%20");
    }

    private String normalizeScope(String scope) {
        if (!StringUtils.hasText(scope)) {
            return null;
        }
        return java.util.Arrays.stream(scope.split("[,\\s]+"))
                .map(String::trim)
                .filter(StringUtils::hasText)
                .distinct()
                .reduce((left, right) -> left + " " + right)
                .orElse(null);
    }

    private String trimTrailingSlash(String value) {
        if (!StringUtils.hasText(value)) {
            return value;
        }
        String trimmed = value.trim();
        while (trimmed.endsWith("/")) {
            trimmed = trimmed.substring(0, trimmed.length() - 1);
        }
        return trimmed;
    }

    public static class Personal {
        private String loginUrl;
        private String apiBaseUrl;
        private String callbackUrl;
        private String logoutCallbackUrl;
        private String clientSecret;
        private String scope = "personal_basic,realname_kyc,phone,email";
        private String entry = "login";
        private String trafficSource = "public";
        private boolean pkceEnabled = true;

        public String getLoginUrl() {
            return loginUrl;
        }

        public void setLoginUrl(String loginUrl) {
            this.loginUrl = loginUrl;
        }

        public String getApiBaseUrl() {
            return apiBaseUrl;
        }

        public void setApiBaseUrl(String apiBaseUrl) {
            this.apiBaseUrl = apiBaseUrl;
        }

        public String getCallbackUrl() {
            return callbackUrl;
        }

        public void setCallbackUrl(String callbackUrl) {
            this.callbackUrl = callbackUrl;
        }

        public String getLogoutCallbackUrl() {
            return logoutCallbackUrl;
        }

        public void setLogoutCallbackUrl(String logoutCallbackUrl) {
            this.logoutCallbackUrl = logoutCallbackUrl;
        }

        public String getClientSecret() {
            return clientSecret;
        }

        public void setClientSecret(String clientSecret) {
            this.clientSecret = clientSecret;
        }

        public String getScope() {
            return scope;
        }

        public void setScope(String scope) {
            this.scope = scope;
        }

        public String getEntry() {
            return entry;
        }

        public void setEntry(String entry) {
            this.entry = entry;
        }

        public String getTrafficSource() {
            return trafficSource;
        }

        public void setTrafficSource(String trafficSource) {
            this.trafficSource = trafficSource;
        }

        public boolean isPkceEnabled() {
            return pkceEnabled;
        }

        public void setPkceEnabled(boolean pkceEnabled) {
            this.pkceEnabled = pkceEnabled;
        }
    }

    public static class Frontend {
        private String userBaseUrl;
        private String devUserBaseUrl;
        private String localUserBaseUrl;
        private String officeBaseUrl;
        private String devOfficeBaseUrl;
        private String localOfficeBaseUrl;

        public String getUserBaseUrl() {
            return userBaseUrl;
        }

        public void setUserBaseUrl(String userBaseUrl) {
            this.userBaseUrl = userBaseUrl;
        }

        public String getDevUserBaseUrl() {
            return devUserBaseUrl;
        }

        public void setDevUserBaseUrl(String devUserBaseUrl) {
            this.devUserBaseUrl = devUserBaseUrl;
        }

        public String getLocalUserBaseUrl() {
            return localUserBaseUrl;
        }

        public void setLocalUserBaseUrl(String localUserBaseUrl) {
            this.localUserBaseUrl = localUserBaseUrl;
        }

        public String getOfficeBaseUrl() {
            return officeBaseUrl;
        }

        public void setOfficeBaseUrl(String officeBaseUrl) {
            this.officeBaseUrl = officeBaseUrl;
        }

        public String getDevOfficeBaseUrl() {
            return devOfficeBaseUrl;
        }

        public void setDevOfficeBaseUrl(String devOfficeBaseUrl) {
            this.devOfficeBaseUrl = devOfficeBaseUrl;
        }

        public String getLocalOfficeBaseUrl() {
            return localOfficeBaseUrl;
        }

        public void setLocalOfficeBaseUrl(String localOfficeBaseUrl) {
            this.localOfficeBaseUrl = localOfficeBaseUrl;
        }
    }
}

