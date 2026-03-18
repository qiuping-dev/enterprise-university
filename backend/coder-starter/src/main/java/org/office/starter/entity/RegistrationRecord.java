package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 报名记录实体
 * 对应数据库表 wcu_registration_record
 */
@Entity
@Table(name = "wcu_registration_record", indexes = {
    @Index(name = "idx_enterprise_id", columnList = "enterprise_id"),
    @Index(name = "idx_config_id", columnList = "config_id"),
    @Index(name = "idx_config_type", columnList = "config_type"),
    @Index(name = "idx_user_id", columnList = "user_id"),
    @Index(name = "idx_status", columnList = "status"),
    @Index(name = "idx_phone", columnList = "phone"),
    @Index(name = "idx_email", columnList = "email"),
    @Index(name = "idx_address_province", columnList = "address_province_id"),
    @Index(name = "idx_address_city", columnList = "address_city_id"),
    @Index(name = "idx_created_at", columnList = "created_at"),
    @Index(name = "idx_user_config", columnList = "user_id,config_type,status")
})
public class RegistrationRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    /**
     * 机构ID
     */
    @Column(name = "enterprise_id", nullable = false)
    private Long enterpriseId = 0L;

    /**
     * 报名配置ID
     */
    @Column(name = "config_id", nullable = false)
    private Long configId = 0L;

    /**
     * 报名类型：system-系统报名，course-课程报名
     */
    @Column(name = "config_type", nullable = false, length = 50)
    private String configType = "";

    /**
     * 用户ID
     */
    @Column(name = "user_id", nullable = false)
    private Long userId = 0L;

    /**
     * 姓名
     */
    @Column(name = "name", length = 100)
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
     * 省份ID（关联wcu_region表）
     */
    @Column(name = "address_province_id")
    private Integer addressProvinceId;

    /**
     * 城市ID（关联wcu_region表）
     */
    @Column(name = "address_city_id")
    private Integer addressCityId;

    /**
     * 区县ID（关联wcu_region表）
     */
    @Column(name = "address_district_id")
    private Integer addressDistrictId;

    /**
     * 街道ID（关联wcu_region表）
     */
    @Column(name = "address_street_id")
    private Integer addressStreetId;

    /**
     * 详细地址（街道门牌号等）
     */
    @Column(name = "address_detail", length = 500)
    private String addressDetail;

    /**
     * 完整地址（冗余字段，用于快速显示）
     */
    @Column(name = "address_full", length = 500)
    private String addressFull;

    /**
     * 表单数据（JSON格式，存储所有字段的键值对）
     */
    @Column(name = "form_data", columnDefinition = "JSON")
    private String formData;

    /**
     * 状态：0-待审核，1-已通过，2-已拒绝
     */
    @Column(name = "status", nullable = false)
    private Integer status = 0;

    /**
     * 审核意见
     */
    @Column(name = "review_comment", length = 500)
    private String reviewComment;

    /**
     * 审核时间
     */
    @Column(name = "review_time")
    private LocalDateTime reviewTime;

    /**
     * 创建时间
     */
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getEnterpriseId() {
        return enterpriseId;
    }

    public void setEnterpriseId(Long enterpriseId) {
        this.enterpriseId = enterpriseId;
    }

    public Long getConfigId() {
        return configId;
    }

    public void setConfigId(Long configId) {
        this.configId = configId;
    }

    public String getConfigType() {
        return configType;
    }

    public void setConfigType(String configType) {
        this.configType = configType;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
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

    public Integer getAddressProvinceId() {
        return addressProvinceId;
    }

    public void setAddressProvinceId(Integer addressProvinceId) {
        this.addressProvinceId = addressProvinceId;
    }

    public Integer getAddressCityId() {
        return addressCityId;
    }

    public void setAddressCityId(Integer addressCityId) {
        this.addressCityId = addressCityId;
    }

    public Integer getAddressDistrictId() {
        return addressDistrictId;
    }

    public void setAddressDistrictId(Integer addressDistrictId) {
        this.addressDistrictId = addressDistrictId;
    }

    public Integer getAddressStreetId() {
        return addressStreetId;
    }

    public void setAddressStreetId(Integer addressStreetId) {
        this.addressStreetId = addressStreetId;
    }

    public String getAddressDetail() {
        return addressDetail;
    }

    public void setAddressDetail(String addressDetail) {
        this.addressDetail = addressDetail;
    }

    public String getAddressFull() {
        return addressFull;
    }

    public void setAddressFull(String addressFull) {
        this.addressFull = addressFull;
    }

    public String getFormData() {
        return formData;
    }

    public void setFormData(String formData) {
        this.formData = formData;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }

    public String getReviewComment() {
        return reviewComment;
    }

    public void setReviewComment(String reviewComment) {
        this.reviewComment = reviewComment;
    }

    public LocalDateTime getReviewTime() {
        return reviewTime;
    }

    public void setReviewTime(LocalDateTime reviewTime) {
        this.reviewTime = reviewTime;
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


