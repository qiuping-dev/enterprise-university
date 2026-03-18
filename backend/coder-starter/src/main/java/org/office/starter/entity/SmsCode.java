package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 短信验证码实体
 */
@Entity
@Table(name = "wcu_sms_code")
public class SmsCode {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 国家代码（如：+86, +1等）
     */
    @Column(name = "country_code", nullable = false, length = 10)
    private String countryCode = "+86";

    /**
     * 手机号（不含国家代码）
     */
    @Column(name = "phone", nullable = false, length = 20)
    private String phone;

    /**
     * 验证码
     */
    @Column(name = "code", nullable = false, length = 10)
    private String code;

    /**
     * 状态：0-未使用，1-已使用
     */
    @Column(name = "status", nullable = false)
    private Integer status = 0;

    /**
     * 过期时间（时间戳）
     */
    @Column(name = "expire_time", nullable = false)
    private Long expireTime;

    /**
     * 创建时间
     */
    @Column(name = "created_at", nullable = false, updatable = false, columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public SmsCode() {
    }

    public SmsCode(String countryCode, String phone, String code, Long expireTime) {
        this.countryCode = countryCode != null ? countryCode : "+86";
        this.phone = phone;
        this.code = code;
        this.expireTime = expireTime;
        this.status = 0;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }

    public Long getExpireTime() {
        return expireTime;
    }

    public void setExpireTime(Long expireTime) {
        this.expireTime = expireTime;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public String getCountryCode() {
        return countryCode;
    }

    public void setCountryCode(String countryCode) {
        this.countryCode = countryCode;
    }
}

