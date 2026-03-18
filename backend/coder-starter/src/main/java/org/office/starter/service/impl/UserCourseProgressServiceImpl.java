package org.office.starter.service.impl;

import org.office.starter.common.DurationUtils;
import org.office.starter.entity.CourseChapter;
import org.office.starter.entity.CourseVideo;
import org.office.starter.entity.UserCourseChapterProgress;
import org.office.starter.entity.UserCourseVideoProgress;
import org.office.starter.entity.UserDailyStudyDuration;
import org.office.starter.repository.CourseChapterRepository;
import org.office.starter.repository.CourseVideoRepository;
import org.office.starter.repository.UserCourseChapterProgressRepository;
import org.office.starter.repository.UserCourseRepository;
import org.office.starter.repository.UserCourseVideoProgressRepository;
import org.office.starter.repository.UserDailyStudyDurationRepository;
import org.office.starter.service.UserCourseProgressService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 用户课程进度服务实现
 */
@Service
public class UserCourseProgressServiceImpl implements UserCourseProgressService {
    
    private static final Logger logger = LoggerFactory.getLogger(UserCourseProgressServiceImpl.class);
    
    private final UserCourseVideoProgressRepository videoProgressRepository;
    private final UserCourseChapterProgressRepository chapterProgressRepository;
    private final CourseVideoRepository courseVideoRepository;
    private final CourseChapterRepository courseChapterRepository;
    private final UserDailyStudyDurationRepository dailyStudyDurationRepository;
    private final UserCourseRepository userCourseRepository;
    
    public UserCourseProgressServiceImpl(
            UserCourseVideoProgressRepository videoProgressRepository,
            UserCourseChapterProgressRepository chapterProgressRepository,
            CourseVideoRepository courseVideoRepository,
            CourseChapterRepository courseChapterRepository,
            UserDailyStudyDurationRepository dailyStudyDurationRepository,
            UserCourseRepository userCourseRepository) {
        this.videoProgressRepository = videoProgressRepository;
        this.chapterProgressRepository = chapterProgressRepository;
        this.courseVideoRepository = courseVideoRepository;
        this.courseChapterRepository = courseChapterRepository;
        this.dailyStudyDurationRepository = dailyStudyDurationRepository;
        this.userCourseRepository = userCourseRepository;
    }
    
