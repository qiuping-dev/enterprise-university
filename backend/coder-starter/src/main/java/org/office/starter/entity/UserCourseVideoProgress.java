package org.office.starter.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 用户课程视频进度实体
 * 对应数据库表 wcu_user_course_video_progress
 */
@Entity
@Table(name = "wcu_user_course_video_progress", indexes = {
    @Index(name = "idx_user_id", columnList = "user_id"),
    @Index(name = "idx_user_course_id", columnList = "user_course_id"),
    @Index(name = "idx_course_id", columnList = "course_id"),
    @Index(name = "idx_video_id", columnList = "video_id"),
    @Index(name = "idx_status", columnList = "status"),
    @Index(name = "idx_is_completed", columnList = "is_completed"),
    @Index(name = "idx_user_video", columnList = "user_id,video_id"),
    @Index(name = "idx_user_course_video", columnList = "user_id,course_id,video_id"),
    @Index(name = "idx_last_play_time", columnList = "last_play_time")
})
public class UserCourseVideoProgress {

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
     * 视频ID（关联wcu_course_video.id）
     */
    @Column(name = "video_id", nullable = false)
    private Long videoId = 0L;

    /**
     * 状态：0=未开始，1=播放中，2=已完成
     */
    @Column(name = "status", nullable = false)
    private Integer status = 0;

    /**
     * 视频播放进度（0-100）
     */
    @Column(name = "progress", nullable = false, precision = 5, scale = 2)
    private BigDecimal progress = BigDecimal.ZERO;

    /**
     * 当前播放位置（秒）
     */
    @Column(name = "current_position", nullable = false)
    private Integer currentPosition = 0;

    /**
     * 视频总时长（秒）
     */
    @Column(name = "total_duration", nullable = false)
    private Integer totalDuration = 0;

    /**
     * 最后播放时间
     */
    @Column(name = "last_play_time")
    private LocalDateTime lastPlayTime;

    /**
     * 累计播放时长（秒）
     */
    @Column(name = "play_duration", nullable = false)
    private Integer playDuration = 0;

    /**
     * 是否已完成：0=未完成，1=已完成
     */
    @Column(name = "is_completed", nullable = false)
    private Integer isCompleted = 0;

    /**
     * 完成时间
     */
    @Column(name = "completed_at")
    private LocalDateTime completedAt;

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
        if (lastPlayTime == null) {
            lastPlayTime = LocalDateTime.now();
        }
    }

    @PreUpdate
    protected void onUpdate() {
        lastPlayTime = LocalDateTime.now();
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

    public Long getVideoId() {
        return videoId;
    }

    public void setVideoId(Long videoId) {
        this.videoId = videoId;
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

    public Integer getCurrentPosition() {
        return currentPosition;
    }

    public void setCurrentPosition(Integer currentPosition) {
        this.currentPosition = currentPosition;
    }

    public Integer getTotalDuration() {
        return totalDuration;
    }

    public void setTotalDuration(Integer totalDuration) {
        this.totalDuration = totalDuration;
    }

    public LocalDateTime getLastPlayTime() {
        return lastPlayTime;
    }

    public void setLastPlayTime(LocalDateTime lastPlayTime) {
        this.lastPlayTime = lastPlayTime;
    }

    public Integer getPlayDuration() {
        return playDuration;
    }

    public void setPlayDuration(Integer playDuration) {
        this.playDuration = playDuration;
    }

    public Integer getIsCompleted() {
        return isCompleted;
    }

    public void setIsCompleted(Integer isCompleted) {
        this.isCompleted = isCompleted;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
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
