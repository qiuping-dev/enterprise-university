package org.office.starter.entity;

import jakarta.persistence.*;

/**
 * 管理后台用户实体
 */
@Entity
@Table(name = "wcu_admin_user")
public class AdminUser {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    /**
     * 用户名（唯一）
     */
    @Column(name = "username", nullable = false, unique = true, length = 100)
    private String username;
    
    /**
     * 密码（加密存储）
     */
    @Column(name = "password", nullable = false, length = 255)
    private String password;
    
    /**
     * 用户昵称
     */
    @Column(name = "nickname", length = 100)
    private String nickname;
    
    /**
     * 是否启用
     */
    @Column(name = "enabled", nullable = false)
    private Boolean enabled = true;
    
    public AdminUser() {
    }
    
    public AdminUser(String username, String password, String nickname) {
        this.username = username;
        this.password = password;
        this.nickname = nickname;
        this.enabled = true;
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
    
    public String getPassword() {
        return password;
    }
    
    public void setPassword(String password) {
        this.password = password;
    }
    
    public String getNickname() {
        return nickname;
    }
    
    public void setNickname(String nickname) {
        this.nickname = nickname;
    }
    
    public Boolean getEnabled() {
        return enabled;
    }
    
    public void setEnabled(Boolean enabled) {
        this.enabled = enabled;
    }
}

