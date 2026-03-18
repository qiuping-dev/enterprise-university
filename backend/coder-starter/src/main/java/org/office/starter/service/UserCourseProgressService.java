package org.office.starter.service;

import org.office.starter.entity.UserCourseChapterProgress;
import org.office.starter.entity.UserCourseVideoProgress;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * 用户课程进度服务接口
 */
public interface UserCourseProgressService {
    
    /**
     * 更新视频播放进度
     * @param userId 用户ID
     * @param userCourseId 用户课程关联ID
     * @param courseId 课程ID
     * @param videoId 视频ID
     * @param currentPosition 当前播放位置（秒）
     * @param totalDuration 视频总时长（秒）
     * @return 更新后的视频进度
     */
    UserCourseVideoProgress updateVideoProgress(
        Long userId, Long userCourseId, Long courseId, 
        Long videoId, Integer currentPosition, Integer totalDuration);
    
    /**
     * 获取视频播放进度
     * @param userId 用户ID
     * @param videoId 视频ID
     * @return 视频进度，如果不存在返回null
     */
    UserCourseVideoProgress getVideoProgress(Long userId, Long videoId);
    
    /**
     * 标记视频为已完成
     * @param userId 用户ID
     * @param videoId 视频ID
     */
    void markVideoAsCompleted(Long userId, Long videoId);
    
    /**
     * 更新章节学习进度
     * @param userId 用户ID
     * @param userCourseId 用户课程关联ID
     * @param courseId 课程ID（章节ID）
     * @param progress 进度百分比（0-100）
     * @param studyDuration 学习时长（秒）
     * @return 更新后的章节进度
     */
    UserCourseChapterProgress updateChapterProgress(
        Long userId, Long userCourseId, Long courseId, 
        BigDecimal progress, Integer studyDuration);
    
    /**
     * 获取章节学习进度
     * @param userId 用户ID
     * @param courseId 章节ID
     * @return 章节进度，如果不存在返回null
     */
    UserCourseChapterProgress getChapterProgress(Long userId, Long courseId);
    
    /**
     * 获取用户课程的整体进度
     * @param userId 用户ID
     * @param courseId 课程ID
     * @return 整体进度百分比（0-100）
     */
    BigDecimal getCourseOverallProgress(Long userId, Long courseId);
    
    /**
     * 获取用户课程的所有进度信息
     * @param userId 用户ID
     * @param courseId 课程ID
     * @return 包含章节进度和视频进度的完整信息
     */
    CourseProgressInfo getCourseProgressInfo(Long userId, Long courseId);
    
    /**
     * 批量获取视频进度
     * @param userId 用户ID
     * @param videoIds 视频ID列表
     * @return 视频ID到进度的映射
     */
    Map<Long, UserCourseVideoProgress> getVideoProgresses(Long userId, List<Long> videoIds);
    
    /**
     * 批量获取章节进度
     * @param userId 用户ID
     * @param courseIds 章节ID列表
     * @return 章节ID到进度的映射
     */
    Map<Long, UserCourseChapterProgress> getChapterProgresses(Long userId, List<Long> courseIds);
    
    /**
     * 课程进度信息
     */
    class CourseProgressInfo {
        private BigDecimal overallProgress;
        private List<UserCourseChapterProgress> chapterProgresses;
        private List<UserCourseVideoProgress> videoProgresses;
        
        public CourseProgressInfo() {
        }
        
        public CourseProgressInfo(BigDecimal overallProgress, 
                                  List<UserCourseChapterProgress> chapterProgresses,
                                  List<UserCourseVideoProgress> videoProgresses) {
            this.overallProgress = overallProgress;
            this.chapterProgresses = chapterProgresses;
            this.videoProgresses = videoProgresses;
        }
        
        public BigDecimal getOverallProgress() {
            return overallProgress;
        }
        
        public void setOverallProgress(BigDecimal overallProgress) {
            this.overallProgress = overallProgress;
        }
        
        public List<UserCourseChapterProgress> getChapterProgresses() {
            return chapterProgresses;
        }
        
        public void setChapterProgresses(List<UserCourseChapterProgress> chapterProgresses) {
            this.chapterProgresses = chapterProgresses;
        }
        
        public List<UserCourseVideoProgress> getVideoProgresses() {
            return videoProgresses;
        }
        
        public void setVideoProgresses(List<UserCourseVideoProgress> videoProgresses) {
            this.videoProgresses = videoProgresses;
        }
    }
}
