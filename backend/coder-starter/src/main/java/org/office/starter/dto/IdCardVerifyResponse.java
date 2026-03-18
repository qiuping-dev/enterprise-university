package org.office.starter.dto;

/**
 * 身份证二要素验证响应
 */
public class IdCardVerifyResponse {

    /** 是否验证通过 */
    private boolean verified;

    /** 结果描述信息 */
    private String message;

    /** 一致性得分 0-100（部分供应商返回） */
    private Integer score;

    public IdCardVerifyResponse() {
    }

    public IdCardVerifyResponse(boolean verified, String message) {
        this.verified = verified;
        this.message = message;
    }

    public IdCardVerifyResponse(boolean verified, String message, Integer score) {
        this.verified = verified;
        this.message = message;
        this.score = score;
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

    public Integer getScore() {
        return score;
    }

    public void setScore(Integer score) {
        this.score = score;
    }
}
