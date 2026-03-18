package org.office.starter.dto.aiClassroom;

/**
 * 批量保存消息请求DTO
 */
public class BatchSaveMessagesRequest {
    
    /**
     * 用户消息
     */
    private MessageContent userMessage;
    
    /**
     * AI助手消息
     */
    private MessageContent assistantMessage;
    
    /**
     * 消息内容内部类
     */
    public static class MessageContent {
        private String content;
        
        public String getContent() {
            return content;
        }
        
        public void setContent(String content) {
            this.content = content;
        }
    }
    
    // Getters and Setters
    public MessageContent getUserMessage() {
        return userMessage;
    }
    
    public void setUserMessage(MessageContent userMessage) {
        this.userMessage = userMessage;
    }
    
    public MessageContent getAssistantMessage() {
        return assistantMessage;
    }
    
    public void setAssistantMessage(MessageContent assistantMessage) {
        this.assistantMessage = assistantMessage;
    }
}
