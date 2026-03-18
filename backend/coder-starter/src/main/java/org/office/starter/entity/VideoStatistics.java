package org.office.starter.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 视频统计实体
 * 对应数据库表 wcu_video_statistics
 */
@Entity
@Table(name = "wcu_video_statistics", indexes = {
    @Index(name = "idx_video_id", columnList = "video_id")
})
public class VideoStatistics {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 视频ID（关联wcu_course_video表的id）
     */
    @Column(name = "video_id", nullable = false)
    private Long videoId;

    /**
     * 播放次数
     */
    @Column(name = "play_count")
    private Integer playCount = 0;

    /**
     * 学习人数
     */
    @Column(name = "learner_count")
    private Integer learnerCount = 0;

    /**
     * 总观看时长（秒）
     */
    @Column(name = "total_watch_duration")
    private Long totalWatchDuration = 0L;

    /**
     * 完播次数
     */
    @Column(name = "completion_count")
    private Integer completionCount = 0;

    /**
     * 分享次数
     */
    @Column(name = "share_count")
    private Integer shareCount = 0;

    /**
     * 平均评分（0-5）
     */
    @Column(name = "average_rating", precision = 3, scale = 2)
    private BigDecimal averageRating = BigDecimal.ZERO;

    /**
     * 最后更新时间
     */
    @Column(name = "last_updated_at", insertable = false, updatable = false, 
            columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP")
    private LocalDateTime lastUpdatedAt;

    public VideoStatistics() {
    }

    public VideoStatistics(Long videoId) {
        this.videoId = videoId;
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getVideoId() {
        return videoId;
    }

    public void setVideoId(Long videoId) {
        this.videoId = videoId;
    }

    public Integer getPlayCount() {
        return playCount;
    }

    public void setPlayCount(Integer playCount) {
        this.playCount = playCount;
    }

    public Integer getLearnerCount() {
        return learnerCount;
    }

    public void setLearnerCount(Integer learnerCount) {
        this.learnerCount = learnerCount;
    }

    public Long getTotalWatchDuration() {
        return totalWatchDuration;
    }

    public void setTotalWatchDuration(Long totalWatchDuration) {
        this.totalWatchDuration = totalWatchDuration;
    }

    public Integer getCompletionCount() {
        return completionCount;
    }

    public void setCompletionCount(Integer completionCount) {
        this.completionCount = completionCount;
    }

    public Integer getShareCount() {
        return shareCount;
    }

    public void setShareCount(Integer shareCount) {
        this.shareCount = shareCount;
    }

    public BigDecimal getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(BigDecimal averageRating) {
        this.averageRating = averageRating;
    }

    public LocalDateTime getLastUpdatedAt() {
        return lastUpdatedAt;
    }

    public void setLastUpdatedAt(LocalDateTime lastUpdatedAt) {
        this.lastUpdatedAt = lastUpdatedAt;
    }
}