    @Override
    @Transactional
    public UserCourseVideoProgress updateVideoProgress(
            Long userId, Long userCourseId, Long courseId,
            Long videoId, Integer currentPosition, Integer totalDuration) {
        
        if (userId == null || userCourseId == null || courseId == null || videoId == null) {
            throw new IllegalArgumentException("参数不能为空");
        }
        
        if (currentPosition == null) currentPosition = 0;
        if (totalDuration == null || totalDuration <= 0) {
            // 尝试从数据库获取视频信息
            CourseVideo video = courseVideoRepository.findById(videoId).orElse(null);
            if (video != null && video.getDuration() != null) {
                totalDuration = DurationUtils.parseDurationToSeconds(video.getDuration());
            } else {
                totalDuration = 0;
            }
        }
        
        // 查询或创建视频进度记录
        Optional<UserCourseVideoProgress> progressOpt = 
            videoProgressRepository.findByUserIdAndUserCourseIdAndVideoId(userId, userCourseId, videoId);
        
        UserCourseVideoProgress progress;
        if (progressOpt.isPresent()) {
            progress = progressOpt.get();
        } else {
            progress = new UserCourseVideoProgress();
            progress.setUserId(userId);
            progress.setUserCourseId(userCourseId);
            progress.setCourseId(courseId);
            progress.setVideoId(videoId);
        }
        
        // 保存旧的位置信息（在更新之前）
        Integer lastPosition = progress.getCurrentPosition() != null ? progress.getCurrentPosition() : 0;
        Integer currentPlayDuration = progress.getPlayDuration() != null ? progress.getPlayDuration() : 0;
        
        // 更新播放位置和总时长
        progress.setCurrentPosition(Math.max(0, currentPosition));
        progress.setTotalDuration(Math.max(0, totalDuration));
        
        // 更新累计播放时长（playDuration）- 支持重新观看时累加时长
        Integer newPlayDuration = currentPlayDuration;
        
        if (totalDuration > 0 && currentPosition >= 0) {
            // 先判断是否为重新播放（优先判断，确保重新观看的时长能正确累加）
            boolean isReplay = false;
            boolean wasCompleted = false;
            
            if (lastPosition > 0) {
                Integer backwardAmount = lastPosition - currentPosition;
                wasCompleted = lastPosition >= totalDuration * 0.95;
                
                // 判断条件：
                // 1. 回退幅度超过50%或超过30秒
                // 2. 或者当前位置很小（<10秒）且上次位置较大（>总时长的50%）
                // 3. 或者上次已完成（>=95%）且当前位置重新开始（<=10秒）
                // 4. 或者上次已完成且当前位置明显小于上次位置（回退超过10秒）- 新增条件
                isReplay = (backwardAmount > lastPosition * 0.5 || backwardAmount > 30) 
                        || (currentPosition <= 10 && lastPosition > totalDuration * 0.5)
                        || (wasCompleted && currentPosition <= 10)
                        || (wasCompleted && backwardAmount > 10); // 新增：已完成视频回退超过10秒也算重新观看
            }
            
            if (isReplay) {
                // 重新播放：累加当前观看位置
                if (currentPosition > 0) {
                    // 累加当前观看位置（表示重新观看的时长）
                    // 如果上次已完成，直接累加当前值
                    // 如果上次未完成，累加当前值（因为重新观看）
                    Integer addAmount = Math.min(currentPosition, totalDuration);
                    newPlayDuration = currentPlayDuration + addAmount;
                } else {
                    // 当前位置为0，可能是刚开始重新播放
                    // 如果上次已完成，保持原值（等下次更新时再累加）
                    // 如果上次未完成，也保持原值
                    newPlayDuration = currentPlayDuration;
                }
            } else if (currentPosition > lastPosition) {
                // 继续观看：累加增量（当前位置 - 上次位置）
                Integer increment = currentPosition - lastPosition;
                // 限制单次增量不超过60秒，避免异常数据（如跳转）
                if (increment > 0 && increment <= 60) {
                    newPlayDuration = currentPlayDuration + increment;
                } else if (increment > 60) {
                    // 如果增量过大，可能是跳转，只累加合理的增量（比如10秒）
                    newPlayDuration = currentPlayDuration + 10;
                } else {
                    newPlayDuration = currentPlayDuration;
                }
            } else if (currentPosition < lastPosition) {
                // 小幅回退：可能是正常跳转，不累加
                newPlayDuration = currentPlayDuration;
            } else {
                // 位置不变：可能是暂停，不累加
                newPlayDuration = currentPlayDuration;
            }
            
            // 特殊处理：如果视频已完成（进度>=95%）
            if (currentPosition >= totalDuration * 0.95) {
                // 如果这是重新观看后再次完成，应该累加，而不是重置
                // 判断：如果累计时长已经大于总时长，说明是重新观看，保持累加值
                // 如果累计时长小于总时长，说明是第一次完成，设置为总时长
                if (newPlayDuration < totalDuration) {
                    newPlayDuration = totalDuration;
                }
                // 如果 newPlayDuration >= totalDuration，说明已经累加过了，保持原值
            }
            
            // 确保累计时长不超过总时长的合理倍数（比如10倍，允许重复观看）
            int maxReasonableDuration = totalDuration * 10;
            if (newPlayDuration > maxReasonableDuration) {
                newPlayDuration = maxReasonableDuration;
            }
        }
        
        progress.setPlayDuration(newPlayDuration);
        
        // 计算播放进度百分比
        BigDecimal progressPercent = BigDecimal.ZERO;
        if (totalDuration > 0) {
            progressPercent = BigDecimal.valueOf(currentPosition)
                .divide(BigDecimal.valueOf(totalDuration), 4, RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(100))
                .setScale(2, RoundingMode.HALF_UP);
            
            // 确保进度在0-100之间
            if (progressPercent.compareTo(BigDecimal.ZERO) < 0) {
                progressPercent = BigDecimal.ZERO;
            } else if (progressPercent.compareTo(BigDecimal.valueOf(100)) > 0) {
                progressPercent = BigDecimal.valueOf(100);
            }
        }
        progress.setProgress(progressPercent);
        
        // 判断状态
        Integer status;
        if (progressPercent.compareTo(BigDecimal.valueOf(95)) >= 0) {
            status = 2; // 已完成
            progress.setIsCompleted(1);
            if (progress.getCompletedAt() == null) {
                progress.setCompletedAt(LocalDateTime.now());
            }
        } else if (progressPercent.compareTo(BigDecimal.valueOf(5)) > 0) {
            status = 1; // 播放中
        } else {
            status = 0; // 未开始
        }
        progress.setStatus(status);
        
        // 更新最后播放时间
        progress.setLastPlayTime(LocalDateTime.now());
        
        // 保存进度
        UserCourseVideoProgress savedProgress = videoProgressRepository.save(progress);
        
        // 记录每日学习时长增量
        try {
            Integer durationIncrement = newPlayDuration - currentPlayDuration;
            if (durationIncrement > 0) {
                // 只记录增加的时长
                LocalDate today = LocalDate.now();
                UserDailyStudyDuration dailyRecord = dailyStudyDurationRepository
                    .findByUserIdAndCourseIdAndVideoIdAndStudyDateAndType(
                        userId, courseId, videoId, today, 1); // 1=视频学习
                
                if (dailyRecord != null) {
                    // 更新今天的记录
                    dailyRecord.setDurationIncrement(dailyRecord.getDurationIncrement() + durationIncrement);
                    dailyStudyDurationRepository.save(dailyRecord);
                } else {
                    // 创建今天的记录
                    dailyRecord = new UserDailyStudyDuration();
                    dailyRecord.setUserId(userId);
                    dailyRecord.setUserCourseId(userCourseId);
                    dailyRecord.setCourseId(courseId);
                    dailyRecord.setVideoId(videoId);
                    dailyRecord.setStudyDate(today);
                    dailyRecord.setDurationIncrement(durationIncrement);
                    dailyRecord.setType(1); // 1=视频学习
                    dailyStudyDurationRepository.save(dailyRecord);
                }
            }
        } catch (Exception e) {
            logger.warn("记录每日学习时长增量失败: userId={}, videoId={}", userId, videoId, e);
        }
        
        // 自动更新章节进度 - 需要找到视频所属的章节ID
        try {
            // 获取视频信息，找到视频所属的章节ID
            CourseVideo video = courseVideoRepository.findById(videoId).orElse(null);
            if (video != null && video.getCourseChapterId() != null) {
                // 更新视频所属章节的进度
                autoUpdateChapterProgress(userId, userCourseId, video.getCourseChapterId());
                
                // 如果章节有父章节，也需要更新父章节的进度（递归更新）
                updateParentChapterProgress(userId, userCourseId, video.getCourseChapterId());
            }
        } catch (Exception e) {
            logger.warn("自动更新章节进度失败: userId={}, videoId={}", userId, videoId, e);
        }

        // 同步课程完成状态到 UserCourse（方案2：保证统计口径真实）
        // 规则：当“UserCourse对应的根课程”整体进度 >= 95% 时，将 UserCourse.status 置为 2（只升不降，幂等；跳过已取消/已删除）
        try {
            userCourseRepository.findById(userCourseId).ifPresent(uc -> {
                if (uc.getDeletedAt() != null) return;
                Integer ucStatus = uc.getStatus();
                // 0=已取消 不自动改；2=已完成 无需改；其他情况置为完成
                if (ucStatus != null && ucStatus == 0) return;
                if (ucStatus != null && ucStatus == 2) return;

                Long rootCourseId = uc.getCourseId();
                if (rootCourseId == null) {
                    rootCourseId = courseId;
                }
                BigDecimal overallProgress = getCourseOverallProgress(userId, rootCourseId);
                if (overallProgress != null && overallProgress.compareTo(BigDecimal.valueOf(95)) >= 0) {
                    uc.setStatus(2);
                    userCourseRepository.save(uc);
                }
            });
        } catch (Exception e) {
            // 不能影响正常学习进度上报
            logger.warn("同步UserCourse完成状态失败: userId={}, userCourseId={}, courseId={}", userId, userCourseId, courseId, e);
        }
        
        return savedProgress;
    }
    
