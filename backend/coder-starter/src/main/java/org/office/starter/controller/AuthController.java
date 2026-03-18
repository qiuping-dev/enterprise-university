package org.office.starter.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.office.starter.common.ApiResponse;
import org.office.starter.config.AiPlusConfig;
import org.office.starter.dto.AdminLoginRequest;
import org.office.starter.dto.AdminLoginResponse;
import org.office.starter.dto.AiPlusEnterpriseInfo;
import org.office.starter.dto.AiPlusLoginResponse;
import org.office.starter.dto.AiPlusLogoutContext;
import org.office.starter.dto.AiPlusTokenBundle;
import org.office.starter.dto.CurrentUserResponse;
import org.office.starter.dto.TeacherLoginRequest;
import org.office.starter.dto.TeacherLoginResponse;
import org.office.starter.entity.User;
import org.office.starter.entity.UserToken;
import org.office.starter.repository.UserRepository;
import org.office.starter.service.AiPlusOAuthStateService;
import org.office.starter.service.AiPlusService;
import org.office.starter.service.CompanyAuthService;
import org.office.starter.service.SystemTokenService;
import org.office.starter.service.TeacherService;
import org.office.starter.service.UserTokenLogService;
import org.office.starter.service.UserTokenService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.transaction.TransactionSystemException;
import org.springframework.transaction.UnexpectedRollbackException;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Base64;
import java.util.List;

/**
 * 统一认证控制器。
 */
