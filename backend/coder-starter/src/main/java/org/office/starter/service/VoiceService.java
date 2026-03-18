package org.office.starter.service;

/**
 * 语音验证码服务接口
 */
public interface VoiceService {

    /**
     * 发送语音验证码
     *
     * @param countryCode 国家代码（如：+86, +1等）
     * @param phone 手机号
     */
    void sendCode(String countryCode, String phone);

    /**
     * 校验语音验证码
     *
     * @param countryCode 国家代码（如：+86, +1等）
     * @param phone 手机号
     * @param code  验证码
     */
    void verifyCode(String countryCode, String phone, String code);
}
