package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 用户课程关联实体
 * 对应数据库表 wcu_user_course
 */
@Entity
@Table(name = "wcu_user_course", indexes = {
    @Index(name = "idx_user_id", columnList = "user_id"),
    @Index(name = "idx_enterprise_id", columnList = "enterprise_id"),
    @Index(name = "idx_course_id", columnList = "course_id"),
    @Index(name = "idx_join_type", columnList = "join_type"),
    @Index(name = "idx_payment_order_id", columnList = "payment_order_id"),
    @Index(name = "idx_status", columnList = "status"),
    @Index(name = "idx_user_course", columnList = "user_id,course_id"),
    @Index(name = "idx_deleted_at", columnList = "deleted_at"),
    @Index(name = "idx_created_at", columnList = "created_at")
})
public class UserCourse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    /**
     * 用户ID
     */
    @Column(name = "user_id", nullable = false)
    private Long userId = 0L;

    /**
     * 企业ID
     */
    @Column(name = "enterprise_id", nullable = false)
    private Long enterpriseId = 0L;

    /**
     * 课程ID（关联wcu_course_chapter.id的课程）
     */
    @Column(name = "course_id", nullable = false)
    private Long courseId = 0L;

    /**
     * 加入类型：0=普通，1=支付，2=第三方，3=系统导入
     */
    @Column(name = "join_type", nullable = false)
    private Integer joinType = 0;

    /**
     * 支付订单ID（当join_type=1时关联支付单）
     */
    @Column(name = "payment_order_id")
    private Long paymentOrderId;

    /**
     * 状态：0=已取消，1=进行中，2=已完成
     */
    @Column(name = "status", nullable = false)
    private Integer status = 1;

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

    /**
     * 删除时间（软删除）
     */
    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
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

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public Integer getJoinType() {
        return joinType;
    }

    public void setJoinType(Integer joinType) {
        this.joinType = joinType;
    }

    public Long getPaymentOrderId() {
        return paymentOrderId;
    }

    public void setPaymentOrderId(Long paymentOrderId) {
        this.paymentOrderId = paymentOrderId;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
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


