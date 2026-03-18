package org.office.starter.dto;

import java.time.LocalDateTime;

/**
 * 新 AiPlus token 组。
 */
public class AiPlusTokenBundle {

    private String accessToken;
    private String refreshToken;
    private LocalDateTime accessTokenExpireAt;
    private LocalDateTime refreshTokenExpireAt;

    public String getAccessToken() {
        return accessToken;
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

    public LocalDateTime getAccessTokenExpireAt() {
        return accessTokenExpireAt;
    }

    public void setAccessTokenExpireAt(LocalDateTime accessTokenExpireAt) {
        this.accessTokenExpireAt = accessTokenExpireAt;
    }

    public LocalDateTime getRefreshTokenExpireAt() {
        return refreshTokenExpireAt;
    }

    public void setRefreshTokenExpireAt(LocalDateTime refreshTokenExpireAt) {
        this.refreshTokenExpireAt = refreshTokenExpireAt;
    }
}
