package org.office.starter.service.impl;

import org.office.starter.dto.aiClassroom.AnalyticsOverviewDTO;
import org.office.starter.dto.aiClassroom.CourseProgressDTO;
import org.office.starter.dto.aiClassroom.DashboardStatsDTO;
import org.office.starter.dto.aiClassroom.GradeDTO;
import org.office.starter.dto.aiClassroom.StudyHoursDTO;
import org.office.starter.dto.aiClassroom.SuggestionDTO;
import org.office.starter.common.DurationUtils;
import org.office.starter.entity.CourseChapter;
import org.office.starter.entity.CourseVideo;
import org.office.starter.entity.Exam;
import org.office.starter.entity.ExamAttempt;
import org.office.starter.entity.UserCourse;
import org.office.starter.entity.UserCourseChapterProgress;
import org.office.starter.entity.UserCourseVideoProgress;
import org.office.starter.entity.UserDailyStudyDuration;
import org.office.starter.repository.CourseChapterRepository;
import org.office.starter.repository.CourseVideoRepository;
import org.office.starter.repository.ExamAttemptRepository;
import org.office.starter.repository.ExamRepository;
import org.office.starter.repository.UserCourseChapterProgressRepository;
import org.office.starter.repository.UserCourseRepository;
import org.office.starter.repository.UserCourseVideoProgressRepository;
import org.office.starter.repository.UserDailyStudyDurationRepository;
import org.office.starter.service.AIClassroomService;
import org.office.starter.service.UserCourseProgressService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

/**
 * AI教室服务实现
 */
@Service
public class AIClassroomServiceImpl implements AIClassroomService {
    
    private final UserCourseRepository userCourseRepository;
    private final UserCourseChapterProgressRepository chapterProgressRepository;
    private final UserCourseVideoProgressRepository videoProgressRepository;
    private final CourseChapterRepository courseChapterRepository;
    private final CourseVideoRepository courseVideoRepository;
    private final UserCourseProgressService userCourseProgressService;
    private final UserDailyStudyDurationRepository dailyStudyDurationRepository;
    private final ExamAttemptRepository examAttemptRepository;
    private final ExamRepository examRepository;
    
    public AIClassroomServiceImpl(
            UserCourseRepository userCourseRepository,
            UserCourseChapterProgressRepository chapterProgressRepository,
            UserCourseVideoProgressRepository videoProgressRepository,
            CourseChapterRepository courseChapterRepository,
            CourseVideoRepository courseVideoRepository,
            UserCourseProgressService userCourseProgressService,
            UserDailyStudyDurationRepository dailyStudyDurationRepository,
            ExamAttemptRepository examAttemptRepository,
            ExamRepository examRepository) {
        this.userCourseRepository = userCourseRepository;
        this.chapterProgressRepository = chapterProgressRepository;
        this.videoProgressRepository = videoProgressRepository;
        this.courseChapterRepository = courseChapterRepository;
        this.courseVideoRepository = courseVideoRepository;
        this.userCourseProgressService = userCourseProgressService;
        this.dailyStudyDurationRepository = dailyStudyDurationRepository;
        this.examAttemptRepository = examAttemptRepository;
        this.examRepository = examRepository;
    }
    
