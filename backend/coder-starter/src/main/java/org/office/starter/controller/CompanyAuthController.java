package org.office.starter.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.office.starter.common.ApiResponse;
import org.office.starter.dto.CompanyAuthResponse;
import org.office.starter.dto.CompanyCodeLoginRequest;
import org.office.starter.dto.CompanyLoginRequest;
import org.office.starter.dto.CompanyRegisterRequest;
import org.office.starter.dto.CompanyResetPasswordRequest;
import org.office.starter.service.CompanyAuthService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/auth/company")
public class CompanyAuthController {

    private final CompanyAuthService companyAuthService;

    public CompanyAuthController(CompanyAuthService companyAuthService) {
        this.companyAuthService = companyAuthService;
    }

    @PostMapping("/register")
    public ApiResponse<Void> register(@Valid @RequestBody CompanyRegisterRequest request) {
        try {
            companyAuthService.register(request);
            return ApiResponse.success();
        } catch (ResponseStatusException ex) {
            return ApiResponse.error(ex.getStatusCode().value(), ex.getReason());
        } catch (Exception ex) {
            return ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "注册失败: " + ex.getMessage());
        }
    }

    @PostMapping("/login")
    public ApiResponse<CompanyAuthResponse> login(@RequestBody CompanyLoginRequest request) {
        try {
            return ApiResponse.success(companyAuthService.login(request));
        } catch (ResponseStatusException ex) {
            return ApiResponse.error(ex.getStatusCode().value(), ex.getReason());
        } catch (Exception ex) {
            return ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "登录失败: " + ex.getMessage());
        }
    }

    @PostMapping("/code-login")
    public ApiResponse<CompanyAuthResponse> codeLogin(@Valid @RequestBody CompanyCodeLoginRequest request) {
        try {
            return ApiResponse.success(companyAuthService.codeLogin(request));
        } catch (ResponseStatusException ex) {
            return ApiResponse.error(ex.getStatusCode().value(), ex.getReason());
        } catch (Exception ex) {
            return ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "验证码登录失败: " + ex.getMessage());
        }
    }

    @PostMapping("/reset-password")
    public ApiResponse<Void> resetPassword(@Valid @RequestBody CompanyResetPasswordRequest request) {
        try {
            companyAuthService.resetPassword(request);
            return ApiResponse.success();
        } catch (ResponseStatusException ex) {
            return ApiResponse.error(ex.getStatusCode().value(), ex.getReason());
        } catch (Exception ex) {
            return ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "重置密码失败: " + ex.getMessage());
        }
    }

    @GetMapping("/current-user")
    public ApiResponse<CompanyAuthResponse> currentUser(HttpServletRequest request) {
        try {
            return ApiResponse.success(companyAuthService.getCurrentUser(extractToken(request)));
        } catch (ResponseStatusException ex) {
            return ApiResponse.error(ex.getStatusCode().value(), ex.getReason());
        } catch (Exception ex) {
            return ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "获取当前用户失败: " + ex.getMessage());
        }
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout(HttpServletRequest request) {
        try {
            companyAuthService.logout(extractToken(request));
            return ApiResponse.success();
        } catch (ResponseStatusException ex) {
            return ApiResponse.error(ex.getStatusCode().value(), ex.getReason());
        } catch (Exception ex) {
            return ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "退出登录失败: " + ex.getMessage());
        }
    }

    private String extractToken(HttpServletRequest request) {
        String authorization = request.getHeader("Authorization");
        if (authorization != null && authorization.startsWith("Bearer ")) {
            return authorization.substring(7);
        }
        String token = request.getParameter("token");
        if (token != null && !token.trim().isEmpty()) {
            return token.trim();
        }
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "未登录");
    }
}
