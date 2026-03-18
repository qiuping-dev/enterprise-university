package org.office.starter.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 资源库视频DTO（包含关联数据）
 * 用于资源库页面展示，包含企业名称、教师名称、统计数据等
 */
public class ResourceVideoDTO {
    
    // ========== 基础字段（来自CourseVideo） ==========
    private Long id;
    private Long courseChapterId;
    private String videoName;
    private String videoCategory;  // course/independent/guest_speech
    private String videoType;
    private String videoUrl;
    private String duration;
    private Long fileSize;
    private String description;
    private Long enterpriseId;
    private Integer teacherId;
    private String tags;
    private String status;  // pending/published/offline
    private Boolean isIndependent;
    
    // ========== 嘉宾讲话相关字段 ==========
    private String eventName;
    private String eventTheme;
    private LocalDate eventDate;
    private String eventLocation;
    
    // ========== 关联字段（需要查询） ==========
    private String enterpriseName;  // 来自EnterpriseApplication.companyName
    private String teacherName;     // 来自TeacherInfo.fullName
    private String teacherAvatar;   // 来自TeacherInfo（可选）
    
    // ========== 统计字段（来自VideoStatistics） ==========
    private Integer playCount = 0;
    private Integer learnerCount = 0;
    private BigDecimal averageRating = BigDecimal.ZERO;
    
    // ========== 时间字段 ==========
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public ResourceVideoDTO() {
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
    
    public String getVideoCategory() {
        return videoCategory;
    }
    
    public void setVideoCategory(String videoCategory) {
        this.videoCategory = videoCategory;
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
    
    public LocalDate getEventDate() {
        return eventDate;
    }
    
    public void setEventDate(LocalDate eventDate) {
        this.eventDate = eventDate;
    }
    
    public String getEventLocation() {
        return eventLocation;
    }
    
    public void setEventLocation(String eventLocation) {
        this.eventLocation = eventLocation;
    }
    
    public String getEnterpriseName() {
        return enterpriseName;
    }
    
    public void setEnterpriseName(String enterpriseName) {
        this.enterpriseName = enterpriseName;
    }
    
    public String getTeacherName() {
        return teacherName;
    }
    
    public void setTeacherName(String teacherName) {
        this.teacherName = teacherName;
    }
    
    public String getTeacherAvatar() {
        return teacherAvatar;
    }
    
    public void setTeacherAvatar(String teacherAvatar) {
        this.teacherAvatar = teacherAvatar;
    }
    
    public Integer getPlayCount() {
        return playCount;
    }
    
    public void setPlayCount(Integer playCount) {
        this.playCount = playCount;
    }
    
    public Integer getLearnerCount() {
        return learnerCount;
    }
    
    public void setLearnerCount(Integer learnerCount) {
        this.learnerCount = learnerCount;
    }
    
    public BigDecimal getAverageRating() {
        return averageRating;
    }
    
    public void setAverageRating(BigDecimal averageRating) {
        this.averageRating = averageRating;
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
