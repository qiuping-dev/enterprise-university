package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.dto.AiPlusLoginRequest;
import org.office.starter.dto.AiPlusLoginResponse;
import org.office.starter.service.SystemTokenService;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

/**
 * WCU相关控制器
 */
@RestController
@RequestMapping("/v1/wcu")
public class WcuController {
    
    private final SystemTokenService systemTokenService;
    
    public WcuController(SystemTokenService systemTokenService) {
        this.systemTokenService = systemTokenService;
    }
    
    /**
     * AiPlus登录接口
     * 接收AiPlus token，获取用户信息，生成系统token
     * 
     * @param request 登录请求，包含ai_plus_token
     * @return 登录响应，包含系统login_token和用户信息
     */
    @PostMapping("/ai-plus-login")
    public ApiResponse<AiPlusLoginResponse> aiPlusLogin(@RequestBody AiPlusLoginRequest request) {
        try {
            if (!StringUtils.hasText(request.getAi_plus_token())) {
                return ApiResponse.error(400, "ai_plus_token不能为空");
            }

            AiPlusLoginResponse response = systemTokenService.loginWithAiPlusCallback(
                    "user",
                    request.getAi_plus_token(),
                    null,
                    parseJwtExpireAt(request.getAi_plus_token()),
                    null
            );
            return ApiResponse.success(response);
        } catch (Exception e) {
            return ApiResponse.error(500, "登录失败: " + e.getMessage());
        }
    }

    private LocalDateTime parseJwtExpireAt(String token) {
        try {
            String[] parts = token.split("\\.");
            if (parts.length != 3) {
                return null;
            }
            byte[] decodedBytes = java.util.Base64.getUrlDecoder().decode(parts[1]);
            com.fasterxml.jackson.databind.JsonNode payload =
                    new com.fasterxml.jackson.databind.ObjectMapper().readTree(new String(decodedBytes));
            if (payload.has("exp")) {
                return LocalDateTime.ofInstant(
                        java.time.Instant.ofEpochSecond(payload.get("exp").asLong()),
                        java.time.ZoneId.systemDefault()
                );
            }
        } catch (Exception ignored) {
            return null;
        }
        return null;
    }
}

