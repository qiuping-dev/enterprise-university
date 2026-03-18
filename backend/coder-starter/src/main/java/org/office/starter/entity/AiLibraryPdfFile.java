package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * AI图书馆PDF文件实体
 * 对应数据库表 wcu_ai_library_pdf_files
 */
@Entity
@Table(name = "wcu_ai_library_pdf_files", indexes = {
    @Index(name = "idx_processing_status", columnList = "processing_status"),
    @Index(name = "idx_upload_user_id", columnList = "upload_user_id")
}, uniqueConstraints = {
    @UniqueConstraint(name = "uk_file_hash", columnNames = "file_hash")
})
public class AiLibraryPdfFile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 原始文件名
     */
    @Column(name = "original_filename", nullable = false, length = 255)
    private String originalFilename;

    /**
     * 存储文件名（UUID）
     */
    @Column(name = "stored_filename", nullable = false, length = 255)
    private String storedFilename;

    /**
     * 文件存储路径（OSS路径或本地路径）
     */
    @Column(name = "file_path", nullable = false, length = 500)
    private String filePath;

    /**
     * 文件大小（字节）
     */
    @Column(name = "file_size", nullable = false)
    private Long fileSize;

    /**
     * 文件MD5哈希值（用于去重）
     */
    @Column(name = "file_hash", nullable = false, length = 64, unique = true)
    private String fileHash;

    /**
     * 上传用户ID
     */
    @Column(name = "upload_user_id", nullable = false)
    private Long uploadUserId;

    /**
     * 处理状态：pending(待处理), processing(处理中), completed(已完成), failed(失败)
     */
    @Column(name = "processing_status", nullable = false, length = 20)
    private String processingStatus = "pending";

    /**
     * 处理错误信息
     */
    @Column(name = "processing_error", columnDefinition = "TEXT")
    private String processingError;

    /**
     * RAGFlow 文档ID（用于按书检索/聊天）
     */
    @Column(name = "ragflow_document_id", length = 64)
    private String ragflowDocumentId;

    /**
     * 处理时间（开始或完成时间）
     */
    @Column(name = "processing_at")
    private LocalDateTime processingAt;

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

    public AiLibraryPdfFile() {
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getOriginalFilename() {
        return originalFilename;
    }

    public void setOriginalFilename(String originalFilename) {
        this.originalFilename = originalFilename;
    }

    public String getStoredFilename() {
        return storedFilename;
    }

    public void setStoredFilename(String storedFilename) {
        this.storedFilename = storedFilename;
    }

    public String getFilePath() {
        return filePath;
    }

    public void setFilePath(String filePath) {
        this.filePath = filePath;
    }

    public Long getFileSize() {
        return fileSize;
    }

    public void setFileSize(Long fileSize) {
        this.fileSize = fileSize;
    }

    public String getFileHash() {
        return fileHash;
    }

    public void setFileHash(String fileHash) {
        this.fileHash = fileHash;
    }

    public Long getUploadUserId() {
        return uploadUserId;
    }

    public void setUploadUserId(Long uploadUserId) {
        this.uploadUserId = uploadUserId;
    }

    public String getProcessingStatus() {
        return processingStatus;
    }

    public void setProcessingStatus(String processingStatus) {
        this.processingStatus = processingStatus;
    }

    public String getProcessingError() {
        return processingError;
    }

    public void setProcessingError(String processingError) {
        this.processingError = processingError;
    }

    public String getRagflowDocumentId() {
        return ragflowDocumentId;
    }

    public void setRagflowDocumentId(String ragflowDocumentId) {
        this.ragflowDocumentId = ragflowDocumentId;
    }

    public LocalDateTime getProcessingAt() {
        return processingAt;
    }

    public void setProcessingAt(LocalDateTime processingAt) {
        this.processingAt = processingAt;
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
