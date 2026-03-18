package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * AI图书馆AI对话记录实体
 * 对应数据库表 wcu_ai_library_ai_chat
 */
@Entity
@Table(name = "wcu_ai_library_ai_chat", indexes = {
    @Index(name = "idx_user_book", columnList = "user_id,book_id"),
    @Index(name = "idx_session_id", columnList = "session_id"),
    @Index(name = "idx_chapter_id", columnList = "chapter_id"),
    @Index(name = "idx_created_at", columnList = "created_at")
})
public class AiLibraryAiChat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 用户ID
     */
    @Column(name = "user_id", nullable = false)
    private Long userId;

    /**
     * 书籍ID
     */
    @Column(name = "book_id", nullable = false)
    private Long bookId;

    /**
     * 相关章节ID
     */
    @Column(name = "chapter_id")
    private Long chapterId;

    /**
     * 会话ID（同一会话的对话使用相同session_id）
     */
    @Column(name = "session_id", nullable = false, length = 64)
    private String sessionId;

    /**
     * 角色：user(用户), assistant(AI助手)
     */
    @Column(name = "role", nullable = false, length = 20)
    private String role;

    /**
     * 消息内容
     */
    @Column(name = "content", nullable = false, columnDefinition = "TEXT")
    private String content;

    /**
     * 选中的文本（如果是文本选择触发的对话）
     */
    @Column(name = "selected_text", columnDefinition = "TEXT")
    private String selectedText;

    /**
     * 创建时间
     */
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    public AiLibraryAiChat() {
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public Long getBookId() {
        return bookId;
    }

    public void setBookId(Long bookId) {
        this.bookId = bookId;
    }

    public Long getChapterId() {
        return chapterId;
    }

    public void setChapterId(Long chapterId) {
        this.chapterId = chapterId;
    }

    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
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

    public String getSelectedText() {
        return selectedText;
    }

    public void setSelectedText(String selectedText) {
        this.selectedText = selectedText;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
