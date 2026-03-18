package org.office.starter.dto;

import jakarta.validation.constraints.NotBlank;
import org.office.starter.validation.PhoneNumber;

/**
 * 校验验证码请求DTO
 */
@PhoneNumber(message = "手机号格式错误")
public class VerifyCodeRequest {

    /**
     * 国家代码（如：+86, +1等），默认为+86
     * 支持格式：+86, 86, +1, 1等
     */
    private String countryCode = "+86";

    @NotBlank(message = "手机号不能为空")
    private String phone;

    @NotBlank(message = "验证码不能为空")
    private String code;

    public VerifyCodeRequest() {
    }

    public VerifyCodeRequest(String phone, String code) {
        this.phone = phone;
        this.code = code;
    }

    public VerifyCodeRequest(String countryCode, String phone, String code) {
        this.countryCode = countryCode != null && !countryCode.isEmpty() ? countryCode : "+86";
        this.phone = phone;
        this.code = code;
    }

    public String getCountryCode() {
        return countryCode;
    }

    public void setCountryCode(String countryCode) {
        this.countryCode = countryCode != null && !countryCode.isEmpty() ? countryCode : "+86";
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }
}

