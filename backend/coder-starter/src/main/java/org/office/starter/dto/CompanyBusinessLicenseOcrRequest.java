package org.office.starter.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.NotBlank;

public class CompanyBusinessLicenseOcrRequest {

    @JsonAlias({"businessLicenseUrl"})
    @NotBlank(message = "营业执照地址不能为空")
    private String fileUrl;

    public String getFileUrl() {
        return fileUrl;
    }

    public void setFileUrl(String fileUrl) {
        this.fileUrl = fileUrl;
    }
}
