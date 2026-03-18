package org.office.starter.service.impl;

import org.office.starter.dto.GetSelectedQuestionsResponse;
import org.office.starter.entity.Exam;
import org.office.starter.entity.ExamQuestionBank;
import org.office.starter.entity.ExamSection;
import org.office.starter.entity.ExamSectionRule;
import org.office.starter.entity.ExamStatusLog;
import org.office.starter.entity.Question;
import org.office.starter.repository.*;
import org.office.starter.service.ExamService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 试卷业务实现
 */
@Service
public class ExamServiceImpl implements ExamService {

    private final ExamRepository examRepository;
    private final ExamQuestionBankRepository examQuestionBankRepository;
    private final ExamSectionRepository examSectionRepository;
    private final ExamSectionRuleRepository examSectionRuleRepository;
    private final ExamStatusLogRepository examStatusLogRepository;
    private final ExamTemplateRepository examTemplateRepository;
    private final QuestionBankRepository questionBankRepository;
    private final QuestionRepository questionRepository;

    public ExamServiceImpl(ExamRepository examRepository,
                           ExamQuestionBankRepository examQuestionBankRepository,
                           ExamSectionRepository examSectionRepository,
                           ExamSectionRuleRepository examSectionRuleRepository,
                           ExamStatusLogRepository examStatusLogRepository,
                           ExamTemplateRepository examTemplateRepository,
                           QuestionBankRepository questionBankRepository,
                           QuestionRepository questionRepository) {
        this.examRepository = examRepository;
        this.examQuestionBankRepository = examQuestionBankRepository;
        this.examSectionRepository = examSectionRepository;
        this.examSectionRuleRepository = examSectionRuleRepository;
        this.examStatusLogRepository = examStatusLogRepository;
        this.examTemplateRepository = examTemplateRepository;
        this.questionBankRepository = questionBankRepository;
        this.questionRepository = questionRepository;
    }

    @Override
    @Transactional
    public Exam saveExam(Exam exam, Long operatorId) {
        Objects.requireNonNull(exam, "试卷对象不能为空");
        
        if (exam.getId() != null) {
            // 更新
            Exam existing = examRepository.findById(exam.getId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "试卷不存在: " + exam.getId()));
            
            // 只能更新草稿状态的试卷
            if (existing.getStatus() != 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "只能更新草稿状态的试卷");
            }
            
            // 更新字段
            if (exam.getTitle() != null) existing.setTitle(exam.getTitle());
            if (exam.getDescription() != null) existing.setDescription(exam.getDescription());
            if (exam.getDurationMinutes() != null) existing.setDurationMinutes(exam.getDurationMinutes());
            if (exam.getTotalScore() != null) existing.setTotalScore(exam.getTotalScore());
            if (exam.getPassingScore() != null) existing.setPassingScore(exam.getPassingScore());
            if (exam.getAllowRetake() != null) existing.setAllowRetake(exam.getAllowRetake());
            if (exam.getMaxRetakes() != null) existing.setMaxRetakes(exam.getMaxRetakes());
            if (exam.getExamMode() != null) existing.setExamMode(exam.getExamMode());
            if (exam.getIsPaid() != null) existing.setIsPaid(exam.getIsPaid());
            if (exam.getFeeAmount() != null) existing.setFeeAmount(exam.getFeeAmount());
            if (exam.getValidDays() != null) existing.setValidDays(exam.getValidDays());
            if (exam.getCourseChapterId() != null) existing.setCourseChapterId(exam.getCourseChapterId());
            
            // 校验
            validateExam(existing);
            
