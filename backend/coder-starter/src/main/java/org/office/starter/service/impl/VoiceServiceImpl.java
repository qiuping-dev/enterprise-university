package org.office.starter.service.impl;

import com.aliyun.dyvmsapi20170525.Client;
import com.aliyun.dyvmsapi20170525.models.SingleCallByTtsRequest;
import com.aliyun.dyvmsapi20170525.models.SingleCallByTtsResponse;
import com.aliyun.teaopenapi.models.Config;
import com.aliyun.teautil.models.RuntimeOptions;
import jakarta.annotation.PostConstruct;
import org.office.starter.config.VoiceConfig;
import org.office.starter.entity.VoiceCode;
import org.office.starter.repository.VoiceCodeRepository;
import org.office.starter.service.VoiceService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.time.LocalDateTime;

/**
 * 语音验证码服务实现类
 */
@Service
public class VoiceServiceImpl implements VoiceService {

    private static final Logger logger = LoggerFactory.getLogger(VoiceServiceImpl.class);

    private final VoiceCodeRepository voiceCodeRepository;
    private final VoiceConfig voiceConfig;
    private Client client;

    public VoiceServiceImpl(VoiceCodeRepository voiceCodeRepository, VoiceConfig voiceConfig) {
        this.voiceCodeRepository = voiceCodeRepository;
        this.voiceConfig = voiceConfig;
    }

    @PostConstruct
    public void init() throws Exception {
        Config config = new Config()
                .setAccessKeyId(voiceConfig.getAccessKeyId())
                .setAccessKeySecret(voiceConfig.getAccessKeySecret());
        config.endpoint = voiceConfig.getEndpoint();

        this.client = new Client(config);
        logger.info("阿里云语音验证码客户端初始化完成");
    }

    @Override
    public void sendCode(String countryCode, String phone) {
        try {
            // 规范化国家代码（确保以+开头）
            String normalizedCountryCode = normalizeCountryCode(countryCode);

            // 检查发送限制
            checkSendVoiceLimit(normalizedCountryCode, phone);
            checkSendIntervalLimit(normalizedCountryCode, phone);

            // 生成验证码
            String code = generateVerifyCode(voiceConfig.getCodeLength());

            // 组合完整的手机号（国家代码+手机号）
            String fullPhoneNumber = combinePhoneNumber(normalizedCountryCode, phone);

            // 调用阿里云语音服务
            String callId = sendVoiceCall(fullPhoneNumber, code);

            // 保存验证码到数据库（分别存储国家代码和手机号）
            long expireTime = System.currentTimeMillis() / 1000 + voiceConfig.getCodeExpireSeconds();
            VoiceCode voiceCode = new VoiceCode(normalizedCountryCode, phone, code, callId, expireTime);
            voiceCodeRepository.save(voiceCode);

            logger.info("语音验证码发送成功: phone={}, callId={}", fullPhoneNumber, callId);

        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            logger.error("语音验证码发送失败: phone={}, error={}", phone, e.getMessage(), e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "语音验证码发送失败: " + e.getMessage());
        }
    }

