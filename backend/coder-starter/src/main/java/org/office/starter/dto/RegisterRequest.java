package org.office.starter.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.office.starter.validation.PhoneNumber;

/**
 * 注册请求DTO
 */
@PhoneNumber(message = "手机号格式错误")
public class RegisterRequest {

    /**
     * 国家代码（如：+86, +1等），默认为+86
     */
    private String countryCode = "+86";

    @NotBlank(message = "手机号不能为空")
    private String phone;

    @NotBlank(message = "密码不能为空")
    @Size(min = 8, max = 20, message = "密码长度必须在8-20位之间")
    @Pattern(regexp = "^(?=.*[a-zA-Z])(?=.*\\d)[a-zA-Z\\d]{8,20}$", message = "密码需为8-20位字母数字组合")
    private String password;

    public RegisterRequest() {
    }

    public RegisterRequest(String countryCode, String phone, String password) {
        this.countryCode = countryCode != null && !countryCode.isEmpty() ? countryCode : "+86";
        this.phone = phone;
        this.password = password;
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

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}

