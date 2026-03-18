package org.office.starter.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 支付交易实体类（支付流水明细）
 * 对应表：wcu_payment_transaction
 */
@Entity
@Table(name = "wcu_payment_transaction")
public class PaymentTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 机构ID：0=总平台，>0=机构
     */
    @Column(name = "enterprise_id", nullable = false)
    private Long enterpriseId = 0L;

    /**
     * 支付单号（SKD/FKD开头）
     */
    @Column(name = "payment_number", nullable = false, length = 50)
    private String paymentNumber = "";

    /**
     * 用户ID
     */
    @Column(name = "user_id", nullable = false)
    private Long userId = 0L;

    /**
     * 类型：1=业务收入，2=业务支出，3=豁免，4=津贴收入，5=津贴支出
     */
    @Column(name = "type", nullable = false)
    private Integer type = 0;

    /**
     * 项目分类ID
     */
    @Column(name = "project_id", nullable = false)
    private Long projectId = 0L;

    /**
     * 项目明细ID（关联wcu_service_fee_config.id）
     */
    @Column(name = "detail_id", nullable = false)
    private Long detailId = 0L;

    /**
     * 公司ID
     */
    @Column(name = "company_id", nullable = false)
    private Long companyId = 0L;

    /**
     * 费用金额（单位：元）
     */
    @Column(name = "fee", nullable = false, precision = 10, scale = 2)
    private BigDecimal fee = BigDecimal.ZERO;

    /**
     * 实付金额（单位：元）
     */
    @Column(name = "put_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal putAmount = BigDecimal.ZERO;

    /**
     * 分成金额（单位：元）
     */
    @Column(name = "divide_profit", precision = 10, scale = 2)
    private BigDecimal divideProfit;

    /**
     * 支付方式：1=微信，2=支付宝，3=网银，4=豁免
     */
    @Column(name = "pay_type", nullable = false)
    private Integer payType = 3;

    /**
     * 关联订单ID
     */
    @Column(name = "order_id", nullable = false)
    private Long orderId = 0L;

    /**
     * 业务流程ID
     */
    @Column(name = "process_id", nullable = false)
    private Long processId = 0L;

    /**
     * 父业务流程ID（用于捆绑业务）
     */
    @Column(name = "process_pid", nullable = false)
    private Long processPid = 0L;

    /**
     * 收款主体名称
     */
    @Column(name = "main_name", length = 255)
    private String mainName;

    /**
     * 主体ICBC应用ID
     */
    @Column(name = "main_icbc_app_id", length = 100)
    private String mainIcbcAppId;

    /**
     * 主体ICBC商户ID
     */
    @Column(name = "main_icbc_mer_id", length = 100)
    private String mainIcbcMerId;

    /**
     * 项目名称
     */
    @Column(name = "project_name", length = 255)
    private String projectName;

    /**
     * 项目明细名称
     */
    @Column(name = "detail_name", length = 255)
    private String detailName;

    /**
     * 币种
     */
    @Column(name = "currency", length = 50)
    private String currency;

    /**
     * 币种代码
     */
    @Column(name = "currency_code", length = 10)
    private String currencyCode;

    /**
     * 汇率
     */
    @Column(name = "currency_rate", precision = 10, scale = 6)
    private BigDecimal currencyRate;

    /**
     * 支付币种
     */
    @Column(name = "pay_currency", length = 50)
    private String payCurrency;

    /**
     * 支付币种代码
     */
    @Column(name = "pay_currency_code", length = 10)
    private String payCurrencyCode;

    /**
     * 支付汇率
     */
    @Column(name = "pay_currency_rate", precision = 10, scale = 6)
    private BigDecimal payCurrencyRate;

    /**
     * 收入类型
     */
    @Column(name = "income_type", nullable = false)
    private Integer incomeType = 0;

    /**
     * 分成类型：1=收益分成，2=管理津贴，3=运营津贴
     */
    @Column(name = "divide_type")
    private Integer divideType;

    /**
     * 下级用户ID
     */
    @Column(name = "son_id")
    private Long sonId;

    /**
     * 是否显示：1=显示，2=不显示
     */
    @Column(name = "is_show", nullable = false)
    private Integer isShow = 1;

    /**
     * 备注说明
     */
    @Column(name = "remark", length = 500)
    private String remark;

    /**
     * 创建时间
     */
    @Column(name = "createtime")
    private LocalDateTime createtime;

    /**
     * 支付时间
     */
    @Column(name = "paytime")
    private LocalDateTime paytime;

    /**
     * 创建时间戳
     */
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /**
     * 更新时间戳
     */
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    /**
     * 删除时间（软删除）
     */
    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        if (createdAt == null) {
            createdAt = now;
        }
        if (updatedAt == null) {
            updatedAt = now;
        }
        if (createtime == null) {
            createtime = now;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // Getters and Setters (由于字段较多，这里只列出关键字段的getter/setter)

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

    public String getPaymentNumber() {
        return paymentNumber;
    }

    public void setPaymentNumber(String paymentNumber) {
        this.paymentNumber = paymentNumber;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public Integer getType() {
        return type;
    }

    public void setType(Integer type) {
        this.type = type;
    }

    public Long getProjectId() {
        return projectId;
    }

    public void setProjectId(Long projectId) {
        this.projectId = projectId;
    }

    public Long getDetailId() {
        return detailId;
    }

    public void setDetailId(Long detailId) {
        this.detailId = detailId;
    }

    public Long getCompanyId() {
        return companyId;
    }

    public void setCompanyId(Long companyId) {
        this.companyId = companyId;
    }

    public BigDecimal getFee() {
        return fee;
    }

    public void setFee(BigDecimal fee) {
        this.fee = fee;
    }

    public BigDecimal getPutAmount() {
        return putAmount;
    }

    public void setPutAmount(BigDecimal putAmount) {
        this.putAmount = putAmount;
    }

    public BigDecimal getDivideProfit() {
        return divideProfit;
    }

    public void setDivideProfit(BigDecimal divideProfit) {
        this.divideProfit = divideProfit;
    }

    public Integer getPayType() {
        return payType;
    }

    public void setPayType(Integer payType) {
        this.payType = payType;
    }

    public Long getOrderId() {
        return orderId;
    }

    public void setOrderId(Long orderId) {
        this.orderId = orderId;
    }

    public Long getProcessId() {
        return processId;
    }

    public void setProcessId(Long processId) {
        this.processId = processId;
    }

    public Long getProcessPid() {
        return processPid;
    }

    public void setProcessPid(Long processPid) {
        this.processPid = processPid;
    }

    public String getMainName() {
        return mainName;
    }

    public void setMainName(String mainName) {
        this.mainName = mainName;
    }

    public String getMainIcbcAppId() {
        return mainIcbcAppId;
    }

    public void setMainIcbcAppId(String mainIcbcAppId) {
        this.mainIcbcAppId = mainIcbcAppId;
    }

    public String getMainIcbcMerId() {
        return mainIcbcMerId;
    }

    public void setMainIcbcMerId(String mainIcbcMerId) {
        this.mainIcbcMerId = mainIcbcMerId;
    }

    public String getProjectName() {
        return projectName;
    }

    public void setProjectName(String projectName) {
        this.projectName = projectName;
    }

    public String getDetailName() {
        return detailName;
    }

    public void setDetailName(String detailName) {
        this.detailName = detailName;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public String getCurrencyCode() {
        return currencyCode;
    }

    public void setCurrencyCode(String currencyCode) {
        this.currencyCode = currencyCode;
    }

    public BigDecimal getCurrencyRate() {
        return currencyRate;
    }

    public void setCurrencyRate(BigDecimal currencyRate) {
        this.currencyRate = currencyRate;
    }

    public String getPayCurrency() {
        return payCurrency;
    }

    public void setPayCurrency(String payCurrency) {
        this.payCurrency = payCurrency;
    }

    public String getPayCurrencyCode() {
        return payCurrencyCode;
    }

    public void setPayCurrencyCode(String payCurrencyCode) {
        this.payCurrencyCode = payCurrencyCode;
    }

    public BigDecimal getPayCurrencyRate() {
        return payCurrencyRate;
    }

    public void setPayCurrencyRate(BigDecimal payCurrencyRate) {
        this.payCurrencyRate = payCurrencyRate;
    }

    public Integer getIncomeType() {
        return incomeType;
    }

    public void setIncomeType(Integer incomeType) {
        this.incomeType = incomeType;
    }

    public Integer getDivideType() {
        return divideType;
    }

    public void setDivideType(Integer divideType) {
        this.divideType = divideType;
    }

    public Long getSonId() {
        return sonId;
    }

    public void setSonId(Long sonId) {
        this.sonId = sonId;
    }

    public Integer getIsShow() {
        return isShow;
    }

    public void setIsShow(Integer isShow) {
        this.isShow = isShow;
    }

    public String getRemark() {
        return remark;
    }

    public void setRemark(String remark) {
        this.remark = remark;
    }

    public LocalDateTime getCreatetime() {
        return createtime;
    }

    public void setCreatetime(LocalDateTime createtime) {
        this.createtime = createtime;
    }

    public LocalDateTime getPaytime() {
        return paytime;
    }

    public void setPaytime(LocalDateTime paytime) {
        this.paytime = paytime;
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

