package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 收款主体实体类
 * 对应表：wcu_payment_main
 */
@Entity
@Table(name = "wcu_payment_main")
public class PaymentMain {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 机构ID：0=总平台，>0=机构
     */
    @Column(name = "enterprise_id", nullable = false)
    private Long enterpriseId = 0L;

    /**
     * 主体代码
     */
    @Column(name = "code", nullable = false, length = 50)
    private String code = "";

    /**
     * 主体名称
     */
    @Column(name = "name", nullable = false, length = 255)
    private String name = "";

    /**
     * ICBC应用ID
     */
    @Column(name = "icbc_app_id", nullable = false, length = 100)
    private String icbcAppId = "";

    /**
     * ICBC商户ID
     */
    @Column(name = "icbc_mer_id", nullable = false, length = 100)
    private String icbcMerId = "";

    /**
     * 公钥
     */
    @Column(name = "public_key", nullable = false, columnDefinition = "TEXT")
    private String publicKey = "";

    /**
     * 私钥
     */
    @Column(name = "private_key", nullable = false, columnDefinition = "TEXT")
    private String privateKey = "";

    /**
     * 状态：1=启用，0=禁用
     */
    @Column(name = "status", nullable = false)
    private Integer status = 1;

    /**
     * 备注说明
     */
    @Column(name = "remark", length = 500)
    private String remark;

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

    /**
     * 删除时间（软删除）
     */
    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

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

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getIcbcAppId() {
        return icbcAppId;
    }

    public void setIcbcAppId(String icbcAppId) {
        this.icbcAppId = icbcAppId;
    }

    public String getIcbcMerId() {
        return icbcMerId;
    }

    public void setIcbcMerId(String icbcMerId) {
        this.icbcMerId = icbcMerId;
    }

    public String getPublicKey() {
        return publicKey;
    }

    public void setPublicKey(String publicKey) {
        this.publicKey = publicKey;
    }

    public String getPrivateKey() {
        return privateKey;
    }

    public void setPrivateKey(String privateKey) {
        this.privateKey = privateKey;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }

    public String getRemark() {
        return remark;
    }

    public void setRemark(String remark) {
        this.remark = remark;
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

    public LocalDateTime getDeletedAt() {
        return deletedAt;
    }

    public void setDeletedAt(LocalDateTime deletedAt) {
        this.deletedAt = deletedAt;
    }
}

