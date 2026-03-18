package org.office.starter.service;

/**
 * 邮箱验证码服务
 */
public interface EmailCodeService {

    /**
     * 发送邮箱验证码
     *
     * @param email 邮箱
     */
    void sendCode(String email);

    /**
     * 校验邮箱验证码
     *
     * @param email 邮箱
     * @param code 验证码
     */
    void verifyCode(String email, String code);
}
