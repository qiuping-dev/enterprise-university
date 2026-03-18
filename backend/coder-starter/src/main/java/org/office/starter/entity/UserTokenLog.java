package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 用户Token日志表，记录所有token操作历史
 */
@Entity
@Table(name = "wcu_user_token_log")
public class UserTokenLog {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    /**
     * 系统生成的token（用于系统内部认证）
     */
    @Column(name = "token", nullable = false, length = 500)
    private String token;
    
    /**
     * AiPlus token（用于调用AiPlus API）
     */
    @Column(name = "ai_plus_token", columnDefinition = "TEXT")
    private String aiPlusToken;
    
    /**
     * 用户名（从AiPlus获取）
     */
    @Column(name = "username", length = 255)
    private String username;
    
    /**
     * 手机号
     */
    @Column(name = "phone_number", length = 20)
    private String phoneNumber;
    
    /**
     * 邮箱
     */
    @Column(name = "email", length = 100)
    private String email;
    
    /**
     * 登录类型：personal（个人）、enterprise（企业）
     */
    @Column(name = "login_type", length = 50)
    private String loginType;
    
    /**
     * 企业ID（企业登录时必填）
     */
    @Column(name = "enterprise_id", length = 100)
    private String enterpriseId;
    
    /**
     * 企业名称（企业登录时必填）
     */
    @Column(name = "enterprise_name", length = 255)
    private String enterpriseName;
    
    /**
     * 创建时间
     */
    @Column(name = "create_time", nullable = false)
    private LocalDateTime createTime;
    
    /**
     * 最后使用时间
     */
    @Column(name = "last_used_time")
    private LocalDateTime lastUsedTime;
    
    /**
     * 是否有效
     */
    @Column(name = "is_valid", nullable = false)
    private Boolean isValid = true;

    /**
     * 用户唯一标识（对应wcu_user表的user_id）
     */
    @Column(name = "uuid")
    private Integer uuid;

    public UserTokenLog() {
        this.createTime = LocalDateTime.now();
        this.lastUsedTime = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getAiPlusToken() {
        return aiPlusToken;
    }

    public void setAiPlusToken(String aiPlusToken) {
        this.aiPlusToken = aiPlusToken;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getLoginType() {
        return loginType;
    }

    public void setLoginType(String loginType) {
        this.loginType = loginType;
    }

    public String getEnterpriseId() {
        return enterpriseId;
    }

    public void setEnterpriseId(String enterpriseId) {
        this.enterpriseId = enterpriseId;
    }

    public String getEnterpriseName() {
        return enterpriseName;
    }

    public void setEnterpriseName(String enterpriseName) {
        this.enterpriseName = enterpriseName;
    }

    public LocalDateTime getCreateTime() {
        return createTime;
    }

    public void setCreateTime(LocalDateTime createTime) {
        this.createTime = createTime;
    }

    public LocalDateTime getLastUsedTime() {
        return lastUsedTime;
    }

    public void setLastUsedTime(LocalDateTime lastUsedTime) {
        this.lastUsedTime = lastUsedTime;
    }

    public Boolean getIsValid() {
        return isValid;
    }

    public void setIsValid(Boolean isValid) {
        this.isValid = isValid;
    }

    public Integer getUuid() {
        return uuid;
    }

    public void setUuid(Integer uuid) {
        this.uuid = uuid;
    }
}










