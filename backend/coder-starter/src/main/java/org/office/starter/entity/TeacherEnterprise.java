package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 教师-企业关联实体
 * 对应数据库表 wcu_teacher_enterprise
 * 用于存储教师与企业的多对多关联关系
 */
@Entity
@Table(name = "wcu_teacher_enterprise", indexes = {
    @Index(name = "idx_teacher_info_id", columnList = "teacher_info_id"),
    @Index(name = "idx_enterprise_application_id", columnList = "enterprise_application_id"),
    @Index(name = "idx_teacher_enterprise", columnList = "teacher_info_id,enterprise_application_id"),
    @Index(name = "idx_created_at", columnList = "created_at"),
    @Index(name = "idx_match_status", columnList = "match_status"),
    @Index(name = "idx_matched_at", columnList = "matched_at")
})
public class TeacherEnterprise {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    /**
     * 教师信息ID（关联wcu_teacher_info表的id）
     */
    @Column(name = "teacher_info_id", nullable = false)
    private Integer teacherInfoId;

    /**
     * 企业入驻申请ID（关联wcu_enterprise_applications表的id）
     */
    @Column(name = "enterprise_application_id", nullable = false)
    private Long enterpriseApplicationId;

    /**
     * 匹配状态：0-待讲师确认，1-讲师已同意，2-讲师已拒绝，3-管理员已取消
     */
    @Column(name = "match_status", nullable = false)
    private Integer matchStatus = 0;

    /**
     * 匹配原因/说明（管理员填写）
     */
    @Column(name = "match_reason", columnDefinition = "TEXT")
    private String matchReason;

    /**
     * 匹配操作人（管理员用户ID）
     */
    @Column(name = "matched_by", length = 100)
    private String matchedBy;

    /**
     * 匹配来源：admin-管理员匹配，teacher-教师自主关联
     */
    @Column(name = "match_source", length = 20)
    private String matchSource;

    /**
     * 匹配时间
     */
    @Column(name = "matched_at")
    private LocalDateTime matchedAt;

    /**
     * 讲师响应时间
     */
    @Column(name = "teacher_response_at")
    private LocalDateTime teacherResponseAt;

    /**
     * 讲师响应备注
     */
    @Column(name = "teacher_response_comment", columnDefinition = "TEXT")
    private String teacherResponseComment;

    /**
     * 创建时间
     */
    @Column(name = "created_at", nullable = false, updatable = false, 
            columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @Column(name = "updated_at", nullable = false, 
            columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP")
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

    public TeacherEnterprise() {
    }

    public TeacherEnterprise(Integer teacherInfoId, Long enterpriseApplicationId) {
        this.teacherInfoId = teacherInfoId;
        this.enterpriseApplicationId = enterpriseApplicationId;
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Integer getTeacherInfoId() {
        return teacherInfoId;
    }

    public void setTeacherInfoId(Integer teacherInfoId) {
        this.teacherInfoId = teacherInfoId;
    }

    public Long getEnterpriseApplicationId() {
        return enterpriseApplicationId;
    }

    public void setEnterpriseApplicationId(Long enterpriseApplicationId) {
        this.enterpriseApplicationId = enterpriseApplicationId;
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

    public Integer getMatchStatus() {
        return matchStatus;
    }

    public void setMatchStatus(Integer matchStatus) {
        this.matchStatus = matchStatus;
    }

    public String getMatchReason() {
        return matchReason;
    }

    public void setMatchReason(String matchReason) {
        this.matchReason = matchReason;
    }

    public String getMatchedBy() {
        return matchedBy;
    }

    public void setMatchedBy(String matchedBy) {
        this.matchedBy = matchedBy;
    }

    public LocalDateTime getMatchedAt() {
        return matchedAt;
    }

    public void setMatchedAt(LocalDateTime matchedAt) {
        this.matchedAt = matchedAt;
    }

    public LocalDateTime getTeacherResponseAt() {
        return teacherResponseAt;
    }

    public void setTeacherResponseAt(LocalDateTime teacherResponseAt) {
        this.teacherResponseAt = teacherResponseAt;
    }

    public String getTeacherResponseComment() {
        return teacherResponseComment;
    }

    public void setTeacherResponseComment(String teacherResponseComment) {
        this.teacherResponseComment = teacherResponseComment;
    }

    public String getMatchSource() {
        return matchSource;
    }

    public void setMatchSource(String matchSource) {
        this.matchSource = matchSource;
    }
}
