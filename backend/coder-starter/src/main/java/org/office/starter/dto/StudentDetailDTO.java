package org.office.starter.dto;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 学生详情DTO
 */
public class StudentDetailDTO {
    private Long id;
    private String name;
    private String phone;
    private String email;
    /**
     * 用户类型：scholar-学者，teacher-教师
     */
    private String userType;
    private LocalDateTime createdAt;
    private Long enterpriseId;
    private String enterpriseName;
    private List<CourseProgressDTO> courseProgress;  // 课程进度
    private StudyHoursDTO studyHours;                 // 学时统计
    private GradeStatisticsDTO gradeStatistics;       // 成绩统计
    private List<ExamRecordDTO> examRecords;          // 考试记录
    private List<CertificateDTO> certificates;        // 证书信息

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getUserType() {
        return userType;
    }

    public void setUserType(String userType) {
        this.userType = userType;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public Long getEnterpriseId() {
        return enterpriseId;
    }

    public void setEnterpriseId(Long enterpriseId) {
        this.enterpriseId = enterpriseId;
    }

    public String getEnterpriseName() {
        return enterpriseName;
    }

    public void setEnterpriseName(String enterpriseName) {
        this.enterpriseName = enterpriseName;
    }

    public List<CourseProgressDTO> getCourseProgress() {
        return courseProgress;
    }

    public void setCourseProgress(List<CourseProgressDTO> courseProgress) {
        this.courseProgress = courseProgress;
    }

    public StudyHoursDTO getStudyHours() {
        return studyHours;
    }

    public void setStudyHours(StudyHoursDTO studyHours) {
        this.studyHours = studyHours;
    }

    public GradeStatisticsDTO getGradeStatistics() {
        return gradeStatistics;
    }

    public void setGradeStatistics(GradeStatisticsDTO gradeStatistics) {
        this.gradeStatistics = gradeStatistics;
    }

    public List<ExamRecordDTO> getExamRecords() {
        return examRecords;
    }

    public void setExamRecords(List<ExamRecordDTO> examRecords) {
        this.examRecords = examRecords;
    }

    public List<CertificateDTO> getCertificates() {
        return certificates;
    }

    public void setCertificates(List<CertificateDTO> certificates) {
        this.certificates = certificates;
    }
}
