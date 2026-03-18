package org.office.starter.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * ICBC 支付配置属性类
 * 
 * @author system
 * @date 2025-01
 */
@Component
@ConfigurationProperties(prefix = "icbc")
public class IcbcProperties {
    
    private String appId;
    private String merId;
    private String operId;
    private String description;
    private String privateKeyPath;
    private String publicKeyPath;
    private String signType;
    private String charset;
    private String format;
    private String encryptKey;
    private String encryptType;
    private String ca;
    private String password;
    
    // Getters and Setters
    public String getAppId() {
        return appId;
    }
    
    public void setAppId(String appId) {
        this.appId = appId;
    }
    
    public String getMerId() {
        return merId;
    }
    
    public void setMerId(String merId) {
        this.merId = merId;
    }
    
    public String getOperId() {
        return operId;
    }
    
    public void setOperId(String operId) {
        this.operId = operId;
    }
    
    public String getDescription() {
        return description;
    }
    
    public void setDescription(String description) {
        this.description = description;
    }
    
    public String getPrivateKeyPath() {
        return privateKeyPath;
    }
    
    public void setPrivateKeyPath(String privateKeyPath) {
        this.privateKeyPath = privateKeyPath;
    }
    
    public String getPublicKeyPath() {
        return publicKeyPath;
    }
    
    public void setPublicKeyPath(String publicKeyPath) {
        this.publicKeyPath = publicKeyPath;
    }
    
    public String getSignType() {
        return signType;
    }
    
    public void setSignType(String signType) {
        this.signType = signType;
    }
    
    public String getCharset() {
        return charset;
    }
    
    public void setCharset(String charset) {
        this.charset = charset;
    }
    
    public String getFormat() {
        return format;
    }
    
    public void setFormat(String format) {
        this.format = format;
    }
    
    public String getEncryptKey() {
        return encryptKey;
    }
    
    public void setEncryptKey(String encryptKey) {
        this.encryptKey = encryptKey;
    }
    
    public String getEncryptType() {
        return encryptType;
    }
    
    public void setEncryptType(String encryptType) {
        this.encryptType = encryptType;
    }
    
    public String getCa() {
        return ca;
    }
    
    public void setCa(String ca) {
        this.ca = ca;
    }
    
    public String getPassword() {
        return password;
    }
    
    public void setPassword(String password) {
        this.password = password;
    }
}

