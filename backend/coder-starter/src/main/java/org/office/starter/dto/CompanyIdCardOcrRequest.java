package org.office.starter.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.NotBlank;

public class CompanyIdCardOcrRequest {

    @JsonAlias({"frontUrl"})
    @NotBlank(message = "身份证正面地址不能为空")
    private String frontFileUrl;

    @JsonAlias({"backUrl"})
    @NotBlank(message = "身份证反面地址不能为空")
    private String backFileUrl;

    public String getFrontFileUrl() {
        return frontFileUrl;
    }

    public void setFrontFileUrl(String frontFileUrl) {
        this.frontFileUrl = frontFileUrl;
    }

    public String getBackFileUrl() {
        return backFileUrl;
    }

    public void setBackFileUrl(String backFileUrl) {
        this.backFileUrl = backFileUrl;
    }
}
