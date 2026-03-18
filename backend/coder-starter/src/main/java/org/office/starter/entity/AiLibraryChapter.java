package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * AI图书馆书籍章节实体
 * 对应数据库表 wcu_ai_library_chapters
 */
@Entity
@Table(name = "wcu_ai_library_chapters", indexes = {
    @Index(name = "idx_book_id", columnList = "book_id")
}, uniqueConstraints = {
    @UniqueConstraint(name = "uk_book_order", columnNames = {"book_id", "chapter_order"})
})
public class AiLibraryChapter {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 书籍ID
     */
    @Column(name = "book_id", nullable = false)
    private Long bookId;

    /**
     * 章节顺序（从1开始）
     */
    @Column(name = "chapter_order", nullable = false)
    private Integer chapterOrder;

    /**
     * 章节标题
     */
    @Column(name = "title", nullable = false, length = 255)
    private String title;

    /**
     * 章节内容（提取的文本）
     */
    @Column(name = "content", nullable = false, columnDefinition = "TEXT")
    private String content;

    /**
     * 起始页数
     */
    @Column(name = "start_page", nullable = false)
    private Integer startPage;

    /**
     * 结束页数
     */
    @Column(name = "end_page", nullable = false)
    private Integer endPage;

    /**
     * 字数（用于计算阅读时长）
     */
    @Column(name = "word_count", nullable = false)
    private Integer wordCount = 0;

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

    public AiLibraryChapter() {
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getBookId() {
        return bookId;
    }

    public void setBookId(Long bookId) {
        this.bookId = bookId;
    }

    public Integer getChapterOrder() {
        return chapterOrder;
    }

    public void setChapterOrder(Integer chapterOrder) {
        this.chapterOrder = chapterOrder;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public Integer getStartPage() {
        return startPage;
    }

    public void setStartPage(Integer startPage) {
        this.startPage = startPage;
    }

    public Integer getEndPage() {
        return endPage;
    }

    public void setEndPage(Integer endPage) {
        this.endPage = endPage;
    }

    public Integer getWordCount() {
        return wordCount;
    }

    public void setWordCount(Integer wordCount) {
        this.wordCount = wordCount;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
