package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 用户登录Token表，重新设计用于支持AiPlus登录和系统认证
 */
@Entity
@Table(name = "wcu_user_token")
public class UserToken {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    /**
     * 系统生成的token（用于系统内部认证）
     */
    @Column(name = "token", nullable = false, unique = true, length = 500)
    private String token;
    
    /**
     * AiPlus token（用于调用AiPlus API）
     */
    @Column(name = "ai_plus_token", columnDefinition = "TEXT")
    private String aiPlusToken;

    /**
     * 新 AiPlus access token。
     */
    @Column(name = "access_token", columnDefinition = "TEXT")
    private String accessToken;

    /**
     * 新 AiPlus refresh token。
     */
    @Column(name = "refresh_token", columnDefinition = "TEXT")
    private String refreshToken;

    /**
     * access token 过期时间。
     */
    @Column(name = "access_token_expire_at")
    private LocalDateTime accessTokenExpireAt;

    /**
     * refresh token 过期时间。
     */
    @Column(name = "refresh_token_expire_at")
    private LocalDateTime refreshTokenExpireAt;
    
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

    /**
     * 登录来源：AI_PLUS / LOCAL
     */
    @Column(name = "source", length = 20)
    private String source = "AI_PLUS";

    /**
     * 个人侧应用标识：user / office。
     */
    @Column(name = "app", length = 20)
    private String app;

    /**
     * 新 AiPlus 用户ID。
     */
    @Column(name = "aiplus_user_id", length = 100)
    private String aiplusUserId;

    /**
     * 本地企业账号ID
     */
    @Column(name = "account_id")
    private Long accountId;

    public UserToken() {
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
        return aiPlusToken != null ? aiPlusToken : accessToken;
    }

    public void setAiPlusToken(String aiPlusToken) {
        this.aiPlusToken = aiPlusToken;
        if (this.accessToken == null) {
            this.accessToken = aiPlusToken;
        }
    }

    public String getAccessToken() {
        return accessToken;
    }

    public void setAccessToken(String accessToken) {
        this.accessToken = accessToken;
        if (this.aiPlusToken == null) {
            this.aiPlusToken = accessToken;
        }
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

    public String getSource() {
        return source;
    }

    public void setSource(String source) {
        this.source = source;
    }

    public String getApp() {
        return app;
    }

    public void setApp(String app) {
        this.app = app;
    }

    public String getAiplusUserId() {
        return aiplusUserId;
    }

    public void setAiplusUserId(String aiplusUserId) {
        this.aiplusUserId = aiplusUserId;
    }

    public Long getAccountId() {
        return accountId;
    }

    public void setAccountId(Long accountId) {
        this.accountId = accountId;
    }
}