    @Override
    public UserCourseVideoProgress getVideoProgress(Long userId, Long videoId) {
        if (userId == null || videoId == null) {
            return null;
        }
        return videoProgressRepository.findByUserIdAndVideoId(userId, videoId).orElse(null);
    }
    
    @Override
    @Transactional
    public void markVideoAsCompleted(Long userId, Long videoId) {
        if (userId == null || videoId == null) {
            return;
        }
        
        Optional<UserCourseVideoProgress> progressOpt = 
            videoProgressRepository.findByUserIdAndVideoId(userId, videoId);
        
        if (progressOpt.isPresent()) {
            UserCourseVideoProgress progress = progressOpt.get();
            progress.setIsCompleted(1);
            progress.setStatus(2);
            progress.setProgress(BigDecimal.valueOf(100));
            progress.setCompletedAt(LocalDateTime.now());
            if (progress.getTotalDuration() > 0) {
                progress.setCurrentPosition(progress.getTotalDuration());
                // 标记为已完成时，播放时长应该等于总时长
                progress.setPlayDuration(progress.getTotalDuration());
            }
            videoProgressRepository.save(progress);
        }
    }
    
    @Override
    @Transactional
    public UserCourseChapterProgress updateChapterProgress(
            Long userId, Long userCourseId, Long courseId,
            BigDecimal progress, Integer studyDuration) {
        
        if (userId == null || userCourseId == null || courseId == null) {
            throw new IllegalArgumentException("参数不能为空");
        }
        
        if (progress == null) progress = BigDecimal.ZERO;
        if (studyDuration == null) studyDuration = 0;
        
        // 确保进度在0-100之间
        if (progress.compareTo(BigDecimal.ZERO) < 0) {
            progress = BigDecimal.ZERO;
        } else if (progress.compareTo(BigDecimal.valueOf(100)) > 0) {
            progress = BigDecimal.valueOf(100);
        }
        
        // 查询或创建章节进度记录
        Optional<UserCourseChapterProgress> progressOpt = 
            chapterProgressRepository.findByUserIdAndUserCourseIdAndCourseId(userId, userCourseId, courseId);
        
        UserCourseChapterProgress chapterProgress;
        if (progressOpt.isPresent()) {
            chapterProgress = progressOpt.get();
        } else {
            chapterProgress = new UserCourseChapterProgress();
            chapterProgress.setUserId(userId);
            chapterProgress.setUserCourseId(userCourseId);
            chapterProgress.setCourseId(courseId);
        }
        
        // 更新进度
        chapterProgress.setProgress(progress);
        chapterProgress.setStudyDuration(studyDuration);
        
        // 判断状态
        Integer status;
        if (progress.compareTo(BigDecimal.valueOf(95)) >= 0) {
            status = 2; // 已完成
        } else if (progress.compareTo(BigDecimal.valueOf(5)) > 0) {
            status = 1; // 进行中
        } else {
            status = 0; // 未开始
        }
        chapterProgress.setStatus(status);
        
        // 更新最后学习时间
        chapterProgress.setLastStudyTime(LocalDateTime.now());
        
        // 保存进度
        return chapterProgressRepository.save(chapterProgress);
    }
    
