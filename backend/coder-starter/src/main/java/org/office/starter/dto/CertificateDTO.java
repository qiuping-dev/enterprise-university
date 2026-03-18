package org.office.starter.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 证书DTO
 * 证书信息从wcu_certificates表获取，考试通过后自动生成（一考一证）
 */
public class CertificateDTO {
    private Long id;
    private Integer examId;
    private String examName;
    private String certificateNumber;       // 证书编号
    private LocalDateTime issuedAt;         // 颁发时间
    private String certificateUrl;          // 证书PDF下载地址

    // 新增字段
    private String holderName;              // 持证人姓名
    private Integer holderGender;           // 持证人性别：0=未知,1=男,2=女
    private String courseName;              // 课程名称
    private String universityName;          // 企业大学名称
    private String principalName;           // 校长/负责人姓名
    private BigDecimal score;               // 考试得分
    private String verifyCode;              // 验证码（外部扫码验证用）
    private Integer pdfGenerationStatus;    // PDF生成状态：0=待生成,1=生成中,2=成功,3=失败

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Integer getExamId() {
        return examId;
    }

    public void setExamId(Integer examId) {
        this.examId = examId;
    }

    public String getExamName() {
        return examName;
    }

    public void setExamName(String examName) {
        this.examName = examName;
    }

    public String getCertificateNumber() {
        return certificateNumber;
    }

    public void setCertificateNumber(String certificateNumber) {
        this.certificateNumber = certificateNumber;
    }

    public LocalDateTime getIssuedAt() {
        return issuedAt;
    }

    public void setIssuedAt(LocalDateTime issuedAt) {
        this.issuedAt = issuedAt;
    }

    public String getCertificateUrl() {
        return certificateUrl;
    }

    public void setCertificateUrl(String certificateUrl) {
        this.certificateUrl = certificateUrl;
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

    public String getVerifyCode() {
        return verifyCode;
    }

    public void setVerifyCode(String verifyCode) {
        this.verifyCode = verifyCode;
    }

    public Integer getPdfGenerationStatus() {
        return pdfGenerationStatus;
    }

    public void setPdfGenerationStatus(Integer pdfGenerationStatus) {
        this.pdfGenerationStatus = pdfGenerationStatus;
    }
}
