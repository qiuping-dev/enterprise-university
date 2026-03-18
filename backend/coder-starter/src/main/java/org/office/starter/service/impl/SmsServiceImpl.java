package org.office.starter.service.impl;

import com.aliyun.dysmsapi20170525.Client;
import com.aliyun.dysmsapi20170525.models.SendSmsRequest;
import com.aliyun.dysmsapi20170525.models.SendSmsResponse;
import com.aliyun.teaopenapi.models.Config;
import com.aliyun.teautil.models.RuntimeOptions;
import org.office.starter.config.SmsConfig;
import org.office.starter.entity.SmsCode;
import org.office.starter.repository.SmsCodeRepository;
import org.office.starter.service.SmsService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Random;

/**
 * 短信服务实现类
 */
@Service
public class SmsServiceImpl implements SmsService {

    private static final int VERIFY_CODE_MIN = 100000;
    private static final int VERIFY_CODE_MAX = 999999;
    private static final int CODE_EXPIRE_MINUTES = 10;

    private final SmsCodeRepository smsCodeRepository;
    private final SmsConfig smsConfig;

    public SmsServiceImpl(SmsCodeRepository smsCodeRepository, SmsConfig smsConfig) {
        this.smsCodeRepository = smsCodeRepository;
        this.smsConfig = smsConfig;
    }

    @Override
    public void sendCode(String countryCode, String phone) {
        try {
            // 规范化国家代码（确保以+开头）
            String normalizedCountryCode = normalizeCountryCode(countryCode);
            
            // 检查发送限制
            checkSendSmsLimit(normalizedCountryCode, phone);
            checkSendEmailMinLimit(normalizedCountryCode, phone);

            // 生成验证码
            int code = generateVerifyCode();

            // 组合完整的手机号（国家代码+手机号）
            String fullPhoneNumber = combinePhoneNumber(normalizedCountryCode, phone);

            // 调用阿里云短信服务
            sendSmsViaAliyun(fullPhoneNumber, String.valueOf(code));

            // 保存验证码到数据库（分别存储国家代码和手机号）
            long expireTime = System.currentTimeMillis() / 1000 + CODE_EXPIRE_MINUTES * 60;
            SmsCode smsCode = new SmsCode(normalizedCountryCode, phone, String.valueOf(code), expireTime);
            smsCodeRepository.save(smsCode);

        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "短信发送失败: " + e.getMessage());
        }
    }

    @Override
    public void verifyCode(String countryCode, String phone, String code) {
        // 规范化国家代码
        String normalizedCountryCode = normalizeCountryCode(countryCode);
        
        long currentTime = System.currentTimeMillis() / 1000;
        SmsCode smsCode = smsCodeRepository
                .findByCountryCodeAndPhoneAndCodeAndStatusAndExpireTimeGreaterThan(
                        normalizedCountryCode, phone, code, 0, currentTime)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "短信验证码错误"));

        // 标记验证码为已使用
        smsCode.setStatus(1);
        smsCodeRepository.save(smsCode);
    }

    /**
     * 检查发送短信频次限制（每天最多发送次数）
     */
    private void checkSendSmsLimit(String countryCode, String phone) {
        long count = smsCodeRepository.countByCountryCodeAndPhoneAndCreatedAtToday(countryCode, phone);
        if (count >= smsConfig.getSceneSendLimit()) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "发送短信频次过高，请稍等");
        }
    }

    /**
     * 检查发送短信时间限制（60秒内不能重复发送）
     */
    private void checkSendEmailMinLimit(String countryCode, String phone) {
        LocalDateTime limitTime = LocalDateTime.now().minusSeconds(smsConfig.getSendTimeLimit());
        smsCodeRepository.findFirstByCountryCodeAndPhoneAndStatusAndCreatedAtAfterOrderByCreatedAtDesc(
                        countryCode, phone, 0, limitTime)
                .ifPresent(smsCode -> {
                    throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "请在60秒后再发送短信");
                });
    }

    /**
     * 规范化国家代码（确保以+开头）
     */
    private String normalizeCountryCode(String countryCode) {
        if (countryCode == null || countryCode.isEmpty()) {
            return "+86";
        }
        // 如果已经以+开头，直接返回；否则添加+
        return countryCode.startsWith("+") ? countryCode : "+" + countryCode;
    }

    /**
     * 组合完整的手机号（国家代码+手机号）
     * 注意：阿里云短信服务需要完整的国际格式手机号
     */
    private String combinePhoneNumber(String countryCode, String phone) {
        // 移除国家代码中的+号（阿里云API不需要+号）
        String codeWithoutPlus = countryCode.startsWith("+") ? countryCode.substring(1) : countryCode;
        return codeWithoutPlus + phone;
    }

    /**
     * 生成6位随机验证码
     */
    private int generateVerifyCode() {
        Random random = new Random();
        return random.nextInt(VERIFY_CODE_MAX - VERIFY_CODE_MIN + 1) + VERIFY_CODE_MIN;
    }

    /**
     * 通过阿里云发送短信
     */
    private void sendSmsViaAliyun(String phone, String code) throws Exception {
        Config config = new Config()
                .setAccessKeyId(smsConfig.getAccessKeyId())
                .setAccessKeySecret(smsConfig.getAccessKeySecret());
        config.endpoint = "dysmsapi.aliyuncs.com";

        Client client = new Client(config);
        SendSmsRequest sendSmsRequest = new SendSmsRequest()
                .setPhoneNumbers(phone)
                .setSignName(smsConfig.getSignName())
                .setTemplateCode(smsConfig.getTemplateCode())
                .setTemplateParam("{\"code\":\"" + code + "\"}");

        RuntimeOptions runtime = new RuntimeOptions();
        SendSmsResponse response = client.sendSmsWithOptions(sendSmsRequest, runtime);
        
        if (response == null || response.getBody() == null || !"OK".equals(response.getBody().getCode())) {
            String errorMsg = response != null && response.getBody() != null 
                    ? response.getBody().getMessage() 
                    : "未知错误";
            throw new Exception("短信发送失败: " + errorMsg);
        }
    }
}

