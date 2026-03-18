package org.office.starter.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonInclude;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 试卷实体
 */
@Entity
@Table(name = "wcu_exams")
public class Exam {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    /**
     * 机构ID（0=总平台，>0=机构）
     */
    @Column(name = "enterprise_id", nullable = false)
    private Long enterpriseId = 0L;

    /**
     * 所属课程章节ID（0=不挂靠课程，>0=挂靠课程）
     */
    @Column(name = "course_chapter_id", nullable = false)
    private Integer courseChapterId = 0;

    /**
     * 考试名称
     */
    @Column(name = "title", nullable = false, length = 255)
    private String title;

    /**
     * 考试说明
     */
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    /**
     * 考试时长（分钟）
     */
    @Column(name = "duration_minutes", nullable = false)
    private Integer durationMinutes = 60;

    /**
     * 总分
     */
    @Column(name = "total_score", nullable = false)
    private Integer totalScore = 100;

    /**
     * 及格分数
     */
    @Column(name = "passing_score", nullable = false)
    private Integer passingScore = 60;

    /**
     * 是否允许多次考试（0=否, 1=是）
     */
    @Column(name = "allow_retake", nullable = false)
    private Boolean allowRetake = false;

    /**
     * 最大重考次数（-1=无限）
     */
    @Column(name = "max_retakes", nullable = false)
    private Integer maxRetakes = -1;

    /**
     * 是否打乱模块内题目顺序
     */
    @Column(name = "randomize_questions", nullable = false)
    private Boolean randomizeQuestions = false;

    /**
     * 考试模式：0=固定题, 1=随机题目, 2=随机选项
     */
    @Column(name = "exam_mode", nullable = false)
    private Integer examMode = 0;

    /**
     * 是否随机选项（0=否, 1=是，随机选项模式自动启用）
     */
    @Column(name = "randomize_options", nullable = false)
    private Boolean randomizeOptions = false;

    /**
     * 重复题率控制上限（百分比，同考生1月内≤30%，异考生核心题≤20%）
     */
    @Column(name = "repeat_question_rate_limit", nullable = false)
    private Integer repeatQuestionRateLimit = 30;

    /**
     * 最大切屏次数（默认3次）
     */
    @Column(name = "max_screen_switches", nullable = false)
    private Integer maxScreenSwitches = 3;

    /**
     * 最大切屏累计时长（秒，默认60秒）
     */
    @Column(name = "max_screen_switch_duration", nullable = false)
    private Integer maxScreenSwitchDuration = 60;

    /**
     * 是否启用摄像头抓拍（0=否, 1=是）
     */
    @Column(name = "enable_camera", nullable = false)
    private Boolean enableCamera = false;

    /**
     * 中途退出恢复时间限制（分钟，默认15分钟）
     */
    @Column(name = "resume_timeout_minutes", nullable = false)
    private Integer resumeTimeoutMinutes = 15;

    /**
     * 是否付费（0=否, 1=是）
     */
    @Column(name = "is_paid", nullable = false)
    private Boolean isPaid = false;

    /**
     * 费用金额（付费时必填）
     */
    @Column(name = "fee_amount", precision = 10, scale = 2)
    private BigDecimal feeAmount;

    /**
     * 付费后有效天数（默认7天）
     */
    @Column(name = "valid_days", nullable = false)
    private Integer validDays = 7;

    /**
     * 过期时间（系统自动或手动设置）
     */
    @Column(name = "expires_at")
    private LocalDateTime expiresAt;

    /**
     * 状态：0=草稿, 1=已发布, 2=已下架, 3=已过期
     */
    @Column(name = "status", nullable = false)
    private Integer status = 0;

    /**
     * 发布时间
     */
    @Column(name = "published_at")
    private LocalDateTime publishedAt;

    /**
     * 发布人ID
     */
    @Column(name = "published_by")
    private Long publishedBy;

    /**
     * 创建人ID
     */
    @Column(name = "created_by")
    private Long createdBy;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    /**
     * 关联的模块列表（查询时加载，不持久化到数据库）
     */
    @Transient
    @JsonInclude(JsonInclude.Include.NON_NULL)
    private List<ExamSection> sections;

