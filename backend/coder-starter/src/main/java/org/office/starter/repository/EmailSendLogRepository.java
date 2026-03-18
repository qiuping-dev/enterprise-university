package org.office.starter.repository;

import org.office.starter.entity.EmailSendLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 邮件发送日志Repository
 */
@Repository
public interface EmailSendLogRepository extends JpaRepository<EmailSendLog, Long> {

    /**
     * 根据报名记录ID查询邮件发送日志
     */
    List<EmailSendLog> findByRegistrationRecordId(Long registrationRecordId);

    /**
     * 根据邮箱查询邮件发送日志
     */
    List<EmailSendLog> findByEmail(String email);

    /**
     * 根据发送状态查询邮件发送日志
     */
    List<EmailSendLog> findBySendStatus(Integer sendStatus);
}
