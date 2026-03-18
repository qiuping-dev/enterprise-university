package org.office.starter.service;

import org.office.starter.entity.ExamRegistration;

import java.util.List;

/**
 * 考试报名业务接口
 */
public interface ExamRegistrationService {

    /**
     * 报名考试（准入校验）
     */
    ExamRegistration register(Integer userId, Integer examId);

    /**
     * 付费报名
     */
    ExamRegistration payAndRegister(Integer userId, Integer examId, String paymentOrderNo);

    /**
     * 校验用户是否可以参加考试（付费/次数/有效期）
     */
    boolean canUserTakeExam(Integer userId, Integer examId);

    /**
     * 查询用户报名记录
     */
    ExamRegistration getUserRegistration(Integer userId, Integer examId);

    /**
     * 查询用户所有报名记录
     */
    List<ExamRegistration> getUserRegistrations(Integer userId);
}

