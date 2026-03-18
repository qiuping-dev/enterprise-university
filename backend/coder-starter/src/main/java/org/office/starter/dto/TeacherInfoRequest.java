package org.office.starter.dto;

import java.util.List;

/**
 * 教师申请请求DTO（用于接收前端数据）
 */
public class TeacherInfoRequest {
    private Long userId;  // 用户ID（关联wcu_user表的id主键）
    private String fullName;
    private Integer gender;  // 0-未知，1-男，2-女
    private Integer age;
    private String phone;
    private String email;
    private String teachingYears;
    private String subject;
    private String education;
    private String school;
    private String introduction;
    private List<Long> teachingEnterpriseIds;  // 授课企业ID列表（可选，支持多个）
    private String teacherCertUrl;
    private String eduCertUrl;
    private String profCertUrl;
    private String achievementCertUrl;

    public TeacherInfoRequest() {
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public Integer getGender() {
        return gender;
    }

    public void setGender(Integer gender) {
        this.gender = gender;
    }

    public Integer getAge() {
        return age;
    }

    public void setAge(Integer age) {
        this.age = age;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getTeachingYears() {
        return teachingYears;
    }

    public void setTeachingYears(String teachingYears) {
        this.teachingYears = teachingYears;
    }

    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public String getEducation() {
        return education;
    }

    public void setEducation(String education) {
        this.education = education;
    }

    public String getSchool() {
        return school;
    }

    public void setSchool(String school) {
        this.school = school;
    }

    public String getIntroduction() {
        return introduction;
    }

    public void setIntroduction(String introduction) {
        this.introduction = introduction;
    }

    public List<Long> getTeachingEnterpriseIds() {
        return teachingEnterpriseIds;
    }

    public void setTeachingEnterpriseIds(List<Long> teachingEnterpriseIds) {
        this.teachingEnterpriseIds = teachingEnterpriseIds;
    }

    public String getTeacherCertUrl() {
        return teacherCertUrl;
    }

    public void setTeacherCertUrl(String teacherCertUrl) {
        this.teacherCertUrl = teacherCertUrl;
    }

    public String getEduCertUrl() {
        return eduCertUrl;
    }

    public void setEduCertUrl(String eduCertUrl) {
        this.eduCertUrl = eduCertUrl;
    }

    public String getProfCertUrl() {
        return profCertUrl;
    }

    public void setProfCertUrl(String profCertUrl) {
        this.profCertUrl = profCertUrl;
    }

    public String getAchievementCertUrl() {
        return achievementCertUrl;
    }

    public void setAchievementCertUrl(String achievementCertUrl) {
        this.achievementCertUrl = achievementCertUrl;
    }
}