    @Override
    public void verifyCode(String countryCode, String phone, String code) {
        // 规范化国家代码
        String normalizedCountryCode = normalizeCountryCode(countryCode);

        long currentTime = System.currentTimeMillis() / 1000;
        VoiceCode voiceCode = voiceCodeRepository
                .findByCountryCodeAndPhoneAndCodeAndStatusAndExpireTimeGreaterThan(
                        normalizedCountryCode, phone, code, 0, currentTime)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "语音验证码错误"));

        // 标记验证码为已使用
        voiceCode.setStatus(1);
        voiceCodeRepository.save(voiceCode);
    }

    /**
     * 检查发送语音验证码频次限制（每天最多发送次数）
     */
    private void checkSendVoiceLimit(String countryCode, String phone) {
        long count = voiceCodeRepository.countByCountryCodeAndPhoneAndCreatedAtToday(countryCode, phone);
        if (count >= voiceConfig.getDailySendLimit()) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "发送语音验证码频次过高，请稍等");
        }
    }

    /**
     * 检查发送语音验证码时间限制（60秒内不能重复发送）
     */
    private void checkSendIntervalLimit(String countryCode, String phone) {
        LocalDateTime limitTime = LocalDateTime.now().minusSeconds(voiceConfig.getSendIntervalSeconds());
        voiceCodeRepository.findFirstByCountryCodeAndPhoneAndStatusAndCreatedAtAfterOrderByCreatedAtDesc(
                        countryCode, phone, 0, limitTime)
                .ifPresent(voiceCode -> {
                    throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "请在" + voiceConfig.getSendIntervalSeconds() + "秒后再发送语音验证码");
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
     * 注意：阿里云语音服务需要完整的国际格式手机号
     */
    private String combinePhoneNumber(String countryCode, String phone) {
        // 移除国家代码中的+号（阿里云API不需要+号）
        String codeWithoutPlus = countryCode.startsWith("+") ? countryCode.substring(1) : countryCode;
        return codeWithoutPlus + phone;
    }

    /**
     * 生成指定长度的随机验证码
     */
    private String generateVerifyCode(int length) {
        SecureRandom random = new SecureRandom();
        StringBuilder code = new StringBuilder();
        for (int i = 0; i < length; i++) {
            code.append(random.nextInt(10));
        }
        return code.toString();
    }

    /**
     * 通过阿里云发送语音验证码
     */
    private String sendVoiceCall(String phone, String code) throws Exception {
        if (voiceConfig.getTtsCode() == null || voiceConfig.getTtsCode().trim().isEmpty()) {
            throw new Exception("TTS模板代码未配置，请在 application.yml 的 voice.tts-code 中填写审核通过的模板ID");
        }

        // 构建TTS模板参数（JSON格式），变量名与阿里云控制台模板内容中的变量名保持一致
        String paramKey = voiceConfig.getTtsParamKey();
        String ttsParam = "{\"" + paramKey + "\":\"" + code + "\"}";

        logger.info("发起语音验证码通话: phone={}, ttsCode={}, ttsParam={}", phone, voiceConfig.getTtsCode(), ttsParam);

        SingleCallByTtsRequest request = new SingleCallByTtsRequest()
                .setCalledNumber(phone)
                .setTtsCode(voiceConfig.getTtsCode())
                .setTtsParam(ttsParam)
                .setPlayTimes(voiceConfig.getPlayTimes())
                .setVolume(voiceConfig.getVolume())
                .setSpeed(voiceConfig.getSpeed());

        // 如果配置了被叫显号，则设置（专属模式）；国内部分号码段可能要求配置
        if (voiceConfig.getCalledShowNumber() != null && !voiceConfig.getCalledShowNumber().trim().isEmpty()) {
            request.setCalledShowNumber(voiceConfig.getCalledShowNumber());
        }

        RuntimeOptions runtime = new RuntimeOptions();
        SingleCallByTtsResponse response = client.singleCallByTtsWithOptions(request, runtime);

        String respCode = response.getBody().getCode();
        String respMsg  = response.getBody().getMessage();
        String requestId = response.getBody().getRequestId();

        logger.info("阿里云语音API响应: phone={}, code={}, message={}, requestId={}, callId={}",
                phone, respCode, respMsg, requestId, response.getBody().getCallId());

        if ("OK".equals(respCode)) {
            return response.getBody().getCallId();
        } else {
            // 细化错误提示，帮助快速定位问题
            String tip = buildErrorTip(respCode);
            throw new Exception("语音验证码发送失败 [" + respCode + "]: " + respMsg + tip);
        }
    }

    /**
     * 根据阿里云错误码生成排查提示
     */
    private String buildErrorTip(String code) {
        if (code == null) return "";
        switch (code) {
            case "IS_INVALID":
                return " → 模板不合法：请检查阿里云控制台模板状态，并确认 voice.tts-param-key 与模板内容中的变量名一致";
            case "ACCOUNT_NOT_EXISTS":
                return " → AccessKey 对应账号不存在或无权限";
            case "MOBILE_NUMBER_ILLEGAL":
                return " → 手机号格式不正确";
            case "INVALID_PARAMETERS":
                return " → 请求参数错误，请检查 ttsParam 格式是否为合法JSON";
            case "OUT_OF_SERVICE":
                return " → 服务暂停，请检查阿里云账号余额";
            default:
                return "";
        }
    }
}
