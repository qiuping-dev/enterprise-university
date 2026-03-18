package org.office.starter.config;

import org.office.starter.interceptor.ApiLogInterceptor;
import org.springframework.context.annotation.Configuration;
import org.springframework.lang.NonNull;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * API日志拦截器配置类
 * 注册API请求日志拦截器
 */
@Configuration
public class ApiLogInterceptorConfig implements WebMvcConfigurer {
    
    private final ApiLogInterceptor apiLogInterceptor;
    
    public ApiLogInterceptorConfig(ApiLogInterceptor apiLogInterceptor) {
        this.apiLogInterceptor = apiLogInterceptor;
    }
    
    @Override
    public void addInterceptors(@NonNull InterceptorRegistry registry) {
        registry.addInterceptor(apiLogInterceptor)
                .addPathPatterns("/**")  // 拦截所有请求
                .excludePathPatterns(
                        "/error",              // 排除错误页面
                        "/favicon.ico",        // 排除favicon
                        "/actuator/**"         // 排除Spring Boot Actuator端点（如果使用）
                );
    }
}

