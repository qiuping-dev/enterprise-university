package org.office.starter.dto.aiClassroom;

/**
 * 发送消息请求
 */
public class SendMessageRequest {
    private String content;

    public SendMessageRequest() {
    }

    // Getters and Setters

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }
}
