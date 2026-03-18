package org.office.starter.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 课程进度DTO
 */
public class CourseProgressDTO {
    private Long courseId;
    private String courseName;
    private Integer status;           // 0=已取消，1=进行中，2=已完成
    private BigDecimal progress;      // 进度百分比（0-100）
    private Double studyHours;       // 学习时长（小时）
    private LocalDateTime lastStudyTime; // 最后学习时间
    private LocalDateTime enrolledAt;   // 报名时间

    // Getters and Setters
    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public String getCourseName() {
        return courseName;
    }

    public void setCourseName(String courseName) {
        this.courseName = courseName;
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

    public Double getStudyHours() {
        return studyHours;
    }

    public void setStudyHours(Double studyHours) {
        this.studyHours = studyHours;
    }

    public LocalDateTime getLastStudyTime() {
        return lastStudyTime;
    }

    public void setLastStudyTime(LocalDateTime lastStudyTime) {
        this.lastStudyTime = lastStudyTime;
    }

    public LocalDateTime getEnrolledAt() {
        return enrolledAt;
    }

    public void setEnrolledAt(LocalDateTime enrolledAt) {
        this.enrolledAt = enrolledAt;
    }
}
