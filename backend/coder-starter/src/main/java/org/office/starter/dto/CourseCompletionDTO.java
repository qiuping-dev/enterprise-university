package org.office.starter.dto;

/**
 * 单课程完成情况（教师数据分析 - 课程完成情况图表）
 */
public class CourseCompletionDTO {
    private Long courseId;
    private String courseName;
    /**
     * 完成率（百分比，0-100）
     */
    private Double completionRate;
    /**
     * 参与人数（该课程下有学习/报名记录的学生数，去重）
     */
    private Long students;

    public CourseCompletionDTO() {
    }

    public CourseCompletionDTO(Long courseId, String courseName, Double completionRate, Long students) {
        this.courseId = courseId;
        this.courseName = courseName;
        this.completionRate = completionRate;
        this.students = students;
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

    public Double getCompletionRate() {
        return completionRate;
    }

    public void setCompletionRate(Double completionRate) {
        this.completionRate = completionRate;
    }

    public Long getStudents() {
        return students;
    }

    public void setStudents(Long students) {
        this.students = students;
    }
}

