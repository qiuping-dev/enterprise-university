package org.office.starter.dto.aiClassroom;

import java.time.LocalDateTime;

/**
 * 会话DTO
 */
public class ChatSessionDTO {
    private Long id;
    private String title;
    private String lastMessage;
    private LocalDateTime lastMessageAt;
    private Integer messageCount;
    private String contextType;
    private Long contextId;
    private LocalDateTime createdAt;

    public ChatSessionDTO() {
    }

    public ChatSessionDTO(Long id, String title, String lastMessage, LocalDateTime lastMessageAt, 
                         Integer messageCount, String contextType, Long contextId, LocalDateTime createdAt) {
        this.id = id;
        this.title = title;
        this.lastMessage = lastMessage;
        this.lastMessageAt = lastMessageAt;
        this.messageCount = messageCount;
        this.contextType = contextType;
        this.contextId = contextId;
        this.createdAt = createdAt;
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getLastMessage() {
        return lastMessage;
    }

    public void setLastMessage(String lastMessage) {
        this.lastMessage = lastMessage;
    }

    public LocalDateTime getLastMessageAt() {
        return lastMessageAt;
    }

    public void setLastMessageAt(LocalDateTime lastMessageAt) {
        this.lastMessageAt = lastMessageAt;
    }

    public Integer getMessageCount() {
        return messageCount;
    }

    public void setMessageCount(Integer messageCount) {
        this.messageCount = messageCount;
    }

    public String getContextType() {
        return contextType;
    }

    public void setContextType(String contextType) {
        this.contextType = contextType;
    }

    public Long getContextId() {
        return contextId;
    }

    public void setContextId(Long contextId) {
        this.contextId = contextId;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
