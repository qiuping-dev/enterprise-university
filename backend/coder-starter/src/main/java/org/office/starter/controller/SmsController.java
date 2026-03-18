package org.office.starter.controller;

import jakarta.validation.Valid;
import org.office.starter.common.ApiResponse;
import org.office.starter.dto.SendCodeRequest;
import org.office.starter.dto.VerifyCodeRequest;
import org.office.starter.service.SmsService;
import org.office.starter.service.VoiceService;
import org.springframework.web.bind.annotation.*;

/**
 * 短信和语音验证码控制器
 */
@RestController
@RequestMapping("/sms")
public class SmsController {

    private final SmsService smsService;
    private final VoiceService voiceService;

    public SmsController(SmsService smsService, VoiceService voiceService) {
        this.smsService = smsService;
        this.voiceService = voiceService;
    }

    /**
     * 发送验证码（支持短信和语音两种方式）
     *
     * @param request 发送验证码请求
     * @return 响应结果
     */
    @PostMapping("/sendCode")
    public ApiResponse<Void> sendCode(@Valid @RequestBody SendCodeRequest request) {
        String type = request.getType();
        if (type == null || type.isEmpty()) {
            type = "sms"; // 默认使用短信
        }

        if ("voice".equalsIgnoreCase(type)) {
            // 发送语音验证码
            voiceService.sendCode(request.getCountryCode(), request.getPhone());
        } else {
            // 发送短信验证码（默认）
            smsService.sendCode(request.getCountryCode(), request.getPhone());
        }
        return ApiResponse.success();
    }

    /**
     * 校验验证码（统一验证短信和语音验证码）
     *
     * @param request 校验验证码请求
     * @return 响应结果
     */
    @PostMapping("/verifyCode")
    public ApiResponse<Void> verifyCode(@Valid @RequestBody VerifyCodeRequest request) {
        // 先尝试验证短信验证码
        try {
            smsService.verifyCode(request.getCountryCode(), request.getPhone(), request.getCode());
            return ApiResponse.success();
        } catch (Exception e) {
            // 如果短信验证码验证失败，尝试验证语音验证码
            voiceService.verifyCode(request.getCountryCode(), request.getPhone(), request.getCode());
            return ApiResponse.success();
        }
    }
}

