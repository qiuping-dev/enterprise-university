package org.office.starter.dto;

/**
 * 管理后台登录响应DTO
 */
public class AdminLoginResponse {
    private String login_token;
    private AdminUserInfo user;
    
    public AdminLoginResponse() {
    }
    
    public AdminLoginResponse(String login_token, AdminUserInfo user) {
        this.login_token = login_token;
        this.user = user;
    }
    
    public String getLogin_token() {
        return login_token;
    }
    
    public void setLogin_token(String login_token) {
        this.login_token = login_token;
    }
    
    public AdminUserInfo getUser() {
        return user;
    }
    
    public void setUser(AdminUserInfo user) {
        this.user = user;
    }
    
    /**
     * 管理后台用户信息
     */
    public static class AdminUserInfo {
        private Long id;
        private String username;
        private String nickname;
        
        public AdminUserInfo() {
        }
        
        public AdminUserInfo(Long id, String username, String nickname) {
            this.id = id;
            this.username = username;
            this.nickname = nickname;
        }
        
        public Long getId() {
            return id;
        }
        
        public void setId(Long id) {
            this.id = id;
        }
        
        public String getUsername() {
            return username;
        }
        
        public void setUsername(String username) {
            this.username = username;
        }
        
        public String getNickname() {
            return nickname;
        }
        
        public void setNickname(String nickname) {
            this.nickname = nickname;
        }
    }
}

