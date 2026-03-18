package org.office.starter.listener;

import org.office.starter.entity.ExamAttempt;
import org.office.starter.event.ExamPassedEvent;
import org.office.starter.repository.ExamAttemptRepository;
import org.office.starter.service.CertificateService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

/**
 * 考试通过事件监听器
 * 异步处理证书生成
 */
@Component
public class ExamPassedListener {

    private static final Logger logger = LoggerFactory.getLogger(ExamPassedListener.class);

    private final ExamAttemptRepository examAttemptRepository;
    private final CertificateService certificateService;

    public ExamPassedListener(ExamAttemptRepository examAttemptRepository,
                              CertificateService certificateService) {
        this.examAttemptRepository = examAttemptRepository;
        this.certificateService = certificateService;
    }

    @EventListener
    @Async
    @Transactional
    public void handleExamPassed(ExamPassedEvent event) {
        Long attemptId = event.getExamAttemptId();
        logger.info("收到考试通过事件: attemptId={}", attemptId);

        try {
            Optional<ExamAttempt> attemptOpt = examAttemptRepository.findById(attemptId);
            if (attemptOpt.isEmpty()) {
                logger.error("考试记录不存在: attemptId={}", attemptId);
                return;
            }

            ExamAttempt attempt = attemptOpt.get();

            // 验证确实通过了考试
            if (!Boolean.TRUE.equals(attempt.getIsPassed())) {
                logger.warn("考试记录未通过，跳过证书生成: attemptId={}", attemptId);
                return;
            }

            // 验证非作弊
            if (Boolean.TRUE.equals(attempt.getIsCheating())) {
                logger.warn("考试记录标记为作弊，跳过证书生成: attemptId={}", attemptId);
                return;
            }

            // 生成证书（幂等）
            certificateService.generateCertificate(attempt);

        } catch (Exception e) {
            logger.error("处理考试通过事件失败: attemptId={}", attemptId, e);
        }
    }
}
