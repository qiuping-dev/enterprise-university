package org.office.starter.dto;

import org.office.starter.entity.UserToken;

/**
 * 当前用户信息响应DTO
 * 包含系统token和用户信息
 */
public class CurrentUserResponse {
    private String systemToken;  // 系统token
    private UserToken userToken; // 用户信息
    private String userType;     // 用户在 user 表中的类型 (scholar, enterprise, teacher, admin)
    private Long userId;         // 用户在 user 表中的 userId（主键）
    
    public CurrentUserResponse() {
    }
    
    public CurrentUserResponse(String systemToken, UserToken userToken) {
        this.systemToken = systemToken;
        this.userToken = userToken;
    }

    public CurrentUserResponse(String systemToken, UserToken userToken, String userType) {
        this.systemToken = systemToken;
        this.userToken = userToken;
        this.userType = userType;
    }

    public CurrentUserResponse(String systemToken, UserToken userToken, String userType, Long userId) {
        this.systemToken = systemToken;
        this.userToken = userToken;
        this.userType = userType;
        this.userId = userId;
    }
    
    public String getSystemToken() {
        return systemToken;
    }
    
    public void setSystemToken(String systemToken) {
        this.systemToken = systemToken;
    }
    
    public UserToken getUserToken() {
        return userToken;
    }
    
    public void setUserToken(UserToken userToken) {
        this.userToken = userToken;
    }

    public String getUserType() {
        return userType;
    }

    public void setUserType(String userType) {
        this.userType = userType;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }
}















