package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 企业信息实体
 * 对应数据库表 wcu_enterprise
 */
@Entity
@Table(name = "wcu_enterprise", indexes = {
    @Index(name = "idx_name", columnList = "name"),
    @Index(name = "idx_phone", columnList = "phone"),
    @Index(name = "idx_credit_code", columnList = "credit_code")
})
public class Enterprise {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    /**
     * 企业ID，业务唯一标识（来自AiPlus系统）
     */
    @Column(name = "enterprise_id", nullable = false, length = 50, unique = true)
    private String enterpriseId;

    /**
     * 企业名称
     */
    @Column(name = "name", nullable = false, length = 100)
    private String name;

    /**
     * 手机号
     */
    @Column(name = "phone", length = 20)
    private String phone;

    /**
     * 联系人
     */
    @Column(name = "contact_person", length = 50)
    private String contactPerson;

    /**
     * 邮箱（允许重复，因为不同企业可能使用相同邮箱）
     */
    @Column(name = "email", length = 100)
    private String email;

    /**
     * 统一社会信用代码
     */
    @Column(name = "credit_code", length = 100, unique = true)
    private String creditCode;

    /**
     * 法定代表人
     */
    @Column(name = "legal_person_name", length = 100)
    private String legalPersonName;

    /**
     * 营业执照URL
     */
    @Column(name = "business_license_url", length = 500)
    private String businessLicenseUrl;

    /**
     * 经办人身份证URL
     */
    @Column(name = "operator_id_card_url", length = 500)
    private String operatorIdCardUrl;

    /**
     * 授权书URL
     */
    @Column(name = "authorization_letter_url", length = 500)
    private String authorizationLetterUrl;

    /**
     * 数据来源：AI_PLUS / LOCAL
     */
    @Column(name = "source", length = 20)
    private String source = "AI_PLUS";

    /**
     * 注册状态：INIT / ACTIVE / DISABLED
     */
    @Column(name = "register_status", length = 20)
    private String registerStatus = "ACTIVE";

    /**
     * 地址
     */
    @Column(name = "address", length = 200)
    private String address;

    /**
     * 法定代表人身份证姓名
     */
    @Column(name = "id_card_name", length = 100)
    private String idCardName;

    /**
     * 法定代表人身份证号码
     */
    @Column(name = "id_card_number", length = 50)
    private String idCardNumber;

    /**
     * 法定代表人身份证地址
     */
    @Column(name = "id_card_address", length = 255)
    private String idCardAddress;

    /**
     * 法定代表人身份证有效期
     */
    @Column(name = "id_card_valid_period", length = 100)
    private String idCardValidPeriod;

    /**
     * 法定代表人身份证正面URL
     */
    @Column(name = "legal_rep_id_card_front_url", length = 500)
    private String legalRepIdCardFrontUrl;

    /**
     * 法定代表人身份证反面URL
     */
    @Column(name = "legal_rep_id_card_back_url", length = 500)
    private String legalRepIdCardBackUrl;

    /**
     * 是否需要报名：1-是，0-否
     */
    @Column(name = "require_registration", nullable = false)
    private Integer requireRegistration = 1;

    /**
     * 创建时间
     */
    @Column(name = "created_at", nullable = false, updatable = false, 
            columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @Column(name = "updated_at", nullable = false, 
            columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP")
    private LocalDateTime updatedAt;

    public Enterprise() {
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getEnterpriseId() {
        return enterpriseId;
    }

    public void setEnterpriseId(String enterpriseId) {
        this.enterpriseId = enterpriseId;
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

    public String getContactPerson() {
        return contactPerson;
    }

    public void setContactPerson(String contactPerson) {
        this.contactPerson = contactPerson;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getIdCardName() {
        return idCardName;
    }

    public void setIdCardName(String idCardName) {
        this.idCardName = idCardName;
    }

    public String getIdCardNumber() {
        return idCardNumber;
    }

    public void setIdCardNumber(String idCardNumber) {
        this.idCardNumber = idCardNumber;
    }

    public String getIdCardAddress() {
        return idCardAddress;
    }

    public void setIdCardAddress(String idCardAddress) {
        this.idCardAddress = idCardAddress;
    }

    public String getIdCardValidPeriod() {
        return idCardValidPeriod;
    }

    public void setIdCardValidPeriod(String idCardValidPeriod) {
        this.idCardValidPeriod = idCardValidPeriod;
    }

    public String getLegalRepIdCardFrontUrl() {
        return legalRepIdCardFrontUrl;
    }

    public void setLegalRepIdCardFrontUrl(String legalRepIdCardFrontUrl) {
        this.legalRepIdCardFrontUrl = legalRepIdCardFrontUrl;
    }

    public String getLegalRepIdCardBackUrl() {
        return legalRepIdCardBackUrl;
    }

    public void setLegalRepIdCardBackUrl(String legalRepIdCardBackUrl) {
        this.legalRepIdCardBackUrl = legalRepIdCardBackUrl;
    }

    public String getCreditCode() {
        return creditCode;
    }

    public void setCreditCode(String creditCode) {
        this.creditCode = creditCode;
    }

    public String getLegalPersonName() {
        return legalPersonName;
    }

    public void setLegalPersonName(String legalPersonName) {
        this.legalPersonName = legalPersonName;
    }

    public String getBusinessLicenseUrl() {
        return businessLicenseUrl;
    }

    public void setBusinessLicenseUrl(String businessLicenseUrl) {
        this.businessLicenseUrl = businessLicenseUrl;
    }

    public String getOperatorIdCardUrl() {
        return operatorIdCardUrl;
    }

    public void setOperatorIdCardUrl(String operatorIdCardUrl) {
        this.operatorIdCardUrl = operatorIdCardUrl;
    }

    public String getAuthorizationLetterUrl() {
        return authorizationLetterUrl;
    }

    public void setAuthorizationLetterUrl(String authorizationLetterUrl) {
        this.authorizationLetterUrl = authorizationLetterUrl;
    }

    public String getSource() {
        return source;
    }

    public void setSource(String source) {
        this.source = source;
    }

    public String getRegisterStatus() {
        return registerStatus;
    }

    public void setRegisterStatus(String registerStatus) {
        this.registerStatus = registerStatus;
    }

    public Integer getRequireRegistration() {
        return requireRegistration;
    }

    public void setRequireRegistration(Integer requireRegistration) {
        this.requireRegistration = requireRegistration;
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




