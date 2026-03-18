package org.office.starter.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 用户课程章节进度实体
 * 对应数据库表 wcu_user_course_chapter_progress
 */
@Entity
@Table(name = "wcu_user_course_chapter_progress", indexes = {
    @Index(name = "idx_user_id", columnList = "user_id"),
    @Index(name = "idx_user_course_id", columnList = "user_course_id"),
    @Index(name = "idx_course_id", columnList = "course_id"),
    @Index(name = "idx_status", columnList = "status"),
    @Index(name = "idx_user_course_chapter", columnList = "user_id,course_id"),
    @Index(name = "idx_last_study_time", columnList = "last_study_time")
})
public class UserCourseChapterProgress {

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
     * 用户课程关联ID（关联wcu_user_course.id）
     */
    @Column(name = "user_course_id", nullable = false)
    private Long userCourseId = 0L;

    /**
     * 课程ID（关联wcu_course_chapter.id的课程）
     */
    @Column(name = "course_id", nullable = false)
    private Long courseId = 0L;

    /**
     * 状态：0=未开始，1=进行中，2=已完成
     */
    @Column(name = "status", nullable = false)
    private Integer status = 0;

    /**
     * 章节进度（0-100）
     */
    @Column(name = "progress", nullable = false, precision = 5, scale = 2)
    private BigDecimal progress = BigDecimal.ZERO;

    /**
     * 最后学习时间
     */
    @Column(name = "last_study_time")
    private LocalDateTime lastStudyTime;

    /**
     * 学习时长（秒）
     */
    @Column(name = "study_duration", nullable = false)
    private Integer studyDuration = 0;

    /**
     * 创建时间
     */
    @Column(name = "created_at", insertable = false, updatable = false, columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @Column(name = "updated_at", insertable = false, updatable = false, columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        if (lastStudyTime == null) {
            lastStudyTime = LocalDateTime.now();
        }
    }

    @PreUpdate
    protected void onUpdate() {
        lastStudyTime = LocalDateTime.now();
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

    public Long getUserCourseId() {
        return userCourseId;
    }

    public void setUserCourseId(Long userCourseId) {
        this.userCourseId = userCourseId;
    }

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }

    public BigDecimal getProgress() {
        return progress;
    }

    public void setProgress(BigDecimal progress) {
        this.progress = progress;
    }

    public LocalDateTime getLastStudyTime() {
        return lastStudyTime;
    }

    public void setLastStudyTime(LocalDateTime lastStudyTime) {
        this.lastStudyTime = lastStudyTime;
    }

    public Integer getStudyDuration() {
        return studyDuration;
    }

    public void setStudyDuration(Integer studyDuration) {
        this.studyDuration = studyDuration;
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
