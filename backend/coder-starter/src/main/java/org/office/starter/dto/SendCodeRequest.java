package org.office.starter.dto;

import jakarta.validation.constraints.NotBlank;
import org.office.starter.validation.PhoneNumber;

/**
 * 发送验证码请求DTO
 */
@PhoneNumber(message = "手机号格式错误")
public class SendCodeRequest {

    /**
     * 国家代码（如：+86, +1等），默认为+86
     * 支持格式：+86, 86, +1, 1等
     */
    private String countryCode = "+86";

    @NotBlank(message = "手机号不能为空")
    private String phone;

    /**
     * 验证码类型：sms-短信验证码, voice-语音验证码
     * 默认为sms，保持向后兼容
     */
    private String type = "sms";

    public SendCodeRequest() {
    }

    public SendCodeRequest(String phone) {
        this.phone = phone;
    }

    public SendCodeRequest(String countryCode, String phone) {
        this.countryCode = countryCode != null && !countryCode.isEmpty() ? countryCode : "+86";
        this.phone = phone;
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

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type != null && !type.isEmpty() ? type : "sms";
    }
}

