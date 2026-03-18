package org.office.starter.service.impl;

import com.aliyuncs.DefaultAcsClient;
import com.aliyuncs.IAcsClient;
import com.aliyuncs.dm.model.v20151123.SingleSendMailRequest;
import com.aliyuncs.dm.model.v20151123.SingleSendMailResponse;
import com.aliyuncs.profile.DefaultProfile;
import org.office.starter.config.EmailConfig;
import org.office.starter.entity.EmailCode;
import org.office.starter.repository.EmailCodeRepository;
import org.office.starter.service.EmailCodeService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Random;
import java.util.regex.Pattern;

/**
 * 邮箱验证码服务实现（使用阿里云邮件推送SDK）
 */
@Service
public class EmailCodeServiceImpl implements EmailCodeService {

    private static final Logger logger = LoggerFactory.getLogger(EmailCodeServiceImpl.class);
    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private static final int VERIFY_CODE_MIN = 100000;
    private static final int VERIFY_CODE_MAX = 999999;
    private static final int CODE_EXPIRE_MINUTES = 10;
    private static final int SEND_TIME_LIMIT_SECONDS = 60;
    private static final int DAILY_SEND_LIMIT = 20;

    private final EmailCodeRepository emailCodeRepository;
    private final EmailConfig emailConfig;

    public EmailCodeServiceImpl(EmailCodeRepository emailCodeRepository, EmailConfig emailConfig) {
        this.emailCodeRepository = emailCodeRepository;
        this.emailConfig = emailConfig;
    }

    @Override
    public void sendCode(String email) {
        String normalizedEmail = normalizeEmail(email);
        validateEmail(normalizedEmail);
        checkDailySendLimit(normalizedEmail);
        checkSendInterval(normalizedEmail);

        String code = String.valueOf(generateVerifyCode());
        sendVerificationEmail(normalizedEmail, code);

        long expireTime = System.currentTimeMillis() / 1000 + CODE_EXPIRE_MINUTES * 60L;
        emailCodeRepository.save(new EmailCode(normalizedEmail, code, expireTime));
    }

    @Override
    public void verifyCode(String email, String code) {
        String normalizedEmail = normalizeEmail(email);
        if (code == null || code.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "邮箱验证码不能为空");
        }

        long currentTime = System.currentTimeMillis() / 1000;
        EmailCode emailCode = emailCodeRepository
                .findByEmailAndCodeAndStatusAndExpireTimeGreaterThan(normalizedEmail, code.trim(), 0, currentTime)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "邮箱验证码错误"));

        emailCode.setStatus(1);
        emailCodeRepository.save(emailCode);
    }

    private void checkDailySendLimit(String email) {
        long count = emailCodeRepository.countByEmailAndCreatedAtToday(email);
        if (count >= DAILY_SEND_LIMIT) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "邮箱验证码发送过于频繁，请明天再试");
        }
    }

    private void checkSendInterval(String email) {
        LocalDateTime afterTime = LocalDateTime.now().minusSeconds(SEND_TIME_LIMIT_SECONDS);
        emailCodeRepository.findFirstByEmailAndStatusAndCreatedAtAfterOrderByCreatedAtDesc(email, 0, afterTime)
                .ifPresent(item -> {
                    throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "请在60秒后再发送邮箱验证码");
                });
    }

    /**
     * 通过阿里云邮件推送服务发送验证码邮件
     */
    private void sendVerificationEmail(String email, String code) {
        // 验证配置
        if (emailConfig.getAccessKeyId() == null || emailConfig.getAccessKeyId().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "邮件服务未配置AccessKeyId");
        }
        if (emailConfig.getAccessKeySecret() == null || emailConfig.getAccessKeySecret().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "邮件服务未配置AccessKeySecret");
        }
        if (emailConfig.getAccountName() == null || emailConfig.getAccountName().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "邮件服务未配置发信地址");
        }

        String subject = "企业注册邮箱验证码";
        String htmlBody = buildVerificationEmailHtml(code);

        try {
            // 创建阿里云客户端
            DefaultProfile profile = DefaultProfile.getProfile(
                    emailConfig.getRegion(),
                    emailConfig.getAccessKeyId(),
                    emailConfig.getAccessKeySecret()
            );
            IAcsClient client = new DefaultAcsClient(profile);

            // 创建邮件发送请求
            SingleSendMailRequest request = new SingleSendMailRequest();
            request.setAccountName(emailConfig.getAccountName());
            request.setFromAlias(emailConfig.getFromAlias());
            request.setAddressType(emailConfig.getAddressType());
            request.setReplyToAddress(emailConfig.getReplyToAddress());
            request.setToAddress(email);
            request.setSubject(subject);
            request.setHtmlBody(htmlBody);

            // 发送邮件
            SingleSendMailResponse response = client.getAcsResponse(request);
            logger.info("邮箱验证码发送成功: email={}, requestId={}", email, response.getRequestId());

        } catch (Exception e) {
            logger.error("邮箱验证码发送失败: email={}, error={}", email, e.getMessage(), e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "邮箱验证码发送失败: " + e.getMessage());
        }
    }

    private String buildVerificationEmailHtml(String code) {
        return "<!DOCTYPE html>\n" +
                "<html>\n" +
                "<head>\n" +
                "  <meta charset=\"UTF-8\">\n" +
                "  <style>\n" +
                "    body { font-family: Arial, sans-serif; color: #333; }\n" +
                "    .container { max-width: 600px; margin: 0 auto; padding: 24px; }\n" +
                "    .code { font-size: 32px; font-weight: bold; color: #1677ff; letter-spacing: 6px; }\n" +
                "    .note { color: #666; font-size: 14px; }\n" +
                "  </style>\n" +
                "</head>\n" +
                "<body>\n" +
                "  <div class=\"container\">\n" +
                "    <h2>企业注册邮箱验证码</h2>\n" +
                "    <p>您好，您本次操作的邮箱验证码为：</p>\n" +
                "    <p class=\"code\">" + code + "</p>\n" +
                "    <p>验证码有效期为 " + CODE_EXPIRE_MINUTES + " 分钟，请勿泄露给他人。</p>\n" +
                "    <p class=\"note\">此邮件由系统自动发送，请勿回复。</p>\n" +
                "  </div>\n" +
                "</body>\n" +
                "</html>";
    }

    private void validateEmail(String email) {
        if (email == null || email.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "邮箱不能为空");
        }
        if (!EMAIL_PATTERN.matcher(email).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "邮箱格式不正确");
        }
    }

    private String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase();
    }

    private int generateVerifyCode() {
        Random random = new Random();
        return random.nextInt(VERIFY_CODE_MAX - VERIFY_CODE_MIN + 1) + VERIFY_CODE_MIN;
    }
}
