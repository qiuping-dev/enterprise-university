package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 企业入驻申请实体
 */
@Entity
@Table(name = "wcu_enterprise_applications", uniqueConstraints = {
    @UniqueConstraint(columnNames = "registration_number")
}, indexes = {
    @Index(name = "idx_enterprise_user_id", columnList = "user_id")
})
public class EnterpriseApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 用户ID（关联User表的userId，唯一标识）
     */
    @Column(name = "user_id", length = 100)
    private String userId;

    /**
     * 企业ID（来自AiPlus系统）
     */
    @Column(name = "enterprise_id")
    private Long enterpriseId;

    // -- 基本资料
    @Column(name = "company_name", nullable = false)
    private String companyName;

    @Column(name = "registration_number", nullable = false, length = 100)
    private String registrationNumber;

    @Column(name = "address", nullable = false, length = 500)
    private String address;

    @Column(name = "contact_person", nullable = false, length = 100)
    private String contactPerson;

    @Column(name = "contact_phone", nullable = false, length = 20)
    private String contactPhone;

    @Column(name = "contact_email", nullable = false, length = 100)
    private String contactEmail;

    /**
     * 注册国家（新字段）
     */
    @Column(name = "registration_country", nullable = false, length = 100)
    private String registrationCountry;

    /**
     * 企业简介（文本，新字段）
     */
    @Column(name = "company_intro", nullable = false, columnDefinition = "TEXT")
    private String companyIntro;

    @Column(name = "university_goals", nullable = false, columnDefinition = "TEXT")
    private String universityGoals;

    /**
     * 企业大学名称（数据库字段为NOT NULL，但新表单不需要，使用企业名称作为默认值）
     */
    @Column(name = "university_name", nullable = false, length = 200)
    private String universityName;

    /**
     * 校长/负责人姓名（显示在证书签名旁）
     */
    @Column(name = "principal_name", length = 100)
    private String principalName;

    /**
     * 校长签名图片URL（透明背景PNG，通过OSS上传）
     */
    @Column(name = "principal_signature_url", length = 500)
    private String principalSignatureUrl;

    /**
     * 学校公章图片URL（透明背景PNG，通过OSS上传）
     */
    @Column(name = "seal_image_url", length = 500)
    private String sealImageUrl;

    // -- 资质认证
    @Column(name = "certifications", columnDefinition = "JSON")
    private String certifications;

    /**
     * 知识产权证书（新字段）
     */
    @Column(name = "intellectual_property_url", columnDefinition = "JSON")
    private String intellectualPropertyUrl;

    /**
     * 法定代表人姓名（营业执照法人 → 证书上的 President）
     */
    @Column(name = "legal_person_name", length = 100)
    private String legalPersonName;

    /**
     * 法定代表人身份证（新字段，合并正反面）
     */
    @Column(name = "legal_rep_id_card_url", nullable = false, length = 500)
    private String legalRepIdCardUrl;

    @Column(name = "credit_report_url", nullable = false, length = 500)
    private String creditReportUrl;

    // -- 拟认证的课程情况（新字段）
    /**
     * 涉及领域（新字段）
     */
    @Column(name = "course_field", nullable = false, length = 500)
    private String courseField;

    /**
     * 课程简介（新字段）
     */
    @Column(name = "course_intro", nullable = false, columnDefinition = "TEXT")
    private String courseIntro;

    /**
     * 是否有受众群体要求（新字段）
     */
    @Column(name = "has_audience_requirement", nullable = false)
    private Boolean hasAudienceRequirement = false;

    /**
     * 受众群体要求内容（新字段，条件必填）
     */
    @Column(name = "audience_requirement", length = 500)
    private String audienceRequirement;

    // -- 第三方认证（新字段）
    /**
     * 第三方认证状态（新字段）：none-无, yes-是, no-否
     */
    @Column(name = "third_party_cert_status", nullable = false, length = 20)
    private String thirdPartyCertStatus = "none";

    /**
     * 第三方机构名称（新字段，条件必填）
     */
    @Column(name = "third_party_cert_name", length = 200)
    private String thirdPartyCertName;

    // -- 动机（新字段）
    /**
     * 希望加入世界企业大学的原因（新字段）
     */
    @Column(name = "join_reason", nullable = false, columnDefinition = "TEXT")
    private String joinReason;

    // -- 协议签署
    @Column(name = "cooperation_agreement_url", nullable = false, length = 500)
    private String cooperationAgreementUrl;

    @Column(name = "confidentiality_agreement_url", nullable = false, length = 500)
    private String confidentialityAgreementUrl;

    @Column(name = "commitment_letter_url", nullable = false, length = 500)
    private String commitmentLetterUrl;

    // -- 承诺声明（新字段）
    /**
     * 承诺声明确认（新字段）
     */
    @Column(name = "confirm_statement", nullable = false)
    private Boolean confirmStatement = false;

    // -- 系统字段
    @Column(name = "status")
    private Integer status = 0; // 0-待审核, 1-通过, 2-驳回

    @Column(name = "review_comments", length = 500)
    private String reviewComments;

    @Column(name = "created_at", insertable = false, updatable = false, columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createdAt;

    @Column(name = "updated_at", insertable = false, updatable = false, columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP")
    private LocalDateTime updatedAt;

    public EnterpriseApplication() {
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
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

    public String getRegistrationNumber() {
        return registrationNumber;
    }

    public void setRegistrationNumber(String registrationNumber) {
        this.registrationNumber = registrationNumber;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getContactPerson() {
        return contactPerson;
    }

    public void setContactPerson(String contactPerson) {
        this.contactPerson = contactPerson;
    }

    public String getContactPhone() {
        return contactPhone;
    }

    public void setContactPhone(String contactPhone) {
        this.contactPhone = contactPhone;
    }

    public String getContactEmail() {
        return contactEmail;
    }

    public void setContactEmail(String contactEmail) {
        this.contactEmail = contactEmail;
    }

    public String getRegistrationCountry() {
        return registrationCountry;
    }

    public void setRegistrationCountry(String registrationCountry) {
        this.registrationCountry = registrationCountry;
    }

    public String getCompanyIntro() {
        return companyIntro;
    }

    public void setCompanyIntro(String companyIntro) {
        this.companyIntro = companyIntro;
    }

    public String getUniversityGoals() {
        return universityGoals;
    }

    public void setUniversityGoals(String universityGoals) {
        this.universityGoals = universityGoals;
    }

    public String getUniversityName() {
        return universityName;
    }

    public void setUniversityName(String universityName) {
        this.universityName = universityName;
    }

    public String getPrincipalName() {
        return principalName;
    }

    public void setPrincipalName(String principalName) {
        this.principalName = principalName;
    }

    public String getPrincipalSignatureUrl() {
        return principalSignatureUrl;
    }

    public void setPrincipalSignatureUrl(String principalSignatureUrl) {
        this.principalSignatureUrl = principalSignatureUrl;
    }

    public String getSealImageUrl() {
        return sealImageUrl;
    }

    public void setSealImageUrl(String sealImageUrl) {
        this.sealImageUrl = sealImageUrl;
    }

    public String getCertifications() {
        return certifications;
    }

    public void setCertifications(String certifications) {
        this.certifications = certifications;
    }

    public String getIntellectualPropertyUrl() {
        return intellectualPropertyUrl;
    }

    public void setIntellectualPropertyUrl(String intellectualPropertyUrl) {
        this.intellectualPropertyUrl = intellectualPropertyUrl;
    }

    public String getLegalPersonName() {
        return legalPersonName;
    }

    public void setLegalPersonName(String legalPersonName) {
        this.legalPersonName = legalPersonName;
    }

    public String getLegalRepIdCardUrl() {
        return legalRepIdCardUrl;
    }

    public void setLegalRepIdCardUrl(String legalRepIdCardUrl) {
        this.legalRepIdCardUrl = legalRepIdCardUrl;
    }

    public String getCreditReportUrl() {
        return creditReportUrl;
    }

    public void setCreditReportUrl(String creditReportUrl) {
        this.creditReportUrl = creditReportUrl;
    }

    public String getCourseField() {
        return courseField;
    }

    public void setCourseField(String courseField) {
        this.courseField = courseField;
    }

    public String getCourseIntro() {
        return courseIntro;
    }

    public void setCourseIntro(String courseIntro) {
        this.courseIntro = courseIntro;
    }

    public Boolean getHasAudienceRequirement() {
        return hasAudienceRequirement;
    }

    public void setHasAudienceRequirement(Boolean hasAudienceRequirement) {
        this.hasAudienceRequirement = hasAudienceRequirement;
    }

    public String getAudienceRequirement() {
        return audienceRequirement;
    }

    public void setAudienceRequirement(String audienceRequirement) {
        this.audienceRequirement = audienceRequirement;
    }

    public String getThirdPartyCertStatus() {
        return thirdPartyCertStatus;
    }

    public void setThirdPartyCertStatus(String thirdPartyCertStatus) {
        this.thirdPartyCertStatus = thirdPartyCertStatus;
    }

    public String getThirdPartyCertName() {
        return thirdPartyCertName;
    }

    public void setThirdPartyCertName(String thirdPartyCertName) {
        this.thirdPartyCertName = thirdPartyCertName;
    }

    public String getJoinReason() {
        return joinReason;
    }

    public void setJoinReason(String joinReason) {
        this.joinReason = joinReason;
    }

    public String getCooperationAgreementUrl() {
        return cooperationAgreementUrl;
    }

    public void setCooperationAgreementUrl(String cooperationAgreementUrl) {
        this.cooperationAgreementUrl = cooperationAgreementUrl;
    }

    public String getConfidentialityAgreementUrl() {
        return confidentialityAgreementUrl;
    }

    public void setConfidentialityAgreementUrl(String confidentialityAgreementUrl) {
        this.confidentialityAgreementUrl = confidentialityAgreementUrl;
    }

    public String getCommitmentLetterUrl() {
        return commitmentLetterUrl;
    }

    public void setCommitmentLetterUrl(String commitmentLetterUrl) {
        this.commitmentLetterUrl = commitmentLetterUrl;
    }

    public Boolean getConfirmStatement() {
        return confirmStatement;
    }

    public void setConfirmStatement(Boolean confirmStatement) {
        this.confirmStatement = confirmStatement;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }

    public String getReviewComments() {
        return reviewComments;
    }

    public void setReviewComments(String reviewComments) {
        this.reviewComments = reviewComments;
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

