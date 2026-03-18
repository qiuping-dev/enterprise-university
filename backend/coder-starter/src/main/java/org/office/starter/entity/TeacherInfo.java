package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 教师申请信息实体
 */
@Entity
@Table(name = "wcu_teacher_info", indexes = {
    @Index(name = "idx_teacher_user_id", columnList = "user_id")
})
public class TeacherInfo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    /**
     * 用户ID（关联wcu_user表的id主键，唯一标识）
     */
    @Column(name = "user_id", length = 100)
    private String userId;

    /**
     * 姓名
     */
    @Column(name = "full_name", nullable = false, length = 100)
    private String fullName;

    /**
     * 性别：0-未知，1-男，2-女
     */
    @Column(name = "gender", nullable = false)
    private Integer gender = 0;

    /**
     * 年龄
     */
    @Column(name = "age", nullable = false)
    private Integer age;

    /**
     * 手机号码
     */
    @Column(name = "phone", nullable = false, length = 20)
    private String phone;

    /**
     * 电子邮箱
     */
    @Column(name = "email", nullable = false, length = 100)
    private String email;

    /**
     * 从业年限：0-1、1-3、3-5、5-10、10+
     */
    @Column(name = "teaching_years", nullable = false, length = 20)
    private String teachingYears;

    /**
     * 授课方向
     */
    @Column(name = "subject", nullable = false, length = 200)
    private String subject;

    /**
     * 最高学历：highSchool-高中及以下、juniorCollege-大专、bachelor-本科、master-硕士、doctor-博士
     */
    @Column(name = "education", nullable = false, length = 50)
    private String education;

    /**
     * 毕业院校
     */
    @Column(name = "school", nullable = false, length = 200)
    private String school;

    /**
     * 个人简介（50-500字）
     */
    @Column(name = "introduction", nullable = false, columnDefinition = "TEXT")
    private String introduction;

    /**
     * 职业技能认证/教师资格证文件路径
     */
    @Column(name = "teacher_cert_url", nullable = false, length = 500)
    private String teacherCertUrl;

    /**
     * 学历/学位证书文件路径
     */
    @Column(name = "edu_cert_url", nullable = false, length = 500)
    private String eduCertUrl;

    /**
     * 行业职业资格证书文件路径（可选）
     */
    @Column(name = "prof_cert_url", length = 500)
    private String profCertUrl;

    /**
     * 教学/项目成果证明文件路径（可选）
     */
    @Column(name = "achievement_cert_url", length = 500)
    private String achievementCertUrl;

    /**
     * 申请状态：0-待审核，1-通过，2-驳回
     */
    @Column(name = "status", nullable = false)
    private Integer status = 0;

    /**
     * 审核意见
     */
    @Column(name = "review_comments", length = 500)
    private String reviewComments;

    /**
     * 豁免状态：0-未审核，1-豁免，2-不豁免
     */
    @Column(name = "exemption", nullable = false)
    private Integer exemption = 0;

    /**
     * 创建时间
     */
    @Column(name = "created_at", insertable = false, updatable = false, columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @Column(name = "updated_at", insertable = false, updatable = false, columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP")
    private LocalDateTime updatedAt;

    public TeacherInfo() {
    }

    // Getters and Setters

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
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

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }

    public String getReviewComments() {
        return reviewComments;
    }

    public void setReviewComments(String reviewComments) {
        this.reviewComments = reviewComments;
    }

    public Integer getExemption() {
        return exemption;
    }

    public void setExemption(Integer exemption) {
        this.exemption = exemption;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}

