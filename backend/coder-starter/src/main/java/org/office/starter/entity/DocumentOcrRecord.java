package org.office.starter.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

/**
 * OCR识别记录
 */
@Entity
@Table(name = "wcu_document_ocr_record", indexes = {
        @Index(name = "idx_document_ocr_biz_type", columnList = "biz_type"),
        @Index(name = "idx_document_ocr_user_id", columnList = "user_id"),
        @Index(name = "idx_document_ocr_enterprise_id", columnList = "enterprise_id")
})
public class DocumentOcrRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "biz_type", nullable = false, length = 50)
    private String bizType;

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "enterprise_id")
    private Long enterpriseId;

    @Column(name = "front_file_url", length = 500)
    private String frontFileUrl;

    @Column(name = "back_file_url", length = 500)
    private String backFileUrl;

    @Column(name = "single_file_url", length = 500)
    private String singleFileUrl;

    @Column(name = "ocr_provider", length = 50)
    private String ocrProvider;

    @Column(name = "ocr_status", length = 20)
    private String ocrStatus;

    @Column(name = "parsed_result_json", columnDefinition = "TEXT")
    private String parsedResultJson;

    @Column(name = "raw_result_json", columnDefinition = "TEXT")
    private String rawResultJson;

    @Column(name = "error_message", length = 500)
    private String errorMessage;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getBizType() {
        return bizType;
    }

    public void setBizType(String bizType) {
        this.bizType = bizType;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public Long getEnterpriseId() {
        return enterpriseId;
    }

    public void setEnterpriseId(Long enterpriseId) {
        this.enterpriseId = enterpriseId;
    }

    public String getFrontFileUrl() {
        return frontFileUrl;
    }

    public void setFrontFileUrl(String frontFileUrl) {
        this.frontFileUrl = frontFileUrl;
    }

    public String getBackFileUrl() {
        return backFileUrl;
    }

    public void setBackFileUrl(String backFileUrl) {
        this.backFileUrl = backFileUrl;
    }

    public String getSingleFileUrl() {
        return singleFileUrl;
    }

    public void setSingleFileUrl(String singleFileUrl) {
        this.singleFileUrl = singleFileUrl;
    }

    public String getOcrProvider() {
        return ocrProvider;
    }

    public void setOcrProvider(String ocrProvider) {
        this.ocrProvider = ocrProvider;
    }

    public String getOcrStatus() {
        return ocrStatus;
    }

    public void setOcrStatus(String ocrStatus) {
        this.ocrStatus = ocrStatus;
    }

    public String getParsedResultJson() {
        return parsedResultJson;
    }

    public void setParsedResultJson(String parsedResultJson) {
        this.parsedResultJson = parsedResultJson;
    }

    public String getRawResultJson() {
        return rawResultJson;
    }

    public void setRawResultJson(String rawResultJson) {
        this.rawResultJson = rawResultJson;
    }

    public String getErrorMessage() {
        return errorMessage;
    }

    public void setErrorMessage(String errorMessage) {
        this.errorMessage = errorMessage;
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
