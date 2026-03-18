package org.office.starter.dto;

/**
 * AiPlus登录响应DTO
 */
public class AiPlusLoginResponse {
    private String login_token;
    private CompanyUser company;

    public AiPlusLoginResponse() {
    }

    public AiPlusLoginResponse(String login_token, CompanyUser company) {
        this.login_token = login_token;
        this.company = company;
    }

    public String getLogin_token() {
        return login_token;
    }

    public void setLogin_token(String login_token) {
        this.login_token = login_token;
    }

    public CompanyUser getCompany() {
        return company;
    }

    public void setCompany(CompanyUser company) {
        this.company = company;
    }

    /**
     * 公司用户信息
     */
    public static class CompanyUser {
        private Integer id;
        private String name;
        private String email;
        private String phone;
        private String ai_plus_no;
        private Integer company_id;  // 企业ID（从JWT Token中解析）

        public CompanyUser() {
        }

        public CompanyUser(Integer id, String name, String email, String phone, String ai_plus_no) {
            this.id = id;
            this.name = name;
            this.email = email;
            this.phone = phone;
            this.ai_plus_no = ai_plus_no;
        }

        public Integer getId() {
            return id;
        }

        public void setId(Integer id) {
            this.id = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPhone() {
            return phone;
        }

        public void setPhone(String phone) {
            this.phone = phone;
        }

        public String getAi_plus_no() {
            return ai_plus_no;
        }

        public void setAi_plus_no(String ai_plus_no) {
            this.ai_plus_no = ai_plus_no;
        }

        public Integer getCompany_id() {
            return company_id;
        }

        public void setCompany_id(Integer company_id) {
            this.company_id = company_id;
        }
    }
}





























