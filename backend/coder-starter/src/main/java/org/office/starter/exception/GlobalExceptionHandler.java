package org.office.starter.exception;

import org.office.starter.common.ApiResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.TransactionSystemException;
import org.springframework.transaction.UnexpectedRollbackException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.util.stream.Collectors;

/**
 * 全局异常处理器
 * 统一处理各种异常，返回对应的HTTP状态码和错误信息
 */
@RestControllerAdvice
public class GlobalExceptionHandler {
    
    private static final Logger logger = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    /**
     * 处理数据验证异常（400 Bad Request）
     * 当使用@Valid注解验证请求参数时抛出
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Object>> handleValidationException(MethodArgumentNotValidException ex) {
        String errorMessage = ex.getBindingResult().getFieldErrors().stream()
                .map(FieldError::getDefaultMessage)
                .collect(Collectors.joining(", "));
        
        ApiResponse<Object> response = ApiResponse.error(400, "请求参数验证失败: " + errorMessage);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    /**
     * 处理约束违反异常（400 Bad Request）
     * 当使用@Validated注解验证路径变量或请求参数时抛出
     * 注意：如果项目中没有validation依赖，此异常处理器可能不会被触发
     */
    // @ExceptionHandler(ConstraintViolationException.class)
    // public ResponseEntity<ApiResponse<Object>> handleConstraintViolationException(ConstraintViolationException ex) {
    //     String errorMessage = ex.getConstraintViolations().stream()
    //             .map(ConstraintViolation::getMessage)
    //             .collect(Collectors.joining(", "));
    //     
    //     ApiResponse<Object> response = ApiResponse.error(400, "请求参数验证失败: " + errorMessage);
    //     return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    // }

    /**
     * 处理数据完整性违反异常（409 Conflict）
     * 当违反唯一约束、外键约束等数据库约束时抛出
     */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiResponse<Object>> handleDataIntegrityViolationException(DataIntegrityViolationException ex) {
        String errorMessage = ex.getMessage();
        String userMessage = "数据保存失败";
        
        // 检查是否是唯一约束冲突
        if (errorMessage != null) {
            if (errorMessage.contains("Duplicate entry") || errorMessage.contains("UNIQUE constraint")) {
                if (errorMessage.contains("registration_number")) {
                    userMessage = "注册号已存在，请勿重复提交";
                } else {
                    userMessage = "数据已存在，请勿重复提交";
                }
            } else if (errorMessage.contains("foreign key constraint") || errorMessage.contains("FOREIGN KEY")) {
                userMessage = "关联数据不存在，请检查关联信息";
            } else if (errorMessage.contains("cannot be null") || errorMessage.contains("NOT NULL")) {
                userMessage = "必填字段不能为空";
            }
        }
        
        ApiResponse<Object> response = ApiResponse.error(409, userMessage);
        return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
    }

    /**
     * 处理ResponseStatusException（根据异常中的状态码返回）
     * 通常用于业务逻辑中的资源不存在等情况
     */
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ApiResponse<Object>> handleResponseStatusException(ResponseStatusException ex) {
        HttpStatusCode statusCode = ex.getStatusCode();
        int statusValue = statusCode.value();
        String message = ex.getReason() != null ? ex.getReason() : "请求失败";
        
        ApiResponse<Object> response = ApiResponse.error(statusValue, message);
        return ResponseEntity.status(statusCode).body(response);
    }

