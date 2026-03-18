package org.office.starter.dto;

import java.time.LocalDateTime;

/**
 * 教师企业关联DTO
 * 用于返回给前端的教师关联企业信息
 */
public class TeacherEnterpriseDTO {
    private Long id;
    private Integer teacherInfoId;
    private Long enterpriseApplicationId;
    private Long enterpriseId;
    private String companyName;
    private Integer status; // 企业状态：0-待审核, 1-通过, 2-驳回
    private LocalDateTime associatedAt; // 关联时间
    private Integer videoCount; // 该企业下的视频数量

    public TeacherEnterpriseDTO() {
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Integer getTeacherInfoId() {
        return teacherInfoId;
    }

    public void setTeacherInfoId(Integer teacherInfoId) {
        this.teacherInfoId = teacherInfoId;
    }

    public Long getEnterpriseApplicationId() {
        return enterpriseApplicationId;
    }

    public void setEnterpriseApplicationId(Long enterpriseApplicationId) {
        this.enterpriseApplicationId = enterpriseApplicationId;
    }

    public Long getEnterpriseId() {
        return enterpriseId;
    }

    public void setEnterpriseId(Long enterpriseId) {
        this.enterpriseId = enterpriseId;
    }

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }

    public LocalDateTime getAssociatedAt() {
        return associatedAt;
    }

    public void setAssociatedAt(LocalDateTime associatedAt) {
        this.associatedAt = associatedAt;
    }

    public Integer getVideoCount() {
        return videoCount;
    }

    public void setVideoCount(Integer videoCount) {
        this.videoCount = videoCount;
    }
}