    @Override
    public UserCourseChapterProgress getChapterProgress(Long userId, Long courseId) {
        if (userId == null || courseId == null) {
            return null;
        }
        return chapterProgressRepository.findByUserIdAndCourseId(userId, courseId).orElse(null);
    }
    
    /**
     * 递归获取章节下的所有视频ID（只包含已发布的视频）
     */
    private List<Long> getAllVideoIdsByChapterId(Long chapterId) {
        List<Long> videoIds = new ArrayList<>();
        
        // 获取当前章节的直接视频（只包含已发布的视频）
        List<CourseVideo> directVideos = courseVideoRepository.findByCourseChapterIdAndStatus(chapterId, "published");
        videoIds.addAll(directVideos.stream().map(CourseVideo::getId).collect(Collectors.toList()));
        
        // 递归获取子章节的视频
        List<CourseChapter> subChapters = courseChapterRepository.findByPid(chapterId);
        for (CourseChapter subChapter : subChapters) {
            videoIds.addAll(getAllVideoIdsByChapterId(subChapter.getId()));
        }
        
        return videoIds;
    }
    
    /**
     * 递归获取课程下的所有章节ID
     */
    private List<Long> getAllChapterIdsByCourseId(Long courseId) {
        List<Long> chapterIds = new ArrayList<>();
        chapterIds.add(courseId);
        
        // 递归获取子章节
        List<CourseChapter> subChapters = courseChapterRepository.findByPid(courseId);
        for (CourseChapter subChapter : subChapters) {
            chapterIds.addAll(getAllChapterIdsByCourseId(subChapter.getId()));
        }
        
        return chapterIds;
    }
    
