package org.office.starter.dto;

import java.time.LocalDateTime;

/**
 * 证书验证结果DTO（公开接口返回，信息脱敏）
 */
public class CertificateVerifyDTO {
    private boolean valid;                  // 证书是否有效
    private String certificateNumber;       // 证书编号
    private String holderName;              // 持证人姓名（脱敏：张*三）
    private String courseName;              // 课程名称
    private String universityName;          // 企业大学名称
    private LocalDateTime issuedAt;         // 颁发日期
    private String status;                  // 状态描述

    // Getters and Setters

    public boolean isValid() {
        return valid;
    }

    public void setValid(boolean valid) {
        this.valid = valid;
    }

    public String getCertificateNumber() {
        return certificateNumber;
    }

    public void setCertificateNumber(String certificateNumber) {
        this.certificateNumber = certificateNumber;
    }

    public String getHolderName() {
        return holderName;
    }

    public void setHolderName(String holderName) {
        this.holderName = holderName;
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

    public LocalDateTime getIssuedAt() {
        return issuedAt;
    }

    public void setIssuedAt(LocalDateTime issuedAt) {
        this.issuedAt = issuedAt;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