    /**
     * 关联的题库列表（查询时加载，不持久化到数据库）
     */
    @Transient
    @JsonInclude(JsonInclude.Include.NON_NULL)
    private List<ExamQuestionBank> questionBanks;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (updatedAt == null) {
            updatedAt = LocalDateTime.now();
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // Getters and Setters

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Long getEnterpriseId() {
        return enterpriseId;
    }

    public void setEnterpriseId(Long enterpriseId) {
        this.enterpriseId = enterpriseId;
    }

    public Integer getCourseChapterId() {
        return courseChapterId;
    }

    public void setCourseChapterId(Integer courseChapterId) {
        this.courseChapterId = courseChapterId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Integer getDurationMinutes() {
        return durationMinutes;
    }

    public void setDurationMinutes(Integer durationMinutes) {
        this.durationMinutes = durationMinutes;
    }

    public Integer getTotalScore() {
        return totalScore;
    }

    public void setTotalScore(Integer totalScore) {
        this.totalScore = totalScore;
    }

    public Integer getPassingScore() {
        return passingScore;
    }

    public void setPassingScore(Integer passingScore) {
        this.passingScore = passingScore;
    }

    public Boolean getAllowRetake() {
        return allowRetake;
    }

    public void setAllowRetake(Boolean allowRetake) {
        this.allowRetake = allowRetake;
    }

    public Integer getMaxRetakes() {
        return maxRetakes;
    }

    public void setMaxRetakes(Integer maxRetakes) {
        this.maxRetakes = maxRetakes;
    }

    public Boolean getRandomizeQuestions() {
        return randomizeQuestions;
    }

    public void setRandomizeQuestions(Boolean randomizeQuestions) {
        this.randomizeQuestions = randomizeQuestions;
    }

    public Integer getExamMode() {
        return examMode;
    }

    public void setExamMode(Integer examMode) {
        this.examMode = examMode;
    }

    public Boolean getRandomizeOptions() {
        return randomizeOptions;
    }

    public void setRandomizeOptions(Boolean randomizeOptions) {
        this.randomizeOptions = randomizeOptions;
    }

    public Integer getRepeatQuestionRateLimit() {
        return repeatQuestionRateLimit;
    }

    public void setRepeatQuestionRateLimit(Integer repeatQuestionRateLimit) {
        this.repeatQuestionRateLimit = repeatQuestionRateLimit;
    }

    public Integer getMaxScreenSwitches() {
        return maxScreenSwitches;
    }

    public void setMaxScreenSwitches(Integer maxScreenSwitches) {
        this.maxScreenSwitches = maxScreenSwitches;
    }

    public Integer getMaxScreenSwitchDuration() {
        return maxScreenSwitchDuration;
    }

    public void setMaxScreenSwitchDuration(Integer maxScreenSwitchDuration) {
        this.maxScreenSwitchDuration = maxScreenSwitchDuration;
    }

    public Boolean getEnableCamera() {
        return enableCamera;
    }

    public void setEnableCamera(Boolean enableCamera) {
        this.enableCamera = enableCamera;
    }

    public Integer getResumeTimeoutMinutes() {
        return resumeTimeoutMinutes;
    }

    public void setResumeTimeoutMinutes(Integer resumeTimeoutMinutes) {
        this.resumeTimeoutMinutes = resumeTimeoutMinutes;
    }

    public Boolean getIsPaid() {
        return isPaid;
    }

    public void setIsPaid(Boolean isPaid) {
        this.isPaid = isPaid;
    }

    public BigDecimal getFeeAmount() {
        return feeAmount;
    }

    public void setFeeAmount(BigDecimal feeAmount) {
        this.feeAmount = feeAmount;
    }

    public Integer getValidDays() {
        return validDays;
    }

    public void setValidDays(Integer validDays) {
        this.validDays = validDays;
    }

    public LocalDateTime getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(LocalDateTime expiresAt) {
        this.expiresAt = expiresAt;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }

    public LocalDateTime getPublishedAt() {
        return publishedAt;
    }

    public void setPublishedAt(LocalDateTime publishedAt) {
        this.publishedAt = publishedAt;
    }

    public Long getPublishedBy() {
        return publishedBy;
    }

    public void setPublishedBy(Long publishedBy) {
        this.publishedBy = publishedBy;
    }

    public Long getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(Long createdBy) {
        this.createdBy = createdBy;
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

    public List<ExamSection> getSections() {
        return sections;
    }

    public void setSections(List<ExamSection> sections) {
        this.sections = sections;
    }

    public List<ExamQuestionBank> getQuestionBanks() {
        return questionBanks;
    }

    public void setQuestionBanks(List<ExamQuestionBank> questionBanks) {
        this.questionBanks = questionBanks;
    }
}

