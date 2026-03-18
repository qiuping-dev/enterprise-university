package org.office.starter.dto;

/**
 * 国家代码响应DTO
 */
public class CountryCodeResponse {
    private String code;
    private String nameCn;
    private String nameEn;
    private String phonePattern;

    public CountryCodeResponse() {
    }

    public CountryCodeResponse(String code, String nameCn, String nameEn, String phonePattern) {
        this.code = code;
        this.nameCn = nameCn;
        this.nameEn = nameEn;
        this.phonePattern = phonePattern;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getNameCn() {
        return nameCn;
    }

    public void setNameCn(String nameCn) {
        this.nameCn = nameCn;
    }

    public String getNameEn() {
        return nameEn;
    }

    public void setNameEn(String nameEn) {
        this.nameEn = nameEn;
    }

    public String getPhonePattern() {
        return phonePattern;
    }

    public void setPhonePattern(String phonePattern) {
        this.phonePattern = phonePattern;
    }
}

