package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 课程章节实体
 */
@Entity
@Table(name = "wcu_course_chapter")
public class CourseChapter {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 企业ID
     */
    @Column(name = "enterprise_id", nullable = false)
    private Long enterpriseId;

    /**
     * 名称（课程名称或章节名称）
     */
    @Column(name = "name", nullable = false, length = 200)
    private String name;

    /**
     * 父级ID，0表示顶级课程
     */
    @Column(name = "pid", nullable = false)
    private Long pid = 0L;

    /**
     * 类型：0-课程，1-章节目录
     */
    @Column(name = "type", nullable = false)
    private Integer type = 0;

    /**
     * 是否需要报名：NULL-未设置/不报名（默认），0-不需要报名，1-需要报名
     */
    @Column(name = "require_registration", nullable = true)
    private Integer requireRegistration;

    /**
     * 关联的报名配置ID（关联wcu_registration_config表的id），当require_registration=1时可选关联
     */
    @Column(name = "registration_config_id", nullable = true)
    private Long registrationConfigId;

    /**
     * 是否需要考试：NULL-未设置/不需要考试（默认），0-不需要考试，1-需要考试
     */
    @Column(name = "require_exam", nullable = true)
    private Integer requireExam;

    /**
     * 关联的考试ID（关联wcu_exams表的id），当require_exam=1时可选关联
     */
    @Column(name = "exam_id", nullable = true)
    private Integer examId;

    /**
     * 排序序号
     */
    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder = 0;

    /**
     * 描述
     */
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "created_at", insertable = false, updatable = false, columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createdAt;

    @Column(name = "updated_at", insertable = false, updatable = false, columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP")
    private LocalDateTime updatedAt;

    public CourseChapter() {
    }

    public CourseChapter(Long enterpriseId, String name, Long pid, Integer type) {
        this.enterpriseId = enterpriseId;
        this.name = name;
        this.pid = pid;
        this.type = type;
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getEnterpriseId() {
        return enterpriseId;
    }

    public void setEnterpriseId(Long enterpriseId) {
        this.enterpriseId = enterpriseId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Long getPid() {
        return pid;
    }

    public void setPid(Long pid) {
        this.pid = pid;
    }

    public Integer getType() {
        return type;
    }

    public void setType(Integer type) {
        this.type = type;
    }

    public Integer getRequireRegistration() {
        return requireRegistration;
    }

    public void setRequireRegistration(Integer requireRegistration) {
        this.requireRegistration = requireRegistration;
    }

    public Long getRegistrationConfigId() {
        return registrationConfigId;
    }

    public void setRegistrationConfigId(Long registrationConfigId) {
        this.registrationConfigId = registrationConfigId;
    }

    public Integer getRequireExam() {
        return requireExam;
    }

    public void setRequireExam(Integer requireExam) {
        this.requireExam = requireExam;
    }

    public Integer getExamId() {
        return examId;
    }

    public void setExamId(Integer examId) {
        this.examId = examId;
    }

    public Integer getSortOrder() {
        return sortOrder;
    }

    public void setSortOrder(Integer sortOrder) {
        this.sortOrder = sortOrder;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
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









