package org.office.starter.event;

import org.springframework.context.ApplicationEvent;

/**
 * 考试通过事件
 * 当用户考试通过（isPassed=true）时触发，用于异步生成证书
 */
public class ExamPassedEvent extends ApplicationEvent {

    private final Long examAttemptId;

    /**
     * @param source        事件源（通常是发布事件的Service）
     * @param examAttemptId 考试记录ID
     */
    public ExamPassedEvent(Object source, Long examAttemptId) {
        super(source);
        this.examAttemptId = examAttemptId;
    }

    public Long getExamAttemptId() {
        return examAttemptId;
    }
}
