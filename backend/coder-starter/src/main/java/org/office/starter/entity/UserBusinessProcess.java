package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 业务流程实体类
 * 对应表：wcu_user_business_process
 */
@Entity
@Table(name = "wcu_user_business_process")
public class UserBusinessProcess {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 机构ID：0=总平台，>0=机构
     */
    @Column(name = "enterprise_id", nullable = false)
    private Long enterpriseId = 0L;

    /**
     * 流程单号
     */
    @Column(name = "process_order_no", nullable = false, length = 50)
    private String processOrderNo = "";

    /**
     * 用户ID
     */
    @Column(name = "user_id", nullable = false)
    private Long userId = 0L;

    /**
     * 项目ID（关联wcu_service_fee_config.id）
     */
    @Column(name = "service_config_id", nullable = false)
    private Long serviceConfigId = 0L;

    /**
     * 项目代码（如：profile_register）
     */
    @Column(name = "service_code", nullable = false, length = 100)
    private String serviceCode = "";

    /**
     * 项目备注
     */
    @Column(name = "service_remark", length = 255)
    private String serviceRemark;

    /**
     * 项目代码（如：profile_register）
     */
    @Column(name = "project_code", nullable = false, length = 100)
    private String projectCode = "";

    /**
     * 项目ID（关联wcu_service_fee_config.id）
     */
    @Column(name = "project_id", nullable = false)
    private Long projectId = 0L;

    /**
     * 项目备注
     */
    @Column(name = "project_remark", length = 255)
    private String projectRemark;

    /**
     * 状态：0=进行中，1=已完成，2=已作废
     */
    @Column(name = "status", nullable = false)
    private Integer status = 0;

    /**
     * 关联支付订单ID
     */
    @Column(name = "pay_id", nullable = false)
    private Long payId = 0L;

    /**
     * 附加信息（JSON格式）
     */
    @Column(name = "attach", columnDefinition = "TEXT")
    private String attach;

    /**
     * 是否豁免：1=豁免，2=不豁免
     */
    @Column(name = "is_exempt", nullable = false)
    private Integer isExempt = 2;

    /**
     * 创建时间
     */
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getEnterpriseId() {
        return enterpriseId;
    }

    public void setEnterpriseId(Long enterpriseId) {
        this.enterpriseId = enterpriseId;
    }

    public String getProcessOrderNo() {
        return processOrderNo;
    }

    public void setProcessOrderNo(String processOrderNo) {
        this.processOrderNo = processOrderNo;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public Long getServiceConfigId() {
        return serviceConfigId;
    }

    public void setServiceConfigId(Long serviceConfigId) {
        this.serviceConfigId = serviceConfigId;
    }

    public String getServiceCode() {
        return serviceCode;
    }

    public void setServiceCode(String serviceCode) {
        this.serviceCode = serviceCode;
    }

    public String getServiceRemark() {
        return serviceRemark;
    }

    public void setServiceRemark(String serviceRemark) {
        this.serviceRemark = serviceRemark;
    }

    public String getProjectCode() {
        return projectCode;
    }

    public void setProjectCode(String projectCode) {
        this.projectCode = projectCode;
    }

    public Long getProjectId() {
        return projectId;
    }

    public void setProjectId(Long projectId) {
        this.projectId = projectId;
    }

    public String getProjectRemark() {
        return projectRemark;
    }

    public void setProjectRemark(String projectRemark) {
        this.projectRemark = projectRemark;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }

    public Long getPayId() {
        return payId;
    }

    public void setPayId(Long payId) {
        this.payId = payId;
    }

    public String getAttach() {
        return attach;
    }

    public void setAttach(String attach) {
        this.attach = attach;
    }

    public Integer getIsExempt() {
        return isExempt;
    }

    public void setIsExempt(Integer isExempt) {
        this.isExempt = isExempt;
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

