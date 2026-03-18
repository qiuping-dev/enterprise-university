package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 用户每日学习时长增量记录实体
 * 对应数据库表 wcu_user_daily_study_duration
 * 用于记录用户每天的学习时长增量，支持按日期准确统计
 */
@Entity
@Table(name = "wcu_user_daily_study_duration", indexes = {
    @Index(name = "idx_user_id", columnList = "user_id"),
    @Index(name = "idx_user_course_id", columnList = "user_course_id"),
    @Index(name = "idx_course_id", columnList = "course_id"),
    @Index(name = "idx_video_id", columnList = "video_id"),
    @Index(name = "idx_study_date", columnList = "study_date"),
    @Index(name = "idx_user_date", columnList = "user_id,study_date"),
    @Index(name = "idx_user_course_date", columnList = "user_id,course_id,study_date")
})
public class UserDailyStudyDuration {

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
     * 视频ID（关联wcu_course_video.id，章节学习时可为0）
     */
    @Column(name = "video_id", nullable = false)
    private Long videoId = 0L;

    /**
     * 学习日期（只记录日期，不包含时间）
     */
    @Column(name = "study_date", nullable = false)
    private LocalDate studyDate;

    /**
     * 学习时长增量（秒）- 本次学习增加的时长
     */
    @Column(name = "duration_increment", nullable = false)
    private Integer durationIncrement = 0;

    /**
     * 类型：1=视频学习，2=章节学习
     */
    @Column(name = "type", nullable = false)
    private Integer type = 1;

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

    public LocalDate getStudyDate() {
        return studyDate;
    }

    public void setStudyDate(LocalDate studyDate) {
        this.studyDate = studyDate;
    }

    public Integer getDurationIncrement() {
        return durationIncrement;
    }

    public void setDurationIncrement(Integer durationIncrement) {
        this.durationIncrement = durationIncrement;
    }

    public Integer getType() {
        return type;
    }

    public void setType(Integer type) {
        this.type = type;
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
