package org.office.starter.service.impl;

import org.office.starter.entity.Exam;
import org.office.starter.entity.ExamAttempt;
import org.office.starter.entity.ExamRegistration;
import org.office.starter.repository.ExamAttemptRepository;
import org.office.starter.repository.ExamRegistrationRepository;
import org.office.starter.repository.ExamRepository;
import org.office.starter.service.ExamRegistrationService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

/**
 * 考试报名业务实现
 */
@Service
public class ExamRegistrationServiceImpl implements ExamRegistrationService {

    private final ExamRegistrationRepository examRegistrationRepository;
    private final ExamRepository examRepository;
    private final ExamAttemptRepository examAttemptRepository;

    public ExamRegistrationServiceImpl(ExamRegistrationRepository examRegistrationRepository,
                                      ExamRepository examRepository,
                                      ExamAttemptRepository examAttemptRepository) {
        this.examRegistrationRepository = examRegistrationRepository;
        this.examRepository = examRepository;
        this.examAttemptRepository = examAttemptRepository;
    }

    @Override
    @Transactional
    public ExamRegistration register(Integer userId, Integer examId) {
        Objects.requireNonNull(userId, "用户ID不能为空");
        Objects.requireNonNull(examId, "试卷ID不能为空");
        
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "试卷不存在: " + examId));
        
        // 检查是否已报名
        ExamRegistration existing = examRegistrationRepository.findByUserIdAndExamId(userId, examId).orElse(null);
        if (existing != null && existing.getStatus() == 0) {
            return existing;
        }
        
        // 创建报名记录
        ExamRegistration registration = new ExamRegistration();
        registration.setUserId(userId);
        registration.setExamId(examId);
        registration.setIsPaid(!exam.getIsPaid()); // 如果试卷不付费，则视为已付费
        registration.setStatus(0);
        
        if (exam.getIsPaid()) {
            // 付费试卷需要先付费
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "该考试需要付费，请先完成支付");
        } else {
            // 免费试卷，设置有效期
            if (exam.getValidDays() > 0) {
                registration.setExpiresAt(LocalDateTime.now().plusDays(exam.getValidDays()));
            }
        }
        
        return examRegistrationRepository.save(registration);
    }

    @Override
    @Transactional
    public ExamRegistration payAndRegister(Integer userId, Integer examId, String paymentOrderNo) {
        Objects.requireNonNull(userId, "用户ID不能为空");
        Objects.requireNonNull(examId, "试卷ID不能为空");
        Objects.requireNonNull(paymentOrderNo, "支付订单号不能为空");
        
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "试卷不存在: " + examId));
        
        if (!exam.getIsPaid()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "该考试不需要付费");
        }
        
        // TODO: 验证支付订单号
        
        // 创建或更新报名记录
        ExamRegistration registration = examRegistrationRepository.findByUserIdAndExamId(userId, examId)
                .orElse(new ExamRegistration());
        
        registration.setUserId(userId);
        registration.setExamId(examId);
        registration.setIsPaid(true);
        registration.setPaidAt(LocalDateTime.now());
        registration.setStatus(0);
        
        // 设置有效期（付费后7天内有效）
        registration.setExpiresAt(LocalDateTime.now().plusDays(exam.getValidDays()));
        
        return examRegistrationRepository.save(registration);
    }

    @Override
    public boolean canUserTakeExam(Integer userId, Integer examId) {
        Objects.requireNonNull(userId, "用户ID不能为空");
        Objects.requireNonNull(examId, "试卷ID不能为空");
        
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "试卷不存在: " + examId));
        
        // 检查试卷状态
        if (exam.getStatus() != 1) {
            return false; // 只有已发布的试卷才能参加
        }
        
        // 检查是否过期
        if (exam.getExpiresAt() != null && exam.getExpiresAt().isBefore(LocalDateTime.now())) {
            return false;
        }
        
        // 检查报名记录
        ExamRegistration registration = examRegistrationRepository.findByUserIdAndExamId(userId, examId).orElse(null);
        
        if (registration == null) {
            // 未报名
            if (exam.getIsPaid()) {
                return false; // 付费考试需要先报名
            }
            return true; // 免费考试可以直接参加
        }
        
        // 检查报名状态
        if (registration.getStatus() != 0) {
            return false; // 已过期或已取消
        }
        
        // 检查有效期
        if (registration.getExpiresAt() != null && registration.getExpiresAt().isBefore(LocalDateTime.now())) {
            return false;
        }
        
        // 检查付费状态
        if (exam.getIsPaid() && !registration.getIsPaid()) {
            return false; // 付费考试需要先付费
        }
        
        // 检查考试次数
        if (!exam.getAllowRetake()) {
            // 不允许重考，检查是否已有完成的考试记录
            List<ExamAttempt> attempts = examAttemptRepository.findByUserIdAndExamId(userId, examId);
            boolean hasCompleted = attempts.stream().anyMatch(a -> a.getStatus() == 1);
            if (hasCompleted) {
                return false;
            }
        } else if (exam.getMaxRetakes() > 0) {
            // 检查是否超过最大重考次数
            Long attemptCount = examAttemptRepository.countByUserIdAndExamId(userId, examId);
            if (attemptCount >= exam.getMaxRetakes()) {
                return false;
            }
        }
        
        return true;
    }

    @Override
    public ExamRegistration getUserRegistration(Integer userId, Integer examId) {
        Objects.requireNonNull(userId, "用户ID不能为空");
        Objects.requireNonNull(examId, "试卷ID不能为空");
        
        return examRegistrationRepository.findByUserIdAndExamId(userId, examId)
                .orElse(null);
    }

    @Override
    public List<ExamRegistration> getUserRegistrations(Integer userId) {
        Objects.requireNonNull(userId, "用户ID不能为空");
        
        return examRegistrationRepository.findByUserId(userId);
    }
}

