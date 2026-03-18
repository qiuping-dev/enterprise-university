package org.office.starter.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * 短信服务配置类
 */
@Configuration
@ConfigurationProperties(prefix = "sms")
public class SmsConfig {

    /**
     * 场景发送限制（每天最多发送次数）
     */
    private Integer sceneSendLimit = 10;

    /**
     * 发送时间限制（秒，60秒内不能重复发送）
     */
    private Integer sendTimeLimit = 60;

    /**
     * 阿里云AccessKey ID
     */
    private String accessKeyId;

    /**
     * 阿里云AccessKey Secret
     */
    private String accessKeySecret;

    /**
     * 短信签名
     */
    private String signName;

    /**
     * 短信模板代码
     */
    private String templateCode;

    /**
     * 全局短信模板代码（备用）
     */
    private String globalTemplateCode;

    public Integer getSceneSendLimit() {
        return sceneSendLimit;
    }

    public void setSceneSendLimit(Integer sceneSendLimit) {
        this.sceneSendLimit = sceneSendLimit;
    }

    public Integer getSendTimeLimit() {
        return sendTimeLimit;
    }

    public void setSendTimeLimit(Integer sendTimeLimit) {
        this.sendTimeLimit = sendTimeLimit;
    }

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

    public String getSignName() {
        return signName;
    }

    public void setSignName(String signName) {
        this.signName = signName;
    }

    public String getTemplateCode() {
        return templateCode;
    }

    public void setTemplateCode(String templateCode) {
        this.templateCode = templateCode;
    }

    public String getGlobalTemplateCode() {
        return globalTemplateCode;
    }

    public void setGlobalTemplateCode(String globalTemplateCode) {
        this.globalTemplateCode = globalTemplateCode;
    }
}

