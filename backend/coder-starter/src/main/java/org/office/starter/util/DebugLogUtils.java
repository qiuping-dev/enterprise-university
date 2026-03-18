package org.office.starter.util;

import org.office.starter.entity.DebugLog;
import org.office.starter.repository.DebugLogRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

/**
 * 调试日志工具类
 * 用于系统内部记录调试日志，方便监控执行情况和线上问题调试
 * 
 * 使用方式：
 * <pre>
 * // 方式1：注入使用（推荐）
 * @Autowired
 * private DebugLogUtils debugLogUtils;
 * 
 * debugLogUtils.log("用户登录成功，userId: 123");
 * debugLogUtils.log("支付处理中，orderId: 456, amount: 100.00");
 * 
 * // 方式2：记录对象信息
 * Map<String, Object> data = new HashMap<>();
 * data.put("userId", 123);
 * data.put("action", "login");
 * debugLogUtils.logObject("用户操作", data);
 * 
 * // 方式3：记录异常信息
 * try {
 *     // some code
 * } catch (Exception e) {
 *     debugLogUtils.logException("处理支付时发生异常", e);
 * }
 * 
 * // 方式4：异步记录（不阻塞主流程）
 * debugLogUtils.logAsync("异步记录日志");
 * </pre>
 */
@Component
public class DebugLogUtils {

    private static final Logger logger = LoggerFactory.getLogger(DebugLogUtils.class);

    @Autowired
    private DebugLogRepository debugLogRepository;

    /**
     * 记录简单文本日志
     *
     * @param content 日志内容
     */
    public void log(String content) {
        try {
            DebugLog debugLog = new DebugLog();
            debugLog.setContent(content);
            debugLogRepository.save(debugLog);
            logger.debug("Debug log saved: {}", content);
        } catch (Exception e) {
            logger.error("Failed to save debug log, content={}", content, e);
        }
    }

    /**
     * 记录带时间戳的日志
     *
     * @param content 日志内容
     * @param timestamp 时间戳
     */
    public void log(String content, LocalDateTime timestamp) {
        try {
            DebugLog debugLog = new DebugLog();
            debugLog.setContent(content);
            debugLog.setCreatedAt(timestamp);
            debugLogRepository.save(debugLog);
            logger.debug("Debug log saved: {} at {}", content, timestamp);
        } catch (Exception e) {
            logger.error("Failed to save debug log, content={}, timestamp={}", content, timestamp, e);
        }
    }

    /**
     * 记录对象信息（自动转换为JSON格式）
     *
     * @param title 日志标题
     * @param data 数据对象
     */
    public void logObject(String title, Object data) {
        try {
            String content = buildObjectContent(title, data);
            log(content);
        } catch (Exception e) {
            logger.error("Failed to log object, title={}, dataType={}", title, data != null ? data.getClass().getName() : "null", e);
        }
    }

    /**
     * 记录异常信息
     *
     * @param message 异常描述
     * @param exception 异常对象
     */
    public void logException(String message, Exception exception) {
        try {
            StringBuilder content = new StringBuilder();
            content.append("【异常】").append(message).append("\n");
            content.append("异常类型: ").append(exception.getClass().getName()).append("\n");
            content.append("异常消息: ").append(exception.getMessage()).append("\n");
            
            // 记录堆栈信息（只记录前10行）
            StackTraceElement[] stackTrace = exception.getStackTrace();
            content.append("堆栈信息:\n");
            int maxLines = Math.min(10, stackTrace.length);
            for (int i = 0; i < maxLines; i++) {
                content.append("  ").append(stackTrace[i].toString()).append("\n");
            }
            
            log(content.toString());
        } catch (Exception e) {
            logger.error("Failed to log exception", e);
        }
    }

    /**
     * 记录方法执行信息
     *
     * @param className 类名
     * @param methodName 方法名
     * @param params 方法参数
     */
    public void logMethod(String className, String methodName, Object... params) {
        try {
            StringBuilder content = new StringBuilder();
            content.append("【方法调用】").append(className).append(".").append(methodName).append("\n");
            if (params != null && params.length > 0) {
                content.append("参数: ");
                for (int i = 0; i < params.length; i++) {
                    content.append("param").append(i + 1).append("=").append(params[i]);
                    if (i < params.length - 1) {
                        content.append(", ");
                    }
                }
            }
            log(content.toString());
        } catch (Exception e) {
            logger.error("Failed to log method", e);
        }
    }

    /**
     * 记录方法执行结果
     *
     * @param className 类名
     * @param methodName 方法名
     * @param result 执行结果
     */
    public void logMethodResult(String className, String methodName, Object result) {
        try {
            String content = String.format("【方法结果】%s.%s\n结果: %s", 
                className, methodName, result != null ? result.toString() : "null");
            log(content);
        } catch (Exception e) {
            logger.error("Failed to log method result", e);
        }
    }

    /**
     * 异步记录日志（不阻塞主流程）
     *
     * @param content 日志内容
     */
    public void logAsync(String content) {
        CompletableFuture.runAsync(() -> {
            log(content);
        }).exceptionally(e -> {
            logger.error("Failed to save async debug log", e);
            return null;
        });
    }

    /**
     * 异步记录对象信息
     *
     * @param title 日志标题
     * @param data 数据对象
     */
    public void logObjectAsync(String title, Object data) {
        CompletableFuture.runAsync(() -> {
            logObject(title, data);
        }).exceptionally(e -> {
            logger.error("Failed to save async debug log object", e);
            return null;
        });
    }

    /**
     * 查询最近的日志记录
     *
     * @param limit 限制数量
     * @return 日志列表
     */
    public List<DebugLog> getRecentLogs(int limit) {
        try {
            Pageable pageable = PageRequest.of(0, limit);
            return debugLogRepository.findByOrderByCreatedAtDesc(pageable);
        } catch (Exception e) {
            logger.error("Failed to get recent logs", e);
            return List.of();
        }
    }

    /**
     * 根据时间范围查询日志
     *
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 日志列表
     */
    public List<DebugLog> getLogsByTimeRange(LocalDateTime startTime, LocalDateTime endTime) {
        try {
            return debugLogRepository.findByCreatedAtBetween(startTime, endTime);
        } catch (Exception e) {
            logger.error("Failed to get logs by time range", e);
            return List.of();
        }
    }

    /**
     * 根据内容关键字查询日志
     *
     * @param keyword 关键字
     * @return 日志列表
     */
    public List<DebugLog> getLogsByKeyword(String keyword) {
        try {
            return debugLogRepository.findByContentContaining(keyword);
        } catch (Exception e) {
            logger.error("Failed to get logs by keyword", e);
            return List.of();
        }
    }

    /**
     * 构建对象内容字符串
     *
     * @param title 标题
     * @param data 数据对象
     * @return 格式化后的内容字符串
     */
    private String buildObjectContent(String title, Object data) {
        StringBuilder content = new StringBuilder();
        content.append("【").append(title).append("】\n");
        
        if (data == null) {
            content.append("数据: null");
        } else if (data instanceof Map) {
            @SuppressWarnings("unchecked")
            Map<String, Object> map = (Map<String, Object>) data;
            map.forEach((key, value) -> {
                content.append(key).append(": ").append(value).append("\n");
            });
        } else if (data instanceof List) {
            @SuppressWarnings("unchecked")
            List<Object> list = (List<Object>) data;
            for (int i = 0; i < list.size(); i++) {
                content.append("[").append(i).append("]: ").append(list.get(i)).append("\n");
            }
        } else {
            content.append("数据: ").append(data.toString());
        }
        
        return content.toString();
    }
}
