package org.office.starter.dto;

import java.time.LocalDateTime;

/**
 * 学生列表DTO
 */
public class StudentDTO {
    private Long id;
    private String name;
    private String phone;
    private String email;
    /**
     * 用户类型：scholar-学者，teacher-教师
     */
    private String userType;
    private Double totalHours;        // 累计学时（小时）
    private Integer coursesCompleted; // 已完成课程数
    private Integer coursesInProgress;// 进行中课程数
    private LocalDateTime lastStudyTime; // 最后学习时间
    private LocalDateTime lastLoginTime;  // 最后登录时间
    private Long enterpriseId;
    private String enterpriseName;
    private LocalDateTime createdAt;  // 注册时间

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

    public Double getTotalHours() {
        return totalHours;
    }

    public void setTotalHours(Double totalHours) {
        this.totalHours = totalHours;
    }

    public Integer getCoursesCompleted() {
        return coursesCompleted;
    }

    public void setCoursesCompleted(Integer coursesCompleted) {
        this.coursesCompleted = coursesCompleted;
    }

    public Integer getCoursesInProgress() {
        return coursesInProgress;
    }

    public void setCoursesInProgress(Integer coursesInProgress) {
        this.coursesInProgress = coursesInProgress;
    }

    public LocalDateTime getLastStudyTime() {
        return lastStudyTime;
    }

    public void setLastStudyTime(LocalDateTime lastStudyTime) {
        this.lastStudyTime = lastStudyTime;
    }

    public LocalDateTime getLastLoginTime() {
        return lastLoginTime;
    }

    public void setLastLoginTime(LocalDateTime lastLoginTime) {
        this.lastLoginTime = lastLoginTime;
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

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
