package org.office.starter.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * 营业执照三要素验证请求
 * 企业名称 + 统一社会信用代码 + 法人姓名（调用阿里云 VerifyBusinessLicense）
 */
public class BusinessLicenseVerifyRequest {

    @NotBlank(message = "企业名称不能为空")
    private String companyName;

    @NotBlank(message = "统一社会信用代码不能为空")
    private String creditCode;

    @NotBlank(message = "法人姓名不能为空")
    private String legalPersonName;

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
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
}
