package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * User 实体，对应数据库中的 user 表。
 * 存储用户基本信息，通过userId（自增主键）关联教师信息表(TeacherInfo)和企业信息表(EnterpriseApplication)。
 */
@Entity
@Table(name = "wcu_user", indexes = {
    @Index(name = "idx_phone", columnList = "phone"),
    @Index(name = "idx_email", columnList = "email"),
    @Index(name = "idx_enterprise_id", columnList = "enterprise_id"),
    @Index(name = "idx_user_type", columnList = "user_type"),
    @Index(name = "idx_full_identity", columnList = "username,phone,email,enterprise_id,user_type")
}, uniqueConstraints = {
    @UniqueConstraint(name = "uk_full_identity", columnNames = {"username", "phone", "email", "enterprise_id", "user_type"})
})
public class User {

    /**
     * 主键ID（自增主键）
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Long id;

    /**
     * 用户业务ID（业务标识，可为空）
     */
    @Column(name = "user_id", nullable = true)
    private Integer userId;

    /**
     * 用户名
     */
    @Column(name = "username", length = 255)
    private String username;

    /**
     * 姓名（兼容旧数据库表结构，如果数据库中有此字段）
     * 注意：此字段已废弃，请使用 username 字段
     * 为了兼容数据库表结构，在保存时会自动将 username 的值赋给 name
     */
    @Column(name = "name", length = 255, nullable = true, insertable = true, updatable = true)
    private String name;

    /**
     * 手机号
     */
    @Column(name = "phone", length = 20)
    private String phone;

    /**
     * 邮箱
     */
    @Column(name = "email", length = 100)
    private String email;

    /**
     * 联系人真实姓名
     */
    @Column(name = "real_name", length = 100)
    private String realName;

    /**
     * 国家区号
     */
    @Column(name = "country_code", length = 10)
    private String countryCode;

    /**
     * 身份证姓名
     */
    @Column(name = "id_card_name", length = 100)
    private String idCardName;

    /**
     * 身份证号码
     */
    @Column(name = "id_card_number", length = 50)
    private String idCardNumber;

    /**
     * 身份证地址
     */
    @Column(name = "id_card_address", length = 255)
    private String idCardAddress;

    /**
     * 身份证有效期
     */
    @Column(name = "id_card_valid_period", length = 100)
    private String idCardValidPeriod;

    /**
     * 身份证正面URL
     */
    @Column(name = "id_card_front_url", length = 500)
    private String idCardFrontUrl;

    /**
     * 身份证反面URL
     */
    @Column(name = "id_card_back_url", length = 500)
    private String idCardBackUrl;

    /**
     * 数据来源：AI_PLUS / LOCAL
     */
    @Column(name = "source", length = 20)
    private String source = "AI_PLUS";

    /**
     * 用户类型：scholar-学者，enterprise-企业，teacher-教师，admin-管理员
     */
    @Column(name = "user_type", length = 50, nullable = false)
    private String userType;

    /**
     * 企业ID（AiPlus系统的企业ID，唯一）
     * 用于标识用户注册的企业，一个用户可以注册多个企业，每个企业对应一条user记录
     * 个人用户（scholar）和企业用户（enterprise）登录时，此字段用于关联对应的企业信息
     */
    @Column(name = "enterprise_id", length = 100, nullable = true)
    private String enterpriseId;

    /**
     * 密码（可选，user表主要用于存储基本信息，密码可能在其他表中）
     * 注意：对于AiPlus登录的用户，密码存储在AiPlus系统中，此字段通常为null
     */
    @Column(name = "password", length = 255, nullable = true)
    private String password;

    /**
     * 创建时间
     */
    @Column(name = "created_at", nullable = false, updatable = false, columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @Column(name = "updated_at", columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        // 兼容旧数据库表结构：如果 name 字段为空，自动使用 username 的值
        // 如果 username 也为空，使用空字符串作为默认值（避免 NOT NULL 约束错误）
        if (name == null) {
            name = (username != null && !username.trim().isEmpty()) ? username : "";
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public User() {
    }

    public User(String username, String phone, String email, String userType) {
        this.username = username;
        this.phone = phone;
        this.email = email;
        this.userType = userType;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Integer getUserId() {
        return userId;
    }

    public void setUserId(Integer userId) {
        this.userId = userId;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
        // 兼容旧数据库表结构：同时更新 name 字段
        // 如果 name 为空，使用 username 的值；如果 username 也为空，使用空字符串
        if (name == null) {
            this.name = (username != null && !username.trim().isEmpty()) ? username : "";
        }
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getUserType() {
        return userType;
    }

    public void setUserType(String userType) {
        this.userType = userType;
    }

    public String getRealName() {
        return realName;
    }

    public void setRealName(String realName) {
        this.realName = realName;
    }

    public String getCountryCode() {
        return countryCode;
    }

    public void setCountryCode(String countryCode) {
        this.countryCode = countryCode;
    }

    public String getIdCardName() {
        return idCardName;
    }

    public void setIdCardName(String idCardName) {
        this.idCardName = idCardName;
    }

    public String getIdCardNumber() {
        return idCardNumber;
    }

    public void setIdCardNumber(String idCardNumber) {
        this.idCardNumber = idCardNumber;
    }

    public String getIdCardAddress() {
        return idCardAddress;
    }

    public void setIdCardAddress(String idCardAddress) {
        this.idCardAddress = idCardAddress;
    }

    public String getIdCardValidPeriod() {
        return idCardValidPeriod;
    }

    public void setIdCardValidPeriod(String idCardValidPeriod) {
        this.idCardValidPeriod = idCardValidPeriod;
    }

    public String getIdCardFrontUrl() {
        return idCardFrontUrl;
    }

    public void setIdCardFrontUrl(String idCardFrontUrl) {
        this.idCardFrontUrl = idCardFrontUrl;
    }

    public String getIdCardBackUrl() {
        return idCardBackUrl;
    }

    public void setIdCardBackUrl(String idCardBackUrl) {
        this.idCardBackUrl = idCardBackUrl;
    }

    public String getSource() {
        return source;
    }

    public void setSource(String source) {
        this.source = source;
    }

    public String getEnterpriseId() {
        return enterpriseId;
    }

    public void setEnterpriseId(String enterpriseId) {
        this.enterpriseId = enterpriseId;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}

