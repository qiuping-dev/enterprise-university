package org.office.starter.dto.aiClassroom;

/**
 * 批量保存消息响应DTO
 */
public class BatchSaveMessagesResponse {
    
    private ChatMessageDTO userMessage;
    private ChatMessageDTO assistantMessage;
    
    public BatchSaveMessagesResponse() {
    }
    
    public BatchSaveMessagesResponse(ChatMessageDTO userMessage, ChatMessageDTO assistantMessage) {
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
