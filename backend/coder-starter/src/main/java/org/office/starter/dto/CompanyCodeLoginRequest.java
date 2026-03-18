package org.office.starter.dto;

import jakarta.validation.constraints.NotBlank;

public class CompanyCodeLoginRequest {

    private String countryCode = "+86";

    private String phone;

    private String email;

    @NotBlank(message = "验证码不能为空")
    private String code;

    public String getCountryCode() {
        return countryCode;
    }

    public void setCountryCode(String countryCode) {
        this.countryCode = countryCode;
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

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }
}
