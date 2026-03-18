package org.office.starter.dto;

/**
 * 前端浏览器直连 AiPlus 登出所需上下文。
 */
public class AiPlusLogoutContext {

    private String logoutUrl;
    private String frontLogoutUrl;
    private String accessToken;
    private String refreshToken;
    private String nextLoginUrl;

    public String getLogoutUrl() {
        return logoutUrl;
    }

    public void setLogoutUrl(String logoutUrl) {
        this.logoutUrl = logoutUrl;
    }

    public String getAccessToken() {
        return accessToken;
    }

    public String getFrontLogoutUrl() {
        return frontLogoutUrl;
    }

    public void setFrontLogoutUrl(String frontLogoutUrl) {
        this.frontLogoutUrl = frontLogoutUrl;
    }

    public void setAccessToken(String accessToken) {
        this.accessToken = accessToken;
    }

    public String getRefreshToken() {
        return refreshToken;
    }

    public void setRefreshToken(String refreshToken) {
        this.refreshToken = refreshToken;
    }

    public String getNextLoginUrl() {
        return nextLoginUrl;
    }

    public void setNextLoginUrl(String nextLoginUrl) {
        this.nextLoginUrl = nextLoginUrl;
    }
}
