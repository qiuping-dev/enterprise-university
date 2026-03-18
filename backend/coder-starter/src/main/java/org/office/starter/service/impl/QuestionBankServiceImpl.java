package org.office.starter.service.impl;

import org.office.starter.entity.QuestionBank;
import org.office.starter.repository.CourseChapterRepository;
import org.office.starter.repository.QuestionBankRepository;
import org.office.starter.repository.QuestionRepository;
import org.office.starter.service.QuestionBankService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

/**
 * 题库业务实现
 */
@Service
public class QuestionBankServiceImpl implements QuestionBankService {

    private final QuestionBankRepository questionBankRepository;
    private final CourseChapterRepository courseChapterRepository;
    private final QuestionRepository questionRepository;

    public QuestionBankServiceImpl(QuestionBankRepository questionBankRepository,
                                   CourseChapterRepository courseChapterRepository,
                                   QuestionRepository questionRepository) {
        this.questionBankRepository = questionBankRepository;
        this.courseChapterRepository = courseChapterRepository;
        this.questionRepository = questionRepository;
    }

    @Override
    @Transactional
    public QuestionBank createQuestionBank(QuestionBank questionBank) {
        Objects.requireNonNull(questionBank, "题库对象不能为空");
        Objects.requireNonNull(questionBank.getCourseChapterId(), "课程章节ID不能为空");
        Objects.requireNonNull(questionBank.getName(), "题库名称不能为空");
        
        // 验证课程章节是否存在
        if (!courseChapterRepository.existsById(questionBank.getCourseChapterId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "课程章节不存在: " + questionBank.getCourseChapterId());
        }
        
        // 校验同一课程节点中不能出现同名的题库
        String trimmedName = questionBank.getName().trim();
        List<QuestionBank> existingBanks = questionBankRepository.findByCourseChapterIdAndName(
                questionBank.getCourseChapterId(), trimmedName);
        if (!existingBanks.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, 
                    "该课程节点下已存在同名题库: " + trimmedName);
        }
        
        // 确保名称已去除首尾空格
        questionBank.setName(trimmedName);
        
        // 确保 deletedAt 为 null（新建时）
        questionBank.setDeletedAt(null);
        
        return questionBankRepository.save(questionBank);
    }

    @Override
    @Transactional
    public QuestionBank updateQuestionBank(Long id, QuestionBank questionBank) {
        Objects.requireNonNull(id, "ID不能为空");
        Objects.requireNonNull(questionBank, "题库对象不能为空");

        // 查询记录（包括已删除的，用于恢复）
        QuestionBank existing = questionBankRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "题库不存在: " + id));

        // 确定要使用的课程章节ID和名称
        Long targetChapterId = questionBank.getCourseChapterId() != null 
                ? questionBank.getCourseChapterId() 
                : existing.getCourseChapterId();
        String targetName = questionBank.getName() != null 
                ? questionBank.getName().trim() 
                : existing.getName();
        
        // 如果名称或课程章节ID发生变化，需要校验重名
        if ((questionBank.getName() != null && !targetName.equals(existing.getName())) 
                || (questionBank.getCourseChapterId() != null && !targetChapterId.equals(existing.getCourseChapterId()))) {
            // 校验同一课程节点中不能出现同名的题库（排除当前记录）
            List<QuestionBank> existingBanks = questionBankRepository.findByCourseChapterIdAndNameExcludingId(
                    targetChapterId, targetName, id);
            if (!existingBanks.isEmpty()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, 
                        "该课程节点下已存在同名题库: " + targetName);
            }
        }
        
        // 更新字段
        if (questionBank.getCourseChapterId() != null) {
            // 验证课程章节是否存在
            if (!courseChapterRepository.existsById(questionBank.getCourseChapterId())) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "课程章节不存在: " + questionBank.getCourseChapterId());
            }
            existing.setCourseChapterId(questionBank.getCourseChapterId());
        }
        if (questionBank.getName() != null) {
            existing.setName(targetName); // 使用已去除首尾空格的名称
        }
        if (questionBank.getDescription() != null) {
            existing.setDescription(questionBank.getDescription());
        }
        
        // 如果更新已删除的记录，恢复删除状态（清除 deleted_at 字段）
        if (existing.getDeletedAt() != null) {
            existing.setDeletedAt(null);
        }

        return questionBankRepository.save(existing);
    }

    @Override
    public QuestionBank getQuestionBankById(Long id) {
        Objects.requireNonNull(id, "ID不能为空");
        QuestionBank questionBank = questionBankRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "题库不存在: " + id));
        // 检查是否已删除
        if (questionBank.getDeletedAt() != null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "题库不存在或已删除: " + id);
        }
        return questionBank;
    }

    @Override
    public List<QuestionBank> getQuestionBanksByChapterId(Long courseChapterId) {
        Objects.requireNonNull(courseChapterId, "课程章节ID不能为空");
        return questionBankRepository.findByCourseChapterId(courseChapterId);
    }

    @Override
    public List<QuestionBank> searchQuestionBanksByChapterId(Long courseChapterId, String keyword) {
        Objects.requireNonNull(courseChapterId, "课程章节ID不能为空");
        if (keyword == null || keyword.trim().isEmpty()) {
            // 如果关键词为空，返回所有题库
            return questionBankRepository.findByCourseChapterId(courseChapterId);
        }
        // 根据课程章节ID和名称模糊查询
        return questionBankRepository.findByCourseChapterIdAndNameContaining(courseChapterId, keyword.trim());
    }

    @Override
    @Transactional
    public QuestionBank saveQuestionBank(QuestionBank questionBank) {
        Objects.requireNonNull(questionBank, "题库对象不能为空");
        
        if (questionBank.getId() != null) {
            // 更新模式
            return updateQuestionBank(questionBank.getId(), questionBank);
        } else {
            // 创建模式
            return createQuestionBank(questionBank);
        }
    }

    @Override
    @Transactional
    public void deleteQuestionBank(Long id) {
        Objects.requireNonNull(id, "题库ID不能为空");
        
        // 检查题库是否存在且未删除
        QuestionBank questionBank = getQuestionBankById(id);
        
        // 检查是否已删除
        if (questionBank.getDeletedAt() != null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "题库已删除: " + id);
        }
        
        LocalDateTime deletedAt = LocalDateTime.now();
        
        // 软删除题库下的所有题目
        questionRepository.softDeleteByBankId(id, deletedAt);
        
        // 软删除题库
        questionBank.setDeletedAt(deletedAt);
        questionBankRepository.save(questionBank);
    }
}