    @Override
    @Transactional(readOnly = true)
    public DashboardStatsDTO getDashboardStats(Long userId) {
        if (userId == null) {
            return new DashboardStatsDTO();
        }
        
        // 查询用户的所有课程（排除已删除的）
        List<UserCourse> userCourses = userCourseRepository.findByUserId(userId)
                .stream()
                .filter(uc -> uc.getDeletedAt() == null)
                .collect(Collectors.toList());
        
        // 统计已完成和进行中的课程数（需要根据实际进度判断，与getCourseProgressList逻辑保持一致）
        int coursesCompleted = 0;
        int coursesInProgress = 0;
        for (UserCourse userCourse : userCourses) {
            Long courseId = userCourse.getCourseId();
            if (courseId == null || courseId <= 0) {
                continue;
            }
            
            // 计算课程进度
            BigDecimal progress = userCourseProgressService.getCourseOverallProgress(userId, courseId);
            if (progress == null) {
                progress = BigDecimal.ZERO;
            }
            
            // 判断课程状态：如果status=2或进度>=100%，则视为已完成
            boolean isCompleted = false;
            if (userCourse.getStatus() != null && userCourse.getStatus() == 2) {
                isCompleted = true;
            } else if (progress.compareTo(new BigDecimal("100")) >= 0) {
                isCompleted = true;
            }
            
            if (isCompleted) {
                coursesCompleted++;
            } else if (userCourse.getStatus() != null && userCourse.getStatus() == 1) {
                // 只有status=1且未完成的才算进行中
                coursesInProgress++;
            }
        }
        
        // 计算总学习时长（从章节进度和视频进度汇总）
        double totalHours = calculateTotalStudyHours(userId);
        
        // 成就徽章数（暂时返回0，后续实现）
        int achievements = 0;
        
        return new DashboardStatsDTO(totalHours, coursesCompleted, coursesInProgress, achievements);
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<CourseProgressDTO> getCourseProgressList(Long userId, Integer page, Integer pageSize, String status) {
        if (userId == null) {
            return new ArrayList<>();
        }
        
        // 查询用户的所有课程（排除已删除的）
        List<UserCourse> userCourses = userCourseRepository.findByUserId(userId)
                .stream()
                .filter(uc -> uc.getDeletedAt() == null)
                .collect(Collectors.toList());
        
        // 获取课程信息并计算进度（先计算所有课程的状态，再根据状态筛选）
        List<CourseProgressDTO> allResults = new ArrayList<>();
        for (UserCourse userCourse : userCourses) {
            Long courseId = userCourse.getCourseId();
            if (courseId == null || courseId <= 0) {
                continue;
            }
            
            // 获取课程信息
            Optional<CourseChapter> courseOpt = courseChapterRepository.findById(courseId);
            if (!courseOpt.isPresent()) {
                continue;
            }
            CourseChapter course = courseOpt.get();
            
            // 计算课程进度
            BigDecimal progress = userCourseProgressService.getCourseOverallProgress(userId, courseId);
            if (progress == null) {
                progress = BigDecimal.ZERO;
            }
            
            // 计算该课程的总时长（所有视频的总时长）
            double hours = calculateCourseTotalDuration(courseId);
            
            // 确定状态
            String courseStatus = "in-progress";
            if (userCourse.getStatus() != null && userCourse.getStatus() == 2) {
                courseStatus = "completed";
            } else if (progress.compareTo(new BigDecimal("100")) >= 0) {
                courseStatus = "completed";
            }
            
            allResults.add(new CourseProgressDTO(
                    courseId,
                    course.getName(),
                    progress.setScale(0, RoundingMode.HALF_UP),
                    hours,
                    courseStatus
            ));
        }
        
        // 根据状态筛选（基于计算出的实际状态，而不是UserCourse.status）
        List<CourseProgressDTO> result = allResults;
        if (status != null && !status.equals("all")) {
            if (status.equals("completed")) {
                result = allResults.stream()
                        .filter(cp -> "completed".equals(cp.getStatus()))
                        .collect(Collectors.toList());
            } else if (status.equals("in-progress")) {
                result = allResults.stream()
                        .filter(cp -> "in-progress".equals(cp.getStatus()))
                        .collect(Collectors.toList());
            }
        }
        
        // 分页处理
        int start = (page - 1) * pageSize;
        int end = Math.min(start + pageSize, result.size());
        if (start >= result.size()) {
            return new ArrayList<>();
        }
        
        return result.subList(start, end);
    }
    
    @Override
    @Transactional(readOnly = true)
    public StudyHoursDTO getStudyHours(Long userId, LocalDate startDate, LocalDate endDate, String period) {
        if (userId == null) {
            return new StudyHoursDTO(0.0, new ArrayList<>());
        }
        
        // 根据period参数确定时间范围
        LocalDate start = startDate;
        LocalDate end = endDate;
        
        if (period != null) {
            LocalDate now = LocalDate.now();
            switch (period) {
                case "week":
                    // 本周一
                    start = now.minusDays(now.getDayOfWeek().getValue() - 1);
                    end = now;
                    break;
                case "month":
                    // 本月第一天
                    start = now.withDayOfMonth(1);
                    end = now;
                    break;
                case "year":
                    // 本年第一天
                    start = now.withDayOfYear(1);
                    end = now;
                    break;
                case "custom":
                    // 使用传入的startDate和endDate
                    if (start == null) {
                        start = LocalDate.now().minusDays(6); // 默认最近7天
                    }
                    if (end == null) {
                        end = LocalDate.now();
                    }
                    break;
                default:
                    // 默认本周
                    start = now.minusDays(now.getDayOfWeek().getValue() - 1);
                    end = now;
                    break;
            }
        } else {
            // 如果没有指定period，使用传入的日期或默认本周
            if (start == null) {
                LocalDate now = LocalDate.now();
                start = now.minusDays(now.getDayOfWeek().getValue() - 1);
            }
            if (end == null) {
                end = LocalDate.now();
            }
        }
        
        // 查询用户的所有课程ID
        List<UserCourse> userCourses = userCourseRepository.findByUserId(userId)
                .stream()
                .filter(uc -> uc.getDeletedAt() == null)
                .collect(Collectors.toList());
        
        List<Long> courseIds = userCourses.stream()
                .map(UserCourse::getCourseId)
                .filter(id -> id != null && id > 0)
                .distinct()
                .collect(Collectors.toList());
        
        // 从每日学习时长增量表查询数据（更准确的统计方式）
        List<UserDailyStudyDuration> dailyStudyDurations = courseIds.isEmpty()
                ? new ArrayList<>()
                : dailyStudyDurationRepository.findByUserIdAndCourseIdInAndStudyDateBetween(
                        userId, courseIds, start, end);
        
        // 根据period分组统计
        List<StudyHoursDTO.DailyStudyData> dailyData = new ArrayList<>();
        double totalHours = 0.0;
        
        if (period != null && period.equals("week")) {
            // 按天统计（本周）
            Map<LocalDate, Integer> dailySeconds = new HashMap<>();
            
            // 从每日增量表统计
            for (UserDailyStudyDuration dsd : dailyStudyDurations) {
                if (dsd != null && dsd.getStudyDate() != null && dsd.getDurationIncrement() != null) {
                    LocalDate date = dsd.getStudyDate();
                    dailySeconds.put(date, dailySeconds.getOrDefault(date, 0) + dsd.getDurationIncrement());
                }
            }
            
            // 生成本周的每一天数据
            String[] weekDays = {"周一", "周二", "周三", "周四", "周五", "周六", "周日"};
            LocalDate current = start;
            int dayIndex = 0;
            while (!current.isAfter(end) && dayIndex < 7) {
                int seconds = dailySeconds.getOrDefault(current, 0);
                double hours = seconds / 3600.0;
                totalHours += hours;
                
                dailyData.add(new StudyHoursDTO.DailyStudyData(
                        current.format(DateTimeFormatter.ISO_LOCAL_DATE),
                        weekDays[dayIndex % 7],
                        hours
                ));
                
                current = current.plusDays(1);
                dayIndex++;
            }
        } else if (period != null && period.equals("month")) {
            // 按周统计（本月）
            Map<Integer, Integer> weekSeconds = new HashMap<>();
            
            // 从每日增量表统计
            for (UserDailyStudyDuration dsd : dailyStudyDurations) {
                if (dsd != null && dsd.getStudyDate() != null && dsd.getDurationIncrement() != null) {
                    int weekOfMonth = (dsd.getStudyDate().getDayOfMonth() - 1) / 7 + 1;
                    weekSeconds.put(weekOfMonth, weekSeconds.getOrDefault(weekOfMonth, 0) + dsd.getDurationIncrement());
                }
            }
            
            // 生成本月的每一周数据
            int maxWeek = (end.getDayOfMonth() - 1) / 7 + 1;
            for (int week = 1; week <= maxWeek; week++) {
                int seconds = weekSeconds.getOrDefault(week, 0);
                double hours = seconds / 3600.0;
                totalHours += hours;
                
                dailyData.add(new StudyHoursDTO.DailyStudyData(
                        String.format("%d-%02d", start.getYear(), start.getMonthValue()),
                        String.format("第%d周", week),
                        hours
                ));
            }
        } else if (period != null && period.equals("year")) {
            // 按月统计（本年）
            Map<Integer, Integer> monthSeconds = new HashMap<>();
            
            // 从每日增量表统计
            for (UserDailyStudyDuration dsd : dailyStudyDurations) {
                if (dsd != null && dsd.getStudyDate() != null && dsd.getDurationIncrement() != null) {
                    int month = dsd.getStudyDate().getMonthValue();
                    monthSeconds.put(month, monthSeconds.getOrDefault(month, 0) + dsd.getDurationIncrement());
                }
            }
            
            // 生成本年的每一月数据
            for (int month = 1; month <= 12; month++) {
                int seconds = monthSeconds.getOrDefault(month, 0);
                double hours = seconds / 3600.0;
                totalHours += hours;
                
                dailyData.add(new StudyHoursDTO.DailyStudyData(
                        String.format("%d-%02d", start.getYear(), month),
                        String.format("%d月", month),
                        hours
                ));
            }
        } else {
            // 自定义时间段，按天统计
            Map<LocalDate, Integer> dailySeconds = new HashMap<>();
            
            // 从每日增量表统计
            for (UserDailyStudyDuration dsd : dailyStudyDurations) {
                if (dsd != null && dsd.getStudyDate() != null && dsd.getDurationIncrement() != null) {
                    LocalDate date = dsd.getStudyDate();
                    dailySeconds.put(date, dailySeconds.getOrDefault(date, 0) + dsd.getDurationIncrement());
                }
            }
            
            // 生成每一天数据
            LocalDate current = start;
            while (!current.isAfter(end)) {
                int seconds = dailySeconds.getOrDefault(current, 0);
                double hours = seconds / 3600.0;
                totalHours += hours;
                
                dailyData.add(new StudyHoursDTO.DailyStudyData(
                        current.format(DateTimeFormatter.ISO_LOCAL_DATE),
                        current.format(DateTimeFormatter.ofPattern("MM-dd")),
                        hours
                ));
                
                current = current.plusDays(1);
            }
        }
        
        return new StudyHoursDTO(totalHours, dailyData);
    }
    
    /**
     * 计算用户总学习时长（小时）
     */
    private double calculateTotalStudyHours(Long userId) {
        // 查询用户的所有课程ID
        List<UserCourse> userCourses = userCourseRepository.findByUserId(userId)
                .stream()
                .filter(uc -> uc.getDeletedAt() == null)
                .collect(Collectors.toList());
        
        if (userCourses.isEmpty()) {
            return 0.0;
        }
        
        List<Long> courseIds = userCourses.stream()
                .map(UserCourse::getCourseId)
                .filter(id -> id != null && id > 0)
                .distinct()
                .collect(Collectors.toList());
        
        if (courseIds.isEmpty()) {
            return 0.0;
        }
        
        // 查询这些课程的章节学习进度
        List<UserCourseChapterProgress> chapterProgresses = chapterProgressRepository
                .findByUserIdAndCourseIdIn(userId, courseIds);
        
        // 查询这些课程的视频学习进度（逐个课程查询，避免查询所有数据）
        List<UserCourseVideoProgress> allVideoProgresses = new ArrayList<>();
        for (Long courseId : courseIds) {
            List<UserCourseVideoProgress> videoProgresses = videoProgressRepository
                    .findByUserIdAndCourseId(userId, courseId);
            if (videoProgresses != null) {
                allVideoProgresses.addAll(videoProgresses);
            }
        }
        
        // 汇总学习时长（秒）
        int totalSeconds = 0;
        if (chapterProgresses != null) {
            for (UserCourseChapterProgress cp : chapterProgresses) {
                if (cp != null && cp.getStudyDuration() != null) {
                    totalSeconds += cp.getStudyDuration();
                }
            }
        }
        for (UserCourseVideoProgress vp : allVideoProgresses) {
            if (vp != null && vp.getPlayDuration() != null) {
                totalSeconds += vp.getPlayDuration();
            }
        }
        
        // 转换为小时
        return totalSeconds / 3600.0;
    }
    
    /**
     * 递归获取课程下的所有章节ID（包括课程本身和所有子章节）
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
     * 计算课程的总时长（小时）- 所有视频的总时长
     */
    private double calculateCourseTotalDuration(Long courseId) {
        // 获取课程下的所有章节ID（包括子章节）
        List<Long> chapterIds = getAllChapterIdsByCourseId(courseId);
        
        // 获取所有章节下的视频ID
        List<Long> videoIds = new ArrayList<>();
        for (Long chapterId : chapterIds) {
            videoIds.addAll(getAllVideoIdsByChapterId(chapterId));
        }
        
        if (videoIds.isEmpty()) {
            return 0.0;
        }
        
        // 查询所有视频并计算总时长
        int totalSeconds = 0;
        for (Long videoId : videoIds) {
            Optional<CourseVideo> videoOpt = courseVideoRepository.findById(videoId);
            if (videoOpt.isPresent()) {
                CourseVideo video = videoOpt.get();
                if (video.getDuration() != null && !video.getDuration().trim().isEmpty()) {
                    int seconds = DurationUtils.parseDurationToSeconds(video.getDuration());
                    totalSeconds += seconds;
                }
            }
        }
        
        // 转换为小时
        return totalSeconds / 3600.0;
    }
    
    @Override
    @Transactional(readOnly = true)
    public AnalyticsOverviewDTO getAnalyticsOverview(Long userId) {
        if (userId == null) {
            return new AnalyticsOverviewDTO(0.0, 0.0, 0.0, 0.0);
        }
        
        // 1. 计算活跃率（最近30天有学习记录的天数 / 30天 × 100%）
        double activityRate = calculateActivityRate(userId, 30);
        
        // 2. 计算平均成绩（从已完成考试记录中计算）
        double avgScore = calculateAverageScore(userId.intValue());
        
        // 3. 计算目标完成率（已完成课程数 / 总课程数 × 100%）
        // 使用用户的总课程数作为目标，而不是硬编码
        double targetCompletionRate = calculateTargetCompletionRate(userId);
        
        // 4. 计算知识掌握度（课程完成率 × 0.4 + 平均成绩/100 × 0.6）
        double courseCompletionRate = calculateCourseCompletionRate(userId);
        double knowledgeMastery = courseCompletionRate * 0.4 + (avgScore / 100.0) * 0.6;
        knowledgeMastery = Math.min(100.0, knowledgeMastery * 100.0); // 转换为百分比
        
        return new AnalyticsOverviewDTO(activityRate, avgScore, targetCompletionRate, knowledgeMastery);
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<GradeDTO> getGrades(Long userId) {
        if (userId == null) {
            return new ArrayList<>();
        }
        
        // 查询用户的所有已完成考试记录（status=1）
        List<ExamAttempt> completedAttempts = examAttemptRepository.findByUserIdAndStatus(userId.intValue(), 1);
        
        if (completedAttempts.isEmpty()) {
            return new ArrayList<>();
        }
        
        // 按试卷ID分组，取最高分
        Map<Integer, Double> examScores = new HashMap<>();
        for (ExamAttempt attempt : completedAttempts) {
            if (attempt.getTotalScore() != null && attempt.getExamId() != null) {
                Integer examId = attempt.getExamId();
                Double score = attempt.getTotalScore().doubleValue();
                examScores.put(examId, Math.max(examScores.getOrDefault(examId, 0.0), score));
            }
        }
        
        // 查询试卷信息，获取科目名称
        List<GradeDTO> grades = new ArrayList<>();
        for (Map.Entry<Integer, Double> entry : examScores.entrySet()) {
            Integer examId = entry.getKey();
            Double score = entry.getValue();
            
            Optional<Exam> examOpt = examRepository.findById(examId);
            if (examOpt.isPresent()) {
                Exam exam = examOpt.get();
                String subject = exam.getTitle() != null ? exam.getTitle() : "未知科目";
                grades.add(new GradeDTO(subject, score));
            }
        }
        
        return grades;
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<SuggestionDTO> getSuggestions(Long userId) {
        if (userId == null) {
            return new ArrayList<>();
        }
        
        List<SuggestionDTO> suggestions = new ArrayList<>();
        
        // 获取课程完成率
        double courseCompletionRate = calculateCourseCompletionRate(userId);
        
        // 获取平均成绩
        double avgScore = calculateAverageScore(userId.intValue());
        
        // 生成优势建议
        if (avgScore >= 90) {
            suggestions.add(new SuggestionDTO(
                "strength",
                "考试成绩优秀",
                "您的考试成绩表现突出，继续保持并挑战更复杂的题目"
            ));
        }
        
        if (courseCompletionRate >= 0.8) {
            suggestions.add(new SuggestionDTO(
                "strength",
                "学习进度良好",
                "您的课程完成率较高，学习态度积极，继续保持"
            ));
        }
        
        // 生成改进建议
        if (avgScore < 60) {
            suggestions.add(new SuggestionDTO(
                "improvement",
                "考试成绩需提升",
                "建议加强基础知识学习，多做练习题，提高考试成绩"
            ));
        }
        
        if (courseCompletionRate < 0.5) {
            suggestions.add(new SuggestionDTO(
                "improvement",
                "学习进度需加快",
                "建议制定学习计划，合理安排时间，提高课程完成率"
            ));
        }
        
        // 如果所有指标都很高且没有其他建议，添加鼓励性建议
        if (suggestions.isEmpty() && avgScore >= 90 && courseCompletionRate >= 0.9) {
            suggestions.add(new SuggestionDTO(
                "strength",
                "学习表现优秀",
                "您的各项指标都很优秀，继续保持并挑战更高难度的内容"
            ));
        }
        
        return suggestions;
    }
    
    /**
     * 计算活跃率（最近N天有学习记录的天数 / N天 × 100%）
     */
    private double calculateActivityRate(Long userId, int days) {
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(days - 1);
        
        // 查询用户的所有课程ID
        List<UserCourse> userCourses = userCourseRepository.findByUserId(userId)
                .stream()
                .filter(uc -> uc.getDeletedAt() == null)
                .collect(Collectors.toList());
        
        List<Long> courseIds = userCourses.stream()
                .map(UserCourse::getCourseId)
                .filter(id -> id != null && id > 0)
                .distinct()
                .collect(Collectors.toList());
        
        if (courseIds.isEmpty()) {
            return 0.0;
        }
        
        // 查询章节进度中的最后学习时间
        List<UserCourseChapterProgress> chapterProgresses = chapterProgressRepository
                .findByUserIdAndCourseIdIn(userId, courseIds);
        
        // 查询视频进度中的最后播放时间
        List<UserCourseVideoProgress> videoProgresses = new ArrayList<>();
        for (Long courseId : courseIds) {
            videoProgresses.addAll(videoProgressRepository.findByUserIdAndCourseId(userId, courseId));
        }
        
        // 收集所有有学习记录的日期
        Set<LocalDate> studyDates = new HashSet<>();
        
        for (UserCourseChapterProgress cp : chapterProgresses) {
            if (cp.getLastStudyTime() != null) {
                LocalDate studyDate = cp.getLastStudyTime().toLocalDate();
                if (!studyDate.isBefore(startDate) && !studyDate.isAfter(endDate)) {
                    studyDates.add(studyDate);
                }
            }
        }
        
        for (UserCourseVideoProgress vp : videoProgresses) {
            if (vp.getLastPlayTime() != null) {
                LocalDate playDate = vp.getLastPlayTime().toLocalDate();
                if (!playDate.isBefore(startDate) && !playDate.isAfter(endDate)) {
                    studyDates.add(playDate);
                }
            }
        }
        
        // 计算活跃率
        return (studyDates.size() * 100.0) / days;
    }
    
    /**
     * 计算平均成绩（从已完成考试记录中计算）
     */
    private double calculateAverageScore(Integer userId) {
        List<ExamAttempt> completedAttempts = examAttemptRepository.findByUserIdAndStatus(userId, 1);
        
        if (completedAttempts.isEmpty()) {
            return 0.0;
        }
        
        double totalScore = 0.0;
        int count = 0;
        
        for (ExamAttempt attempt : completedAttempts) {
            if (attempt.getTotalScore() != null) {
                totalScore += attempt.getTotalScore().doubleValue();
                count++;
            }
        }
        
        return count > 0 ? totalScore / count : 0.0;
    }
    
    /**
     * 计算目标完成率（已完成课程数 / 总课程数 × 100%）
     * 使用用户的总课程数作为目标
     */
    private double calculateTargetCompletionRate(Long userId) {
        List<UserCourse> userCourses = userCourseRepository.findByUserId(userId)
                .stream()
                .filter(uc -> uc.getDeletedAt() == null)
                .collect(Collectors.toList());
        
        if (userCourses.isEmpty()) {
            return 0.0;
        }
        
        int completedCourses = 0;
        for (UserCourse userCourse : userCourses) {
            Long courseId = userCourse.getCourseId();
            if (courseId == null || courseId <= 0) {
                continue;
            }
            
            // 判断课程是否已完成
            if (userCourse.getStatus() != null && userCourse.getStatus() == 2) {
                completedCourses++;
            } else {
                BigDecimal progress = userCourseProgressService.getCourseOverallProgress(userId, courseId);
                if (progress != null && progress.compareTo(new BigDecimal("100")) >= 0) {
                    completedCourses++;
                }
            }
        }
        
        return (completedCourses * 100.0) / userCourses.size();
    }
    
    /**
     * 计算课程完成率（已完成课程数 / 总课程数 × 100%）
     */
    private double calculateCourseCompletionRate(Long userId) {
        List<UserCourse> userCourses = userCourseRepository.findByUserId(userId)
                .stream()
                .filter(uc -> uc.getDeletedAt() == null)
                .collect(Collectors.toList());
        
        if (userCourses.isEmpty()) {
            return 0.0;
        }
        
        int completedCourses = 0;
        for (UserCourse userCourse : userCourses) {
            Long courseId = userCourse.getCourseId();
            if (courseId == null || courseId <= 0) {
                continue;
            }
            
            // 判断课程是否已完成
            if (userCourse.getStatus() != null && userCourse.getStatus() == 2) {
                completedCourses++;
            } else {
                BigDecimal progress = userCourseProgressService.getCourseOverallProgress(userId, courseId);
                if (progress != null && progress.compareTo(new BigDecimal("100")) >= 0) {
                    completedCourses++;
                }
            }
        }
        
        return (completedCourses * 100.0) / userCourses.size();
    }
    
}
