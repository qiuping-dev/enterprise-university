package org.office.starter.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class CompanyRegisterRequest {

    @NotBlank(message = "企业名称不能为空")
    private String companyName;

    @NotBlank(message = "联系人姓名不能为空")
    private String contactName;

    @NotBlank(message = "手机号不能为空")
    private String phone;

    @Email(message = "邮箱格式错误")
    @NotBlank(message = "邮箱不能为空")
    private String email;

    @NotBlank(message = "密码不能为空")
    private String password;

    private String countryCode = "+86";

    // 验证码已在注册流程步骤0通过 /sms/verifyCode 接口校验，注册时不再重复校验
    // private String verificationCode;

    @NotBlank(message = "统一社会信用代码不能为空")
    private String creditCode;

    @NotBlank(message = "法定代表人不能为空")
    private String legalPersonName;

    @NotBlank(message = "企业地址不能为空")
    private String companyAddress;

    @NotBlank(message = "营业执照地址不能为空")
    private String businessLicenseUrl;

    @NotBlank(message = "法人身份证正面地址不能为空")
    private String legalRepIdCardFrontUrl;

    @NotBlank(message = "法人身份证反面地址不能为空")
    private String legalRepIdCardBackUrl;

    private String operatorIdCardUrl;

    private String authorizationLetterUrl;

    private String idCardName;

    private String idCardNumber;

    private String idCardAddress;

    private String idCardValidPeriod;

    @NotNull(message = "请确认协议")
    private Boolean agreedToTerms;

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public String getContactName() {
        return contactName;
    }

    public void setContactName(String contactName) {
        this.contactName = contactName;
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

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getCountryCode() {
        return countryCode;
    }

    public void setCountryCode(String countryCode) {
        this.countryCode = countryCode;
    }

    // 验证码 getter/setter 已移除，验证码在注册流程步骤0已校验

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

    public String getCompanyAddress() {
        return companyAddress;
    }

    public void setCompanyAddress(String companyAddress) {
        this.companyAddress = companyAddress;
    }

    public String getBusinessLicenseUrl() {
        return businessLicenseUrl;
    }

    public void setBusinessLicenseUrl(String businessLicenseUrl) {
        this.businessLicenseUrl = businessLicenseUrl;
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

    public Boolean getAgreedToTerms() {
        return agreedToTerms;
    }

    public void setAgreedToTerms(Boolean agreedToTerms) {
        this.agreedToTerms = agreedToTerms;
    }
}
