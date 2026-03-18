package org.office.starter.dto;

/**
 * 学习建议DTO
 */
public class SuggestionDTO {
    private String type;      // 建议类型：activity, completion, grade
    private String title;     // 建议标题
    private String content;   // 建议内容
    private String priority;  // 优先级：high, medium, low

    public SuggestionDTO() {
    }

    public SuggestionDTO(String type, String title, String content, String priority) {
        this.type = type;
        this.title = title;
        this.content = content;
        this.priority = priority;
    }

    // Getters and Setters
    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }
}
