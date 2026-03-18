package org.office.starter.service;

/**
 * 短信服务接口
 */
public interface SmsService {

    /**
     * 发送验证码
     *
     * @param countryCode 国家代码（如：+86, +1等）
     * @param phone 手机号
     */
    void sendCode(String countryCode, String phone);

    /**
     * 校验验证码
     *
     * @param countryCode 国家代码（如：+86, +1等）
     * @param phone 手机号
     * @param code  验证码
     */
    void verifyCode(String countryCode, String phone, String code);
}

