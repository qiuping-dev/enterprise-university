package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * API请求日志实体
 * 对应数据库表 wcu_login_log
 */
@Entity
@Table(name = "wcu_login_log")
public class WcuLoginLog {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;
    
    /**
     * IP地址
     */
    @Column(name = "ip", nullable = false, length = 200)
    private String ip;
    
    /**
     * 请求用户ID
     */
    @Column(name = "user_id", nullable = false)
    private Long userId;
    
    /**
     * 请求方法（GET, POST 等）
     */
    @Column(name = "method", nullable = false, length = 10)
    private String method;
    
    /**
     * 请求 URL
     */
    @Column(name = "url", nullable = false, length = 255)
    private String url;
    
    /**
     * 版本
     */
    @Column(name = "version", nullable = false, length = 20)
    private String version;
    
    /**
     * 路径
     */
    @Column(name = "path", nullable = false, length = 255)
    private String path;
    
    /**
     * 请求数据
     */
    @Column(name = "request_data", columnDefinition = "TEXT")
    private String requestData;
    
    /**
     * 错误信息
     */
    @Column(name = "error_message", columnDefinition = "TEXT")
    private String errorMessage;
    
    /**
     * 错误堆栈
     */
    @Column(name = "error_trace", columnDefinition = "MEDIUMTEXT")
    private String errorTrace;
    
    /**
     * 请求结束时间
     */
    @Column(name = "end_time")
    private LocalDateTime endTime;
    
    /**
     * 创建时间
     */
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    /**
     * 更新时间
     */
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (endTime == null) {
            endTime = LocalDateTime.now();
        }
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
    
    public WcuLoginLog() {
    }
    
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getIp() {
        return ip;
    }
    
    public void setIp(String ip) {
        this.ip = ip;
    }
    
    public Long getUserId() {
        return userId;
    }
    
    public void setUserId(Long userId) {
        this.userId = userId;
    }
    
    public String getMethod() {
        return method;
    }
    
    public void setMethod(String method) {
        this.method = method;
    }
    
    public String getUrl() {
        return url;
    }
    
    public void setUrl(String url) {
        this.url = url;
    }
    
    public String getVersion() {
        return version;
    }
    
    public void setVersion(String version) {
        this.version = version;
    }
    
    public String getPath() {
        return path;
    }
    
    public void setPath(String path) {
        this.path = path;
    }
    
    public String getRequestData() {
        return requestData;
    }
    
    public void setRequestData(String requestData) {
        this.requestData = requestData;
    }
    
    public String getErrorMessage() {
        return errorMessage;
    }
    
    public void setErrorMessage(String errorMessage) {
        this.errorMessage = errorMessage;
    }
    
    public String getErrorTrace() {
        return errorTrace;
    }
    
    public void setErrorTrace(String errorTrace) {
        this.errorTrace = errorTrace;
    }
    
    public LocalDateTime getEndTime() {
        return endTime;
    }
    
    public void setEndTime(LocalDateTime endTime) {
        this.endTime = endTime;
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






