package org.office.starter.dto;

/**
 * Token接收请求DTO
 */
public class TokenRequest {
    
    /**
     * AiPlus返回的token
     */
    private String token;
    
    /**
     * 登录类型：personal（个人账号）、enterprise（企业账号），默认enterprise
     */
    private String loginType;
    
    public TokenRequest() {
    }
    
    public TokenRequest(String token, String loginType) {
        this.token = token;
        this.loginType = loginType;
    }
    
    public String getToken() {
        return token;
    }
    
    public void setToken(String token) {
        this.token = token;
    }
    
    public String getLoginType() {
        return loginType;
    }
    
    public void setLoginType(String loginType) {
        this.loginType = loginType;
    }
}

