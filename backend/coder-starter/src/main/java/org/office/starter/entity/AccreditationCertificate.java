package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 企业入驻认证证书实体
 * 一企一证：同一企业入驻申请最多只能获得一张认证证书
 */
@Entity
@Table(name = "wcu_accreditation_certificates", uniqueConstraints = {
    @UniqueConstraint(name = "uk_acc_cert_number", columnNames = {"certificate_number"}),
    @UniqueConstraint(name = "uk_acc_enterprise_app", columnNames = {"enterprise_application_id"}),
    @UniqueConstraint(name = "uk_acc_verify_code", columnNames = {"verify_code"})
}, indexes = {
    @Index(name = "idx_acc_enterprise_id", columnList = "enterprise_id"),
    @Index(name = "idx_acc_issued_at", columnList = "issued_at")
})
public class AccreditationCertificate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 企业入驻申请ID
     */
    @Column(name = "enterprise_application_id", nullable = false)
    private Long enterpriseApplicationId;

    /**
     * 企业ID
     */
    @Column(name = "enterprise_id")
    private Long enterpriseId;

    /**
     * 认证编号（全局唯一，格式：WCU-ACC-yyyyMM-SSSSSS）
     */
    @Column(name = "certificate_number", nullable = false, length = 50)
    private String certificateNumber;

    /**
     * 企业大学名称（证书上显示的名称，生成时快照）
     */
    @Column(name = "university_name", nullable = false, length = 255)
    private String universityName;

    /**
     * 证书PDF的OSS下载地址
     */
    @Column(name = "certificate_url", length = 500)
    private String certificateUrl;

    /**
     * PDF生成状态：0=待生成, 1=生成中, 2=成功, 3=失败
     */
    @Column(name = "pdf_generation_status", nullable = false)
    private Integer pdfGenerationStatus = 0;

    /**
     * PDF生成失败的错误信息
     */
    @Column(name = "pdf_error_message", length = 500)
    private String pdfErrorMessage;

    /**
     * 验证码（UUID，扫码验证用）
     */
    @Column(name = "verify_code", nullable = false, length = 64)
    private String verifyCode;

    /**
     * HMAC-SHA256签名（防篡改）
     */
    @Column(name = "hmac_signature", nullable = false, length = 128)
    private String hmacSignature;

    /**
     * 颁发日期
     */
    @Column(name = "issued_at", nullable = false)
    private LocalDateTime issuedAt;

    /**
     * 有效期截止日期（NULL=永久有效）
     */
    @Column(name = "expires_at")
    private LocalDateTime expiresAt;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (updatedAt == null) {
            updatedAt = LocalDateTime.now();
        }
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

    public Long getEnterpriseApplicationId() {
        return enterpriseApplicationId;
    }

    public void setEnterpriseApplicationId(Long enterpriseApplicationId) {
        this.enterpriseApplicationId = enterpriseApplicationId;
    }

    public Long getEnterpriseId() {
        return enterpriseId;
    }

    public void setEnterpriseId(Long enterpriseId) {
        this.enterpriseId = enterpriseId;
    }

    public String getCertificateNumber() {
        return certificateNumber;
    }

    public void setCertificateNumber(String certificateNumber) {
        this.certificateNumber = certificateNumber;
    }

    public String getUniversityName() {
        return universityName;
    }

    public void setUniversityName(String universityName) {
        this.universityName = universityName;
    }

    public String getCertificateUrl() {
        return certificateUrl;
    }

    public void setCertificateUrl(String certificateUrl) {
        this.certificateUrl = certificateUrl;
    }

    public Integer getPdfGenerationStatus() {
        return pdfGenerationStatus;
    }

    public void setPdfGenerationStatus(Integer pdfGenerationStatus) {
        this.pdfGenerationStatus = pdfGenerationStatus;
    }

    public String getPdfErrorMessage() {
        return pdfErrorMessage;
    }

    public void setPdfErrorMessage(String pdfErrorMessage) {
        this.pdfErrorMessage = pdfErrorMessage;
    }

    public String getVerifyCode() {
        return verifyCode;
    }

    public void setVerifyCode(String verifyCode) {
        this.verifyCode = verifyCode;
    }

    public String getHmacSignature() {
        return hmacSignature;
    }

    public void setHmacSignature(String hmacSignature) {
        this.hmacSignature = hmacSignature;
    }

    public LocalDateTime getIssuedAt() {
        return issuedAt;
    }

    public void setIssuedAt(LocalDateTime issuedAt) {
        this.issuedAt = issuedAt;
    }

    public LocalDateTime getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(LocalDateTime expiresAt) {
        this.expiresAt = expiresAt;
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
