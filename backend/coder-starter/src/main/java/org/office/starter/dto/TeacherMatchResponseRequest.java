package org.office.starter.dto;

import jakarta.validation.constraints.NotNull;

/**
 * 讲师响应匹配请求DTO
 */
public class TeacherMatchResponseRequest {
    
    @NotNull(message = "是否同意不能为空")
    private Boolean agree;
    
    private String comment; // 可选

    public TeacherMatchResponseRequest() {
    }

    public Boolean getAgree() {
        return agree;
    }

    public void setAgree(Boolean agree) {
        this.agree = agree;
    }

    public String getComment() {
        return comment;
    }

    public void setComment(String comment) {
        this.comment = comment;
    }
}
