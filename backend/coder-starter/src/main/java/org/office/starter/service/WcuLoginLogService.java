package org.office.starter.service;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * API请求日志服务接口
 */
public interface WcuLoginLogService {
    
    /**
     * 记录API请求日志
     * 
     * @param request HTTP请求对象
     * @param response HTTP响应对象
     * @param startTime 请求开始时间（毫秒）
     * @param userId 用户ID（如果已登录）
     * @param exception 异常对象（如果有）
     */
    void logRequest(HttpServletRequest request, HttpServletResponse response, long startTime, Long userId, Exception exception);
}






