package org.office.starter.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 考试证书实体
 * 一考一证：同一用户同一考试最多只能获得一张有效证书
 */
@Entity
@Table(name = "wcu_certificates", uniqueConstraints = {
    @UniqueConstraint(name = "uk_user_exam", columnNames = {"user_id", "exam_id"}),
    @UniqueConstraint(name = "uk_certificate_number", columnNames = {"certificate_number"}),
    @UniqueConstraint(name = "uk_verify_code", columnNames = {"verify_code"})
}, indexes = {
    @Index(name = "idx_cert_enterprise_id", columnList = "enterprise_id"),
    @Index(name = "idx_cert_exam_attempt_id", columnList = "exam_attempt_id"),
    @Index(name = "idx_cert_issued_at", columnList = "issued_at")
})
public class Certificate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 用户ID
     */
    @Column(name = "user_id", nullable = false)
    private Integer userId;

    /**
     * 试卷ID
     */
    @Column(name = "exam_id", nullable = false)
    private Integer examId;

    /**
     * 首次通过的考试记录ID
     */
    @Column(name = "exam_attempt_id", nullable = false)
    private Long examAttemptId;

    /**
     * 机构ID
     */
    @Column(name = "enterprise_id", nullable = false)
    private Long enterpriseId;

    /**
     * 证书编号（全局唯一，格式：WCU-yyyyMM-EEEE-SSSSSS）
     */
    @Column(name = "certificate_number", nullable = false, length = 30)
    private String certificateNumber;

    /**
     * 验证码（外部扫码验证用，UUID格式）
     */
    @Column(name = "verify_code", nullable = false, length = 64)
    private String verifyCode;

    /**
     * HMAC-SHA256签名（防篡改）
     */
    @Column(name = "hmac_signature", nullable = false, length = 128)
    private String hmacSignature;

    // -- 证书正文快照（生成时冻结，不随源数据变化）

    /**
     * 持证人姓名
     */
    @Column(name = "holder_name", nullable = false, length = 100)
    private String holderName;

    /**
     * 持证人性别：0=未知, 1=男, 2=女
     */
    @Column(name = "holder_gender", nullable = false)
    private Integer holderGender = 0;

    /**
     * 课程名称
     */
    @Column(name = "course_name", nullable = false, length = 200)
    private String courseName;

    /**
     * 企业大学名称
     */
    @Column(name = "university_name", nullable = false, length = 200)
    private String universityName;

    /**
     * 校长/负责人姓名
     */
    @Column(name = "principal_name", length = 100)
    private String principalName;

    /**
     * 考试得分
     */
    @Column(name = "score", nullable = false, precision = 5, scale = 2)
    private BigDecimal score;

    // -- PDF 文件

    /**
     * 证书PDF文件URL
     */
    @Column(name = "certificate_url", length = 500)
    private String certificateUrl;

    /**
     * PDF生成状态：0=待生成, 1=生成中, 2=成功, 3=失败
     */
    @Column(name = "pdf_generation_status", nullable = false)
    private Integer pdfGenerationStatus = 0;

    /**
     * PDF生成失败时的错误信息
     */
    @Column(name = "pdf_error_message", length = 500)
    private String pdfErrorMessage;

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

    public Integer getUserId() {
        return userId;
    }

    public void setUserId(Integer userId) {
        this.userId = userId;
    }

    public Integer getExamId() {
        return examId;
    }

    public void setExamId(Integer examId) {
        this.examId = examId;
    }

    public Long getExamAttemptId() {
        return examAttemptId;
    }

    public void setExamAttemptId(Long examAttemptId) {
        this.examAttemptId = examAttemptId;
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

    public String getHolderName() {
        return holderName;
    }

    public void setHolderName(String holderName) {
        this.holderName = holderName;
    }

    public Integer getHolderGender() {
        return holderGender;
    }

    public void setHolderGender(Integer holderGender) {
        this.holderGender = holderGender;
    }

    public String getCourseName() {
        return courseName;
    }

    public void setCourseName(String courseName) {
        this.courseName = courseName;
    }

    public String getUniversityName() {
        return universityName;
    }

    public void setUniversityName(String universityName) {
        this.universityName = universityName;
    }

    public String getPrincipalName() {
        return principalName;
    }

    public void setPrincipalName(String principalName) {
        this.principalName = principalName;
    }

    public BigDecimal getScore() {
        return score;
    }

    public void setScore(BigDecimal score) {
        this.score = score;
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
