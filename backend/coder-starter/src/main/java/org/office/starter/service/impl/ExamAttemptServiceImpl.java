package org.office.starter.service.impl;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.office.starter.entity.Exam;
import org.office.starter.entity.ExamAttempt;
import org.office.starter.entity.ExamQuestionBank;
import org.office.starter.entity.ExamSection;
import org.office.starter.entity.ExamSectionRule;
import org.office.starter.entity.Question;
import org.office.starter.repository.ExamAttemptRepository;
import org.office.starter.repository.ExamQuestionBankRepository;
import org.office.starter.repository.ExamQuestionHistoryRepository;
import org.office.starter.repository.ExamRepository;
import org.office.starter.repository.ExamSectionRepository;
import org.office.starter.repository.ExamSectionRuleRepository;
import org.office.starter.repository.QuestionRepository;
import org.office.starter.event.ExamPassedEvent;
import org.office.starter.service.ExamAttemptService;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

/**
 * 考试记录业务实现
 */
@Service
public class ExamAttemptServiceImpl implements ExamAttemptService {

    private final ExamAttemptRepository examAttemptRepository;
    private final ExamRepository examRepository;
    private final ExamQuestionHistoryRepository examQuestionHistoryRepository;
    private final QuestionRepository questionRepository;
    private final ExamSectionRepository examSectionRepository;
    private final ExamSectionRuleRepository examSectionRuleRepository;
    private final ExamQuestionBankRepository examQuestionBankRepository;
    private final ApplicationEventPublisher eventPublisher;
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    /**
     * 临时考试信息缓存（不创建数据库记录）
     * Key: 临时ID（负数），Value: 临时考试信息
     * 临时ID格式：-userId-examId-timestamp，确保唯一性
     */
    private final Map<Long, TempExamInfo> tempExamCache = new ConcurrentHashMap<>();
    
    /**
     * 临时考试信息（包含用户答案）
     */
    private static class TempExamInfo {
        Integer userId;
        Integer examId;
        LocalDateTime startedAt;
        String questionsSnapshot;
        Integer attemptNumber;
        String userAnswers; // 用户答案（JSON字符串）
        
        TempExamInfo(Integer userId, Integer examId, LocalDateTime startedAt, String questionsSnapshot, Integer attemptNumber) {
            this.userId = userId;
            this.examId = examId;
            this.startedAt = startedAt;
            this.questionsSnapshot = questionsSnapshot;
            this.attemptNumber = attemptNumber;
            this.userAnswers = "{}"; // 初始为空
        }
    }

    public ExamAttemptServiceImpl(ExamAttemptRepository examAttemptRepository,
                                  ExamRepository examRepository,
                                  ExamQuestionHistoryRepository examQuestionHistoryRepository,
                                  QuestionRepository questionRepository,
                                  ExamSectionRepository examSectionRepository,
                                  ExamSectionRuleRepository examSectionRuleRepository,
                                  ExamQuestionBankRepository examQuestionBankRepository,
                                  ApplicationEventPublisher eventPublisher) {
        this.examAttemptRepository = examAttemptRepository;
        this.examRepository = examRepository;
        this.examQuestionHistoryRepository = examQuestionHistoryRepository;
        this.questionRepository = questionRepository;
        this.examSectionRepository = examSectionRepository;
        this.examSectionRuleRepository = examSectionRuleRepository;
        this.examQuestionBankRepository = examQuestionBankRepository;
        this.eventPublisher = eventPublisher;
    }