    /**
     * 处理HTTP消息不可读异常（400 Bad Request）
     * 当JSON格式错误或请求体无法解析时抛出
     */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiResponse<Object>> handleHttpMessageNotReadableException(HttpMessageNotReadableException ex) {
        String message = "请求体格式错误，请检查JSON格式";
        
        // 尝试提取更详细的错误信息
        Throwable rootCause = ex.getRootCause();
        if (rootCause != null) {
            String rootCauseMessage = rootCause.getMessage();
            if (rootCauseMessage != null && rootCauseMessage.contains("JSON")) {
                message = "JSON格式错误: " + rootCauseMessage;
            }
        }
        
        // 检查是否是GET请求尝试读取请求体
        if (ex.getMessage() != null && ex.getMessage().contains("Required request body is missing")) {
            message = "该接口需要使用POST方法，且需要提供JSON格式的请求体";
        }
        
        ApiResponse<Object> response = ApiResponse.error(400, message);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    /**
     * 处理HTTP方法不支持异常（405 Method Not Allowed）
     * 当使用了错误的HTTP方法（如用GET访问POST接口）时抛出
     */
    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ApiResponse<Object>> handleHttpRequestMethodNotSupportedException(HttpRequestMethodNotSupportedException ex) {
        String supportedMethods = ex.getSupportedMethods() != null ? 
            String.join(", ", ex.getSupportedMethods()) : "未知";
        String message = String.format("不支持的HTTP方法。该接口需要使用: %s", supportedMethods);
        
        ApiResponse<Object> response = ApiResponse.error(405, message);
        return ResponseEntity.status(HttpStatus.METHOD_NOT_ALLOWED).body(response);
    }

    /**
     * 处理资源未找到异常（404 Not Found）
     * 当Spring尝试将请求作为静态资源处理但找不到资源时抛出
     * 这通常意味着请求路径没有匹配到任何Controller
     */
    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ApiResponse<Object>> handleNoResourceFoundException(NoResourceFoundException ex) {
        String resourcePath = ex.getResourcePath();
        logger.warn("资源未找到: {} - 这可能是API路径匹配问题，请检查请求路径是否正确", resourcePath);
        
        // 检查是否是API路径（不包含文件扩展名），如果是，返回404而不是静态资源错误
        String message = String.format("接口不存在: %s。请检查请求路径是否正确", resourcePath);
        
        ApiResponse<Object> response = ApiResponse.error(404, message);
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    }

    /**
     * 处理业务异常（400 Bad Request）
     * 当业务逻辑中出现异常情况时抛出
     */
    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ApiResponse<Object>> handleBusinessException(BusinessException ex) {
        Integer code = ex.getCode() != null ? ex.getCode() : 400;
        String message = ex.getMessage() != null ? ex.getMessage() : "业务处理失败";
        
        ApiResponse<Object> response = ApiResponse.error(code, message);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    /**
     * 处理非法参数异常（400 Bad Request）
     * 当传入的参数不合法时抛出
     */
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiResponse<Object>> handleIllegalArgumentException(IllegalArgumentException ex) {
        String message = ex.getMessage() != null ? ex.getMessage() : "请求参数不合法";
        
        ApiResponse<Object> response = ApiResponse.error(400, message);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    /**
     * 处理空指针异常（400 Bad Request）
     * 当业务逻辑中检测到空值时抛出
     */
    @ExceptionHandler(NullPointerException.class)
    public ResponseEntity<ApiResponse<Object>> handleNullPointerException(NullPointerException ex) {
        String message = ex.getMessage() != null ? ex.getMessage() : "请求参数不能为空";
        
        ApiResponse<Object> response = ApiResponse.error(400, message);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    /**
     * 处理事务回滚异常（500 Internal Server Error）
     * 当事务被标记为 rollback-only 时抛出
     */
    @ExceptionHandler(UnexpectedRollbackException.class)
    public ResponseEntity<ApiResponse<Object>> handleUnexpectedRollbackException(UnexpectedRollbackException ex) {
        logger.error("事务回滚异常", ex);
        String message = "数据操作异常，请稍后重试";
        
        ApiResponse<Object> response = ApiResponse.error(500, message);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }

    /**
     * 处理事务系统异常（500 Internal Server Error）
     * 可能是事务回滚导致的
     */
    @ExceptionHandler(TransactionSystemException.class)
    public ResponseEntity<ApiResponse<Object>> handleTransactionSystemException(TransactionSystemException ex) {
        logger.error("事务系统异常", ex);
        String message = "数据操作异常，请稍后重试";
        
        // 检查是否是 rollback-only 异常
        Throwable rootCause = ex.getRootCause();
        if (rootCause != null && rootCause.getMessage() != null && rootCause.getMessage().contains("rollback-only")) {
            message = "数据操作异常，请稍后重试";
        } else {
            // 检查异常链
            Throwable cause = ex.getCause();
            while (cause != null) {
                if (cause.getMessage() != null && cause.getMessage().contains("rollback-only")) {
                    message = "数据操作异常，请稍后重试";
                    break;
                }
                cause = cause.getCause();
            }
        }
        
        ApiResponse<Object> response = ApiResponse.error(500, message);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }

    /**
     * 处理所有其他未捕获的异常（500 Internal Server Error）
     * 这是最后的异常处理，用于捕获所有未预期的异常
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Object>> handleException(Exception ex) {
        // 记录详细的异常信息到日志
        logger.error("未捕获的异常: {} - {}", ex.getClass().getName(), ex.getMessage(), ex);
        
        String message = "服务器内部错误，请稍后重试";
        
        // 检查是否是事务回滚相关的异常
        String errorMsg = ex.getMessage();
        if (errorMsg != null && errorMsg.contains("rollback-only")) {
            message = "数据操作异常，请稍后重试";
        } else {
            // 检查异常链
            Throwable cause = ex.getCause();
            while (cause != null) {
                if (cause.getMessage() != null && cause.getMessage().contains("rollback-only")) {
                    message = "数据操作异常，请稍后重试";
                    break;
                }
                cause = cause.getCause();
            }
        }
        
        // 在开发环境或特定条件下，返回更详细的错误信息
        // 可以通过环境变量或配置控制是否返回详细错误
        String detailedMessage = message;
        try {
            String env = System.getProperty("spring.profiles.active", System.getenv("SPRING_PROFILES_ACTIVE"));
            if ("dev".equals(env) || "local".equals(env)) {
                // 开发环境返回详细错误信息
                if (errorMsg != null && !errorMsg.trim().isEmpty()) {
                    detailedMessage = message + " (" + ex.getClass().getSimpleName() + ": " + errorMsg + ")";
                } else {
                    detailedMessage = message + " (" + ex.getClass().getSimpleName() + ")";
                }
            }
        } catch (Exception e) {
            // 忽略环境变量读取异常
        }
        
        ApiResponse<Object> response = ApiResponse.error(500, detailedMessage);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }
}

