package org.office.starter.dto.aiClassroom;

import java.time.LocalDateTime;

/**
 * 消息DTO
 */
public class ChatMessageDTO {
    private Long id;
    private String role;
    private String content;
    private LocalDateTime createdAt;
    private String metadata;

    public ChatMessageDTO() {
    }

    public ChatMessageDTO(Long id, String role, String content, LocalDateTime createdAt, String metadata) {
        this.id = id;
        this.role = role;
        this.content = content;
        this.createdAt = createdAt;
        this.metadata = metadata;
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public String getMetadata() {
        return metadata;
    }

    public void setMetadata(String metadata) {
        this.metadata = metadata;
    }
}
