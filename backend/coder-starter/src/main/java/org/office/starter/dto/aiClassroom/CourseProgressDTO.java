package org.office.starter.dto.aiClassroom;

import java.math.BigDecimal;

/**
 * 课程进度DTO
 */
public class CourseProgressDTO {
    /**
     * 课程ID
     */
    private Long courseId;
    
    /**
     * 课程名称
     */
    private String courseName;
    
    /**
     * 学习进度（0-100）
     */
    private BigDecimal progress;
    
    /**
     * 学习时长（小时）
     */
    private Double hours;
    
    /**
     * 状态：completed=已完成，in-progress=进行中
     */
    private String status;

    public CourseProgressDTO() {
    }

    public CourseProgressDTO(Long courseId, String courseName, BigDecimal progress, Double hours, String status) {
        this.courseId = courseId;
        this.courseName = courseName;
        this.progress = progress;
        this.hours = hours;
        this.status = status;
    }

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

    public BigDecimal getProgress() {
        return progress;
    }

    public void setProgress(BigDecimal progress) {
        this.progress = progress;
    }

    public Double getHours() {
        return hours;
    }

    public void setHours(Double hours) {
        this.hours = hours;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
