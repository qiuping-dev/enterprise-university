package org.office.starter.interceptor;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.office.starter.service.UserTokenService;
import org.office.starter.service.WcuLoginLogService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.lang.NonNull;
import org.springframework.lang.Nullable;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.util.ContentCachingRequestWrapper;

/**
 * API请求日志拦截器
 * 记录所有API请求的详细信息
 */
@Component
public class ApiLogInterceptor implements HandlerInterceptor {
    
    private static final Logger logger = LoggerFactory.getLogger(ApiLogInterceptor.class);
    
    private final WcuLoginLogService logService;
    private final UserTokenService tokenService;
    
    // 线程本地变量，存储请求开始时间
    private static final ThreadLocal<Long> START_TIME_HOLDER = new ThreadLocal<>();
    
    public ApiLogInterceptor(WcuLoginLogService logService, UserTokenService tokenService) {
        this.logService = logService;
        this.tokenService = tokenService;
    }
    
    @Override
    public boolean preHandle(@NonNull HttpServletRequest request, @NonNull HttpServletResponse response, @NonNull Object handler) {
        // 记录请求开始时间
        START_TIME_HOLDER.set(System.currentTimeMillis());
        
        // 包装请求和响应，以便读取请求体和响应体
        if (!(request instanceof ContentCachingRequestWrapper)) {
            // 注意：这里不能直接包装，因为Spring可能已经包装过了
            // 实际的包装应该在Filter中完成
        }
        
        return true;
    }
    
    @Override
    public void afterCompletion(@NonNull HttpServletRequest request, @NonNull HttpServletResponse response, @NonNull Object handler, @Nullable Exception ex) {
        try {
            Long startTime = START_TIME_HOLDER.get();
            if (startTime == null) {
                startTime = System.currentTimeMillis();
            }
            
            // 获取用户ID
            Long userId = getUserIdFromRequest(request);
            
            // 记录日志
            logService.logRequest(request, response, startTime, userId, ex);
            
        } catch (Exception e) {
            logger.error("API日志拦截器处理失败: {}", e.getMessage(), e);
        } finally {
            // 清理线程本地变量
            START_TIME_HOLDER.remove();
        }
    }
    
    /**
     * 从请求中获取用户ID
     */
    private Long getUserIdFromRequest(HttpServletRequest request) {
        try {
            String token = extractTokenFromRequest(request);
            if (token != null) {
                var userToken = tokenService.getTokenInfo(token);
                if (userToken != null && userToken.getUuid() != null) {
                    return userToken.getUuid().longValue();
                }
            }
        } catch (Exception e) {
            logger.debug("从请求中获取用户ID失败: {}", e.getMessage());
        }
        return null;
    }
    
    /**
     * 从请求中提取token
     */
    private String extractTokenFromRequest(HttpServletRequest request) {
        // 优先从Authorization请求头获取
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }
        
        // 从URL参数获取
        String token = request.getParameter("token");
        if (token != null && !token.isEmpty()) {
            return token;
        }
        
        // 从session获取
        Object sessionToken = request.getSession().getAttribute("token");
        if (sessionToken != null) {
            return sessionToken.toString();
        }
        
        return null;
    }
}

