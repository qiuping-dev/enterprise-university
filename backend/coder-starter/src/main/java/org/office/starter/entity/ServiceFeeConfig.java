package org.office.starter.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 服务业务收费配置实体类
 * 对应表：wcu_service_fee_config
 */
@Entity
@Table(name = "wcu_service_fee_config")
public class ServiceFeeConfig {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 机构ID：0=总平台，>0=机构
     */
    @Column(name = "enterprise_id", nullable = false)
    private Long enterpriseId = 0L;

    /**
     * 项目代码（如：profile_register）
     */
    @Column(name = "code", nullable = false, length = 100)
    private String code = "";

    /**
     * 标题
     */
    @Column(name = "title", nullable = false, length = 255)
    private String title = "";

    /**
     * 价格（单位：元）
     */
    @Column(name = "price", nullable = false, precision = 10, scale = 2)
    private BigDecimal price = BigDecimal.ZERO;

    /**
     * 币种ID
     */
    @Column(name = "currency_id", nullable = false)
    private Long currencyId = 0L;

    /**
     * 设置币种ID（支付币种）
     */
    @Column(name = "set_currency_id", nullable = false)
    private Long setCurrencyId = 0L;

    /**
     * 收款主体ID
     */
    @Column(name = "payment_main_id", nullable = false)
    private Long paymentMainId = 0L;

    /**
     * 捆绑项目ID（多个用逗号分隔）
     */
    @Column(name = "merge_project_id", length = 255, nullable = false)
    private String mergeProjectId = "";

    /**
     * 状态：0=关闭，1=开放
     */
    @Column(name = "status", nullable = false)
    private Integer status = 1;

    /**
     * 是否豁免：1=豁免，2=不豁免
     */
    @Column(name = "is_exempt", nullable = false)
    private Integer isExempt = 2;

    /**
     * 是否显示：1=显示，2=不显示
     */
    @Column(name = "is_show", nullable = false)
    private Integer isShow = 1;

    /**
     * 是否只能进行一次：0=否，1=是
     */
    @Column(name = "is_once", nullable = false)
    private Integer isOnce = 0;

    /**
     * 是否允许同步多个进行：0=否，1=是
     */
    @Column(name = "is_can_many", nullable = false)
    private Integer isCanMany = 0;

    /**
     * 排序
     */
    @Column(name = "sort", nullable = false)
    private Integer sort = 0;

    /**
     * 备注说明
     */
    @Column(name = "remark", length = 500)
    private String remark;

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

    /**
     * 删除时间（软删除）
     */
    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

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

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public Long getCurrencyId() {
        return currencyId;
    }

    public void setCurrencyId(Long currencyId) {
        this.currencyId = currencyId;
    }

    public Long getSetCurrencyId() {
        return setCurrencyId;
    }

    public void setSetCurrencyId(Long setCurrencyId) {
        this.setCurrencyId = setCurrencyId;
    }

    public Long getPaymentMainId() {
        return paymentMainId;
    }

    public void setPaymentMainId(Long paymentMainId) {
        this.paymentMainId = paymentMainId;
    }

    public String getMergeProjectId() {
        return mergeProjectId;
    }

    public void setMergeProjectId(String mergeProjectId) {
        this.mergeProjectId = mergeProjectId;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }

    public Integer getIsExempt() {
        return isExempt;
    }

    public void setIsExempt(Integer isExempt) {
        this.isExempt = isExempt;
    }

    public Integer getIsShow() {
        return isShow;
    }

    public void setIsShow(Integer isShow) {
        this.isShow = isShow;
    }

    public Integer getIsOnce() {
        return isOnce;
    }

    public void setIsOnce(Integer isOnce) {
        this.isOnce = isOnce;
    }

    public Integer getIsCanMany() {
        return isCanMany;
    }

    public void setIsCanMany(Integer isCanMany) {
        this.isCanMany = isCanMany;
    }

    public Integer getSort() {
        return sort;
    }

    public void setSort(Integer sort) {
        this.sort = sort;
    }

    public String getRemark() {
        return remark;
    }

    public void setRemark(String remark) {
        this.remark = remark;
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

    public LocalDateTime getDeletedAt() {
        return deletedAt;
    }

    public void setDeletedAt(LocalDateTime deletedAt) {
        this.deletedAt = deletedAt;
    }
}

