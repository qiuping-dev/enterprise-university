package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * AI图书馆阅读进度实体
 * 对应数据库表 wcu_ai_library_reading_progress
 */
@Entity
@Table(name = "wcu_ai_library_reading_progress", indexes = {
    @Index(name = "idx_user_id", columnList = "user_id"),
    @Index(name = "idx_book_id", columnList = "book_id"),
    @Index(name = "idx_last_read_at", columnList = "last_read_at")
}, uniqueConstraints = {
    @UniqueConstraint(name = "uk_user_book", columnNames = {"user_id", "book_id"})
})
public class AiLibraryReadingProgress {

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
     * 当前阅读章节ID
     */
    @Column(name = "current_chapter_id")
    private Long currentChapterId;

    /**
     * 当前阅读页数
     */
    @Column(name = "current_page", nullable = false)
    private Integer currentPage = 1;

    /**
     * 最后阅读时间
     */
    @Column(name = "last_read_at", nullable = false)
    private LocalDateTime lastReadAt;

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
        if (lastReadAt == null) {
            lastReadAt = LocalDateTime.now();
        }
    }

    @PreUpdate
    protected void onUpdate() {
        lastReadAt = LocalDateTime.now();
    }

    public AiLibraryReadingProgress() {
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

    public Long getCurrentChapterId() {
        return currentChapterId;
    }

    public void setCurrentChapterId(Long currentChapterId) {
        this.currentChapterId = currentChapterId;
    }

    public Integer getCurrentPage() {
        return currentPage;
    }

    public void setCurrentPage(Integer currentPage) {
        this.currentPage = currentPage;
    }

    public LocalDateTime getLastReadAt() {
        return lastReadAt;
    }

    public void setLastReadAt(LocalDateTime lastReadAt) {
        this.lastReadAt = lastReadAt;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
