package org.office.starter.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * 证书相关配置属性
 */
@Configuration
@ConfigurationProperties(prefix = "certificate")
public class CertificateProperties {

    private String hmacSecret = "WCU_CERTIFICATE_HMAC_SECRET_2026";
    private String uploadUrl = "https://doc.corporate-advisory.cn/api/v1/upload";
    private String uploadApiKey = "c6d7ab55-fdc1-47b8-aebf-42a33aec5acb";

    /**
     * 文件访问基础URL（OSS返回相对路径时拼接此前缀）
     */
    private String fileBaseUrl = "https://doc.corporate-advisory.cn";

    public String getHmacSecret() { return hmacSecret; }
    public void setHmacSecret(String hmacSecret) { this.hmacSecret = hmacSecret; }

    public String getUploadUrl() { return uploadUrl; }
    public void setUploadUrl(String uploadUrl) { this.uploadUrl = uploadUrl; }

    public String getUploadApiKey() { return uploadApiKey; }
    public void setUploadApiKey(String uploadApiKey) { this.uploadApiKey = uploadApiKey; }

    public String getFileBaseUrl() { return fileBaseUrl; }
    public void setFileBaseUrl(String fileBaseUrl) { this.fileBaseUrl = fileBaseUrl; }
}
