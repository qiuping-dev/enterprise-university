package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 题目实体
 */
@Entity
@Table(name = "wcu_questions")
public class Question {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 所属题库ID
     */
    @Column(name = "bank_id", nullable = false)
    private Long bankId;

    /**
     * 题型：0=单选, 1=多选, 2=判断, 3=填空, 4=简答题
     */
    @Column(name = "type", nullable = false)
    private Integer type;

    /**
     * 题干
     */
    @Column(name = "stem", nullable = false, columnDefinition = "TEXT")
    private String stem;

    /**
     * 选项（JSON格式存储）
     * 单选/多选/判断题：对象数组格式，如 [{"content":"选项内容","is_answer":0}, {"content":"选项内容","is_answer":1}]
     *   - content: 选项内容
     *   - is_answer: 0=否（错误选项），1=是（正确答案）
     * 填空题：对象格式，如 {"blanks": ["空1", "空2"]}
     * 简答题：可为空或包含提示信息
     */
    @Column(name = "options", columnDefinition = "JSON")
    private String options;

    /**
     * 答案解析
     */
    @Column(name = "answer_explanation", columnDefinition = "TEXT")
    private String answerExplanation;

    /**
     * 难度：0=简单, 1=中等, 2=困难
     */
    @Column(name = "difficulty", nullable = false)
    private Integer difficulty = 1;

    /**
     * 默认分值
     */
    @Column(name = "score_default", nullable = false)
    private Integer scoreDefault = 1;

    /**
     * 标签列表，用于筛选
     * JSON格式存储
     */
    @Column(name = "tags", columnDefinition = "JSON")
    private String tags;

    /**
     * 创建时间
     */
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    /**
     * 删除时间（软删除）
     */
    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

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

    public Question() {
    }

    public Question(Long bankId, Integer type, String stem) {
        this.bankId = bankId;
        this.type = type;
        this.stem = stem;
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getBankId() {
        return bankId;
    }

    public void setBankId(Long bankId) {
        this.bankId = bankId;
    }

    public Integer getType() {
        return type;
    }

    public void setType(Integer type) {
        this.type = type;
    }

    public String getStem() {
        return stem;
    }

    public void setStem(String stem) {
        this.stem = stem;
    }

    public String getOptions() {
        return options;
    }

    public void setOptions(String options) {
        this.options = options;
    }

    public String getAnswerExplanation() {
        return answerExplanation;
    }

    public void setAnswerExplanation(String answerExplanation) {
        this.answerExplanation = answerExplanation;
    }

    public Integer getDifficulty() {
        return difficulty;
    }

    public void setDifficulty(Integer difficulty) {
        this.difficulty = difficulty;
    }

    public Integer getScoreDefault() {
        return scoreDefault;
    }

    public void setScoreDefault(Integer scoreDefault) {
        this.scoreDefault = scoreDefault;
    }

    public String getTags() {
        return tags;
    }

    public void setTags(String tags) {
        this.tags = tags;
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

    public LocalDateTime getDeletedAt() {
        return deletedAt;
    }

    public void setDeletedAt(LocalDateTime deletedAt) {
        this.deletedAt = deletedAt;
    }
}

