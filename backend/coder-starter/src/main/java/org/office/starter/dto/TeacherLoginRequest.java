package org.office.starter.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * 教师登录请求DTO
 */
public class TeacherLoginRequest {
    
    @NotBlank(message = "手机号不能为空")
    private String phone;
    
    @NotBlank(message = "密码不能为空")
    private String password;
    
    public TeacherLoginRequest() {
    }
    
    public TeacherLoginRequest(String phone, String password) {
        this.phone = phone;
        this.password = password;
    }
    
    public String getPhone() {
        return phone;
    }
    
    public void setPhone(String phone) {
        this.phone = phone;
    }
    
    public String getPassword() {
        return password;
    }
    
    public void setPassword(String password) {
        this.password = password;
    }
}

