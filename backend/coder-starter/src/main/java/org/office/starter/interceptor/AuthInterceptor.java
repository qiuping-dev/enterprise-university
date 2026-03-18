package org.office.starter.interceptor;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.office.starter.config.AiPlusConfig;
import org.office.starter.service.AiPlusOAuthStateService;
import org.office.starter.service.UserTokenService;
import org.springframework.stereotype.Component;
import org.springframework.lang.NonNull;
import org.springframework.web.servlet.HandlerInterceptor;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.HashMap;
import java.util.Map;

/**
 * 认证拦截器
 * 检查用户是否已登录，未登录则跳转到AiPlus登录页
 */
@Component
public class AuthInterceptor implements HandlerInterceptor {
    
    private final AiPlusConfig aiPlusConfig;
    private final AiPlusOAuthStateService aiPlusOAuthStateService;
    private final UserTokenService tokenService;
    
    public AuthInterceptor(AiPlusConfig aiPlusConfig,
                           AiPlusOAuthStateService aiPlusOAuthStateService,
                           UserTokenService tokenService) {
        this.aiPlusConfig = aiPlusConfig;
        this.aiPlusOAuthStateService = aiPlusOAuthStateService;
        this.tokenService = tokenService;
    }
    
    @Override
    public boolean preHandle(@NonNull HttpServletRequest request, @NonNull HttpServletResponse response, @NonNull Object handler) throws Exception {
        // 放行OPTIONS请求（CORS预检请求）
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }
        
        // 如果SSO未启用，直接放行
        if (!aiPlusConfig.isEnabled()) {
            return true;
        }
        
        // 检查是否在白名单中
        String requestPath = request.getRequestURI();
        String contextPath = request.getContextPath();
        if (contextPath != null && requestPath.startsWith(contextPath)) {
            requestPath = requestPath.substring(contextPath.length());
        }
        
        // 确保路径以/开头
        if (!requestPath.startsWith("/")) {
            requestPath = "/" + requestPath;
        }
        
        // 特殊处理：自定义网站配置接口（GET查询）无需认证，修改接口（POST/PUT/DELETE）需要认证
        if (requestPath.startsWith("/custom-website-configs")) {
            String method = request.getMethod();
            // GET请求：所有查询接口无需认证
            if ("GET".equalsIgnoreCase(method)) {
                return true;
            }
            // POST、PUT、DELETE请求：需要token认证，继续执行后续认证逻辑
        }
        
        // 注意：以下接口已改为需要token认证（官网报名、考试、支付相关）
        // - /v1/registration-record/** (报名记录创建、查询、支付)
        // - /exam-registrations/** (考试报名)
        // - /exam-attempts/** (考试记录：开始、提交、恢复、查询)
        // - /exams/** (试卷详情查询)
        // - /questions/** (题目详情查询)
        // 前端会自动从 localStorage 获取 token 并携带到请求头
        
        for (String excludePath : aiPlusConfig.getExcludePaths()) {
            // 支持精确匹配和前缀匹配（包括子路径）
            if (requestPath.equals(excludePath) 
                || requestPath.startsWith(excludePath + "/")) {
                return true;
            }
        }
        
        // 优先从Authorization请求头获取token，如果没有则从session获取（向后兼容）
        String token = extractTokenFromHeader(request);
        if (token == null) {
            token = (String) request.getSession().getAttribute("token");
        }
        
        if (token == null) {
            // 未提供token
            org.slf4j.LoggerFactory.getLogger(AuthInterceptor.class)
                .debug("请求未提供token: {}", request.getRequestURI());
            redirectToLogin(request, response);
            return false;
        }
        
        // 验证token
        boolean isValid = tokenService.validateToken(token);
        if (!isValid) {
            // token无效或已过期
            org.slf4j.LoggerFactory.getLogger(AuthInterceptor.class)
                .warn("Token验证失败: token长度={}, 路径={}", token.length(), request.getRequestURI());
            redirectToLogin(request, response);
            return false;
        }
        
        // 更新token最后使用时间
        tokenService.updateLastUsedTime(token);
        
