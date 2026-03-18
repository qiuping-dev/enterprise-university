package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.service.EmailCodeService;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * 邮箱验证码控制器
 */
@RestController
@RequestMapping("/email")
public class EmailCodeController {

    private final EmailCodeService emailCodeService;

    public EmailCodeController(EmailCodeService emailCodeService) {
        this.emailCodeService = emailCodeService;
    }

    /**
     * 发送邮箱验证码
     */
    @PostMapping("/sendCode")
    public ApiResponse<Void> sendCode(@RequestParam("email") String email) {
        if (!StringUtils.hasText(email)) {
            return ApiResponse.error(400, "邮箱不能为空");
        }
        emailCodeService.sendCode(email);
        return ApiResponse.success();
    }

    /**
     * 校验邮箱验证码
     */
    @PostMapping("/verifyCode")
    public ApiResponse<Void> verifyCode(@RequestParam("email") String email,
                                        @RequestParam("code") String code) {
        if (!StringUtils.hasText(email)) {
            return ApiResponse.error(400, "邮箱不能为空");
        }
        if (!StringUtils.hasText(code)) {
            return ApiResponse.error(400, "验证码不能为空");
        }
        emailCodeService.verifyCode(email, code);
        return ApiResponse.success();
    }
}
