package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 报名配置实体
 * 对应数据库表 wcu_registration_config
 */
@Entity
@Table(name = "wcu_registration_config", indexes = {
    @Index(name = "idx_enterprise_type", columnList = "enterprise_id,config_type")
})
public class RegistrationConfig {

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
     * 配置类型：system-系统报名，course-课程报名
     */
    @Column(name = "config_type", nullable = false, length = 50)
    private String configType = "";

    /**
     * 配置名称
     */
    @Column(name = "name", nullable = false, length = 255)
    private String name = "";

    /**
     * 字段配置（JSON格式，存储FormField数组）
     */
    @Column(name = "fields_config", nullable = false, columnDefinition = "JSON")
    private String fieldsConfig = "[]";

    /**
     * 是否需要付费：1-是，0-否
     */
    @Column(name = "is_paid", nullable = false)
    private Integer isPaid = 0;

    /**
     * 付费金额（单位：元）
     */
    @Column(name = "fee_amount", precision = 10, scale = 2)
    private java.math.BigDecimal feeAmount;

    /**
     * 是否需要考试：1-是，0-否
     */
    @Column(name = "is_exam", nullable = false)
    private Integer isExam = 0;

    /**
     * 试卷ID（关联试卷表）
     */
    @Column(name = "exam_id")
    private Long examId;

    /**
     * 流程顺序配置（JSON格式，存储流程步骤的顺序数组）
     * 例如：["exam", "payment"] 或 ["payment", "exam"]
     */
    @Column(name = "process_order", columnDefinition = "JSON")
    private String processOrder;

    /**
     * 是否启用：1-启用，0-禁用
     */
    @Column(name = "enabled", nullable = false)
    private Integer enabled = 1;

    /**
     * 表单背景图URL
     */
    @Column(name = "background_image_url", length = 500)
    private String backgroundImageUrl;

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

    public String getConfigType() {
        return configType;
    }

    public void setConfigType(String configType) {
        this.configType = configType;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getFieldsConfig() {
        return fieldsConfig;
    }

    public void setFieldsConfig(String fieldsConfig) {
        this.fieldsConfig = fieldsConfig;
    }

    public Integer getIsPaid() {
        return isPaid;
    }

    public void setIsPaid(Integer isPaid) {
        this.isPaid = isPaid;
    }

    public java.math.BigDecimal getFeeAmount() {
        return feeAmount;
    }

    public void setFeeAmount(java.math.BigDecimal feeAmount) {
        this.feeAmount = feeAmount;
    }
    
    /**
     * 兼容旧字段名（向后兼容）
     */
    public java.math.BigDecimal getPaymentAmount() {
        return feeAmount;
    }

    public void setPaymentAmount(java.math.BigDecimal paymentAmount) {
        this.feeAmount = paymentAmount;
    }

    public Integer getIsExam() {
        return isExam;
    }

    public void setIsExam(Integer isExam) {
        this.isExam = isExam;
    }

    public Long getExamId() {
        return examId;
    }

    public void setExamId(Long examId) {
        this.examId = examId;
    }

    public String getProcessOrder() {
        return processOrder;
    }

    public void setProcessOrder(String processOrder) {
        this.processOrder = processOrder;
    }

    public Integer getEnabled() {
        return enabled;
    }

    public void setEnabled(Integer enabled) {
        this.enabled = enabled;
    }

    public String getBackgroundImageUrl() {
        return backgroundImageUrl;
    }

    public void setBackgroundImageUrl(String backgroundImageUrl) {
        this.backgroundImageUrl = backgroundImageUrl;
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



