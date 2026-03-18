package org.office.starter.dto;

/**
 * 教师登录响应DTO
 */
public class TeacherLoginResponse {
    private String login_token;
    private TeacherInfo teacher;
    
    public TeacherLoginResponse() {
    }
    
    public TeacherLoginResponse(String login_token, TeacherInfo teacher) {
        this.login_token = login_token;
        this.teacher = teacher;
    }
    
    public String getLogin_token() {
        return login_token;
    }
    
    public void setLogin_token(String login_token) {
        this.login_token = login_token;
    }
    
    public TeacherInfo getTeacher() {
        return teacher;
    }
    
    public void setTeacher(TeacherInfo teacher) {
        this.teacher = teacher;
    }
    
    /**
     * 教师信息
     */
    public static class TeacherInfo {
        private Long id;
        private String countryCode;
        private String phone;
        
        public TeacherInfo() {
        }
        
        public TeacherInfo(Long id, String countryCode, String phone) {
            this.id = id;
            this.countryCode = countryCode;
            this.phone = phone;
        }
        
        public Long getId() {
            return id;
        }
        
        public void setId(Long id) {
            this.id = id;
        }
        
        public String getCountryCode() {
            return countryCode;
        }
        
        public void setCountryCode(String countryCode) {
            this.countryCode = countryCode;
        }
        
        public String getPhone() {
            return phone;
        }
        
        public void setPhone(String phone) {
            this.phone = phone;
        }
    }
}















