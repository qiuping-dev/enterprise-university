package org.office.starter.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * 阿里云语音验证码服务配置类
 */
@Configuration
@ConfigurationProperties(prefix = "voice")
public class VoiceConfig {

    /**
     * 阿里云AccessKey ID
     */
    private String accessKeyId;

    /**
     * 阿里云AccessKey Secret
     */
    private String accessKeySecret;

    /**
     * 文本转语音模板ID
     */
    private String ttsCode;

    /**
     * TTS模板变量名，需与阿里云控制台模板内容中的变量名一致
     * 例如模板内容为"您的验证码为${code}"，则此处填 code
     * 例如模板内容为"您的验证码为${number}"，则此处填 number
     */
    private String ttsParamKey = "code";

    /**
     * 被叫显号（发送语音验证码的通话号码）
     * 若不填则为公共模式，若传入真实号或服务实例ID则为专属模式
     */
    private String calledShowNumber;

    /**
     * 语音播放次数（1-3次）
     */
    private Integer playTimes = 3;

    /**
     * 语音音量（0-100）
     */
    private Integer volume = 100;

    /**
     * 语音语速（-500到500）
     */
    private Integer speed = 0;

    /**
     * 验证码有效期（秒）
     */
    private Integer codeExpireSeconds = 300;

    /**
     * 验证码长度
     */
    private Integer codeLength = 6;

    /**
     * 每日发送限制次数
     */
    private Integer dailySendLimit = 10;

    /**
     * 发送时间间隔限制（秒）
     */
    private Integer sendIntervalSeconds = 60;

    /**
     * Endpoint
     */
    private String endpoint = "dyvmsapi.aliyuncs.com";

    // Getters and Setters

    public String getAccessKeyId() {
        return accessKeyId;
    }

    public void setAccessKeyId(String accessKeyId) {
        this.accessKeyId = accessKeyId;
    }

    public String getAccessKeySecret() {
        return accessKeySecret;
    }

    public void setAccessKeySecret(String accessKeySecret) {
        this.accessKeySecret = accessKeySecret;
    }

    public String getTtsCode() {
        return ttsCode;
    }

    public void setTtsCode(String ttsCode) {
        this.ttsCode = ttsCode;
    }

    public String getTtsParamKey() {
        return ttsParamKey;
    }

    public void setTtsParamKey(String ttsParamKey) {
        this.ttsParamKey = ttsParamKey != null && !ttsParamKey.isEmpty() ? ttsParamKey : "code";
    }

    public String getCalledShowNumber() {
        return calledShowNumber;
    }

    public void setCalledShowNumber(String calledShowNumber) {
        this.calledShowNumber = calledShowNumber;
    }

    public Integer getPlayTimes() {
        return playTimes;
    }

    public void setPlayTimes(Integer playTimes) {
        this.playTimes = playTimes;
    }

    public Integer getVolume() {
        return volume;
    }

    public void setVolume(Integer volume) {
        this.volume = volume;
    }

    public Integer getSpeed() {
        return speed;
    }

    public void setSpeed(Integer speed) {
        this.speed = speed;
    }

    public Integer getCodeExpireSeconds() {
        return codeExpireSeconds;
    }

    public void setCodeExpireSeconds(Integer codeExpireSeconds) {
        this.codeExpireSeconds = codeExpireSeconds;
    }

    public Integer getCodeLength() {
        return codeLength;
    }

    public void setCodeLength(Integer codeLength) {
        this.codeLength = codeLength;
    }

    public Integer getDailySendLimit() {
        return dailySendLimit;
    }

    public void setDailySendLimit(Integer dailySendLimit) {
        this.dailySendLimit = dailySendLimit;
    }

    public Integer getSendIntervalSeconds() {
        return sendIntervalSeconds;
    }

    public void setSendIntervalSeconds(Integer sendIntervalSeconds) {
        this.sendIntervalSeconds = sendIntervalSeconds;
    }

    public String getEndpoint() {
        return endpoint;
    }

    public void setEndpoint(String endpoint) {
        this.endpoint = endpoint;
    }
}
