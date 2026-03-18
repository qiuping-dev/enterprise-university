package org.office.starter.dto.aiClassroom;

/**
 * 学习建议DTO
 */
public class SuggestionDTO {
    /**
     * 建议类型：strength=优势建议，improvement=改进建议
     */
    private String type;
    
    /**
     * 建议标题
     */
    private String title;
    
    /**
     * 建议内容
     */
    private String content;

    public SuggestionDTO() {
    }

    public SuggestionDTO(String type, String title, String content) {
        this.type = type;
        this.title = title;
        this.content = content;
    }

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
}
