package org.office.starter.config;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class AiPlusConfigTest {

    @Test
    void buildPersonalAuthorizationUrlShouldUseFixedCallbackAndPkce() {
        AiPlusConfig config = createConfig();

        String loginUrl = config.buildPersonalAuthorizationUrl("abc123", "challenge-001");

        assertTrue(loginUrl.startsWith("https://login.aiplusglobal.cn/oauth/login?"));
        assertTrue(loginUrl.contains("client_id=app-001"));
        assertTrue(loginUrl.contains("redirect_uri=https%3A%2F%2Fapi.wcu.corporate-advisory.cn%2Fapi%2Fauth%2Fcallback"));
        assertTrue(loginUrl.contains("scope=personal_basic%20realname_kyc%20phone%20email"));
        assertTrue(loginUrl.contains("state=abc123"));
        assertTrue(loginUrl.contains("code_challenge=challenge-001"));
        assertTrue(loginUrl.contains("code_challenge_method=S256"));
        assertTrue(loginUrl.contains("entry=login"));
        assertTrue(loginUrl.contains("traffic_source=public"));
    }

    @Test
    void shouldValidateRedirectUrlByApp() {
        AiPlusConfig config = createConfig();

        assertTrue(config.isAllowedRedirectUrl("user", "https://user.wcu.corporate-advisory.cn/profile"));
        assertTrue(config.isAllowedRedirectUrl("office", "https://wcu.corporate-advisory.cn/registration-form"));
        assertTrue(config.isAllowedRedirectUrl("office", "http://localhost:5176/registration-form"));

        assertFalse(config.isAllowedRedirectUrl("user", "https://company.wcu.corporate-advisory.cn"));
        assertFalse(config.isAllowedRedirectUrl("office", "https://user.wcu.corporate-advisory.cn"));
        assertFalse(config.isAllowedRedirectUrl("office", "https://evil.example.com/callback"));
    }

    private AiPlusConfig createConfig() {
        AiPlusConfig config = new AiPlusConfig();
        config.setAppId("app-001");

        AiPlusConfig.Personal personal = new AiPlusConfig.Personal();
        personal.setLoginUrl("https://login.aiplusglobal.cn/oauth/login/");
        personal.setApiBaseUrl("https://center.corporate-advisory.cn/");
        personal.setCallbackUrl("https://api.wcu.corporate-advisory.cn/api/auth/callback");
        personal.setScope("personal_basic,realname_kyc,phone,email");
        personal.setEntry("login");
        personal.setTrafficSource("public");
        config.setPersonal(personal);

        AiPlusConfig.Frontend frontend = new AiPlusConfig.Frontend();
        frontend.setUserBaseUrl("https://user.wcu.corporate-advisory.cn");
        frontend.setDevUserBaseUrl("https://dev.user.wcu.corporate-advisory.cn");
        frontend.setLocalUserBaseUrl("http://localhost:5174");
        frontend.setOfficeBaseUrl("https://wcu.corporate-advisory.cn");
        frontend.setDevOfficeBaseUrl("https://dev.wcu.corporate-advisory.cn");
        frontend.setLocalOfficeBaseUrl("http://localhost:5176");
        config.setFrontend(frontend);
        return config;
    }
}
