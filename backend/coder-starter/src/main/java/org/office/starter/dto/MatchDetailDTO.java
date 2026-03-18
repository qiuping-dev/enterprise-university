package org.office.starter.dto;

import java.time.LocalDateTime;

/**
 * 匹配详情DTO
 */
public class MatchDetailDTO {
    private Long id;
    private TeacherInfoDTO teacherInfo;
    private EnterpriseApplicationDTO enterprise;
    private Integer matchStatus;
    private String matchReason;
    private String matchedBy;
    private String matchSource; // 匹配来源：admin-管理员匹配，teacher-教师自主关联
    private LocalDateTime matchedAt;
    private LocalDateTime teacherResponseAt;
    private String teacherResponseComment;

    public MatchDetailDTO() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public TeacherInfoDTO getTeacherInfo() {
        return teacherInfo;
    }

    public void setTeacherInfo(TeacherInfoDTO teacherInfo) {
        this.teacherInfo = teacherInfo;
    }

    public EnterpriseApplicationDTO getEnterprise() {
        return enterprise;
    }

    public void setEnterprise(EnterpriseApplicationDTO enterprise) {
        this.enterprise = enterprise;
    }

    public Integer getMatchStatus() {
        return matchStatus;
    }

    public void setMatchStatus(Integer matchStatus) {
        this.matchStatus = matchStatus;
    }

    public String getMatchReason() {
        return matchReason;
    }

    public void setMatchReason(String matchReason) {
        this.matchReason = matchReason;
    }

    public String getMatchedBy() {
        return matchedBy;
    }

    public void setMatchedBy(String matchedBy) {
        this.matchedBy = matchedBy;
    }

    public LocalDateTime getMatchedAt() {
        return matchedAt;
    }

    public void setMatchedAt(LocalDateTime matchedAt) {
        this.matchedAt = matchedAt;
    }

    public LocalDateTime getTeacherResponseAt() {
        return teacherResponseAt;
    }

    public void setTeacherResponseAt(LocalDateTime teacherResponseAt) {
        this.teacherResponseAt = teacherResponseAt;
    }

    public String getTeacherResponseComment() {
        return teacherResponseComment;
    }

    public void setTeacherResponseComment(String teacherResponseComment) {
        this.teacherResponseComment = teacherResponseComment;
    }

    public String getMatchSource() {
        return matchSource;
    }

    public void setMatchSource(String matchSource) {
        this.matchSource = matchSource;
    }

    /**
     * 讲师信息DTO（简化版）
     */
    public static class TeacherInfoDTO {
        private Integer id;
        private String fullName;
        private String email;
        private String subject;

        public TeacherInfoDTO() {
        }

        public Integer getId() {
            return id;
        }

        public void setId(Integer id) {
            this.id = id;
        }

        public String getFullName() {
            return fullName;
        }

        public void setFullName(String fullName) {
            this.fullName = fullName;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getSubject() {
            return subject;
        }

        public void setSubject(String subject) {
            this.subject = subject;
        }
    }

    /**
     * 企业申请信息DTO（简化版）
     */
    public static class EnterpriseApplicationDTO {
        private Long id;
        private String companyName;
        private String courseField;
        private String companyIntro;
        private String universityGoals;

        public EnterpriseApplicationDTO() {
        }

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getCompanyName() {
            return companyName;
        }

        public void setCompanyName(String companyName) {
            this.companyName = companyName;
        }

        public String getCourseField() {
            return courseField;
        }

        public void setCourseField(String courseField) {
            this.courseField = courseField;
        }

        public String getCompanyIntro() {
            return companyIntro;
        }

        public void setCompanyIntro(String companyIntro) {
            this.companyIntro = companyIntro;
        }

        public String getUniversityGoals() {
            return universityGoals;
        }

        public void setUniversityGoals(String universityGoals) {
            this.universityGoals = universityGoals;
        }
    }
}
