package org.office.starter.dto;

import java.util.List;

/**
 * 完成情况分析DTO
 */
public class CompletionAnalysisDTO {
    private Double averageCompletionRate; // 平均完成率
    private Integer totalCourses;          // 总课程数
    private Integer completedCourses;     // 已完成课程数
    private Integer inProgressCourses;    // 进行中课程数
    /**
     * 按课程维度的完成情况（用于“课程完成情况”图表）
     */
    private List<CourseCompletionDTO> courses;

    // Getters and Setters
    public Double getAverageCompletionRate() {
        return averageCompletionRate;
    }

    public void setAverageCompletionRate(Double averageCompletionRate) {
        this.averageCompletionRate = averageCompletionRate;
    }

    public Integer getTotalCourses() {
        return totalCourses;
    }

    public void setTotalCourses(Integer totalCourses) {
        this.totalCourses = totalCourses;
    }

    public Integer getCompletedCourses() {
        return completedCourses;
    }

    public void setCompletedCourses(Integer completedCourses) {
        this.completedCourses = completedCourses;
    }

    public Integer getInProgressCourses() {
        return inProgressCourses;
    }

    public void setInProgressCourses(Integer inProgressCourses) {
        this.inProgressCourses = inProgressCourses;
    }

    public List<CourseCompletionDTO> getCourses() {
        return courses;
    }

    public void setCourses(List<CourseCompletionDTO> courses) {
        this.courses = courses;
    }
}
