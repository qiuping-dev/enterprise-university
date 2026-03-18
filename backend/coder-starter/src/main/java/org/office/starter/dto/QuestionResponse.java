package org.office.starter.dto;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.office.starter.entity.Question;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * 题目响应DTO（将JSON字段转换为数组）
 */
public class QuestionResponse {
    private Long id;
    private Long bankId;
    private Integer type;
    private String stem;
    private Object options;  // 转换为数组或对象
    private String answerExplanation;
    private Integer difficulty;
    private Integer scoreDefault;
    private List<String> tags;  // 转换为字符串数组
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    private static final ObjectMapper objectMapper = new ObjectMapper();

    public QuestionResponse() {
    }

    public QuestionResponse(Question question) {
        this.id = question.getId();
        this.bankId = question.getBankId();
        this.type = question.getType();
        this.stem = question.getStem();
        this.answerExplanation = question.getAnswerExplanation();
        this.difficulty = question.getDifficulty();
        this.scoreDefault = question.getScoreDefault();
        this.createdAt = question.getCreatedAt();
        this.updatedAt = question.getUpdatedAt();
        
        // 转换options字段
        if (question.getOptions() != null && !question.getOptions().trim().isEmpty()) {
            try {
                // 尝试解析为对象或数组
                Object parsed = objectMapper.readValue(question.getOptions(), Object.class);
                this.options = parsed;
            } catch (Exception e) {
                // 如果解析失败，保持原字符串
                this.options = question.getOptions();
            }
        } else {
            this.options = null;
        }
        
        // 转换tags字段
        if (question.getTags() != null && !question.getTags().trim().isEmpty()) {
            try {
                this.tags = objectMapper.readValue(question.getTags(), new TypeReference<List<String>>() {});
            } catch (Exception e) {
                // 如果解析失败，设置为空列表
                this.tags = new ArrayList<>();
            }
        } else {
            this.tags = new ArrayList<>();
        }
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

    public Object getOptions() {
        return options;
    }

    public void setOptions(Object options) {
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

    public List<String> getTags() {
        return tags;
    }

    public void setTags(List<String> tags) {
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
}

