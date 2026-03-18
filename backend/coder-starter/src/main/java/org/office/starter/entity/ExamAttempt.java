package org.office.starter.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 用户考试记录及答题快照实体
 */
@Entity
@Table(name = "wcu_exam_attempts")
public class ExamAttempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 用户ID
     */
    @Column(name = "user_id", nullable = false)
    private Integer userId;

    /**
     * 试卷ID
     */
    @Column(name = "exam_id", nullable = false)
    private Integer examId;

    /**
     * 是否已付费（0=否, 1=是）
     */
    @Column(name = "is_paid", nullable = false)
    private Boolean isPaid = false;

    /**
     * 付费时间
     */
    @Column(name = "paid_at")
    private LocalDateTime paidAt;

    /**
     * 考试有效期（付费后7天内有效）
     */
    @Column(name = "expires_at")
    private LocalDateTime expiresAt;

    /**
     * 开始时间
     */
    @Column(name = "started_at")
    private LocalDateTime startedAt;

    /**
     * 结束时间
     */
    @Column(name = "finished_at")
    private LocalDateTime finishedAt;

    /**
     * 状态：0=进行中, 1=已完成, 2=超时, 3=放弃, 4=作弊
     * 
     * 说明：
     * - 开始考试时不创建数据库记录，只保存在内存缓存中
     * - 交卷时才创建正式记录，状态直接设置为已完成（status=1）
     * - 如果用户开始考试后未交卷就离开，不会产生任何数据库记录
     */
    @Column(name = "status", nullable = false)
    private Integer status = 0;

    /**
     * 最终得分
     */
    @Column(name = "total_score", precision = 5, scale = 2)
    private BigDecimal totalScore;

    /**
     * 是否通过（0=否, 1=是）
     */
    @Column(name = "is_passed")
    private Boolean isPassed;

    /**
     * 考试次数（同一用户同一试卷）
     */
    @Column(name = "attempt_number", nullable = false)
    private Integer attemptNumber = 1;

    /**
     * 题目快照（含题干、选项、分值、原始选项顺序和随机后顺序）
     */
    @Column(name = "questions_snapshot", nullable = false, columnDefinition = "JSON")
    private String questionsSnapshot;

    /**
     * 用户答案（key为question_id）
     */
    @Column(name = "user_answers", columnDefinition = "JSON")
    private String userAnswers;

    /**
     * 切屏次数
     */
    @Column(name = "screen_switch_count", nullable = false)
    private Integer screenSwitchCount = 0;

    /**
     * 切屏累计时长（秒）
     */
    @Column(name = "screen_switch_duration", nullable = false)
    private Integer screenSwitchDuration = 0;

    /**
     * 是否作弊（0=否, 1=是）
     */
    @Column(name = "is_cheating", nullable = false)
    private Boolean isCheating = false;

    /**
     * 作弊原因
     */
    @Column(name = "cheating_reason", length = 500)
    private String cheatingReason;

    /**
     * 摄像头抓拍记录（JSON数组，存储抓拍时间戳和图片URL）
     */
    @Column(name = "camera_snapshots", columnDefinition = "JSON")
    private String cameraSnapshots;

    /**
     * 最后活跃时间（用于恢复考试判断）
     */
    @Column(name = "last_active_at")
    private LocalDateTime lastActiveAt;

    /**
     * 申诉状态：0=无申诉, 1=申诉中, 2=申诉通过, 3=申诉驳回
     */
    @Column(name = "appeal_status", nullable = false)
    private Integer appealStatus = 0;

    /**
     * 申诉原因
     */
    @Column(name = "appeal_reason", columnDefinition = "TEXT")
    private String appealReason;

    /**
     * 申诉时间
     */
    @Column(name = "appeal_at")
    private LocalDateTime appealAt;

    /**
     * 错题解析开放时间（考试完成后1小时）
     */
    @Column(name = "explanation_available_at")
    private LocalDateTime explanationAvailableAt;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (updatedAt == null) {
            updatedAt = LocalDateTime.now();
        }
        if (lastActiveAt == null) {
            lastActiveAt = LocalDateTime.now();
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
        lastActiveAt = LocalDateTime.now();
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Integer getUserId() {
        return userId;
    }

    public void setUserId(Integer userId) {
        this.userId = userId;
    }

    public Integer getExamId() {
        return examId;
    }

    public void setExamId(Integer examId) {
        this.examId = examId;
    }

    public Boolean getIsPaid() {
        return isPaid;
    }

    public void setIsPaid(Boolean isPaid) {
        this.isPaid = isPaid;
    }

    public LocalDateTime getPaidAt() {
        return paidAt;
    }

    public void setPaidAt(LocalDateTime paidAt) {
        this.paidAt = paidAt;
    }

    public LocalDateTime getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(LocalDateTime expiresAt) {
        this.expiresAt = expiresAt;
    }

    public LocalDateTime getStartedAt() {
        return startedAt;
    }

    public void setStartedAt(LocalDateTime startedAt) {
        this.startedAt = startedAt;
    }

    public LocalDateTime getFinishedAt() {
        return finishedAt;
    }

    public void setFinishedAt(LocalDateTime finishedAt) {
        this.finishedAt = finishedAt;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }

    public BigDecimal getTotalScore() {
        return totalScore;
    }

    public void setTotalScore(BigDecimal totalScore) {
        this.totalScore = totalScore;
    }

    public Boolean getIsPassed() {
        return isPassed;
    }

    public void setIsPassed(Boolean isPassed) {
        this.isPassed = isPassed;
    }

    public Integer getAttemptNumber() {
        return attemptNumber;
    }

    public void setAttemptNumber(Integer attemptNumber) {
        this.attemptNumber = attemptNumber;
    }

    public String getQuestionsSnapshot() {
        return questionsSnapshot;
    }

    public void setQuestionsSnapshot(String questionsSnapshot) {
        this.questionsSnapshot = questionsSnapshot;
    }

    public String getUserAnswers() {
        return userAnswers;
    }

    public void setUserAnswers(String userAnswers) {
        this.userAnswers = userAnswers;
    }

    public Integer getScreenSwitchCount() {
        return screenSwitchCount;
    }

    public void setScreenSwitchCount(Integer screenSwitchCount) {
        this.screenSwitchCount = screenSwitchCount;
    }

    public Integer getScreenSwitchDuration() {
        return screenSwitchDuration;
    }

    public void setScreenSwitchDuration(Integer screenSwitchDuration) {
        this.screenSwitchDuration = screenSwitchDuration;
    }

    public Boolean getIsCheating() {
        return isCheating;
    }

    public void setIsCheating(Boolean isCheating) {
        this.isCheating = isCheating;
    }

    public String getCheatingReason() {
        return cheatingReason;
    }

    public void setCheatingReason(String cheatingReason) {
        this.cheatingReason = cheatingReason;
    }

    public String getCameraSnapshots() {
        return cameraSnapshots;
    }

    public void setCameraSnapshots(String cameraSnapshots) {
        this.cameraSnapshots = cameraSnapshots;
    }

    public LocalDateTime getLastActiveAt() {
        return lastActiveAt;
    }

    public void setLastActiveAt(LocalDateTime lastActiveAt) {
        this.lastActiveAt = lastActiveAt;
    }

    public Integer getAppealStatus() {
        return appealStatus;
    }

    public void setAppealStatus(Integer appealStatus) {
        this.appealStatus = appealStatus;
    }

    public String getAppealReason() {
        return appealReason;
    }

    public void setAppealReason(String appealReason) {
        this.appealReason = appealReason;
    }

    public LocalDateTime getAppealAt() {
        return appealAt;
    }

    public void setAppealAt(LocalDateTime appealAt) {
        this.appealAt = appealAt;
    }

    public LocalDateTime getExplanationAvailableAt() {
        return explanationAvailableAt;
    }

    public void setExplanationAvailableAt(LocalDateTime explanationAvailableAt) {
        this.explanationAvailableAt = explanationAvailableAt;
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

