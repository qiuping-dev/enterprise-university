package org.office.starter.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.office.starter.entity.WcuLoginLog;
import org.office.starter.repository.WcuLoginLogRepository;
import org.office.starter.service.UserTokenService;
import org.office.starter.service.WcuLoginLogService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.util.ContentCachingRequestWrapper;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.Enumeration;
import java.util.HashMap;
import java.util.Map;

/**
 * API请求日志服务实现类
 */
@Service
public class WcuLoginLogServiceImpl implements WcuLoginLogService {
    
    private static final Logger logger = LoggerFactory.getLogger(WcuLoginLogServiceImpl.class);
    
    private final WcuLoginLogRepository logRepository;
    private final UserTokenService tokenService;
    private final ObjectMapper objectMapper;
    
    // 最大请求数据长度（避免存储过大的请求体）
    private static final int MAX_REQUEST_DATA_LENGTH = 10000;
    // 最大错误堆栈长度
    private static final int MAX_ERROR_TRACE_LENGTH = 50000;
    
    public WcuLoginLogServiceImpl(WcuLoginLogRepository logRepository, UserTokenService tokenService) {
        this.logRepository = logRepository;
        this.tokenService = tokenService;
        this.objectMapper = new ObjectMapper();
    }
    
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void logRequest(HttpServletRequest request, HttpServletResponse response, long startTime, Long userId, Exception exception) {
        try {
            WcuLoginLog log = new WcuLoginLog();
            
            // 获取IP地址
            String ip = getClientIpAddress(request);
            log.setIp(ip != null ? ip : "");
            
            // 获取用户ID（如果未提供，尝试从token中获取）
            Long finalUserId = userId;
            if (finalUserId == null || finalUserId == 0) {
                finalUserId = getUserIdFromRequest(request);
            }
            log.setUserId(finalUserId != null ? finalUserId : 0L);
            
            // 获取请求方法
            log.setMethod(request.getMethod() != null ? request.getMethod() : "");
            
            // 获取请求URL
            String requestUrl = request.getRequestURL().toString();
            log.setUrl(requestUrl.length() > 255 ? requestUrl.substring(0, 255) : requestUrl);
            
            // 获取版本（从请求头或URL中提取）
            String version = extractVersion(request);
            log.setVersion(version != null ? version : "");
            
            // 获取路径
            String path = request.getRequestURI();
            log.setPath(path != null && path.length() <= 255 ? path : (path != null ? path.substring(0, 255) : ""));
            
            // 获取请求数据
            String requestData = extractRequestData(request);
            if (requestData != null && requestData.length() > MAX_REQUEST_DATA_LENGTH) {
                requestData = requestData.substring(0, MAX_REQUEST_DATA_LENGTH) + "...(truncated)";
            }
            log.setRequestData(requestData);
            
            // 如果有异常，记录错误信息
            if (exception != null) {
                String errorMessage = exception.getMessage();
                log.setErrorMessage(errorMessage != null && errorMessage.length() <= 10000 ? errorMessage : 
                    (errorMessage != null ? errorMessage.substring(0, 10000) : ""));
                
                // 记录错误堆栈
                String errorTrace = getStackTrace(exception);
                if (errorTrace != null && errorTrace.length() > MAX_ERROR_TRACE_LENGTH) {
                    errorTrace = errorTrace.substring(0, MAX_ERROR_TRACE_LENGTH) + "...(truncated)";
                }
                log.setErrorTrace(errorTrace);
            }
            
            // 设置结束时间
            log.setEndTime(LocalDateTime.now());
            
            // 保存日志
            logRepository.save(log);
            
        } catch (Exception e) {
            // 日志记录失败不影响主流程，只记录错误日志
            logger.error("记录API请求日志失败: {}", e.getMessage(), e);
        }
    }
    
