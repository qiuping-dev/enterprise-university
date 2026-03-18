package org.office.starter.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * 阿里云邮件推送服务配置类
 */
@Configuration
@ConfigurationProperties(prefix = "email")
public class EmailConfig {

    /**
     * 邮件发送接口URL（用于业务邮件，兼容旧版本）
     */
    private String apiUrl;

    /**
     * 阿里云AccessKey ID
     */
    private String accessKeyId;

    /**
     * 阿里云AccessKey Secret
     */
    private String accessKeySecret;

    /**
     * 发信地址（需在阿里云邮件推送控制台配置）
     * 例如: noreply@mail.example.com
     */
    private String accountName;

    /**
     * 阿里云邮件推送服务区域
     * 例如: cn-hangzhou
     */
    private String region = "cn-hangzhou";

    /**
     * 发信人昵称
     */
    private String fromAlias = "WCU系统";

    /**
     * 地址类型：0-随机账号, 1-发信地址
     */
    private Integer addressType = 1;

    /**
     * 是否使用管控台中配置的回信地址
     */
    private Boolean replyToAddress = false;

    // Getters and Setters

    public String getApiUrl() {
        return apiUrl;
    }

    public void setApiUrl(String apiUrl) {
        this.apiUrl = apiUrl;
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

    public String getAccountName() {
        return accountName;
    }

    public void setAccountName(String accountName) {
        this.accountName = accountName;
    }

    public String getRegion() {
        return region;
    }

    public void setRegion(String region) {
        this.region = region;
    }

    public String getFromAlias() {
        return fromAlias;
    }

    public void setFromAlias(String fromAlias) {
        this.fromAlias = fromAlias;
    }

    public Integer getAddressType() {
        return addressType;
    }

    public void setAddressType(Integer addressType) {
        this.addressType = addressType;
    }

    public Boolean getReplyToAddress() {
        return replyToAddress;
    }

    public void setReplyToAddress(Boolean replyToAddress) {
        this.replyToAddress = replyToAddress;
    }
}