    @Override
    @Transactional
    public BigDecimal getCourseOverallProgress(Long userId, Long courseId) {
        if (userId == null || courseId == null) {
            return BigDecimal.ZERO;
        }
        
        // 获取课程下的所有章节ID
        List<Long> chapterIds = getAllChapterIdsByCourseId(courseId);
        
        // 获取所有章节的进度
        List<UserCourseChapterProgress> chapterProgresses = 
            chapterProgressRepository.findByUserIdAndCourseIdIn(userId, chapterIds);
        
        // 计算加权平均进度（基于每个章节的视频数量）
        BigDecimal totalWeightedProgress = BigDecimal.ZERO;
        int totalVideos = 0;
        
        for (Long chapterId : chapterIds) {
            // 获取章节下的视频ID
            List<Long> videoIds = getAllVideoIdsByChapterId(chapterId);
            int videoCount = videoIds.size();
            
            if (videoCount > 0) {
                // 查找章节进度
                UserCourseChapterProgress chapterProgress = chapterProgresses.stream()
                    .filter(p -> p.getCourseId().equals(chapterId))
                    .findFirst()
                    .orElse(null);
                
                BigDecimal chapterProgressValue;
                if (chapterProgress != null) {
                    // 如果有章节进度记录，直接使用
                    chapterProgressValue = chapterProgress.getProgress();
                } else {
                    // 如果没有章节进度记录，基于视频进度计算
                    List<UserCourseVideoProgress> videoProgresses = 
                        videoProgressRepository.findByUserIdAndVideoIdIn(userId, videoIds);
                    
                    if (videoProgresses.isEmpty()) {
                        chapterProgressValue = BigDecimal.ZERO;
                    } else {
                        // 计算已完成视频数量
                        long completedCount = videoProgresses.stream()
                            .filter(p -> p.getIsCompleted() != null && p.getIsCompleted() == 1)
                            .count();
                        
                        // 计算进度百分比
                        chapterProgressValue = BigDecimal.valueOf(completedCount)
                            .divide(BigDecimal.valueOf(videoIds.size()), 4, RoundingMode.HALF_UP)
                            .multiply(BigDecimal.valueOf(100))
                            .setScale(2, RoundingMode.HALF_UP);
                    }
                }
                
                // 加权累加
                totalWeightedProgress = totalWeightedProgress.add(
                    chapterProgressValue.multiply(BigDecimal.valueOf(videoCount))
                );
                
                totalVideos += videoCount;
            }
        }
        
        // 计算加权平均
        if (totalVideos > 0) {
            return totalWeightedProgress
                .divide(BigDecimal.valueOf(totalVideos), 4, RoundingMode.HALF_UP)
                .setScale(2, RoundingMode.HALF_UP);
        }
        
        return BigDecimal.ZERO;
    }
    
