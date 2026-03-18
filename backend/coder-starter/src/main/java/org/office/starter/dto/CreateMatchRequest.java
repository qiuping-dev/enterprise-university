package org.office.starter.dto;

import jakarta.validation.constraints.NotNull;

/**
 * 创建匹配请求DTO
 */
public class CreateMatchRequest {
    
    @NotNull(message = "讲师ID不能为空")
    private Integer teacherInfoId;
    
    @NotNull(message = "企业申请ID不能为空")
    private Long enterpriseApplicationId;
    
    private String matchReason; // 可选
    
    /**
     * 匹配来源：admin-管理员匹配（需要教师确认），teacher-教师自主关联（自动生效）
     * 默认为 admin
     */
    private String matchSource = "admin";

    public CreateMatchRequest() {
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

    public String getMatchReason() {
        return matchReason;
    }

    public void setMatchReason(String matchReason) {
        this.matchReason = matchReason;
    }

    public String getMatchSource() {
        return matchSource;
    }

    public void setMatchSource(String matchSource) {
        this.matchSource = matchSource;
    }
}