@RestController
@RequestMapping("/auth")
public class AuthController {

    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);

    private final UserTokenService tokenService;
    private final AiPlusConfig aiPlusConfig;
    private final AiPlusService aiPlusService;
    private final AiPlusOAuthStateService aiPlusOAuthStateService;
    private final SystemTokenService systemTokenService;
    private final TeacherService teacherService;
    private final UserRepository userRepository;
    private final UserTokenLogService userTokenLogService;
    private final CompanyAuthService companyAuthService;

    public AuthController(UserTokenService tokenService,
                          AiPlusConfig aiPlusConfig,
                          AiPlusService aiPlusService,
                          AiPlusOAuthStateService aiPlusOAuthStateService,
                          SystemTokenService systemTokenService,
                          TeacherService teacherService,
                          UserRepository userRepository,
                          UserTokenLogService userTokenLogService,
                          CompanyAuthService companyAuthService) {
        this.tokenService = tokenService;
        this.aiPlusConfig = aiPlusConfig;
        this.aiPlusService = aiPlusService;
        this.aiPlusOAuthStateService = aiPlusOAuthStateService;
        this.systemTokenService = systemTokenService;
        this.teacherService = teacherService;
        this.userRepository = userRepository;
        this.userTokenLogService = userTokenLogService;
        this.companyAuthService = companyAuthService;
    }

    @GetMapping("/callback")
    public void callback(@RequestParam(value = "app", required = false) String app,
                         HttpServletRequest request,
                         HttpServletResponse response) throws IOException {
        String state = request.getParameter("state");
        String code = request.getParameter("code");
        String accessToken = firstNonBlank(request.getParameter("access_token"), request.getParameter("token"));
        String refreshToken = request.getParameter("refresh_token");

        logger.info("[callback] 收到回调 state={} code存在={} accessToken存在={}",
                state, StringUtils.hasText(code), StringUtils.hasText(accessToken));

        AiPlusOAuthStateService.LoginState loginState = aiPlusOAuthStateService.consume(state);
        String normalizedApp = loginState != null ? loginState.app() : aiPlusConfig.normalizeApp(app);
        String redirectUrl = loginState != null
                ? loginState.redirectUrl()
                : resolveRedirectUrl(request, normalizedApp);

        logger.info("[callback] loginState={} normalizedApp={} redirectUrl={}",
                loginState != null ? "已找到" : "未找到(将用默认地址)",
                normalizedApp, redirectUrl);

        if (!StringUtils.hasText(code) && !StringUtils.hasText(accessToken)) {
            logger.warn("[callback] 缺少授权码，重定向到错误页 redirectUrl={}", redirectUrl);
            redirectToAppWithError(response, normalizedApp, redirectUrl, "缺少 AiPlus 授权码或 access token");
            return;
        }

        try {
            if (StringUtils.hasText(code)) {
                if (loginState == null) {
                    logger.warn("[callback] loginState 为空且有 code，登录状态已过期 redirectUrl={}", redirectUrl);
                    redirectToAppWithError(response, normalizedApp, redirectUrl, "登录状态已过期，请重新发起登录");
                    return;
                }
                AiPlusTokenBundle tokenBundle = aiPlusService.exchangeAuthorizationCode(
                        code,
                        aiPlusConfig.getPersonal().getCallbackUrl(),
                        loginState.codeVerifier()
                );
                accessToken = tokenBundle.getAccessToken();
                refreshToken = tokenBundle.getRefreshToken();
                logger.info("[callback] code exchange 成功，accessToken 长度={}", accessToken != null ? accessToken.length() : 0);
            }

            LocalDateTime accessExpireAt = resolveExpireAt(
                    request.getParameter("access_token_expire_at"),
                    request.getParameter("access_token_expires_at"),
                    request.getParameter("expires_at"),
                    accessToken
            );
            if (loginState != null && StringUtils.hasText(code)) {
                accessExpireAt = parseJwtExpireAt(accessToken);
            }
            LocalDateTime refreshExpireAt = resolveExpireAt(
                    request.getParameter("refresh_token_expire_at"),
                    request.getParameter("refresh_token_expires_at"),
                    null,
                    refreshToken
            );
            if (loginState != null && StringUtils.hasText(code)) {
                refreshExpireAt = parseJwtExpireAt(refreshToken);
            }
            AiPlusLoginResponse loginResponse = systemTokenService.loginWithAiPlusCallback(
                    normalizedApp,
                    accessToken,
                    refreshToken,
                    accessExpireAt,
                    refreshExpireAt
            );
            UserToken userToken = tokenService.getTokenInfo(loginResponse.getLogin_token());
            if (userToken != null) {
                try {
                    userTokenLogService.logToken(userToken);
                } catch (Exception ex) {
                    logger.warn("记录个人登录日志失败: {}", ex.getMessage());
                }
            }
            response.sendRedirect(appendQueryParam(redirectUrl, "token", loginResponse.getLogin_token()));
            logger.info("[callback] 登录成功，重定向到 {}", redirectUrl);
        } catch (Exception ex) {
            logger.error("个人侧登录回调失败: {}", ex.getMessage(), ex);
            redirectToAppWithError(response, normalizedApp, redirectUrl, ex.getMessage());
        }
    }

    @GetMapping("/logout")
    public void logout(@RequestParam(value = "app", required = false) String app,
                       @RequestParam(value = "redirect_url", required = false) String redirectUrl,
                       HttpServletRequest request,
                       HttpServletResponse response) throws IOException {
        String normalizedApp = aiPlusConfig.normalizeApp(app);
        String finalRedirectUrl = resolveRedirectUrl(redirectUrl, normalizedApp, isLocalRequest(request), isDevRequest(request));
        UserToken userToken = findUserToken(request);
        AiPlusLogoutContext logoutContext = buildLogoutContext(userToken, normalizedApp, finalRedirectUrl);
        if (userToken != null) {
            try {
                userTokenLogService.logToken(userToken);
            } catch (Exception ex) {
                logger.warn("记录登出日志失败: {}", ex.getMessage());
            }
            systemTokenService.logoutUserToken(userToken);
        }
        request.getSession().invalidate();

        if (isAsyncRequest(request)) {
            response.setStatus(HttpServletResponse.SC_OK);
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write(new com.fasterxml.jackson.databind.ObjectMapper()
                    .writeValueAsString(ApiResponse.success(logoutContext)));
            return;
        }
        response.sendRedirect(resolveLoginUrl(normalizedApp, finalRedirectUrl));
    }

    @GetMapping("/logout-callback")
    public void logoutCallback(@RequestParam(value = "app", required = false) String app,
                               @RequestParam(value = "redirect_url", required = false) String redirectUrl,
                               HttpServletRequest request,
                               HttpServletResponse response) throws IOException {
        String normalizedApp = aiPlusConfig.normalizeApp(app);
        String finalRedirectUrl = resolveRedirectUrl(redirectUrl, normalizedApp, isLocalRequest(request), isDevRequest(request));
        UserToken userToken = findUserToken(request);
        if (userToken != null) {
            tokenService.invalidateToken(userToken.getToken());
        }
        request.getSession().invalidate();
        response.sendRedirect(appendQueryParam(finalRedirectUrl, "state", "logout"));
    }

    @GetMapping("/current-user")
    public ApiResponse<CurrentUserResponse> getCurrentUser(HttpServletRequest request) {
        String token = extractTokenFromHeader(request);
        if (!StringUtils.hasText(token)) {
            token = (String) request.getSession().getAttribute("token");
        }
        if (!StringUtils.hasText(token)) {
            return ApiResponse.error(401, "未登录");
        }

        UserToken userToken = tokenService.getTokenInfo(token);

        // 如果系统中找不到该 token，尝试将其作为 AiPlus access_token（JWT）直接兑换系统 token。
        // 适用场景：开发/调试时直接将 AiPlus access_token 拼接到 ?token= 参数传入前端。
        if (userToken == null && isAiPlusAccessToken(token)) {
            try {
                logger.info("[current-user] 系统 token 未找到，尝试将其作为 AiPlus access_token 兑换系统 token");
                LocalDateTime accessExpireAt = parseJwtExpireAt(token);
                AiPlusLoginResponse loginResponse = systemTokenService.loginWithAiPlusCallback(
                        "user", token, null, accessExpireAt, null);
                String newSystemToken = loginResponse.getLogin_token();
                UserToken exchanged = tokenService.getTokenInfo(newSystemToken);
                if (exchanged != null) {
                    token = newSystemToken;
                    userToken = exchanged;
                    logger.info("[current-user] AiPlus access_token 兑换成功，已生成系统 token");
                }
            } catch (Exception ex) {
                logger.warn("[current-user] AiPlus access_token 兑换失败: {}", ex.getMessage());
            }
        }

        if (userToken == null || !tokenService.validateToken(token)) {
            return ApiResponse.error(401, "Token已失效，请重新登录");
        }

        if ("enterprise".equalsIgnoreCase(userToken.getLoginType()) && "LOCAL".equalsIgnoreCase(userToken.getSource())) {
            return ApiResponse.error(401, "企业端请使用 /auth/company/current-user");
        }

        try {
            if ("AI_PLUS".equalsIgnoreCase(userToken.getSource()) || StringUtils.hasText(userToken.getAccessToken())) {
                try {
                    UserToken refreshed = systemTokenService.refreshUserTokenFromAiPlus(userToken);
                    if (refreshed != null) {
                        userToken = refreshed;
                    } else {
                        // refresh 返回 null 时保留原 token，避免因 AiPlus 不可达导致 401
                        logger.warn("AiPlus token 刷新返回 null，使用现有 token 继续");
                        tokenService.updateLastUsedTime(token);
                    }
                } catch (Exception refreshEx) {
                    // AiPlus token 刷新异常时保留原 token，避免循环跳转到正式环境
                    logger.warn("AiPlus token 刷新失败，使用现有 token 继续: {}", refreshEx.getMessage());
                    tokenService.updateLastUsedTime(token);
                }
            } else {
                tokenService.updateLastUsedTime(token);
            }

            try {
                systemTokenService.syncUser(
                        userToken.getUsername(),
                        userToken.getPhoneNumber(),
                        userToken.getEmail(),
                        userToken.getLoginType(),
                        userToken.getEnterpriseId()
                );
            } catch (Exception ex) {
                logger.warn("同步用户信息失败: {}", ex.getMessage());
            }

            ResolvedUser resolvedUser = resolveUser(userToken);
            try {
                userTokenLogService.logToken(userToken);
            } catch (Exception ex) {
                logger.warn("记录 token 使用日志失败: {}", ex.getMessage());
            }
            return ApiResponse.success(new CurrentUserResponse(token, userToken, resolvedUser.userType(), resolvedUser.userId()));
        } catch (Exception ex) {
            logger.error("获取当前用户失败: {}", ex.getMessage(), ex);
            return ApiResponse.error(401, "登录已过期，请重新登录");
        }
    }

    @GetMapping("/enterprise-info")
    public ApiResponse<AiPlusEnterpriseInfo> getEnterpriseInfo(HttpServletRequest request) {
        String token = extractTokenFromHeader(request);
        if (!StringUtils.hasText(token)) {
            token = request.getParameter("token");
        }
        if (!StringUtils.hasText(token)) {
            return ApiResponse.error(401, "未登录");
        }

        UserToken userToken = tokenService.getTokenInfo(token);
        if (userToken == null || !"LOCAL".equalsIgnoreCase(userToken.getSource())) {
            return ApiResponse.error(401, "企业信息仅支持企业本地认证链路");
        }
        try {
            return ApiResponse.success(companyAuthService.getEnterpriseInfoByToken(token));
        } catch (ResponseStatusException ex) {
            return ApiResponse.error(ex.getStatusCode().value(), ex.getReason());
        } catch (Exception ex) {
            return ApiResponse.error(500, "获取企业信息失败: " + ex.getMessage());
        }
    }

    @GetMapping("/login-url")
    public ApiResponse<String> getLoginUrl(@RequestParam(value = "app", required = false) String app,
                                           @RequestParam(value = "redirect_url", required = false) String redirectUrl,
                                           @RequestParam(value = "state", required = false) String state,
                                           HttpServletRequest request) {
        String normalizedApp = aiPlusConfig.normalizeApp(app);
        String finalRedirectUrl = resolveRedirectUrl(redirectUrl, normalizedApp, isLocalRequest(request), isDevRequest(request));
        return ApiResponse.success(resolveLoginUrl(normalizedApp, finalRedirectUrl));
    }

    @PostMapping("/admin/login")
    public ApiResponse<AdminLoginResponse> adminLogin(@RequestBody AdminLoginRequest request) {
        try {
            if (request == null || !StringUtils.hasText(request.getUsername()) || !StringUtils.hasText(request.getPassword())) {
                return ApiResponse.error(400, "用户名和密码不能为空");
            }
            AdminLoginResponse loginResponse = systemTokenService.loginWithAdminCredentials(request.getUsername().trim(), request.getPassword());
            UserToken userToken = tokenService.getTokenInfo(loginResponse.getLogin_token());
            if (userToken != null) {
                try {
                    userTokenLogService.logToken(userToken);
                } catch (Exception ex) {
                    logger.warn("记录管理员登录日志失败: {}", ex.getMessage());
                }
            }
            return ApiResponse.success(loginResponse);
        } catch (ResponseStatusException ex) {
            return ApiResponse.error(ex.getStatusCode().value(), ex.getReason());
        } catch (UnexpectedRollbackException | TransactionSystemException ex) {
            return ApiResponse.error(500, "登录失败: " + ex.getMessage());
        } catch (Exception ex) {
            return ApiResponse.error(500, "登录失败: " + ex.getMessage());
        }
    }

    @PostMapping("/register")
    public ApiResponse<Void> register(@Valid @RequestBody org.office.starter.dto.RegisterRequest request) {
        try {
            teacherService.register(request.getCountryCode(), request.getPhone(), request.getPassword());
            return ApiResponse.success();
        } catch (ResponseStatusException ex) {
            return ApiResponse.error(ex.getStatusCode().value(), ex.getReason());
        } catch (Exception ex) {
            return ApiResponse.error(500, "注册失败: " + ex.getMessage());
        }
    }

    @PostMapping("/teacher/login")
    public ApiResponse<TeacherLoginResponse> teacherLogin(@Valid @RequestBody TeacherLoginRequest request) {
        try {
            if (request == null || !StringUtils.hasText(request.getPhone()) || !StringUtils.hasText(request.getPassword())) {
                return ApiResponse.error(400, "手机号和密码不能为空");
            }
            TeacherLoginResponse loginResponse = systemTokenService.loginWithTeacherCredentials(request.getPhone().trim(), request.getPassword());
            UserToken userToken = tokenService.getTokenInfo(loginResponse.getLogin_token());
            if (userToken != null) {
                try {
                    userTokenLogService.logToken(userToken);
                } catch (Exception ex) {
                    logger.warn("记录教师登录日志失败: {}", ex.getMessage());
                }
            }
            return ApiResponse.success(loginResponse);
        } catch (ResponseStatusException ex) {
            return ApiResponse.error(ex.getStatusCode().value(), ex.getReason());
        } catch (Exception ex) {
            return ApiResponse.error(500, "登录失败: " + ex.getMessage());
        }
    }

    private ResolvedUser resolveUser(UserToken userToken) {
        String loginType = userToken.getLoginType();
        if ("admin".equalsIgnoreCase(loginType)) {
            return new ResolvedUser("admin", null);
        }
        if ("teacher".equalsIgnoreCase(loginType)) {
            List<User> users = userRepository.findByPhoneAndEmailAndEnterpriseId(userToken.getPhoneNumber(), userToken.getEmail(), userToken.getEnterpriseId());
            if (!users.isEmpty()) {
                return new ResolvedUser(users.get(0).getUserType(), users.get(0).getId());
            }
            return new ResolvedUser("teacher", null);
        }
        List<User> users = userRepository.findByPhoneAndEmailAndEnterpriseId(userToken.getPhoneNumber(), userToken.getEmail(), userToken.getEnterpriseId());
        if (!users.isEmpty()) {
            return new ResolvedUser(users.get(0).getUserType(), users.get(0).getId());
        }
        return new ResolvedUser(null, null);
    }

    private UserToken findUserToken(HttpServletRequest request) {
        String token = extractTokenFromHeader(request);
        if (!StringUtils.hasText(token)) {
            token = request.getParameter("token");
        }
        if (!StringUtils.hasText(token)) {
            token = (String) request.getSession().getAttribute("token");
        }
        return StringUtils.hasText(token) ? tokenService.getTokenInfo(token) : null;
    }

    private String resolveRedirectUrl(HttpServletRequest request, String app) {
        return resolveRedirectUrl(
                request.getParameter("redirect_url"),
                app,
                isLocalRequest(request),
                isDevRequest(request)
        );
    }

    private String resolveRedirectUrl(String redirectUrl, String app, boolean local, boolean dev) {
        if (StringUtils.hasText(redirectUrl) && aiPlusConfig.isAllowedRedirectUrl(app, redirectUrl)) {
            logger.info("[resolveRedirectUrl] 白名单通过，使用传入的 redirectUrl={}", redirectUrl);
            return redirectUrl.trim();
        }
        String fallback = aiPlusConfig.resolveFrontendBaseUrl(app, local, dev);
        logger.warn("[resolveRedirectUrl] 白名单未通过或 redirectUrl 为空，回退到默认地址={} (传入值={} app={} local={} dev={})",
                fallback, redirectUrl, app, local, dev);
        return fallback;
    }

    private void redirectToAppWithError(HttpServletResponse response,
                                        String app,
                                        String redirectUrl,
                                        String message) throws IOException {
        String target = appendQueryParam(redirectUrl, "error", "login_failed");
        target = appendQueryParam(target, "message", message);
        response.sendRedirect(target);
    }

    private String appendQueryParam(String url, String key, String value) {
        String separator = url.contains("?") ? "&" : "?";
        return url + separator
                + URLEncoder.encode(key, StandardCharsets.UTF_8)
                + "="
                + URLEncoder.encode(value == null ? "" : value, StandardCharsets.UTF_8);
    }

    private String extractTokenFromHeader(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (StringUtils.hasText(authHeader) && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }
        return null;
    }

    private boolean isAsyncRequest(HttpServletRequest request) {
        String accept = request.getHeader("Accept");
        String requestedWith = request.getHeader("X-Requested-With");
        String fetchMode = request.getHeader("Sec-Fetch-Mode");
        return (accept != null && accept.contains("application/json"))
                || "XMLHttpRequest".equalsIgnoreCase(requestedWith)
                || "cors".equalsIgnoreCase(fetchMode);
    }

    private boolean isLocalRequest(HttpServletRequest request) {
        String host = request.getHeader("Host");
        String requestUrl = request.getRequestURL().toString();
        return requestUrl.contains("localhost")
                || requestUrl.contains("127.0.0.1")
                || (host != null && (host.contains("localhost") || host.contains("127.0.0.1")));
    }

    private boolean isDevRequest(HttpServletRequest request) {
        String requestUrl = request.getRequestURL().toString();
        return requestUrl.contains("dev.");
    }

    /**
     * 判断 token 是否为 AiPlus access_token（JWT 格式）。
     * JWT 由三段 Base64Url 编码以 "." 分隔，第一段（header）固定以 "eyJ" 开头。
     */
    private boolean isAiPlusAccessToken(String token) {
        if (!StringUtils.hasText(token)) {
            return false;
        }
        String[] parts = token.split("\\.");
        return parts.length == 3 && parts[0].startsWith("eyJ");
    }

    private String firstNonBlank(String first, String second) {
        return StringUtils.hasText(first) ? first : second;
    }

    private LocalDateTime resolveExpireAt(String primary, String secondary, String tertiary, String jwtToken) {
        for (String candidate : new String[]{primary, secondary, tertiary}) {
            LocalDateTime parsed = parseDateTime(candidate);
            if (parsed != null) {
                return parsed;
            }
        }
        return parseJwtExpireAt(jwtToken);
    }

    private LocalDateTime parseDateTime(String value) {
        if (!StringUtils.hasText(value)) {
            return null;
        }
        try {
            if (value.matches("^\\d+$")) {
                long epoch = Long.parseLong(value);
                if (String.valueOf(epoch).length() <= 10) {
                    return LocalDateTime.ofInstant(Instant.ofEpochSecond(epoch), ZoneId.systemDefault());
                }
                return LocalDateTime.ofInstant(Instant.ofEpochMilli(epoch), ZoneId.systemDefault());
            }
            return LocalDateTime.parse(value.trim());
        } catch (Exception ignored) {
            return null;
        }
    }

    private LocalDateTime parseJwtExpireAt(String token) {
        if (!StringUtils.hasText(token)) {
            return null;
        }
        try {
            String[] parts = token.split("\\.");
            if (parts.length != 3) {
                return null;
            }
            byte[] decodedBytes = Base64.getUrlDecoder().decode(parts[1]);
            com.fasterxml.jackson.databind.JsonNode payload = new com.fasterxml.jackson.databind.ObjectMapper().readTree(new String(decodedBytes));
            if (payload.has("exp")) {
                return LocalDateTime.ofInstant(Instant.ofEpochSecond(payload.get("exp").asLong()), ZoneId.systemDefault());
            }
        } catch (Exception ignored) {
            return null;
        }
        return null;
    }

    private String resolveLoginUrl(String app, String redirectUrl) {
        return aiPlusOAuthStateService.createLoginUrl(app, redirectUrl);
    }

    private AiPlusLogoutContext buildLogoutContext(UserToken userToken, String app, String redirectUrl) {
        if (userToken == null || !StringUtils.hasText(userToken.getToken())) {
            return null;
        }
        String accessToken = userToken.getAccessToken();
        if (!StringUtils.hasText(accessToken)) {
            accessToken = userToken.getAiPlusToken();
        }
        if (!StringUtils.hasText(accessToken)) {
            return null;
        }
        AiPlusLogoutContext context = new AiPlusLogoutContext();
        context.setLogoutUrl(aiPlusConfig.buildApiUrl("/api/oauth2/logout"));
        context.setFrontLogoutUrl(aiPlusConfig.buildFrontLogoutUrl());
        context.setAccessToken(accessToken);
        context.setRefreshToken(userToken.getRefreshToken());
        context.setNextLoginUrl(aiPlusOAuthStateService.createLoginUrl(app, redirectUrl));
        return context;
    }

    private record ResolvedUser(String userType, Long userId) {
    }
}
