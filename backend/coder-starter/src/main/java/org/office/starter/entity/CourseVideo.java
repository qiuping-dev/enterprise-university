package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 课程视频实体
 */
@Entity
@Table(name = "wcu_course_video")
public class CourseVideo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 课程章节ID（关联wcu_course_chapter表的id，课程视频必填，独立视频可为NULL）
     */
    @Column(name = "course_chapter_id")
    private Long courseChapterId;

    /**
     * 视频名称
     */
    @Column(name = "video_name", nullable = false, length = 200)
    private String videoName;

    /**
     * 视频类型（MP4, AVI等）
     */
    @Column(name = "video_type", nullable = false, length = 20)
    private String videoType;

    /**
     * 视频文件URL
     */
    @Column(name = "video_url", nullable = false, length = 500)
    private String videoUrl;

    /**
     * 视频时长（格式：HH:MM:SS 或 MM:SS）
     */
    @Column(name = "duration", length = 20)
    private String duration;

    /**
     * 文件大小（字节）
     */
    @Column(name = "file_size", nullable = false)
    private Long fileSize = 0L;

    /**
     * 描述
     */
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    /**
     * 关联企业ID（关联wcu_enterprise_applications表的id）
     */
    @Column(name = "enterprise_id", nullable = false)
    private Long enterpriseId;

    /**
     * 教师ID（关联wcu_teacher_info表的id）
     */
    @Column(name = "teacher_id", nullable = false)
    private Integer teacherId;

    /**
     * 视频分类：course/independent/guest_speech
     */
    @Column(name = "video_category", length = 50)
    private String videoCategory;

    /**
     * 视频标签，多个用逗号分隔
     */
    @Column(name = "tags", length = 500)
    private String tags;

    /**
     * 状态：pending/published/offline
     */
    @Column(name = "status", length = 20)
    private String status = "pending";

    /**
     * 是否为独立视频：0-否，1-是
     */
    @Column(name = "is_independent")
    private Boolean isIndependent = false;

    /**
     * 活动名称（嘉宾讲话视频使用）
     */
    @Column(name = "event_name", length = 200)
    private String eventName;

    /**
     * 活动主题（嘉宾讲话视频使用）
     */
    @Column(name = "event_theme", length = 200)
    private String eventTheme;

    /**
     * 活动日期（嘉宾讲话视频使用）
     */
    @Column(name = "event_date")
    private java.time.LocalDate eventDate;

    /**
     * 活动地点（嘉宾讲话视频使用）
     */
    @Column(name = "event_location", length = 200)
    private String eventLocation;

    @Column(name = "created_at", insertable = false, updatable = false, columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createdAt;

    @Column(name = "updated_at", insertable = false, updatable = false, columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP")
    private LocalDateTime updatedAt;

    public CourseVideo() {
    }

    public CourseVideo(Long courseChapterId, String videoName, String videoType, String videoUrl) {
        this.courseChapterId = courseChapterId;
        this.videoName = videoName;
        this.videoType = videoType;
        this.videoUrl = videoUrl;
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getCourseChapterId() {
        return courseChapterId;
    }

    public void setCourseChapterId(Long courseChapterId) {
        this.courseChapterId = courseChapterId;
    }

    public String getVideoName() {
        return videoName;
    }

    public void setVideoName(String videoName) {
        this.videoName = videoName;
    }

    public String getVideoType() {
        return videoType;
    }

    public void setVideoType(String videoType) {
        this.videoType = videoType;
    }

    public String getVideoUrl() {
        return videoUrl;
    }

    public void setVideoUrl(String videoUrl) {
        this.videoUrl = videoUrl;
    }

    public String getDuration() {
        return duration;
    }

    public void setDuration(String duration) {
        this.duration = duration;
    }

    public Long getFileSize() {
        return fileSize;
    }

    public void setFileSize(Long fileSize) {
        this.fileSize = fileSize;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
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

    public Long getEnterpriseId() {
        return enterpriseId;
    }

    public void setEnterpriseId(Long enterpriseId) {
        this.enterpriseId = enterpriseId;
    }

    public Integer getTeacherId() {
        return teacherId;
    }

    public void setTeacherId(Integer teacherId) {
        this.teacherId = teacherId;
    }

    public String getVideoCategory() {
        return videoCategory;
    }

    public void setVideoCategory(String videoCategory) {
        this.videoCategory = videoCategory;
    }

    public String getTags() {
        return tags;
    }

    public void setTags(String tags) {
        this.tags = tags;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Boolean getIsIndependent() {
        return isIndependent;
    }

    public void setIsIndependent(Boolean isIndependent) {
        this.isIndependent = isIndependent;
    }

    public String getEventName() {
        return eventName;
    }

    public void setEventName(String eventName) {
        this.eventName = eventName;
    }

    public String getEventTheme() {
        return eventTheme;
    }

    public void setEventTheme(String eventTheme) {
        this.eventTheme = eventTheme;
    }

    public java.time.LocalDate getEventDate() {
        return eventDate;
    }

    public void setEventDate(java.time.LocalDate eventDate) {
        this.eventDate = eventDate;
    }

    public String getEventLocation() {
        return eventLocation;
    }

    public void setEventLocation(String eventLocation) {
        this.eventLocation = eventLocation;
    }
}










