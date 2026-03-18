package org.office.starter.service;

import org.office.starter.entity.EnterpriseApplication;
import org.office.starter.entity.RegistrationRecord;
import org.office.starter.entity.TeacherInfo;

/**
 * 邮件服务接口
 */
public interface EmailService {
    /**
     * 发送审核通过通知邮件
     * @param registrationRecord 报名记录
     * @return 是否发送成功
     */
    boolean sendApprovalNotification(RegistrationRecord registrationRecord);
    
    /**
     * 发送审核拒绝通知邮件
     * @param registrationRecord 报名记录
     * @return 是否发送成功
     */
    boolean sendRejectionNotification(RegistrationRecord registrationRecord);
    
    /**
     * 发送讲师企业匹配通知邮件
     * @param teacherInfo 讲师信息
     * @param enterpriseApplication 企业申请信息
     * @param matchId 匹配ID
     * @param matchReason 匹配原因
     * @param agreeToken 同意链接的token
     * @param rejectToken 拒绝链接的token
     * @return 是否发送成功
     */
    boolean sendTeacherMatchNotification(
        TeacherInfo teacherInfo, 
        EnterpriseApplication enterpriseApplication,
        Long matchId,
        String matchReason,
        String agreeToken,
        String rejectToken
    );
}