        return true;
    }
    
    /**
     * 重定向到AiPlus登录页
     * 支持两种方式：
     * 1. AJAX请求：返回JSON响应，前端处理跳转
     * 2. 普通请求：使用302重定向
     */
    private void redirectToLogin(HttpServletRequest request, HttpServletResponse response) throws IOException {
        // 判断是否为AJAX请求
        boolean isAjaxRequest = isAjaxRequest(request);
        boolean isCompanyRequest = isCompanyRequest(request);
        String loginUrl = isCompanyRequest ? null : buildLoginUrl(request);
        
        if (isAjaxRequest) {
            // AJAX请求：返回JSON响应，前端处理跳转
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json;charset=UTF-8");
            
            // 设置CORS头，确保前端能读取响应
            String origin = request.getHeader("Origin");
            if (origin != null && !origin.isEmpty()) {
                response.setHeader("Access-Control-Allow-Origin", origin);
                response.setHeader("Access-Control-Allow-Credentials", "true");
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("code", 401);
            result.put("message", "未登录或token已过期");
            if (!isCompanyRequest) {
                result.put("loginUrl", loginUrl);
                result.put("needLogin", true);
            }
            
            ObjectMapper mapper = new ObjectMapper();
            String json = mapper.writeValueAsString(result);
            
            PrintWriter out = response.getWriter();
            out.print(json);
            out.flush();
        } else {
            if (isCompanyRequest) {
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                return;
            }
            response.sendRedirect(loginUrl);
        }
    }
    
    /**
     * 判断是否为AJAX请求
     * 对于API请求（有Authorization头或路径是API路径），总是返回JSON而不是重定向
     */
    private boolean isAjaxRequest(HttpServletRequest request) {
        String requestedWith = request.getHeader("X-Requested-With");
        String accept = request.getHeader("Accept");
        String contentType = request.getContentType();
        String origin = request.getHeader("Origin");
        String authHeader = request.getHeader("Authorization");
        
        // 检查常见的AJAX标识
        // 如果有Origin头（跨域请求），通常是AJAX请求
        boolean hasOrigin = origin != null && !origin.isEmpty();
        
        // 如果有Authorization头，说明是API请求，应该返回JSON
        boolean hasAuthHeader = authHeader != null && !authHeader.isEmpty();
        
        // 检查请求路径是否为API路径（排除静态资源和页面）
        String requestPath = request.getRequestURI();
        boolean isApiPath = requestPath.startsWith("/api/") 
            || requestPath.contains("/enterprise-applications")
            || requestPath.contains("/auth/")
            || requestPath.contains("/users")
            || requestPath.contains("/v1/");
        
        return "XMLHttpRequest".equals(requestedWith) 
            || (accept != null && accept.contains("application/json"))
            || (contentType != null && contentType.contains("application/json"))
            || hasOrigin // 有Origin头通常表示是AJAX请求
            || hasAuthHeader // 有Authorization头，说明是API请求
            || isApiPath; // 是API路径，应该返回JSON
    }
    
    /**
     * 从Authorization请求头提取Bearer token
     * @param request HTTP请求对象
     * @return token字符串，如果不存在则返回null
     */
    private String extractTokenFromHeader(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7); // 移除"Bearer "前缀
        }
        return null;
    }
    
    /**
     * 构建登录URL
     * 使用AiPlusConfig的buildLoginUrl方法，保持一致性
     * 格式：https://dev.ai-plus.corporate-advisory.cn?appId=153cdc1258c13090&login_type=enterprise&target_url=https://company.wcu.corporate-advisory.cn/
     */
    private String buildLoginUrl(HttpServletRequest request) {
        String app = isOfficeRequest(request) ? "office" : "user";
        String redirectUrl = resolveRedirectUrlFromRequest(request, app);
        return aiPlusOAuthStateService.createLoginUrl(app, redirectUrl);
    }

    private String resolveRedirectUrlFromRequest(HttpServletRequest request, String app) {
        String referer = request.getHeader("Referer");
        if (aiPlusConfig.isAllowedRedirectUrl(app, referer)) {
            return referer;
        }
        return aiPlusConfig.resolveFrontendBaseUrl(app, isLocalRequest(request), isDevRequest(request));
    }

    private boolean isCompanyRequest(HttpServletRequest request) {
        String origin = request.getHeader("Origin");
        String referer = request.getHeader("Referer");
        return containsCompanyHost(origin) || containsCompanyHost(referer);
    }

    private boolean isOfficeRequest(HttpServletRequest request) {
        String origin = request.getHeader("Origin");
        String referer = request.getHeader("Referer");
        return containsOfficeHost(origin) || containsOfficeHost(referer);
    }

    private boolean containsCompanyHost(String value) {
        return value != null
                && (value.contains("company.wcu.corporate-advisory.cn") || value.contains("localhost:5173"));
    }

    private boolean containsOfficeHost(String value) {
        return value != null
                && ((value.contains("wcu.corporate-advisory.cn") && !value.contains("user.wcu.") && !value.contains("company.wcu."))
                || value.contains("localhost:5176"));
    }

    private boolean isLocalRequest(HttpServletRequest request) {
        String host = request.getHeader("Host");
        String requestUrl = request.getRequestURL().toString();
        return requestUrl.contains("localhost")
                || requestUrl.contains("127.0.0.1")
                || (host != null && (host.contains("localhost") || host.contains("127.0.0.1")));
    }

    private boolean isDevRequest(HttpServletRequest request) {
        return request.getRequestURL().toString().contains("dev.");
    }

}

