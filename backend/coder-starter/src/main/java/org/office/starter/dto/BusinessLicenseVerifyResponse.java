package org.office.starter.dto;

/**
 * 营业执照二要素验证响应
 */
public class BusinessLicenseVerifyResponse {

    /** 是否验证通过 */
    private boolean verified;

    /** 结果描述信息 */
    private String message;

    /** 工商登记状态（如 "存续"、"注销"、"吊销" 等） */
    private String registrationStatus;

    public BusinessLicenseVerifyResponse() {
    }

    public BusinessLicenseVerifyResponse(boolean verified, String message) {
        this.verified = verified;
        this.message = message;
    }

    public BusinessLicenseVerifyResponse(boolean verified, String message, String registrationStatus) {
        this.verified = verified;
        this.message = message;
        this.registrationStatus = registrationStatus;
    }

    public boolean isVerified() {
        return verified;
    }

    public void setVerified(boolean verified) {
        this.verified = verified;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getRegistrationStatus() {
        return registrationStatus;
    }

    public void setRegistrationStatus(String registrationStatus) {
        this.registrationStatus = registrationStatus;
    }
}
