package org.office.starter.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
@ConfigurationProperties(prefix = "image-translation")
public class ImageTranslationProperties {

    private boolean enabled = false;
    private String providerName = "openai-compatible-local-render";
    private String apiKey;
    private String apiBaseUrl;
    private String model = "gpt-4.1-mini";
    private String ocrUrl;
    private String ocrAccessKeyId;
    private String ocrAccessKeySecret;
    private String ocrEndpoint = "ocr-api.cn-hangzhou.aliyuncs.com";
    private String renderUrl;
    private String uploadUrl = "https://doc.corporate-advisory.cn/api/v1/upload";
    private String uploadApiKey;
    private String fileBaseUrl = "https://doc.corporate-advisory.cn";
    private String defaultFontFamily = "SansSerif";
    private String defaultBackgroundColor = "#FFFFFF";
    private String defaultTextColor = "#222222";
    private List<String> targetLocales = new ArrayList<>(List.of("en-US", "ms-MY"));

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public String getProviderName() {
        return providerName;
    }

    public void setProviderName(String providerName) {
        this.providerName = providerName;
    }

    public String getApiKey() {
        return apiKey;
    }

    public void setApiKey(String apiKey) {
        this.apiKey = apiKey;
    }

    public String getApiBaseUrl() {
        return apiBaseUrl;
    }

    public void setApiBaseUrl(String apiBaseUrl) {
        this.apiBaseUrl = apiBaseUrl;
    }

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }

    public String getOcrUrl() {
        return ocrUrl;
    }

    public void setOcrUrl(String ocrUrl) {
        this.ocrUrl = ocrUrl;
    }

    public String getOcrAccessKeyId() {
        return ocrAccessKeyId;
    }

    public void setOcrAccessKeyId(String ocrAccessKeyId) {
        this.ocrAccessKeyId = ocrAccessKeyId;
    }

    public String getOcrAccessKeySecret() {
        return ocrAccessKeySecret;
    }

    public void setOcrAccessKeySecret(String ocrAccessKeySecret) {
        this.ocrAccessKeySecret = ocrAccessKeySecret;
    }

    public String getOcrEndpoint() {
        return ocrEndpoint;
    }

    public void setOcrEndpoint(String ocrEndpoint) {
        this.ocrEndpoint = ocrEndpoint;
    }

    public String getRenderUrl() {
        return renderUrl;
    }

    public void setRenderUrl(String renderUrl) {
        this.renderUrl = renderUrl;
    }

    public String getUploadUrl() {
        return uploadUrl;
    }

    public void setUploadUrl(String uploadUrl) {
        this.uploadUrl = uploadUrl;
    }

    public String getUploadApiKey() {
        return uploadApiKey;
    }

    public void setUploadApiKey(String uploadApiKey) {
        this.uploadApiKey = uploadApiKey;
    }

    public String getFileBaseUrl() {
        return fileBaseUrl;
    }

    public void setFileBaseUrl(String fileBaseUrl) {
        this.fileBaseUrl = fileBaseUrl;
    }

    public String getDefaultFontFamily() {
        return defaultFontFamily;
    }

    public void setDefaultFontFamily(String defaultFontFamily) {
        this.defaultFontFamily = defaultFontFamily;
    }

    public String getDefaultBackgroundColor() {
        return defaultBackgroundColor;
    }

    public void setDefaultBackgroundColor(String defaultBackgroundColor) {
        this.defaultBackgroundColor = defaultBackgroundColor;
    }

    public String getDefaultTextColor() {
        return defaultTextColor;
    }

    public void setDefaultTextColor(String defaultTextColor) {
        this.defaultTextColor = defaultTextColor;
    }

    public List<String> getTargetLocales() {
        return targetLocales;
    }

    public void setTargetLocales(List<String> targetLocales) {
        this.targetLocales = targetLocales;
    }
}
