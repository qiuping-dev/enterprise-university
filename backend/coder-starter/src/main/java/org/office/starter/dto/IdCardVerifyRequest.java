package org.office.starter.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * 身份证二要素验证请求
 */
public class IdCardVerifyRequest {

    @NotBlank(message = "姓名不能为空")
    private String name;

    @NotBlank(message = "身份证号码不能为空")
    private String idNumber;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getIdNumber() {
        return idNumber;
    }

    public void setIdNumber(String idNumber) {
        this.idNumber = idNumber;
    }
}