    @Override
    @Transactional
    public CourseProgressInfo getCourseProgressInfo(Long userId, Long courseId) {
        if (userId == null || courseId == null) {
            return new CourseProgressInfo(BigDecimal.ZERO, new ArrayList<>(), new ArrayList<>());
        }
        
        // 获取课程下的所有章节ID和视频ID
        List<Long> chapterIds = getAllChapterIdsByCourseId(courseId);
        List<Long> videoIds = new ArrayList<>();
        for (Long chapterId : chapterIds) {
            videoIds.addAll(getAllVideoIdsByChapterId(chapterId));
        }
        
        // 批量获取章节进度和视频进度
        List<UserCourseChapterProgress> chapterProgresses = 
            chapterProgressRepository.findByUserIdAndCourseIdIn(userId, chapterIds);
        List<UserCourseVideoProgress> videoProgresses = 
            videoProgressRepository.findByUserIdAndVideoIdIn(userId, videoIds);
        
        // 计算整体进度
        BigDecimal overallProgress = getCourseOverallProgress(userId, courseId);
        
        return new CourseProgressInfo(overallProgress, chapterProgresses, videoProgresses);
    }
    
    @Override
    public Map<Long, UserCourseVideoProgress> getVideoProgresses(Long userId, List<Long> videoIds) {
        if (userId == null || videoIds == null || videoIds.isEmpty()) {
            return new HashMap<>();
        }
        
        List<UserCourseVideoProgress> progresses = 
            videoProgressRepository.findByUserIdAndVideoIdIn(userId, videoIds);
        
        return progresses.stream()
            .collect(Collectors.toMap(UserCourseVideoProgress::getVideoId, p -> p));
    }
    
    @Override
    public Map<Long, UserCourseChapterProgress> getChapterProgresses(Long userId, List<Long> courseIds) {
        if (userId == null || courseIds == null || courseIds.isEmpty()) {
            return new HashMap<>();
        }
        
        List<UserCourseChapterProgress> progresses = 
            chapterProgressRepository.findByUserIdAndCourseIdIn(userId, courseIds);
        
        return progresses.stream()
            .collect(Collectors.toMap(UserCourseChapterProgress::getCourseId, p -> p));
    }
    
    /**
     * 自动更新章节进度（基于视频完成度）
     * 当视频进度更新时，可以调用此方法自动更新章节进度
     */
    @Transactional
    private void autoUpdateChapterProgress(Long userId, Long userCourseId, Long chapterId) {
        if (chapterId == null) {
            return;
        }
        // 获取章节下的所有视频ID
        List<Long> videoIds = getAllVideoIdsByChapterId(chapterId);
        
        if (videoIds.isEmpty()) {
            return;
        }
        
        // 获取所有视频的进度
        List<UserCourseVideoProgress> videoProgresses = 
            videoProgressRepository.findByUserIdAndVideoIdIn(userId, videoIds);
        
        // 计算已完成视频数量
        long completedCount = videoProgresses.stream()
            .filter(p -> p.getIsCompleted() != null && p.getIsCompleted() == 1)
            .count();
        
        // 计算进度百分比（基于已完成视频数量）
        BigDecimal progress = BigDecimal.valueOf(completedCount)
            .divide(BigDecimal.valueOf(videoIds.size()), 4, RoundingMode.HALF_UP)
            .multiply(BigDecimal.valueOf(100))
            .setScale(2, RoundingMode.HALF_UP);
        
        // 计算学习时长（累加所有视频的播放时长）
        int studyDuration = videoProgresses.stream()
            .mapToInt(p -> p.getPlayDuration() != null ? p.getPlayDuration() : 0)
            .sum();
        
        // 更新章节进度
        updateChapterProgress(userId, userCourseId, chapterId, progress, studyDuration);
    }
    
    /**
     * 递归更新父章节的进度
     */
    @Transactional
    private void updateParentChapterProgress(Long userId, Long userCourseId, Long chapterId) {
        if (chapterId == null) {
            return;
        }
        // 获取当前章节信息
        CourseChapter chapter = courseChapterRepository.findById(chapterId).orElse(null);
        if (chapter == null) {
            return;
        }
        
        Long parentId = chapter.getPid();
        if (parentId == null || parentId == 0) {
            // 没有父章节，停止递归
            return;
        }
        
        // 更新父章节的进度
        autoUpdateChapterProgress(userId, userCourseId, parentId);
        
        // 递归更新更上层的父章节
        updateParentChapterProgress(userId, userCourseId, parentId);
    }
}