            return examRepository.save(existing);
        } else {
            // 新增
            Objects.requireNonNull(exam.getTitle(), "考试名称不能为空");
            Objects.requireNonNull(exam.getEnterpriseId(), "机构ID不能为空");
            
            // 设置默认值
            if (exam.getStatus() == null) exam.setStatus(0);
            if (exam.getDurationMinutes() == null) exam.setDurationMinutes(60);
            if (exam.getTotalScore() == null) exam.setTotalScore(100);
            if (exam.getPassingScore() == null) exam.setPassingScore(60);
            if (exam.getCreatedBy() == null && operatorId != null) exam.setCreatedBy(operatorId);
            
            // 校验
            validateExam(exam);
            
            return examRepository.save(exam);
        }
    }

    @Override
    @Transactional
    public void configureQuestionBanks(Integer examId, List<ExamQuestionBank> questionBanks, Long operatorId) {
        Objects.requireNonNull(examId, "试卷ID不能为空");
        Objects.requireNonNull(questionBanks, "题库列表不能为空");
        
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "试卷不存在: " + examId));
        
        // 删除旧的关联
        examQuestionBankRepository.deleteByExamId(examId);
        
        // 保存新的关联
        for (ExamQuestionBank eqb : questionBanks) {
            eqb.setExamId(examId);
            examQuestionBankRepository.save(eqb);
        }
    }

    @Override
    @Transactional
    public void configureSectionsAndRules(Integer examId, List<ExamSection> sections, Long operatorId) {
        Objects.requireNonNull(examId, "试卷ID不能为空");
        Objects.requireNonNull(sections, "模块列表不能为空");
        
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "试卷不存在: " + examId));
        
        // 删除旧的模块和规则
        List<ExamSection> oldSections = examSectionRepository.findByExamIdOrderBySortOrder(examId);
        for (ExamSection section : oldSections) {
            examSectionRuleRepository.deleteBySectionId(section.getId());
        }
        examSectionRepository.deleteByExamId(examId);
        
        // 保存新的模块和规则
        for (ExamSection section : sections) {
            section.setExamId(examId);
            ExamSection savedSection = examSectionRepository.save(section);
            
            // 保存规则（从section中提取rules）
            if (section.getRules() != null && !section.getRules().isEmpty()) {
                for (ExamSectionRule rule : section.getRules()) {
                    rule.setSectionId(savedSection.getId());
                    // 确保必填字段有默认值
                    if (rule.getRuleType() == null) {
                        rule.setRuleType(0); // 默认为固定题
                    }
                    if (rule.getQuantity() == null) {
                        rule.setQuantity(1);
                    }
                    if (rule.getScorePerQuestion() == null) {
                        rule.setScorePerQuestion(1);
                    }
                    if (rule.getSortOrder() == null) {
                        rule.setSortOrder(0);
                    }
                    examSectionRuleRepository.save(rule);
                }
            }
        }
    }

    @Override
    @Transactional
    public Exam publishExam(Integer examId, Long operatorId, String reason) {
        Objects.requireNonNull(examId, "试卷ID不能为空");
        
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "试卷不存在: " + examId));
        
        if (exam.getStatus() != 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "只能发布草稿状态的试卷");
        }
        
        // 校验配置完整性
        if (!validateExamConfiguration(examId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "试卷配置不完整，无法发布");
        }
        
        // 更新状态
        Integer oldStatus = exam.getStatus();
        exam.setStatus(1);
        exam.setPublishedAt(LocalDateTime.now());
        if (operatorId != null) exam.setPublishedBy(operatorId);
        
        Exam saved = examRepository.save(exam);
        
        // 记录状态日志
        recordStatusLog(examId, oldStatus, 1, operatorId, reason);
        
        return saved;
    }

    @Override
    @Transactional
    public Exam takeDownExam(Integer examId, Long operatorId, String reason) {
        Objects.requireNonNull(examId, "试卷ID不能为空");
        
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "试卷不存在: " + examId));
        
        Integer oldStatus = exam.getStatus();
        exam.setStatus(2);
        
        Exam saved = examRepository.save(exam);
        
        // 记录状态日志
        recordStatusLog(examId, oldStatus, 2, operatorId, reason);
        
        return saved;
    }

    @Override
    @Transactional
    public Exam expireExam(Integer examId, Long operatorId, String reason) {
        Objects.requireNonNull(examId, "试卷ID不能为空");
        
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "试卷不存在: " + examId));
        
        Integer oldStatus = exam.getStatus();
        exam.setStatus(3);
        if (exam.getExpiresAt() == null) {
            exam.setExpiresAt(LocalDateTime.now());
        }
        
        Exam saved = examRepository.save(exam);
        
        // 记录状态日志
        recordStatusLog(examId, oldStatus, 3, operatorId, reason);
        
        return saved;
    }

    @Override
    public Exam getExamById(Integer examId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "试卷不存在: " + examId));
        
        // 加载关联的模块和规则
        List<ExamSection> sections = examSectionRepository.findByExamIdOrderBySortOrder(examId);
        if (sections != null && !sections.isEmpty()) {
            // 为每个模块加载规则
            for (ExamSection section : sections) {
                List<ExamSectionRule> rules = examSectionRuleRepository.findBySectionIdOrderBySortOrder(section.getId());
                section.setRules(rules);
            }
            exam.setSections(sections);
        }
        
        // 加载关联的题库
        List<ExamQuestionBank> questionBanks = examQuestionBankRepository.findByExamIdOrderBySortOrder(examId);
        if (questionBanks != null && !questionBanks.isEmpty()) {
            exam.setQuestionBanks(questionBanks);
        }
        
        return exam;
    }

    @Override
    public List<Exam> getExamsByEnterpriseId(Long enterpriseId, Long operatorId) {
        // TODO: 权限过滤逻辑
        if (enterpriseId != null) {
            return examRepository.findByEnterpriseId(enterpriseId);
        }
        return examRepository.findAll();
    }

    @Override
    public List<Integer> getAvailableQuestionBankIds(Integer courseChapterId, Long enterpriseId, Long operatorId) {
        // TODO: 根据关联形态和权限筛选题库
        // 挂靠课程：可选该课程及子章节题库
        // 不挂靠课程：可选全量题库（受权限过滤）
        return List.of();
    }

    @Override
    public boolean validateExamConfiguration(Integer examId) {
        Exam exam = getExamById(examId);
        
        // 校验：总分、合格分、考试时长、题库及题目数量均已设置
        if (exam.getTotalScore() == null || exam.getTotalScore() <= 0) return false;
        if (exam.getPassingScore() == null || exam.getPassingScore() <= 0) return false;
        if (exam.getDurationMinutes() == null || exam.getDurationMinutes() <= 0) return false;
        
        // 检查是否配置了题库
        List<ExamQuestionBank> questionBanks = examQuestionBankRepository.findByExamIdOrderBySortOrder(examId);
        if (questionBanks.isEmpty()) return false;
        
        // 检查是否配置了模块
        List<ExamSection> sections = examSectionRepository.findByExamIdOrderBySortOrder(examId);
        if (sections.isEmpty()) return false;
        
        return true;
    }

    @Override
    @Transactional
    public Exam createExamFromTemplate(Integer templateId, Long operatorId) {
        // TODO: 实现模板创建逻辑
        throw new ResponseStatusException(HttpStatus.NOT_IMPLEMENTED, "模板创建功能待实现");
    }

    @Override
    @Transactional
    public void saveSelectedQuestions(Integer examId, List<Integer> questionIds, 
                                     Map<String, Integer> questionScores, Long operatorId) {
        Objects.requireNonNull(examId, "试卷ID不能为空");
        Objects.requireNonNull(questionIds, "题目ID列表不能为空");
        
        if (questionIds.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "题目ID列表不能为空");
        }
        
        // 校验试卷是否存在且为草稿状态
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "试卷不存在"));
        
        if (exam.getStatus() != null && exam.getStatus() != 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "只能保存草稿状态试卷的选中题目");
        }
        
        // 获取已配置的题库ID列表
        List<ExamQuestionBank> configuredBanks = examQuestionBankRepository.findByExamIdOrderBySortOrder(examId);
        Set<Integer> configuredBankIds = configuredBanks.stream()
                .map(ExamQuestionBank::getQuestionBankId)
                .collect(Collectors.toSet());
        
        // 如果还没有配置题库，允许保存（前端可能在配置题库之前就选择题目）
        if (!configuredBankIds.isEmpty()) {
            // 校验所有题目是否属于已配置的题库
            for (Integer questionId : questionIds) {
                Optional<Question> questionOpt = questionRepository.findById(questionId.longValue());
                if (questionOpt.isEmpty()) {
                    throw new ResponseStatusException(HttpStatus.NOT_FOUND, 
                            "题目ID " + questionId + " 不存在或已删除");
                }
                
                Question question = questionOpt.get();
                if (question.getBankId() == null || 
                    !configuredBankIds.contains(question.getBankId().intValue())) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, 
                            "题目ID " + questionId + " 不属于已配置的题库");
                }
            }
        }
        
        // 校验自定义分值
        if (questionScores != null) {
            for (Map.Entry<String, Integer> entry : questionScores.entrySet()) {
                if (entry.getValue() == null || entry.getValue() <= 0) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, 
                            "题目ID " + entry.getKey() + " 的自定义分值必须大于0");
                }
            }
        }
        
        // 注意：由于数据库中没有selected_questions_draft字段，这里只做校验
        // 实际保存会在调用configureSections时完成
        // 如果需要真正的临时保存功能，需要添加数据库字段
    }

    @Override
    public GetSelectedQuestionsResponse getSelectedQuestions(Integer examId) {
        Objects.requireNonNull(examId, "试卷ID不能为空");
        
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "试卷不存在"));
        
        // 优先从已配置的规则中读取固定题的题目ID
        List<ExamSection> sections = examSectionRepository.findByExamIdOrderBySortOrder(examId);
        
        if (!sections.isEmpty()) {
            // 从规则中提取固定题的题目ID和分值
            List<Integer> questionIds = new ArrayList<>();
            Map<String, Integer> questionScores = new HashMap<>();
            String savedAt = null;
            
            for (ExamSection section : sections) {
                List<ExamSectionRule> rules = examSectionRuleRepository.findBySectionIdOrderBySortOrder(section.getId());
                for (ExamSectionRule rule : rules) {
                    // 只处理固定题（ruleType=0）
                    if (rule.getRuleType() != null && rule.getRuleType() == 0 && rule.getQuestionId() != null) {
                        questionIds.add(rule.getQuestionId());
                        if (rule.getScorePerQuestion() != null && rule.getScorePerQuestion() > 0) {
                            questionScores.put(rule.getQuestionId().toString(), rule.getScorePerQuestion());
                        }
                        // 使用规则的创建时间作为保存时间
                        if (rule.getCreatedAt() != null && savedAt == null) {
                            savedAt = rule.getCreatedAt().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
                        }
                    }
                }
            }
            
            return new GetSelectedQuestionsResponse(examId, questionIds, 
                    questionScores.isEmpty() ? null : questionScores, savedAt);
        }
        
        // 如果试卷未配置模块，返回空列表
        // 注意：由于数据库中没有selected_questions_draft字段，无法读取临时保存的数据
        return new GetSelectedQuestionsResponse(examId, new ArrayList<>(), null, null);
    }

    /**
     * 校验试卷基础信息
     */
    private void validateExam(Exam exam) {
        if (exam.getIsPaid() != null && exam.getIsPaid() && 
            (exam.getFeeAmount() == null || exam.getFeeAmount().compareTo(java.math.BigDecimal.ZERO) <= 0)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "付费试卷必须设置费用金额");
        }
        
        if (exam.getTotalScore() != null && exam.getPassingScore() != null &&
            exam.getTotalScore() <= exam.getPassingScore()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "总分必须大于及格分数");
        }
        
        if (exam.getDurationMinutes() != null && exam.getDurationMinutes() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "考试时长必须大于0");
        }
    }

    /**
     * 记录状态切换日志
     */
    private void recordStatusLog(Integer examId, Integer oldStatus, Integer newStatus, 
                                 Long operatorId, String reason) {
        ExamStatusLog log = new ExamStatusLog();
        log.setExamId(examId);
        log.setOldStatus(oldStatus);
        log.setNewStatus(newStatus);
        log.setOperatorId(operatorId != null ? operatorId : 0L);
        log.setOperatorType(operatorId != null ? 1 : 0); // 1=总管理员, 2=机构管理员（待完善）
        log.setOperationReason(reason);
        examStatusLogRepository.save(log);
    }
}

