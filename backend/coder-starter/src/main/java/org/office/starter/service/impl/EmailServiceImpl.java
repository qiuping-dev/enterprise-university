package org.office.starter.service.impl;

import okhttp3.MultipartBody;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import okhttp3.Response;
import org.office.starter.config.EmailConfig;
import org.office.starter.entity.EmailSendLog;
import org.office.starter.entity.EnterpriseApplication;
import org.office.starter.entity.RegistrationRecord;
import org.office.starter.entity.TeacherInfo;
import org.office.starter.repository.EmailSendLogRepository;
import org.office.starter.service.EmailService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.TimeUnit;

/**
 * 邮件服务实现类
 */
@Service
public class EmailServiceImpl implements EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailServiceImpl.class);
    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    
    private static final OkHttpClient httpClient = new OkHttpClient.Builder()
            .connectTimeout(10, TimeUnit.SECONDS)
            .readTimeout(30, TimeUnit.SECONDS)
            .build();

    private final EmailConfig emailConfig;
    private final EmailSendLogRepository emailSendLogRepository;

    public EmailServiceImpl(EmailConfig emailConfig, EmailSendLogRepository emailSendLogRepository) {
        this.emailConfig = emailConfig;
        this.emailSendLogRepository = emailSendLogRepository;
    }

    @Override
    public boolean sendApprovalNotification(RegistrationRecord registrationRecord) {
        try {
            // 验证邮箱地址
            if (registrationRecord.getEmail() == null || registrationRecord.getEmail().trim().isEmpty()) {
                logger.warn("报名记录无邮箱地址，跳过邮件通知: recordId={}", registrationRecord.getId());
                return false;
            }

            // 构建邮件内容
            String htmlBody = buildApprovalEmailHtml(registrationRecord);
            String textBody = buildApprovalEmailText(registrationRecord);

            // 调用阿里云邮件推送API
            return sendEmail(
                registrationRecord.getEmail(),
                "报名审核通过通知",
                htmlBody,
                textBody,
                registrationRecord.getId(),
                "approval"
            );

        } catch (Exception e) {
            logger.error("发送审核通过邮件通知失败: recordId={}, email={}", 
                registrationRecord.getId(), registrationRecord.getEmail(), e);
            return false;
        }
    }

    @Override
    public boolean sendRejectionNotification(RegistrationRecord registrationRecord) {
        try {
            // 验证邮箱地址
            if (registrationRecord.getEmail() == null || registrationRecord.getEmail().trim().isEmpty()) {
                logger.warn("报名记录无邮箱地址，跳过邮件通知: recordId={}", registrationRecord.getId());
                return false;
            }

            // 构建邮件内容
            String htmlBody = buildRejectionEmailHtml(registrationRecord);
            String textBody = buildRejectionEmailText(registrationRecord);

            // 调用阿里云邮件推送API
            return sendEmail(
                registrationRecord.getEmail(),
                "报名审核结果通知",
                htmlBody,
                textBody,
                registrationRecord.getId(),
                "rejection"
            );

        } catch (Exception e) {
            logger.error("发送审核拒绝邮件通知失败: recordId={}, email={}", 
                registrationRecord.getId(), registrationRecord.getEmail(), e);
            return false;
        }
    }

    /**
     * 发送邮件
     */
    private boolean sendEmail(String toAddress, String subject, String htmlBody, String textBody, 
                             Long registrationRecordId, String emailType) throws Exception {
        EmailSendLog log = new EmailSendLog();
        log.setRegistrationRecordId(registrationRecordId);
        log.setEmail(toAddress);
        log.setEmailType(emailType);
        log.setSubject(subject);
        
        try {
            String apiUrl = emailConfig.getApiUrl();
            String fromAlias = emailConfig.getFromAlias();
            // 配置信息属于噪音且可能包含敏感信息，仅在 debug 级别输出
            if (logger.isDebugEnabled()) {
                logger.debug("[EMAIL] preparing send: apiUrl={}, fromAlias={}, toAddress={}, subject={}",
                        apiUrl, fromAlias, toAddress, subject);
            }
            
            // 检查关键配置是否为空
            if (apiUrl == null || apiUrl.trim().isEmpty()) {
                String errorMsg = "邮件API URL 为空或未配置！请检查配置文件 application.yml 中的 email.api-url";
                logger.error(errorMsg);
                throw new Exception(errorMsg);
            }
            if (fromAlias == null || fromAlias.trim().isEmpty()) {
                String errorMsg = "发信人名字 为空或未配置！请检查配置文件 application.yml 中的 email.from-alias";
                logger.error(errorMsg);
                throw new Exception(errorMsg);
            }
            
            // 构建 multipart/form-data 请求参数
            MultipartBody.Builder multipartBuilder = new MultipartBody.Builder()
                    .setType(MultipartBody.FORM);
            multipartBuilder.addFormDataPart("email", toAddress);
            multipartBuilder.addFormDataPart("title", subject);
            multipartBuilder.addFormDataPart("content", htmlBody); // 使用HTML内容
            multipartBuilder.addFormDataPart("from_alias", fromAlias);
            
            // 创建请求
            RequestBody requestBody = multipartBuilder.build();
            Request request = new Request.Builder()
                    .url(apiUrl)
                    .post(requestBody)
                    .build();
            
            // 发送请求
            try (Response response = httpClient.newCall(request).execute()) {
                // 检查响应状态
                if (response.isSuccessful()) {
                    String responseBody = response.body() != null ? response.body().string() : "";
                    
                    // 记录成功日志
                    log.setSendStatus(1);
                    log.setRequestId(responseBody); // 使用响应体作为请求ID
                    emailSendLogRepository.save(log);
                    
                    logger.info("邮件发送成功: toAddress={}, subject={}, response={}", 
                        toAddress, subject, responseBody);
                    return true;
                } else {
                    String errorMsg = "邮件发送失败，HTTP状态码: " + response.code();
                    String responseBody = response.body() != null ? response.body().string() : "";
                    log.setSendStatus(0);
                    log.setErrorMessage(errorMsg + (responseBody != null && !responseBody.isEmpty() ? ": " + responseBody : ""));
                    emailSendLogRepository.save(log);
                    
                    logger.error("邮件发送失败: toAddress={}, subject={}, statusCode={}, response={}", 
                        toAddress, subject, response.code(), responseBody);
                    throw new Exception(errorMsg);
                }
            }
            
        } catch (IOException e) {
            // 记录失败日志
            log.setSendStatus(0);
            log.setErrorMessage(e.getMessage());
            emailSendLogRepository.save(log);
            
            logger.error("邮件发送失败: toAddress={}, subject={}, error={}", 
                toAddress, subject, e.getMessage(), e);
            throw new Exception("邮件发送失败: " + e.getMessage(), e);
        } catch (Exception e) {
            // 记录失败日志
            log.setSendStatus(0);
            log.setErrorMessage(e.getMessage());
            emailSendLogRepository.save(log);
            
            logger.error("邮件发送失败: toAddress={}, subject={}, error={}", 
                toAddress, subject, e.getMessage(), e);
            throw e;
        }
    }

    /**
     * 构建审核通过邮件HTML内容
     */
    private String buildApprovalEmailHtml(RegistrationRecord record) {
        String name = record.getName() != null ? record.getName() : "用户";
        String configTypeName = getConfigTypeName(record.getConfigType());
        String reviewTime = record.getReviewTime() != null 
            ? record.getReviewTime().format(DATE_TIME_FORMATTER) 
            : "未知";
        String reviewComment = record.getReviewComment() != null && !record.getReviewComment().trim().isEmpty()
            ? record.getReviewComment()
            : "无";

        return "<!DOCTYPE html>\n" +
            "<html>\n" +
            "<head>\n" +
            "    <meta charset=\"UTF-8\">\n" +
            "    <style>\n" +
            "        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }\n" +
            "        .container { max-width: 600px; margin: 0 auto; padding: 20px; }\n" +
            "        .header { background-color: #4CAF50; color: white; padding: 20px; text-align: center; }\n" +
            "        .content { padding: 20px; background-color: #f9f9f9; }\n" +
            "        .info-item { margin: 10px 0; }\n" +
            "        .info-label { font-weight: bold; color: #666; }\n" +
            "        .footer { text-align: center; padding: 20px; color: #999; font-size: 12px; }\n" +
            "        .action-button { display: inline-block; margin: 20px 0; padding: 12px 30px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 5px; font-weight: bold; }\n" +
            "        .action-button:hover { background-color: #45a049; }\n" +
            "        .steps { background-color: #fff; padding: 15px; border-left: 4px solid #4CAF50; margin: 20px 0; }\n" +
            "        .steps ol { margin: 10px 0; padding-left: 20px; }\n" +
            "        .steps li { margin: 8px 0; }\n" +
            "    </style>\n" +
            "</head>\n" +
            "<body>\n" +
            "    <div class=\"container\">\n" +
            "        <div class=\"header\">\n" +
            "            <h1>✓ 报名审核通过</h1>\n" +
            "        </div>\n" +
            "        <div class=\"content\">\n" +
            "            <p>尊敬的 <strong>" + name + "</strong>，</p>\n" +
            "            <p>恭喜您！您的报名申请已通过审核。</p>\n" +
            "            \n" +
            "            <h3>报名信息</h3>\n" +
            "            <div class=\"info-item\">\n" +
            "                <span class=\"info-label\">申请人姓名：</span>" + name + "\n" +
            "            </div>\n" +
            "            <div class=\"info-item\">\n" +
            "                <span class=\"info-label\">报名类型：</span>" + configTypeName + "\n" +
            "            </div>\n" +
            "            <div class=\"info-item\">\n" +
            "                <span class=\"info-label\">审核时间：</span>" + reviewTime + "\n" +
            "            </div>\n" +
            "            <div class=\"info-item\">\n" +
            "                <span class=\"info-label\">审核意见：</span>" + reviewComment + "\n" +
            "            </div>\n" +
            "            \n" +
            "            <div style=\"text-align: center; margin: 30px 0;\">\n" +
            "                <a href=\"https://user.wcu.corporate-advisory.cn/\">https://user.wcu.corporate-advisory.cn/</a>\n" +
            "            </div>\n" +
            "            \n" +
            "            <div class=\"steps\">\n" +
            "                <h3 style=\"margin-top: 0;\">操作说明：</h3>\n" +
            "                <ol>\n" +
            "                    <li>点击页面「查看详情」按钮</li>\n" +
            "                    <li>找到想报读的企业大学</li>\n" +
            "                    <li>点击课程上课</li>\n" +
            "                </ol>\n" +
            "            </div>\n" +
            "            \n" +
            "            <p style=\"margin-top: 30px;\">如有任何疑问，请联系我们。</p>\n" +
            "        </div>\n" +
            "        <div class=\"footer\">\n" +
            "            <p>此邮件由系统自动发送，请勿回复。</p>\n" +
            "        </div>\n" +
            "    </div>\n" +
            "</body>\n" +
            "</html>";
    }

    /**
     * 构建审核通过邮件文本内容
     */
    private String buildApprovalEmailText(RegistrationRecord record) {
        String name = record.getName() != null ? record.getName() : "用户";
        String configTypeName = getConfigTypeName(record.getConfigType());
        String reviewTime = record.getReviewTime() != null 
            ? record.getReviewTime().format(DATE_TIME_FORMATTER) 
            : "未知";
        String reviewComment = record.getReviewComment() != null && !record.getReviewComment().trim().isEmpty()
            ? record.getReviewComment()
            : "无";

        return "尊敬的 " + name + "，\n\n" +
            "恭喜您！您的报名申请已通过审核。\n\n" +
            "报名信息：\n" +
            "申请人姓名：" + name + "\n" +
            "报名类型：" + configTypeName + "\n" +
            "审核时间：" + reviewTime + "\n" +
            "审核意见：" + reviewComment + "\n\n" +
            "查看详情：https://user.wcu.corporate-advisory.cn/\n\n" +
            "操作说明：\n" +
            "1. 点击链接进入用户平台\n" +
            "2. 找到想报读的企业大学\n" +
            "3. 点击课程上课\n\n" +
            "如有任何疑问，请联系我们。\n\n" +
            "此邮件由系统自动发送，请勿回复。";
    }

    /**
     * 构建审核拒绝邮件HTML内容
     */
    private String buildRejectionEmailHtml(RegistrationRecord record) {
        String name = record.getName() != null ? record.getName() : "用户";
        String reviewTime = record.getReviewTime() != null 
            ? record.getReviewTime().format(DATE_TIME_FORMATTER) 
            : "未知";
        String reviewComment = record.getReviewComment() != null && !record.getReviewComment().trim().isEmpty()
            ? record.getReviewComment()
            : "无";

        return "<!DOCTYPE html>\n" +
            "<html>\n" +
            "<head>\n" +
            "    <meta charset=\"UTF-8\">\n" +
            "    <style>\n" +
            "        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }\n" +
            "        .container { max-width: 600px; margin: 0 auto; padding: 20px; }\n" +
            "        .header { background-color: #f44336; color: white; padding: 20px; text-align: center; }\n" +
            "        .content { padding: 20px; background-color: #f9f9f9; }\n" +
            "        .info-item { margin: 10px 0; }\n" +
            "        .info-label { font-weight: bold; color: #666; }\n" +
            "        .footer { text-align: center; padding: 20px; color: #999; font-size: 12px; }\n" +
            "    </style>\n" +
            "</head>\n" +
            "<body>\n" +
            "    <div class=\"container\">\n" +
            "        <div class=\"header\">\n" +
            "            <h1>报名审核结果通知</h1>\n" +
            "        </div>\n" +
            "        <div class=\"content\">\n" +
            "            <p>尊敬的 <strong>" + name + "</strong>，</p>\n" +
            "            <p>很抱歉，您的报名申请未通过审核。</p>\n" +
            "            \n" +
            "            <h3>审核信息</h3>\n" +
            "            <div class=\"info-item\">\n" +
            "                <span class=\"info-label\">审核时间：</span>" + reviewTime + "\n" +
            "            </div>\n" +
            "            <div class=\"info-item\">\n" +
            "                <span class=\"info-label\">审核意见：</span>" + reviewComment + "\n" +
            "            </div>\n" +
            "            \n" +
            "            <p style=\"margin-top: 30px;\">如有任何疑问，请联系我们。</p>\n" +
            "        </div>\n" +
            "        <div class=\"footer\">\n" +
            "            <p>此邮件由系统自动发送，请勿回复。</p>\n" +
            "        </div>\n" +
            "    </div>\n" +
            "</body>\n" +
            "</html>";
    }

    /**
     * 构建审核拒绝邮件文本内容
     */
    private String buildRejectionEmailText(RegistrationRecord record) {
        String name = record.getName() != null ? record.getName() : "用户";
        String reviewTime = record.getReviewTime() != null 
            ? record.getReviewTime().format(DATE_TIME_FORMATTER) 
            : "未知";
        String reviewComment = record.getReviewComment() != null && !record.getReviewComment().trim().isEmpty()
            ? record.getReviewComment()
            : "无";

        return "尊敬的 " + name + "，\n\n" +
            "很抱歉，您的报名申请未通过审核。\n\n" +
            "审核信息：\n" +
            "审核时间：" + reviewTime + "\n" +
            "审核意见：" + reviewComment + "\n\n" +
            "如有任何疑问，请联系我们。\n\n" +
            "此邮件由系统自动发送，请勿回复。";
    }

    /**
     * 获取报名类型名称
     */
    private String getConfigTypeName(String configType) {
        if (configType == null) {
            return "未知";
        }
        switch (configType) {
            case "system":
                return "系统报名";
            case "course":
                return "课程报名";
            default:
                return configType;
        }
    }

    @Override
    public boolean sendTeacherMatchNotification(
            TeacherInfo teacherInfo,
            EnterpriseApplication enterpriseApplication,
            Long matchId,
            String matchReason,
            String agreeToken,
            String rejectToken) {
        try {
            // 验证邮箱地址
            if (teacherInfo.getEmail() == null || teacherInfo.getEmail().trim().isEmpty()) {
                logger.warn("讲师无邮箱地址，跳过邮件通知: teacherInfoId={}", teacherInfo.getId());
                return false;
            }

            // 构建邮件内容
            String htmlBody = buildMatchNotificationEmailHtml(
                    teacherInfo, enterpriseApplication, matchId, matchReason, agreeToken, rejectToken);
            String textBody = buildMatchNotificationEmailText(
                    teacherInfo, enterpriseApplication, matchId, matchReason, agreeToken, rejectToken);

            // 发送邮件（使用matchId作为registrationRecordId的替代）
            return sendEmail(
                    teacherInfo.getEmail(),
                    "【世界企业大学】您有新的企业匹配邀请",
                    htmlBody,
                    textBody,
                    matchId,
                    "teacher_match"
            );

        } catch (Exception e) {
            logger.error("发送讲师匹配通知邮件失败: teacherInfoId={}, matchId={}, email={}",
                    teacherInfo.getId(), matchId, teacherInfo.getEmail(), e);
            return false;
        }
    }

    /**
     * 构建匹配通知邮件HTML内容
     */
    private String buildMatchNotificationEmailHtml(
            TeacherInfo teacherInfo,
            EnterpriseApplication enterpriseApplication,
            Long matchId,
            String matchReason,
            String agreeToken,
            String rejectToken) {
        String teacherName = teacherInfo.getFullName() != null ? teacherInfo.getFullName() : "老师";
        String companyName = enterpriseApplication.getCompanyName() != null 
                ? enterpriseApplication.getCompanyName() : "未知企业";
        String courseField = enterpriseApplication.getCourseField() != null 
                ? enterpriseApplication.getCourseField() : "未指定";
        String companyIntro = enterpriseApplication.getCompanyIntro() != null 
                ? enterpriseApplication.getCompanyIntro() : "暂无简介";
        String reason = matchReason != null && !matchReason.trim().isEmpty() 
                ? matchReason : "系统推荐匹配";

        // 构建链接（直接指向后端API，点击即可调用接口）
        // 生产环境：https://api.wcu.corporate-advisory.cn/api
        // 开发环境：http://localhost:8082/api
        String baseUrl = "https://api.wcu.corporate-advisory.cn/api";
        String agreeUrl = baseUrl + "/teacher/match/" + matchId + "/agree?token=" + agreeToken;
        String rejectUrl = baseUrl + "/teacher/match/" + matchId + "/reject?token=" + rejectToken;

        return "<!DOCTYPE html>\n" +
                "<html>\n" +
                "<head>\n" +
                "    <meta charset=\"UTF-8\">\n" +
                "    <style>\n" +
                "        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }\n" +
                "        .container { max-width: 600px; margin: 0 auto; padding: 20px; }\n" +
                "        .header { background: #4a90e2; color: white; padding: 20px; text-align: center; }\n" +
                "        .content { padding: 20px; background: #f9f9f9; }\n" +
                "        .info-box { background: white; padding: 15px; margin: 10px 0; border-left: 4px solid #4a90e2; }\n" +
                "        .button { display: inline-block; padding: 12px 30px; background: #4a90e2; color: white; text-decoration: none; border-radius: 5px; margin: 10px 5px; }\n" +
                "        .button-danger { background: #e74c3c; }\n" +
                "        .footer { text-align: center; padding: 20px; color: #999; font-size: 12px; }\n" +
                "    </style>\n" +
                "</head>\n" +
                "<body>\n" +
                "    <div class=\"container\">\n" +
                "        <div class=\"header\">\n" +
                "            <h1>世界企业大学</h1>\n" +
                "        </div>\n" +
                "        <div class=\"content\">\n" +
                "            <h2>尊敬的 " + teacherName + " 老师：</h2>\n" +
                "            <p>您好！</p>\n" +
                "            <p>系统管理员为您匹配了新的企业合作机会，详情如下：</p>\n" +
                "            \n" +
                "            <div class=\"info-box\">\n" +
                "                <h3>企业信息</h3>\n" +
                "                <p><strong>企业名称：</strong>" + companyName + "</p>\n" +
                "                <p><strong>课程领域：</strong>" + courseField + "</p>\n" +
                "                <p><strong>企业简介：</strong>" + companyIntro + "</p>\n" +
                "            </div>\n" +
                "            \n" +
                "            <div class=\"info-box\">\n" +
                "                <h3>匹配说明</h3>\n" +
                "                <p>" + reason + "</p>\n" +
                "            </div>\n" +
                "            \n" +
                "            <p>请您在收到邮件后及时确认是否同意此次匹配：</p>\n" +
                "            \n" +
                "            <div style=\"text-align: center; margin: 30px 0;\">\n" +
                "                <a href=\"" + agreeUrl + "\" class=\"button\">同意匹配</a>\n" +
                "                <a href=\"" + rejectUrl + "\" class=\"button button-danger\">拒绝匹配</a>\n" +
                "            </div>\n" +
                "            \n" +
                "            <p style=\"color: #999; font-size: 12px;\">\n" +
                "                如果按钮无法点击，请复制以下链接到浏览器打开：<br>\n" +
                "                同意：" + agreeUrl + "<br>\n" +
                "                拒绝：" + rejectUrl + "\n" +
                "            </p>\n" +
                "            \n" +
                "            <p>此链接有效期为7天，请及时处理。</p>\n" +
                "        </div>\n" +
                "        <div class=\"footer\">\n" +
                "            <p>此邮件由系统自动发送，请勿回复。</p>\n" +
                "            <p>© 2026 世界企业大学</p>\n" +
                "        </div>\n" +
                "    </div>\n" +
                "</body>\n" +
                "</html>";
    }

    /**
     * 构建匹配通知邮件文本内容
     */
    private String buildMatchNotificationEmailText(
            TeacherInfo teacherInfo,
            EnterpriseApplication enterpriseApplication,
            Long matchId,
            String matchReason,
            String agreeToken,
            String rejectToken) {
        String teacherName = teacherInfo.getFullName() != null ? teacherInfo.getFullName() : "老师";
        String companyName = enterpriseApplication.getCompanyName() != null 
                ? enterpriseApplication.getCompanyName() : "未知企业";
        String courseField = enterpriseApplication.getCourseField() != null 
                ? enterpriseApplication.getCourseField() : "未指定";
        String companyIntro = enterpriseApplication.getCompanyIntro() != null 
                ? enterpriseApplication.getCompanyIntro() : "暂无简介";
        String reason = matchReason != null && !matchReason.trim().isEmpty() 
                ? matchReason : "系统推荐匹配";

        // 构建链接（直接指向后端API，点击即可调用接口）
        // 生产环境：https://api.wcu.corporate-advisory.cn/api
        // 开发环境：http://localhost:8082/api
        String baseUrl = "https://api.wcu.corporate-advisory.cn/api";
        String agreeUrl = baseUrl + "/teacher/match/" + matchId + "/agree?token=" + agreeToken;
        String rejectUrl = baseUrl + "/teacher/match/" + matchId + "/reject?token=" + rejectToken;

        return "尊敬的 " + teacherName + " 老师：\n\n" +
                "您好！\n\n" +
                "系统管理员为您匹配了新的企业合作机会：\n\n" +
                "企业名称：" + companyName + "\n" +
                "课程领域：" + courseField + "\n" +
                "企业简介：" + companyIntro + "\n\n" +
                "匹配说明：" + reason + "\n\n" +
                "请您在收到邮件后及时确认是否同意此次匹配：\n\n" +
                "同意匹配：" + agreeUrl + "\n" +
                "拒绝匹配：" + rejectUrl + "\n\n" +
                "此链接有效期为7天，请及时处理。\n\n" +
                "此邮件由系统自动发送，请勿回复。\n" +
                "© 2026 世界企业大学";
    }
}