    @Override
    @Transactional
    public ExamAttempt startExam(Integer userId, Integer examId) {
        Objects.requireNonNull(userId, "用户ID不能为空");
        Objects.requireNonNull(examId, "试卷ID不能为空");
        
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "试卷不存在: " + examId));
        
        List<ExamAttempt> resumable = examAttemptRepository.findResumableAttempts(
                userId, LocalDateTime.now().minusMinutes(exam.getResumeTimeoutMinutes()));
        if (!resumable.isEmpty()) {
            return resumable.get(0);
        }
        
        LocalDateTime startedAt = LocalDateTime.now();
        String questionsSnapshot = generateQuestionsSnapshot(exam);
        Integer attemptNumber = getNextAttemptNumber(userId, examId);
        
        long tempId = -((long) userId * 1000000L + (long) examId * 1000L + System.currentTimeMillis() % 1000L);
        
        TempExamInfo tempInfo = new TempExamInfo(userId, examId, startedAt, questionsSnapshot, attemptNumber);
        tempExamCache.put(tempId, tempInfo);
        
        ExamAttempt attempt = new ExamAttempt();
        attempt.setId(tempId);
        attempt.setUserId(userId);
        attempt.setExamId(examId);
        attempt.setStartedAt(startedAt);
        attempt.setStatus(0);
        attempt.setAttemptNumber(attemptNumber);
        attempt.setQuestionsSnapshot(questionsSnapshot);
        
        return attempt;
    }

    @Override
    @Transactional
    public ExamAttempt resumeExam(Integer userId, Long attemptId) {
        Objects.requireNonNull(userId, "用户ID不能为空");
        Objects.requireNonNull(attemptId, "考试记录ID不能为空");
        
        if (attemptId < 0) {
            TempExamInfo tempInfo = tempExamCache.get(attemptId);
            if (tempInfo == null) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "临时考试记录不存在或已过期: " + attemptId);
            }
            
            if (!tempInfo.userId.equals(userId)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "无权访问此考试记录");
            }
            
            Exam exam = examRepository.findById(tempInfo.examId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "试卷不存在: " + tempInfo.examId));
            
            LocalDateTime timeLimit = LocalDateTime.now().minusMinutes(exam.getResumeTimeoutMinutes());
            if (tempInfo.startedAt.isBefore(timeLimit)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "恢复时间已超时");
            }
            
            ExamAttempt attempt = new ExamAttempt();
            attempt.setId(attemptId);
            attempt.setUserId(tempInfo.userId);
            attempt.setExamId(tempInfo.examId);
            attempt.setStartedAt(tempInfo.startedAt);
            attempt.setStatus(0);
            attempt.setAttemptNumber(tempInfo.attemptNumber);
            attempt.setQuestionsSnapshot(tempInfo.questionsSnapshot);
            attempt.setUserAnswers(tempInfo.userAnswers);
            
            return attempt;
        }
        
        ExamAttempt attempt = examAttemptRepository.findById(attemptId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "考试记录不存在: " + attemptId));
        
        if (!attempt.getUserId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "无权访问此考试记录");
        }
        
        if (attempt.getStatus() != 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "只能恢复进行中的考试");
        }
        
        Exam exam = examRepository.findById(attempt.getExamId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "试卷不存在: " + attempt.getExamId()));
        
        if (attempt.getLastActiveAt() != null) {
            LocalDateTime timeLimit = LocalDateTime.now().minusMinutes(exam.getResumeTimeoutMinutes());
            if (attempt.getLastActiveAt().isBefore(timeLimit)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "恢复时间已超时");
            }
        }
        
        attempt.setLastActiveAt(LocalDateTime.now());
        return examAttemptRepository.save(attempt);
    }

    @Override
    @Transactional
    public void submitAnswer(Long attemptId, Map<Integer, Object> answers) {
        Objects.requireNonNull(attemptId, "考试记录ID不能为空");
        Objects.requireNonNull(answers, "答案不能为空");
        
        if (attemptId < 0) {
            TempExamInfo tempInfo = tempExamCache.get(attemptId);
            if (tempInfo == null) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "临时考试记录不存在或已过期: " + attemptId);
            }
            
            try {
                // 合并现有答案和新答案
                Map<Integer, Object> existingAnswers = new HashMap<>();
                if (tempInfo.userAnswers != null && !tempInfo.userAnswers.trim().isEmpty() && !tempInfo.userAnswers.equals("{}")) {
                    try {
                        existingAnswers = objectMapper.readValue(
                            tempInfo.userAnswers, 
                            new TypeReference<Map<Integer, Object>>() {}
                        );
                    } catch (Exception e) {
                        existingAnswers = new HashMap<>();
                    }
                }
                
                existingAnswers.putAll(answers);
                tempInfo.userAnswers = objectMapper.writeValueAsString(existingAnswers);
            } catch (Exception e) {
                throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "保存答案失败: " + e.getMessage());
            }
            return;
        }
        
        // 正式记录，保存到数据库
        ExamAttempt attempt = examAttemptRepository.findById(attemptId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "考试记录不存在: " + attemptId));
        
        if (attempt.getStatus() != 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "只能提交进行中考试的答案");
        }
        
        try {
            // 合并现有答案和新答案
            Map<Integer, Object> existingAnswers = new HashMap<>();
            if (attempt.getUserAnswers() != null && !attempt.getUserAnswers().trim().isEmpty()) {
                try {
                    existingAnswers = objectMapper.readValue(
                        attempt.getUserAnswers(), 
                        new TypeReference<Map<Integer, Object>>() {}
                    );
                } catch (Exception e) {
                    existingAnswers = new HashMap<>();
                }
            }
            
            existingAnswers.putAll(answers);
            String answersJson = objectMapper.writeValueAsString(existingAnswers);
            attempt.setUserAnswers(answersJson);
            attempt.setLastActiveAt(LocalDateTime.now());
            
            examAttemptRepository.save(attempt);
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "保存答案失败: " + e.getMessage());
        }
    }

    @Override
    @Transactional
    public ExamAttempt submitExam(Long attemptId) {
        Objects.requireNonNull(attemptId, "考试记录ID不能为空");
        
        ExamAttempt attempt;
        String userAnswersStr = "{}";
        Integer userId;
        Integer examId;
        LocalDateTime startedAt;
        String questionsSnapshot = null;
        Integer attemptNumber;
        
        if (attemptId < 0) {
            TempExamInfo tempInfo = tempExamCache.get(attemptId);
            if (tempInfo == null) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "临时考试记录不存在或已过期: " + attemptId);
            }
            
            userId = tempInfo.userId;
            examId = tempInfo.examId;
            startedAt = tempInfo.startedAt;
            questionsSnapshot = tempInfo.questionsSnapshot;
            attemptNumber = tempInfo.attemptNumber;
            userAnswersStr = tempInfo.userAnswers != null ? tempInfo.userAnswers : "{}";
            
            tempExamCache.remove(attemptId);
            
            attempt = new ExamAttempt();
            attempt.setUserId(userId);
            attempt.setExamId(examId);
            attempt.setStartedAt(startedAt);
            attempt.setStatus(1);
            attempt.setAttemptNumber(attemptNumber);
            attempt.setQuestionsSnapshot(questionsSnapshot);
            attempt.setUserAnswers(userAnswersStr);
        } else {
            // 正式记录，从数据库查询
            attempt = examAttemptRepository.findById(attemptId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "考试记录不存在: " + attemptId));
            
            if (attempt.getStatus() != 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "只能提交进行中考试的答案");
            }
            
            userId = attempt.getUserId();
            examId = attempt.getExamId();
            startedAt = attempt.getStartedAt();
            questionsSnapshot = attempt.getQuestionsSnapshot();
            attemptNumber = attempt.getAttemptNumber();
            userAnswersStr = attempt.getUserAnswers();
        }
        
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "试卷不存在: " + examId));
        
        if (userAnswersStr == null || userAnswersStr.trim().isEmpty()) {
            userAnswersStr = "{}";
            attempt.setUserAnswers(userAnswersStr);
        }
        
        if (questionsSnapshot == null || questionsSnapshot.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "题目快照不存在，无法评分");
        }
        
        BigDecimal totalScore = calculateScore(questionsSnapshot, userAnswersStr);
        attempt.setTotalScore(totalScore);
        attempt.setIsPassed(totalScore.compareTo(BigDecimal.valueOf(exam.getPassingScore())) >= 0);
        
        attempt.setStatus(1);
        attempt.setFinishedAt(LocalDateTime.now());
        attempt.setExplanationAvailableAt(LocalDateTime.now().plusHours(1));
        
        ExamAttempt saved = examAttemptRepository.save(attempt);

        // 考试通过后异步生成证书
        if (Boolean.TRUE.equals(saved.getIsPassed()) && !Boolean.TRUE.equals(saved.getIsCheating())) {
            eventPublisher.publishEvent(new ExamPassedEvent(this, saved.getId()));
        }

        // TODO: 记录答题历史到ExamQuestionHistory表

        return saved;
    }

    @Override
    @Transactional
    public void recordScreenSwitch(Long attemptId, Integer durationSeconds) {
        Objects.requireNonNull(attemptId, "考试记录ID不能为空");
        Objects.requireNonNull(durationSeconds, "切屏时长不能为空");
        
        if (attemptId < 0) {
            return;
        }
        
        // 正式记录，保存到数据库
        ExamAttempt attempt = examAttemptRepository.findById(attemptId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "考试记录不存在: " + attemptId));
        
        attempt.setScreenSwitchCount(attempt.getScreenSwitchCount() + 1);
        attempt.setScreenSwitchDuration(attempt.getScreenSwitchDuration() + durationSeconds);
        attempt.setLastActiveAt(LocalDateTime.now());
        
        examAttemptRepository.save(attempt);
    }

    @Override
    @Transactional
    public void recordCameraSnapshot(Long attemptId, String imageUrl) {
        Objects.requireNonNull(attemptId, "考试记录ID不能为空");
        Objects.requireNonNull(imageUrl, "图片URL不能为空");
        
        if (attemptId < 0) {
            return;
        }
        
        ExamAttempt attempt = examAttemptRepository.findById(attemptId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "考试记录不存在: " + attemptId));
        
        // TODO: 将抓拍记录添加到camera_snapshots JSON字段
        attempt.setLastActiveAt(LocalDateTime.now());
        
        examAttemptRepository.save(attempt);
    }

    @Override
    @Transactional
    public void checkCheatingBehavior(Long attemptId) {
        Objects.requireNonNull(attemptId, "考试记录ID不能为空");
        
        if (attemptId < 0) {
            return;
        }
        
        ExamAttempt attempt = examAttemptRepository.findById(attemptId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "考试记录不存在: " + attemptId));
        
        Exam exam = examRepository.findById(attempt.getExamId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "试卷不存在: " + attempt.getExamId()));
        
        if (attempt.getScreenSwitchCount() > exam.getMaxScreenSwitches() ||
            attempt.getScreenSwitchDuration() > exam.getMaxScreenSwitchDuration()) {
            
            attempt.setIsCheating(true);
            attempt.setStatus(4); // 作弊状态
            attempt.setCheatingReason("切屏次数或累计时长超过限制");
            attempt.setFinishedAt(LocalDateTime.now());
            
            examAttemptRepository.save(attempt);
        }
    }

    @Override
    public List<ExamAttempt> getUserAttempts(Integer userId, Integer examId) {
        Objects.requireNonNull(userId, "用户ID不能为空");
        
        List<ExamAttempt> attempts;
        if (examId != null) {
            attempts = examAttemptRepository.findByUserIdAndExamId(userId, examId);
        } else {
            attempts = examAttemptRepository.findByUserId(userId);
        }
        
        return attempts.stream()
                .filter(attempt -> attempt.getStatus() != null && attempt.getStatus() == 1)
                .collect(java.util.stream.Collectors.toList());
    }

    @Override
    public ExamAttempt getAttemptById(Long attemptId) {
        ExamAttempt attempt = examAttemptRepository.findById(attemptId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "考试记录不存在: " + attemptId));
        
        // 如果考试已完成，增强题目快照，确保包含正确答案
        if (attempt.getStatus() == 1 && attempt.getQuestionsSnapshot() != null) {
            try {
                // 解析题目快照
                Map<String, Object> snapshot = objectMapper.readValue(
                    attempt.getQuestionsSnapshot(), 
                    new TypeReference<Map<String, Object>>() {}
                );
                
                List<Map<String, Object>> questions = (List<Map<String, Object>>) snapshot.get("questions");
                if (questions != null) {
                    // 为每个题目补充正确答案信息
                    for (Map<String, Object> question : questions) {
                        Long questionId = question.get("id") instanceof Integer 
                            ? ((Integer) question.get("id")).longValue()
                            : (Long) question.get("id");
                        
                        // 如果题目快照中没有正确答案信息，从数据库查询
                        if (!question.containsKey("correctAnswer")) {
                            Optional<Question> questionOpt = questionRepository.findById(questionId);
                            if (questionOpt.isPresent()) {
                                Question q = questionOpt.get();
                                // 提取正确答案
                                String correctAnswer = extractCorrectAnswer(q);
                                if (correctAnswer != null) {
                                    question.put("correctAnswer", correctAnswer);
                                }
                            }
                        }
                    }
                    
                    // 更新题目快照
                    snapshot.put("questions", questions);
                    attempt.setQuestionsSnapshot(objectMapper.writeValueAsString(snapshot));
                }
            } catch (Exception e) {
                // 如果解析失败，不影响返回
            }
        }
        
        return attempt;
    }
    
    /**
     * 从题目中提取正确答案
     */
    private String extractCorrectAnswer(Question question) {
        if (question.getOptions() == null || question.getOptions().trim().isEmpty()) {
            return null;
        }
        
        try {
            Object optionsObj = objectMapper.readValue(question.getOptions(), Object.class);
            
            // 根据题型提取正确答案
            switch (question.getType()) {
                case 0: // 单选题
                case 2: // 判断题
                    if (optionsObj instanceof List) {
                        List<Map<String, Object>> options = (List<Map<String, Object>>) optionsObj;
                        for (Map<String, Object> opt : options) {
                            if (opt.get("is_answer") != null && 
                                (opt.get("is_answer") instanceof Integer && (Integer) opt.get("is_answer") == 1) ||
                                (opt.get("is_answer") instanceof Boolean && (Boolean) opt.get("is_answer"))) {
                                return (String) opt.get("content");
                            }
                        }
                    }
                    break;
                case 1: // 多选题
                    if (optionsObj instanceof List) {
                        List<Map<String, Object>> options = (List<Map<String, Object>>) optionsObj;
                        List<String> correctAnswers = new ArrayList<>();
                        for (Map<String, Object> opt : options) {
                            if (opt.get("is_answer") != null && 
                                (opt.get("is_answer") instanceof Integer && (Integer) opt.get("is_answer") == 1) ||
                                (opt.get("is_answer") instanceof Boolean && (Boolean) opt.get("is_answer"))) {
                                correctAnswers.add((String) opt.get("content"));
                            }
                        }
                        return String.join(", ", correctAnswers);
                    }
                    break;
                case 3: // 填空题
                    if (optionsObj instanceof Map) {
                        Map<String, Object> blanksObj = (Map<String, Object>) optionsObj;
                        if (blanksObj.containsKey("blanks") && blanksObj.get("blanks") instanceof List) {
                            List<String> blanks = (List<String>) blanksObj.get("blanks");
                            return String.join(", ", blanks);
                        }
                    }
                    break;
                case 4: // 简答题
                    // 简答题没有标准答案，返回null
                    return null;
            }
        } catch (Exception e) {
            // 提取正确答案失败
        }
        
        return null;
    }

    @Override
    @Transactional
    public ExamAttempt appeal(Long attemptId, String reason) {
        Objects.requireNonNull(attemptId, "考试记录ID不能为空");
        Objects.requireNonNull(reason, "申诉原因不能为空");
        
        ExamAttempt attempt = examAttemptRepository.findById(attemptId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "考试记录不存在: " + attemptId));
        
        attempt.setAppealStatus(1); // 申诉中
        attempt.setAppealReason(reason);
        attempt.setAppealAt(LocalDateTime.now());
        
        return examAttemptRepository.save(attempt);
    }

    /**
     * 获取下一次考试次数
     */
    private Integer getNextAttemptNumber(Integer userId, Integer examId) {
        Long count = examAttemptRepository.countByUserIdAndExamId(userId, examId);
        return count.intValue() + 1;
    }

    /**
     * 生成题目快照（根据考试模式）
     */
    private String generateQuestionsSnapshot(Exam exam) {
        try {
            Map<String, Object> snapshot = new HashMap<>();
            List<Map<String, Object>> questions = new ArrayList<>();
            List<Integer> originalOrder = new ArrayList<>();
            
            if (exam.getExamMode() == null || exam.getExamMode() == 0) {
                // 固定题模式：从 sections[].rules 中提取固定题
                List<ExamSection> sections = examSectionRepository.findByExamIdOrderBySortOrder(exam.getId());
                for (ExamSection section : sections) {
                    List<ExamSectionRule> rules = examSectionRuleRepository.findBySectionIdOrderBySortOrder(section.getId());
                    for (ExamSectionRule rule : rules) {
                        if (rule.getRuleType() == 0 && rule.getQuestionId() != null) {
                            // 固定题
                            Optional<Question> questionOpt = questionRepository.findById(rule.getQuestionId().longValue());
                            if (questionOpt.isPresent()) {
                                Question q = questionOpt.get();
                                // 检查题目是否已删除
                                if (q.getDeletedAt() == null) {
                                    Map<String, Object> questionMap = convertQuestionToMap(q, rule.getScorePerQuestion());
                                    questions.add(questionMap);
                                    originalOrder.add(q.getId().intValue());
                                }
                            }
                        }
                    }
                }
            } else {
                // 随机题目模式（examMode: 1 或 2）：从 questionBanks 中随机抽取
                List<ExamQuestionBank> questionBanks = examQuestionBankRepository.findByExamIdOrderBySortOrder(exam.getId());
                for (ExamQuestionBank bank : questionBanks) {
                    // 从题库中随机抽取指定数量的题目
                    List<Question> bankQuestions = questionRepository.findByBankId(bank.getQuestionBankId().longValue());
                    // 过滤已删除的题目
                    bankQuestions = bankQuestions.stream()
                            .filter(q -> q.getDeletedAt() == null)
                            .collect(Collectors.toList());
                    
                    // 随机打乱
                    Collections.shuffle(bankQuestions);
                    
                    int quantity = Math.min(bank.getQuantity(), bankQuestions.size());
                    for (int i = 0; i < quantity; i++) {
                        Question q = bankQuestions.get(i);
                        Map<String, Object> questionMap = convertQuestionToMap(q, q.getScoreDefault());
                        questions.add(questionMap);
                        originalOrder.add(q.getId().intValue());
                    }
                }
            }
            
            if (questions.isEmpty()) {
                return "{}";
            }
            
            snapshot.put("questions", questions);
            snapshot.put("originalOrder", originalOrder);
            
            // 如果是随机选项模式（examMode: 2），还需要打乱选项顺序
            if (exam.getExamMode() != null && exam.getExamMode() == 2) {
                List<Integer> randomizedOrder = new ArrayList<>(originalOrder);
                Collections.shuffle(randomizedOrder);
                snapshot.put("randomizedOrder", randomizedOrder);
                
                // 打乱每个题目的选项顺序
                for (Map<String, Object> question : questions) {
                    if (question.containsKey("options") && question.get("options") instanceof List) {
                        @SuppressWarnings("unchecked")
                        List<Map<String, Object>> options = (List<Map<String, Object>>) question.get("options");
                        Collections.shuffle(options);
                        question.put("options", options);
                    }
                }
            } else {
                snapshot.put("randomizedOrder", new ArrayList<>(originalOrder));
            }
            
            return objectMapper.writeValueAsString(snapshot);
        } catch (Exception e) {
            return "{}";
        }
    }

    /**
     * 将题目转换为Map格式（用于题目快照）
     */
    private Map<String, Object> convertQuestionToMap(Question question, Integer score) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", question.getId());
        map.put("bankId", question.getBankId());
        map.put("type", question.getType());
        map.put("stem", question.getStem());
        map.put("scoreDefault", score != null ? score : (question.getScoreDefault() != null ? question.getScoreDefault() : 1));
        map.put("difficulty", question.getDifficulty());
        
        // 解析选项
        if (question.getOptions() != null && !question.getOptions().trim().isEmpty()) {
            try {
                Object optionsObj = objectMapper.readValue(question.getOptions(), Object.class);
                map.put("options", optionsObj);
            } catch (Exception e) {
                map.put("options", new ArrayList<>());
            }
        } else {
            map.put("options", new ArrayList<>());
        }
        
        // 不包含正确答案（考试时不应该显示）
        // 答案解析在考试完成后1小时才开放
        
        return map;
    }

    /**
     * 计算考试总分（根据题目快照和用户答案）
     */
    private BigDecimal calculateScore(String questionsSnapshot, String userAnswers) {
        try {
            if (questionsSnapshot == null || questionsSnapshot.trim().isEmpty() || 
                questionsSnapshot.equals("{}") || questionsSnapshot.equals("null")) {
                return BigDecimal.ZERO;
            }
            
            // 解析题目快照
            Map<String, Object> snapshot = objectMapper.readValue(
                questionsSnapshot, 
                new TypeReference<Map<String, Object>>() {}
            );
            
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> questions = (List<Map<String, Object>>) snapshot.get("questions");
            if (questions == null || questions.isEmpty()) {
                return BigDecimal.ZERO;
            }
            
            // 解析用户答案
            Map<String, Object> userAnswersMap = new HashMap<>();
            if (userAnswers != null && !userAnswers.trim().isEmpty() && !userAnswers.equals("{}")) {
                try {
                    userAnswersMap = objectMapper.readValue(
                        userAnswers,
                        new TypeReference<Map<String, Object>>() {}
                    );
                } catch (Exception e) {
                    // 解析用户答案失败
                }
            }
            
            BigDecimal totalScore = BigDecimal.ZERO;
            
            // 遍历每个题目进行评分
            for (Map<String, Object> question : questions) {
                Integer questionId = null;
                if (question.get("id") instanceof Integer) {
                    questionId = (Integer) question.get("id");
                } else if (question.get("id") instanceof Long) {
                    questionId = ((Long) question.get("id")).intValue();
                }
                
                if (questionId == null) {
                    continue;
                }
                
                // 获取题目分值
                Integer score = 1;
                if (question.get("scoreDefault") instanceof Integer) {
                    score = (Integer) question.get("scoreDefault");
                } else if (question.get("scoreDefault") instanceof Number) {
                    score = ((Number) question.get("scoreDefault")).intValue();
                }
                
                // 获取题型
                Integer questionType = 0;
                if (question.get("type") instanceof Integer) {
                    questionType = (Integer) question.get("type");
                } else if (question.get("type") instanceof Number) {
                    questionType = ((Number) question.get("type")).intValue();
                }
                
                // 获取用户答案
                Object userAnswerObj = userAnswersMap.get(String.valueOf(questionId));
                if (userAnswerObj == null) {
                    // 未作答，不得分
                    continue;
                }
                
                // 获取正确答案（从题目快照的选项中提取）
                String correctAnswer = extractCorrectAnswerFromSnapshot(question, questionType);
                
                if (correctAnswer == null) {
                    // 简答题没有标准答案，默认给分（或需要人工评分）
                    if (questionType == 4) {
                        // 简答题：如果有答案内容，给部分分（这里简化处理，可以后续改为人工评分）
                        if (userAnswerObj instanceof String && !((String) userAnswerObj).trim().isEmpty()) {
                            totalScore = totalScore.add(BigDecimal.valueOf(score));
                        }
                    }
                    continue;
                }
                
                // 判断答案是否正确
                boolean isCorrect = checkAnswerCorrect(userAnswerObj, correctAnswer, questionType);
                
                if (isCorrect) {
                    totalScore = totalScore.add(BigDecimal.valueOf(score));
                }
            }
            
            return totalScore;
        } catch (Exception e) {
            return BigDecimal.ZERO;
        }
    }

    /**
     * 从题目快照中提取正确答案
     */
    private String extractCorrectAnswerFromSnapshot(Map<String, Object> question, Integer questionType) {
        try {
            Object optionsObj = question.get("options");
            if (optionsObj == null) {
                return null;
            }
            
            switch (questionType) {
                case 0: // 单选题
                case 2: // 判断题
                    if (optionsObj instanceof List) {
                        @SuppressWarnings("unchecked")
                        List<Map<String, Object>> options = (List<Map<String, Object>>) optionsObj;
                        for (Map<String, Object> opt : options) {
                            Object isAnswer = opt.get("is_answer");
                            boolean isCorrect = false;
                            if (isAnswer instanceof Integer) {
                                isCorrect = ((Integer) isAnswer) == 1;
                            } else if (isAnswer instanceof Boolean) {
                                isCorrect = (Boolean) isAnswer;
                            }
                            
                            if (isCorrect) {
                                Object content = opt.get("content");
                                return content != null ? content.toString() : null;
                            }
                        }
                    }
                    break;
                    
                case 1: // 多选题
                    if (optionsObj instanceof List) {
                        @SuppressWarnings("unchecked")
                        List<Map<String, Object>> options = (List<Map<String, Object>>) optionsObj;
                        List<String> correctAnswers = new ArrayList<>();
                        for (Map<String, Object> opt : options) {
                            Object isAnswer = opt.get("is_answer");
                            boolean isCorrect = false;
                            if (isAnswer instanceof Integer) {
                                isCorrect = ((Integer) isAnswer) == 1;
                            } else if (isAnswer instanceof Boolean) {
                                isCorrect = (Boolean) isAnswer;
                            }
                            
                            if (isCorrect) {
                                Object content = opt.get("content");
                                if (content != null) {
                                    correctAnswers.add(content.toString());
                                }
                            }
                        }
                        if (!correctAnswers.isEmpty()) {
                            return String.join(", ", correctAnswers);
                        }
                    }
                    break;
                    
                case 3: // 填空题
                    if (optionsObj instanceof Map) {
                        @SuppressWarnings("unchecked")
                        Map<String, Object> blanksObj = (Map<String, Object>) optionsObj;
                        if (blanksObj.containsKey("blanks") && blanksObj.get("blanks") instanceof List) {
                            @SuppressWarnings("unchecked")
                            List<String> blanks = (List<String>) blanksObj.get("blanks");
                            if (!blanks.isEmpty()) {
                                return String.join(", ", blanks);
                            }
                        }
                    }
                    break;
                    
                case 4: // 简答题
                    // 简答题没有标准答案
                    return null;
            }
        } catch (Exception e) {
            // 提取正确答案失败
        }
        
        return null;
    }

    /**
     * 判断用户答案是否正确
     */
    private boolean checkAnswerCorrect(Object userAnswer, String correctAnswer, Integer questionType) {
        if (userAnswer == null || correctAnswer == null || correctAnswer.trim().isEmpty()) {
            return false;
        }
        
        try {
            switch (questionType) {
                case 0: // 单选题
                case 2: // 判断题
                    String userAnswerStr = userAnswer.toString().trim();
                    String correctAnswerStr = correctAnswer.trim();
                    return userAnswerStr.equals(correctAnswerStr);
                    
                case 1: // 多选题
                    List<String> userAnswers = new ArrayList<>();
                    if (userAnswer instanceof List) {
                        @SuppressWarnings("unchecked")
                        List<Object> userAnswerList = (List<Object>) userAnswer;
                        for (Object ans : userAnswerList) {
                            userAnswers.add(ans.toString().trim());
                        }
                    } else if (userAnswer instanceof String) {
                        // 可能是逗号分隔的字符串
                        String[] parts = ((String) userAnswer).split(",");
                        for (String part : parts) {
                            userAnswers.add(part.trim());
                        }
                    } else {
                        userAnswers.add(userAnswer.toString().trim());
                    }
                    
                    List<String> correctAnswers = new ArrayList<>();
                    String[] correctParts = correctAnswer.split(",");
                    for (String part : correctParts) {
                        correctAnswers.add(part.trim());
                    }
                    
                    // 排序后比较
                    Collections.sort(userAnswers);
                    Collections.sort(correctAnswers);
                    
                    if (userAnswers.size() != correctAnswers.size()) {
                        return false;
                    }
                    
                    for (int i = 0; i < userAnswers.size(); i++) {
                        if (!userAnswers.get(i).equals(correctAnswers.get(i))) {
                            return false;
                        }
                    }
                    return true;
                    
                case 3: // 填空题
                    List<String> userBlanks = new ArrayList<>();
                    if (userAnswer instanceof List) {
                        @SuppressWarnings("unchecked")
                        List<Object> userAnswerList = (List<Object>) userAnswer;
                        for (Object ans : userAnswerList) {
                            userBlanks.add(ans.toString().trim());
                        }
                    } else if (userAnswer instanceof String) {
                        String[] parts = ((String) userAnswer).split(",");
                        for (String part : parts) {
                            userBlanks.add(part.trim());
                        }
                    } else {
                        userBlanks.add(userAnswer.toString().trim());
                    }
                    
                    List<String> correctBlanks = new ArrayList<>();
                    String[] correctBlankParts = correctAnswer.split(",");
                    for (String part : correctBlankParts) {
                        correctBlanks.add(part.trim());
                    }
                    
                    // 填空题需要所有空都正确
                    if (userBlanks.size() != correctBlanks.size()) {
                        return false;
                    }
                    
                    for (int i = 0; i < userBlanks.size(); i++) {
                        if (!userBlanks.get(i).equals(correctBlanks.get(i))) {
                            return false;
                        }
                    }
                    return true;
                    
                case 4: // 简答题
                    // 简答题需要人工评分，这里返回false（或可以给部分分）
                    return false;
                    
                default:
                    return false;
            }
        } catch (Exception e) {
            return false;
        }
    }

    // ========== 管理员端方法实现 ==========

    @Override
    public Page<ExamAttempt> getAdminExamAttempts(Integer examId, Integer userId, Integer status,
                                                    Integer appealStatus, String startDate, String endDate,
                                                    Pageable pageable, Long operatorId) {
        // 获取所有考试记录
        List<ExamAttempt> allAttempts = examAttemptRepository.findAll();
        
        // 权限过滤：根据operatorId获取机构ID（这里简化处理，实际应从token或用户信息中获取）
        // TODO: 从operatorId获取enterpriseId，然后过滤
        
        // 条件过滤
        List<ExamAttempt> filtered = allAttempts.stream()
                .filter(attempt -> examId == null || attempt.getExamId().equals(examId))
                .filter(attempt -> userId == null || attempt.getUserId().equals(userId))
                .filter(attempt -> status == null || attempt.getStatus().equals(status))
                .filter(attempt -> appealStatus == null || attempt.getAppealStatus().equals(appealStatus))
                .filter(attempt -> {
                    if (startDate != null && !startDate.isEmpty()) {
                        try {
                            LocalDateTime start = LocalDateTime.parse(startDate, DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
                            return attempt.getCreatedAt() != null && !attempt.getCreatedAt().isBefore(start);
                        } catch (Exception e) {
                            return true;
                        }
                    }
                    return true;
                })
                .filter(attempt -> {
                    if (endDate != null && !endDate.isEmpty()) {
                        try {
                            LocalDateTime end = LocalDateTime.parse(endDate, DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
                            return attempt.getCreatedAt() != null && !attempt.getCreatedAt().isAfter(end);
                        } catch (Exception e) {
                            return true;
                        }
                    }
                    return true;
                })
                .collect(Collectors.toList());
        
        // 去重：对于同一考生（userId），只保留已完成（status=1）且分数最高的那次
        // 如果指定了userId，则不需要去重（因为只有一个用户）
        if (userId == null) {
            Map<Integer, ExamAttempt> userBestAttempts = new HashMap<>();
            
            for (ExamAttempt attempt : filtered) {
                Integer currentUserId = attempt.getUserId();
                
                // 只处理已完成的记录（status=1）
                if (attempt.getStatus() != null && attempt.getStatus() == 1) {
                    ExamAttempt existing = userBestAttempts.get(currentUserId);
                    
                    if (existing == null) {
                        // 如果该用户还没有记录，直接添加
                        userBestAttempts.put(currentUserId, attempt);
                    } else {
                        // 比较分数，保留分数更高的
                        BigDecimal existingScore = existing.getTotalScore() != null ? existing.getTotalScore() : BigDecimal.ZERO;
                        BigDecimal currentScore = attempt.getTotalScore() != null ? attempt.getTotalScore() : BigDecimal.ZERO;
                        
                        int scoreCompare = currentScore.compareTo(existingScore);
                        if (scoreCompare > 0) {
                            // 当前分数更高，替换
                            userBestAttempts.put(currentUserId, attempt);
                        } else if (scoreCompare == 0) {
                            // 分数相同，保留最新的（按完成时间）
                            if (attempt.getFinishedAt() != null && existing.getFinishedAt() != null) {
                                if (attempt.getFinishedAt().isAfter(existing.getFinishedAt())) {
                                    userBestAttempts.put(currentUserId, attempt);
                                }
                            } else if (attempt.getFinishedAt() != null) {
                                // 当前有完成时间，已有的没有，保留当前的
                                userBestAttempts.put(currentUserId, attempt);
                            }
                        }
                    }
                }
            }
            
            // 将去重后的结果转换回列表
            filtered = new ArrayList<>(userBestAttempts.values());
        }
        
        // 按创建时间降序排序
        filtered.sort((a, b) -> {
            if (a.getCreatedAt() != null && b.getCreatedAt() != null) {
                return b.getCreatedAt().compareTo(a.getCreatedAt()); // 降序
            }
            return 0;
        });
        
        // 分页
        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), filtered.size());
        List<ExamAttempt> pageContent = start < filtered.size() ? filtered.subList(start, end) : new ArrayList<>();
        
        return new PageImpl<>(pageContent, pageable, filtered.size());
    }

    @Override
    public ExamAttempt getAdminExamAttemptDetail(Long attemptId, Long operatorId) {
        // 权限校验：检查是否有权限查看此记录
        // TODO: 根据operatorId和exam的enterpriseId进行权限校验
        
        // 管理员查看不受1小时限制，直接返回完整信息
        return getAttemptById(attemptId);
    }

    @Override
    @Transactional
    public ExamAttempt adjustScore(Long attemptId, BigDecimal newScore, String reason, Long operatorId) {
        Objects.requireNonNull(attemptId, "考试记录ID不能为空");
        Objects.requireNonNull(newScore, "新分数不能为空");
        
        ExamAttempt attempt = examAttemptRepository.findById(attemptId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "考试记录不存在: " + attemptId));
        
        // 只能调整已完成考试的分数
        if (attempt.getStatus() != 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "只能调整已完成考试的分数");
        }
        
        Exam exam = examRepository.findById(attempt.getExamId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "试卷不存在: " + attempt.getExamId()));
        
        // 更新分数
        attempt.setTotalScore(newScore);
        attempt.setIsPassed(newScore.compareTo(BigDecimal.valueOf(exam.getPassingScore())) >= 0);
        
        // 记录调整原因（可以存储在某个字段中，这里简化处理）
        // TODO: 可以考虑添加一个scoreAdjustmentHistory字段来记录调整历史
        
        return examAttemptRepository.save(attempt);
    }

    @Override
    @Transactional
    public ExamAttempt handleAppeal(Long attemptId, String action, String comment, Long operatorId) {
        Objects.requireNonNull(attemptId, "考试记录ID不能为空");
        Objects.requireNonNull(action, "处理动作不能为空");
        
        ExamAttempt attempt = examAttemptRepository.findById(attemptId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "考试记录不存在: " + attemptId));
        
        if (attempt.getAppealStatus() != 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "该考试记录没有待处理的申诉");
        }
        
        // 处理申诉
        if ("approve".equalsIgnoreCase(action)) {
            attempt.setAppealStatus(2); // 申诉通过
            // 可以在这里重新评分或调整分数
        } else if ("reject".equalsIgnoreCase(action)) {
            attempt.setAppealStatus(3); // 申诉驳回
        } else {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "无效的处理动作，应为 approve 或 reject");
        }
        
        // 记录处理意见（可以存储在appealReason中，追加处理意见）
        if (comment != null && !comment.trim().isEmpty()) {
            String currentReason = attempt.getAppealReason() != null ? attempt.getAppealReason() : "";
            attempt.setAppealReason(currentReason + "\n【管理员处理意见】" + comment);
        }
        
        return examAttemptRepository.save(attempt);
    }

    @Override
    public Page<ExamAttempt> getAppeals(Integer status, Pageable pageable, Long operatorId) {
        // 获取所有有申诉的记录
        List<ExamAttempt> allAttempts = examAttemptRepository.findAll();
        
        List<ExamAttempt> appeals = allAttempts.stream()
                .filter(attempt -> attempt.getAppealStatus() != null && attempt.getAppealStatus() > 0)
                .filter(attempt -> status == null || attempt.getAppealStatus().equals(status))
                .sorted((a, b) -> {
                    if (a.getAppealAt() != null && b.getAppealAt() != null) {
                        return b.getAppealAt().compareTo(a.getAppealAt()); // 降序
                    }
                    return 0;
                })
                .collect(Collectors.toList());
        
        // 分页
        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), appeals.size());
        List<ExamAttempt> pageContent = start < appeals.size() ? appeals.subList(start, end) : new ArrayList<>();
        
        return new PageImpl<>(pageContent, pageable, appeals.size());
    }

    @Override
    public Map<String, Object> getExamStatistics(Integer examId, Long operatorId) {
        Objects.requireNonNull(examId, "试卷ID不能为空");
        
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "试卷不存在: " + examId));
        
        // 获取该试卷的所有考试记录
        List<ExamAttempt> attempts = examAttemptRepository.findByExamId(examId);
        
        // 过滤已完成的考试
        List<ExamAttempt> completedAttempts = attempts.stream()
                .filter(a -> a.getStatus() == 1 && a.getTotalScore() != null)
                .collect(Collectors.toList());
        
        Map<String, Object> statistics = new HashMap<>();
        statistics.put("totalAttempts", completedAttempts.size());
        
        if (completedAttempts.isEmpty()) {
            statistics.put("passedCount", 0);
            statistics.put("passRate", 0.0);
            statistics.put("averageScore", 0.0);
            statistics.put("maxScore", 0.0);
            statistics.put("minScore", 0.0);
            return statistics;
        }
        
        // 计算通过人数
        long passedCount = completedAttempts.stream()
                .filter(a -> Boolean.TRUE.equals(a.getIsPassed()))
                .count();
        statistics.put("passedCount", passedCount);
        
        // 计算通过率
        double passRate = (double) passedCount / completedAttempts.size();
        statistics.put("passRate", Math.round(passRate * 10000.0) / 100.0); // 保留2位小数
        
        // 计算平均分
        double averageScore = completedAttempts.stream()
                .mapToDouble(a -> a.getTotalScore().doubleValue())
                .average()
                .orElse(0.0);
        statistics.put("averageScore", Math.round(averageScore * 100.0) / 100.0);
        
        // 计算最高分和最低分
        double maxScore = completedAttempts.stream()
                .mapToDouble(a -> a.getTotalScore().doubleValue())
                .max()
                .orElse(0.0);
        statistics.put("maxScore", maxScore);
        
        double minScore = completedAttempts.stream()
                .mapToDouble(a -> a.getTotalScore().doubleValue())
                .min()
                .orElse(0.0);
        statistics.put("minScore", minScore);
        
        // 分数分布（可选）
        Map<String, Long> scoreDistribution = new HashMap<>();
        scoreDistribution.put("0-60", completedAttempts.stream()
                .filter(a -> a.getTotalScore().doubleValue() < 60)
                .count());
        scoreDistribution.put("60-70", completedAttempts.stream()
                .filter(a -> a.getTotalScore().doubleValue() >= 60 && a.getTotalScore().doubleValue() < 70)
                .count());
        scoreDistribution.put("70-80", completedAttempts.stream()
                .filter(a -> a.getTotalScore().doubleValue() >= 70 && a.getTotalScore().doubleValue() < 80)
                .count());
        scoreDistribution.put("80-90", completedAttempts.stream()
                .filter(a -> a.getTotalScore().doubleValue() >= 80 && a.getTotalScore().doubleValue() < 90)
                .count());
        scoreDistribution.put("90-100", completedAttempts.stream()
                .filter(a -> a.getTotalScore().doubleValue() >= 90)
                .count());
        statistics.put("scoreDistribution", scoreDistribution);
        
        return statistics;
    }
}