    /**
     * 获取客户端IP地址
     */
    private String getClientIpAddress(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("X-Real-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("WL-Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        
        // 如果是多个IP，取第一个
        if (ip != null && ip.contains(",")) {
            ip = ip.split(",")[0].trim();
        }
        
        return ip;
    }
    
    /**
     * 从请求中获取用户ID
     */
    private Long getUserIdFromRequest(HttpServletRequest request) {
        try {
            // 尝试从token中获取用户ID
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
    
    /**
     * 提取版本信息
     */
    private String extractVersion(HttpServletRequest request) {
        // 从请求头获取版本
        String version = request.getHeader("Version");
        if (version != null && !version.isEmpty()) {
            return version;
        }
        
        // 从URL路径中提取版本（如 /v1/xxx）
        String path = request.getRequestURI();
        if (path != null && path.startsWith("/v")) {
            int endIndex = path.indexOf('/', 1);
            if (endIndex > 0) {
                return path.substring(0, endIndex);
            }
        }
        
        return "";
    }
    
    /**
     * 提取请求数据
     */
    private String extractRequestData(HttpServletRequest request) {
        try {
            Map<String, Object> requestDataMap = new HashMap<>();
            
            // 获取请求参数
            Map<String, String[]> parameterMap = request.getParameterMap();
            if (parameterMap != null && !parameterMap.isEmpty()) {
                Map<String, Object> params = new HashMap<>();
                for (Map.Entry<String, String[]> entry : parameterMap.entrySet()) {
                    String[] values = entry.getValue();
                    if (values != null && values.length > 0) {
                        params.put(entry.getKey(), values.length == 1 ? values[0] : values);
                    }
                }
                requestDataMap.put("parameters", params);
            }
            
            // 获取请求头（排除敏感信息）
            Map<String, String> headers = new HashMap<>();
            Enumeration<String> headerNames = request.getHeaderNames();
            if (headerNames != null) {
                while (headerNames.hasMoreElements()) {
                    String headerName = headerNames.nextElement();
                    // 排除Authorization等敏感头信息
                    if (!"Authorization".equalsIgnoreCase(headerName) && 
                        !"Cookie".equalsIgnoreCase(headerName)) {
                        headers.put(headerName, request.getHeader(headerName));
                    }
                }
            }
            requestDataMap.put("headers", headers);
            
            // 获取请求体（如果是ContentCachingRequestWrapper）
            if (request instanceof ContentCachingRequestWrapper) {
                ContentCachingRequestWrapper wrapper = (ContentCachingRequestWrapper) request;
                byte[] contentAsByteArray = wrapper.getContentAsByteArray();
                if (contentAsByteArray != null && contentAsByteArray.length > 0) {
                    String body = new String(contentAsByteArray, StandardCharsets.UTF_8);
                    // 限制请求体长度
                    if (body.length() > 5000) {
                        body = body.substring(0, 5000) + "...(truncated)";
                    }
                    requestDataMap.put("body", body);
                }
            }
            
            return objectMapper.writeValueAsString(requestDataMap);
        } catch (Exception e) {
            logger.debug("提取请求数据失败: {}", e.getMessage());
            return null;
        }
    }
    
    /**
     * 获取异常堆栈信息
     */
    private String getStackTrace(Exception exception) {
        if (exception == null) {
            return null;
        }

        // 不使用 printStackTrace，避免直接“打印”调试信息；同时保持原有“堆栈字符串”能力
        StringBuilder sb = new StringBuilder(2048);
        Throwable t = exception;
        int depth = 0;
        // 限制 cause 深度，避免极端情况下递归过深/循环引用导致的性能问题
        while (t != null && depth < 10) {
            if (depth > 0) {
                sb.append("Caused by: ");
            }
            sb.append(t).append('\n');
            for (StackTraceElement element : t.getStackTrace()) {
                sb.append("\tat ").append(element).append('\n');
            }
            t = t.getCause();
            depth++;
        }
        return sb.toString();
    }
}

