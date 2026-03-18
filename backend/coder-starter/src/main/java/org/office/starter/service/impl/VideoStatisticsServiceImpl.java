package org.office.starter.service.impl;

import org.office.starter.entity.UserVideoWatchRecord;
import org.office.starter.entity.VideoStatistics;
import org.office.starter.repository.UserVideoWatchRecordRepository;
import org.office.starter.repository.VideoStatisticsRepository;
import org.office.starter.service.VideoStatisticsService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.Objects;
import java.util.Optional;

/**
 * 视频统计业务实现
 */
@Service
public class VideoStatisticsServiceImpl implements VideoStatisticsService {

    private final VideoStatisticsRepository repository;
    private final UserVideoWatchRecordRepository watchRecordRepository;

    public VideoStatisticsServiceImpl(VideoStatisticsRepository repository, 
                                     UserVideoWatchRecordRepository watchRecordRepository) {
        this.repository = repository;
        this.watchRecordRepository = watchRecordRepository;
    }

    @Override
    @Transactional
    public VideoStatistics getOrCreateStatistics(Long videoId) {
        Objects.requireNonNull(videoId, "视频ID不能为空");
        
        Optional<VideoStatistics> existing = repository.findByVideoId(videoId);
        if (existing.isPresent()) {
            return existing.get();
        }
        
        // 创建新的统计数据
        VideoStatistics statistics = new VideoStatistics(videoId);
        return repository.save(statistics);
    }

    @Override
    @Transactional
    public void incrementPlayCount(Long videoId) {
        VideoStatistics statistics = getOrCreateStatistics(videoId);
        statistics.setPlayCount(statistics.getPlayCount() + 1);
        repository.save(statistics);
    }

    @Override
    @Transactional
    public void incrementLearnerCount(Long videoId) {
        VideoStatistics statistics = getOrCreateStatistics(videoId);
        statistics.setLearnerCount(statistics.getLearnerCount() + 1);
        repository.save(statistics);
    }

    @Override
    @Transactional
    public void addWatchDuration(Long videoId, Long duration) {
        if (duration == null || duration <= 0) {
            return;
        }
        VideoStatistics statistics = getOrCreateStatistics(videoId);
        statistics.setTotalWatchDuration(statistics.getTotalWatchDuration() + duration);
        repository.save(statistics);
    }

    @Override
    @Transactional
    public void incrementCompletionCount(Long videoId) {
        VideoStatistics statistics = getOrCreateStatistics(videoId);
        statistics.setCompletionCount(statistics.getCompletionCount() + 1);
        repository.save(statistics);
    }

    @Override
    @Transactional
    public void incrementShareCount(Long videoId) {
        VideoStatistics statistics = getOrCreateStatistics(videoId);
        statistics.setShareCount(statistics.getShareCount() + 1);
        repository.save(statistics);
    }

    @Override
    @Transactional
    public void updateAverageRating(Long videoId, BigDecimal rating) {
        if (rating == null || rating.compareTo(BigDecimal.ZERO) < 0 || rating.compareTo(new BigDecimal("5")) > 0) {
            throw new IllegalArgumentException("评分必须在0-5之间");
        }
        VideoStatistics statistics = getOrCreateStatistics(videoId);
        statistics.setAverageRating(rating);
        repository.save(statistics);
    }

    @Override
    public VideoStatistics getVideoStatistics(Long videoId) {
        Objects.requireNonNull(videoId, "视频ID不能为空");
        return repository.findByVideoId(videoId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "视频统计数据不存在: " + videoId));
    }

    @Override
    @Transactional
    public void deleteStatistics(Long videoId) {
        Objects.requireNonNull(videoId, "视频ID不能为空");
        repository.deleteByVideoId(videoId);
    }

    @Override
    @Transactional
    public void recordVideoWatch(Long userId, Long videoId) {
        Objects.requireNonNull(userId, "用户ID不能为空");
        Objects.requireNonNull(videoId, "视频ID不能为空");
        
        // 1. 增加播放次数（每次观看都累计）
        incrementPlayCount(videoId);
        
        // 2. 检查用户是否首次观看该视频（用于去重学习人数）
        boolean isFirstWatch = !watchRecordRepository.existsByUserIdAndVideoId(userId, videoId);
        
        if (isFirstWatch) {
            // 首次观看，增加学习人数
            incrementLearnerCount(videoId);
            
            // 创建观看记录
            UserVideoWatchRecord record = new UserVideoWatchRecord(userId, videoId);
            watchRecordRepository.save(record);
        } else {
            // 非首次观看，只更新观看时间
            Optional<UserVideoWatchRecord> existingRecord = watchRecordRepository.findByUserIdAndVideoId(userId, videoId);
            if (existingRecord.isPresent()) {
                UserVideoWatchRecord record = existingRecord.get();
                record.setWatchTime(java.time.LocalDateTime.now());
                watchRecordRepository.save(record);
            }
        }
    }
}
