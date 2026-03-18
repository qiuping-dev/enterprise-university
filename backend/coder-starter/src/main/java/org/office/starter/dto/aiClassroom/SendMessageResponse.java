package org.office.starter.dto.aiClassroom;

/**
 * 发送消息响应
 */
public class SendMessageResponse {
    private ChatMessageDTO userMessage;
    private ChatMessageDTO assistantMessage;

    public SendMessageResponse() {
    }

    public SendMessageResponse(ChatMessageDTO userMessage, ChatMessageDTO assistantMessage) {
        this.userMessage = userMessage;
        this.assistantMessage = assistantMessage;
    }

    // Getters and Setters

    public ChatMessageDTO getUserMessage() {
        return userMessage;
    }

    public void setUserMessage(ChatMessageDTO userMessage) {
        this.userMessage = userMessage;
    }

    public ChatMessageDTO getAssistantMessage() {
        return assistantMessage;
    }

    public void setAssistantMessage(ChatMessageDTO assistantMessage) {
        this.assistantMessage = assistantMessage;
    }
}
