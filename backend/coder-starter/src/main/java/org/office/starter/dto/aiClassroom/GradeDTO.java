package org.office.starter.dto.aiClassroom;

/**
 * 各科成绩DTO
 */
public class GradeDTO {
    /**
     * 科目名称
     */
    private String subject;
    
    /**
     * 成绩
     */
    private Double score;

    public GradeDTO() {
    }

    public GradeDTO(String subject, Double score) {
        this.subject = subject;
        this.score = score;
    }

    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public Double getScore() {
        return score;
    }

    public void setScore(Double score) {
        this.score = score;
    }
}
