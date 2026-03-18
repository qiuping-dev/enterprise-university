package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 模块选题规则实体
 */
@Entity
@Table(name = "wcu_exam_section_rules")
public class ExamSectionRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    /**
     * 所属模块ID
     */
    @Column(name = "section_id", nullable = false)
    private Integer sectionId;

    /**
     * 题库ID（随机题必填，优先使用此字段而非outline_node_id）
     */
    @Column(name = "question_bank_id")
    private Integer questionBankId;

    /**
     * 大纲节点ID（兼容字段，已废弃，随机题请使用question_bank_id）
     */
    @Column(name = "outline_node_id")
    private Integer outlineNodeId;

    /**
     * 题目ID（固定题必填）
     */
    @Column(name = "question_id")
    private Integer questionId;

    /**
     * 规则类型：0=固定题（需question_id）, 1=随机题（需question_bank_id和quantity）
     */
    @Column(name = "rule_type", nullable = false)
    private Integer ruleType;

    /**
     * 题型：0=单选, 1=多选, 2=判断, 3=填空, 4=简答题（用于题型差异化分值，按题型分别创建规则）
     */
    @Column(name = "question_type")
    private Integer questionType;

    /**
     * 题目数量（固定题应为1）
     */
    @Column(name = "quantity", nullable = false)
    private Integer quantity = 1;

    /**
     * 每题分值
     */
    @Column(name = "score_per_question", nullable = false)
    private Integer scorePerQuestion = 1;

    /**
     * 规则排序（升序）
     */
    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder = 0;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    // Getters and Setters

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Integer getSectionId() {
        return sectionId;
    }

    public void setSectionId(Integer sectionId) {
        this.sectionId = sectionId;
    }

    public Integer getQuestionBankId() {
        return questionBankId;
    }

    public void setQuestionBankId(Integer questionBankId) {
        this.questionBankId = questionBankId;
    }

    public Integer getOutlineNodeId() {
        return outlineNodeId;
    }

    public void setOutlineNodeId(Integer outlineNodeId) {
        this.outlineNodeId = outlineNodeId;
    }

    public Integer getQuestionId() {
        return questionId;
    }

    public void setQuestionId(Integer questionId) {
        this.questionId = questionId;
    }

    public Integer getRuleType() {
        return ruleType;
    }

    public void setRuleType(Integer ruleType) {
        this.ruleType = ruleType;
    }

    public Integer getQuestionType() {
        return questionType;
    }

    public void setQuestionType(Integer questionType) {
        this.questionType = questionType;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public Integer getScorePerQuestion() {
        return scorePerQuestion;
    }

    public void setScorePerQuestion(Integer scorePerQuestion) {
        this.scorePerQuestion = scorePerQuestion;
    }

    public Integer getSortOrder() {
        return sortOrder;
    }

    public void setSortOrder(Integer sortOrder) {
        this.sortOrder = sortOrder;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}

