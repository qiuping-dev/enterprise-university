package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 邮件发送日志实体
 * 对应数据库表 wcu_email_send_log
 */
@Entity
@Table(name = "wcu_email_send_log", indexes = {
    @Index(name = "idx_registration_record_id", columnList = "registration_record_id"),
    @Index(name = "idx_email", columnList = "email"),
    @Index(name = "idx_email_type", columnList = "email_type"),
    @Index(name = "idx_send_status", columnList = "send_status"),
    @Index(name = "idx_created_at", columnList = "created_at")
})
public class EmailSendLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    /**
     * 报名记录ID
     */
    @Column(name = "registration_record_id", nullable = false)
    private Long registrationRecordId;

    /**
     * 收件人邮箱
     */
    @Column(name = "email", nullable = false, length = 255)
    private String email;

    /**
     * 邮件类型：approval-审核通过，rejection-审核拒绝
     */
    @Column(name = "email_type", nullable = false, length = 50)
    private String emailType;

    /**
     * 邮件主题
     */
    @Column(name = "subject", nullable = false, length = 255)
    private String subject;

    /**
     * 发送状态：0-失败，1-成功
     */
    @Column(name = "send_status", nullable = false)
    private Integer sendStatus;

    /**
     * 错误信息
     */
    @Column(name = "error_message", columnDefinition = "TEXT")
    private String errorMessage;

    /**
     * 阿里云请求ID
     */
    @Column(name = "request_id", length = 100)
    private String requestId;

    /**
     * 创建时间
     */
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getRegistrationRecordId() {
        return registrationRecordId;
    }

    public void setRegistrationRecordId(Long registrationRecordId) {
        this.registrationRecordId = registrationRecordId;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getEmailType() {
        return emailType;
    }

    public void setEmailType(String emailType) {
        this.emailType = emailType;
    }

    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public Integer getSendStatus() {
        return sendStatus;
    }

    public void setSendStatus(Integer sendStatus) {
        this.sendStatus = sendStatus;
    }

    public String getErrorMessage() {
        return errorMessage;
    }

    public void setErrorMessage(String errorMessage) {
        this.errorMessage = errorMessage;
    }

    public String getRequestId() {
        return requestId;
    }

    public void setRequestId(String requestId) {
        this.requestId = requestId;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
