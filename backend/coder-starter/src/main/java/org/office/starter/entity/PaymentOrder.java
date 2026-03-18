package org.office.starter.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 支付订单实体类
 * 对应表：wcu_payment_order
 * 统一管理ICBC、微信、支付宝等支付方式的订单
 */
@Entity
@Table(name = "wcu_payment_order")
public class PaymentOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 机构ID：0=总平台，>0=机构
     */
    @Column(name = "enterprise_id", nullable = false)
    private Long enterpriseId = 0L;

    /**
     * 订单类型：1=ICBC工行，2=微信，3=支付宝
     */
    @Column(name = "order_type", nullable = false)
    private Integer orderType = 1;

    /**
     * 商户ID（根据order_type：ICBC用mer_id，微信用mchid）
     */
    @Column(name = "merchant_id", length = 100)
    private String merchantId;

    /**
     * 应用ID
     */
    @Column(name = "app_id", length = 100)
    private String appId;

    /**
     * 用户ID
     */
    @Column(name = "user_id", nullable = false)
    private Long userId = 0L;

    /**
     * 商户订单号
     */
    @Column(name = "out_trade_no", nullable = false, length = 64)
    private String outTradeNo = "";

    /**
     * 第三方订单号（根据order_type：ICBC用order_id，微信用transaction_id）
     */
    @Column(name = "third_party_order_id", length = 64)
    private String thirdPartyOrderId;

    /**
     * 订单金额（单位：分）
     */
    @Column(name = "total_amt", nullable = false)
    private Long totalAmt = 0L;

    /**
     * 附加信息
     */
    @Column(name = "attach", length = 500)
    private String attach;

    /**
     * 订单备注
     */
    @Column(name = "remark", length = 255)
    private String remark;

    /**
     * 业务流程ID
     */
    @Column(name = "process_id", nullable = false)
    private Long processId = 0L;

    /**
     * 项目ID（关联wcu_service_fee_config.id）
     */
    @Column(name = "project_id", nullable = false)
    private Long projectId = 0L;

    /**
     * 捆绑项目ID（多个用逗号分隔）
     */
    @Column(name = "merge_project_id", length = 255)
    private String mergeProjectId;

    /**
     * 支付状态：0=未支付，1=已支付，2=已退款
     */
    @Column(name = "pay_status", nullable = false)
    private Integer payStatus = 0;

    /**
     * 支付时间
     */
    @Column(name = "pay_time")
    private LocalDateTime payTime;

    /**
     * 银行名称
     */
    @Column(name = "bank_name", length = 100)
    private String bankName;

    /**
     * 银行类型
     */
    @Column(name = "bank_type", length = 50)
    private String bankType;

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
     * 扩展数据（JSON格式，存储支付方式特有字段）
     * ICBC包含：qrcode/qrcode_msg_id/pay_msg_id/cust_id/card_no/channel/tp_*等
     * 微信包含：trade_type/trade_state/openid等
     */
    @Column(name = "extra_data", columnDefinition = "JSON")
    private String extraData;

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

    public Integer getOrderType() {
        return orderType;
    }

    public void setOrderType(Integer orderType) {
        this.orderType = orderType;
    }

    public String getMerchantId() {
        return merchantId;
    }

    public void setMerchantId(String merchantId) {
        this.merchantId = merchantId;
    }

    public String getAppId() {
        return appId;
    }

    public void setAppId(String appId) {
        this.appId = appId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getOutTradeNo() {
        return outTradeNo;
    }

    public void setOutTradeNo(String outTradeNo) {
        this.outTradeNo = outTradeNo;
    }

    public String getThirdPartyOrderId() {
        return thirdPartyOrderId;
    }

    public void setThirdPartyOrderId(String thirdPartyOrderId) {
        this.thirdPartyOrderId = thirdPartyOrderId;
    }

    public Long getTotalAmt() {
        return totalAmt;
    }

    public void setTotalAmt(Long totalAmt) {
        this.totalAmt = totalAmt;
    }

    public String getAttach() {
        return attach;
    }

    public void setAttach(String attach) {
        this.attach = attach;
    }

    public String getRemark() {
        return remark;
    }

    public void setRemark(String remark) {
        this.remark = remark;
    }

    public Long getProcessId() {
        return processId;
    }

    public void setProcessId(Long processId) {
        this.processId = processId;
    }

    public Long getProjectId() {
        return projectId;
    }

    public void setProjectId(Long projectId) {
        this.projectId = projectId;
    }

    public String getMergeProjectId() {
        return mergeProjectId;
    }

    public void setMergeProjectId(String mergeProjectId) {
        this.mergeProjectId = mergeProjectId;
    }

    public Integer getPayStatus() {
        return payStatus;
    }

    public void setPayStatus(Integer payStatus) {
        this.payStatus = payStatus;
    }

    public LocalDateTime getPayTime() {
        return payTime;
    }

    public void setPayTime(LocalDateTime payTime) {
        this.payTime = payTime;
    }

    public String getBankName() {
        return bankName;
    }

    public void setBankName(String bankName) {
        this.bankName = bankName;
    }

    public String getBankType() {
        return bankType;
    }

    public void setBankType(String bankType) {
        this.bankType = bankType;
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

    public String getExtraData() {
        return extraData;
    }

    public void setExtraData(String extraData) {
        this.extraData = extraData;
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

