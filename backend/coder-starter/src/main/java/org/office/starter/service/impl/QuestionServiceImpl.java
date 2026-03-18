package org.office.starter.service.impl;

import org.office.starter.entity.Question;
import org.office.starter.entity.QuestionBank;
import org.office.starter.repository.QuestionBankRepository;
import org.office.starter.repository.QuestionRepository;
import org.office.starter.service.QuestionService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

/**
 * 题目业务实现
 */
@Service
public class QuestionServiceImpl implements QuestionService {

    private final QuestionRepository questionRepository;
    private final QuestionBankRepository questionBankRepository;

    public QuestionServiceImpl(QuestionRepository questionRepository,
                               QuestionBankRepository questionBankRepository) {
        this.questionRepository = questionRepository;
        this.questionBankRepository = questionBankRepository;
    }

    @Override
    @Transactional
    public Question createQuestion(Question question) {
        Objects.requireNonNull(question, "题目对象不能为空");
        Objects.requireNonNull(question.getBankId(), "题库ID不能为空");
        Objects.requireNonNull(question.getType(), "题型不能为空");
        Objects.requireNonNull(question.getStem(), "题干不能为空");
        
        // 验证题库是否存在且未删除
        QuestionBank questionBank = questionBankRepository.findById(question.getBankId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "题库不存在: " + question.getBankId()));
        if (questionBank.getDeletedAt() != null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "题库不存在或已删除: " + question.getBankId());
        }
        
        // 验证题型是否有效（0-4）
        if (question.getType() < 0 || question.getType() > 4) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "题型无效，必须是0-4之间的值");
        }
        
        // 设置默认值
        if (question.getDifficulty() == null) {
            question.setDifficulty(1); // 默认中等难度
        }
        if (question.getScoreDefault() == null) {
            question.setScoreDefault(1); // 默认1分
        }
        
        // 验证难度是否有效（0-2）
        if (question.getDifficulty() < 0 || question.getDifficulty() > 2) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "难度无效，必须是0-2之间的值");
        }
        
        // 确保 deletedAt 为 null（新建时）
        question.setDeletedAt(null);
        
        return questionRepository.save(question);
    }

    @Override
    @Transactional
    public Question updateQuestion(Long id, Question question) {
        Objects.requireNonNull(id, "ID不能为空");
        Objects.requireNonNull(question, "题目对象不能为空");

        // 查询记录（包括已删除的，用于恢复）
        Question existing = questionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "题目不存在: " + id));

        // 更新字段
        if (question.getBankId() != null) {
            // 验证题库是否存在且未删除
            QuestionBank questionBank = questionBankRepository.findById(question.getBankId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "题库不存在: " + question.getBankId()));
            if (questionBank.getDeletedAt() != null) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "题库不存在或已删除: " + question.getBankId());
            }
            existing.setBankId(question.getBankId());
        }
        if (question.getType() != null) {
            // 验证题型是否有效
            if (question.getType() < 0 || question.getType() > 4) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "题型无效，必须是0-4之间的值");
            }
            existing.setType(question.getType());
        }
        if (question.getStem() != null) {
            existing.setStem(question.getStem());
        }
        if (question.getOptions() != null) {
            existing.setOptions(question.getOptions());
        }
        if (question.getAnswerExplanation() != null) {
            existing.setAnswerExplanation(question.getAnswerExplanation());
        }
        if (question.getDifficulty() != null) {
            // 验证难度是否有效
            if (question.getDifficulty() < 0 || question.getDifficulty() > 2) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "难度无效，必须是0-2之间的值");
            }
            existing.setDifficulty(question.getDifficulty());
        }
        if (question.getScoreDefault() != null) {
            existing.setScoreDefault(question.getScoreDefault());
        }
        if (question.getTags() != null) {
            existing.setTags(question.getTags());
        }
        
        // 如果更新已删除的记录，恢复删除状态（清除 deleted_at 字段）
        if (existing.getDeletedAt() != null) {
            existing.setDeletedAt(null);
        }

        return questionRepository.save(existing);
    }

    @Override
    public Question getQuestionById(Long id) {
        Objects.requireNonNull(id, "ID不能为空");
        Question question = questionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "题目不存在: " + id));
        // 检查是否已删除
        if (question.getDeletedAt() != null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "题目不存在或已删除: " + id);
        }
        return question;
    }

    @Override
    public List<Question> getQuestionsByBankId(Long bankId) {
        Objects.requireNonNull(bankId, "题库ID不能为空");
        return questionRepository.findByBankId(bankId);
    }

    @Override
    public List<Question> getQuestionsByBankIdAndType(Long bankId, Integer type) {
        Objects.requireNonNull(bankId, "题库ID不能为空");
        Objects.requireNonNull(type, "题型不能为空");
        return questionRepository.findByBankIdAndType(bankId, type);
    }

    @Override
    public List<Question> getQuestionsByBankIdAndDifficulty(Long bankId, Integer difficulty) {
        Objects.requireNonNull(bankId, "题库ID不能为空");
        Objects.requireNonNull(difficulty, "难度不能为空");
        return questionRepository.findByBankIdAndDifficulty(bankId, difficulty);
    }

    @Override
    public List<Question> getQuestionsByBankIdAndTypeAndDifficulty(Long bankId, Integer type, Integer difficulty) {
        Objects.requireNonNull(bankId, "题库ID不能为空");
        Objects.requireNonNull(type, "题型不能为空");
        Objects.requireNonNull(difficulty, "难度不能为空");
        return questionRepository.findByBankIdAndTypeAndDifficulty(bankId, type, difficulty);
    }

    @Override
    public List<Question> searchQuestionsByBankId(Long bankId, String keyword) {
        Objects.requireNonNull(bankId, "题库ID不能为空");
        if (keyword == null || keyword.trim().isEmpty()) {
            // 如果关键词为空，返回所有题目
            return questionRepository.findByBankId(bankId);
        }
        // 根据题库ID和题干模糊查询
        return questionRepository.findByBankIdAndStemContaining(bankId, keyword.trim());
    }

    @Override
    @Transactional
    public Question saveQuestion(Question question) {
        Objects.requireNonNull(question, "题目对象不能为空");
        
        if (question.getId() != null) {
            // 更新模式
            return updateQuestion(question.getId(), question);
        } else {
            // 创建模式
            return createQuestion(question);
        }
    }

    @Override
    @Transactional
    public void deleteQuestion(Long id) {
        Objects.requireNonNull(id, "ID不能为空");
        
        // 检查题目是否存在且未删除
        Question question = getQuestionById(id);
        
        // 检查是否已删除
        if (question.getDeletedAt() != null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "题目已删除: " + id);
        }
        
        // 软删除题目
        question.setDeletedAt(LocalDateTime.now());
        questionRepository.save(question);
    }
}

