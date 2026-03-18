package org.office.starter.service;

import org.office.starter.entity.VideoStatistics;

import java.math.BigDecimal;

/**
 * 视频统计业务接口
 */
public interface VideoStatisticsService {

    /**
     * 获取或创建视频统计数据
     * @param videoId 视频ID
     * @return 统计数据
     */
    VideoStatistics getOrCreateStatistics(Long videoId);

    /**
     * 增加播放次数
     * @param videoId 视频ID
     */
    void incrementPlayCount(Long videoId);

    /**
     * 增加学习人数（首次播放的用户）
     * @param videoId 视频ID
     */
    void incrementLearnerCount(Long videoId);

    /**
     * 增加观看时长
     * @param videoId 视频ID
     * @param duration 观看时长（秒）
     */
    void addWatchDuration(Long videoId, Long duration);

    /**
     * 增加完播次数
     * @param videoId 视频ID
     */
    void incrementCompletionCount(Long videoId);

    /**
     * 增加分享次数
     * @param videoId 视频ID
     */
    void incrementShareCount(Long videoId);

    /**
     * 更新平均评分
     * @param videoId 视频ID
     * @param rating 评分（0-5）
     */
    void updateAverageRating(Long videoId, BigDecimal rating);

    /**
     * 获取视频详细统计
     * @param videoId 视频ID
     * @return 统计数据
     */
    VideoStatistics getVideoStatistics(Long videoId);

    /**
     * 删除视频统计数据
     * @param videoId 视频ID
     */
    void deleteStatistics(Long videoId);

    /**
     * 记录用户观看视频
     * 播放次数累计，学习人数去重（同一用户只算一次）
     * @param userId 用户ID
     * @param videoId 视频ID
     */
    void recordVideoWatch(Long userId, Long videoId);
}
