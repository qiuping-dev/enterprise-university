package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 用户视频观看记录实体
 * 用于记录用户观看视频的记录，用于去重学习人数统计
 * 对应数据库表 wcu_user_video_watch_record
 */
@Entity
@Table(name = "wcu_user_video_watch_record", indexes = {
    @Index(name = "idx_user_id", columnList = "user_id"),
    @Index(name = "idx_video_id", columnList = "video_id"),
    @Index(name = "idx_user_video", columnList = "user_id,video_id"),
    @Index(name = "idx_watch_time", columnList = "watch_time")
})
public class UserVideoWatchRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 用户ID（关联wcu_user表的id）
     */
    @Column(name = "user_id", nullable = false)
    private Long userId;

    /**
     * 视频ID（关联wcu_course_video表的id）
     */
    @Column(name = "video_id", nullable = false)
    private Long videoId;

    /**
     * 观看时间
     */
    @Column(name = "watch_time", nullable = false)
    private LocalDateTime watchTime;

    /**
     * 创建时间
     */
    @Column(name = "created_at", insertable = false, updatable = false,
            columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createdAt;

    public UserVideoWatchRecord() {
    }

    public UserVideoWatchRecord(Long userId, Long videoId) {
        this.userId = userId;
        this.videoId = videoId;
        this.watchTime = LocalDateTime.now();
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

    public Long getVideoId() {
        return videoId;
    }

    public void setVideoId(Long videoId) {
        this.videoId = videoId;
    }

    public LocalDateTime getWatchTime() {
        return watchTime;
    }

    public void setWatchTime(LocalDateTime watchTime) {
        this.watchTime = watchTime;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
