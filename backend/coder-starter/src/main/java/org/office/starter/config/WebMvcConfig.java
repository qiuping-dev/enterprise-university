package org.office.starter.config;

import org.office.starter.interceptor.AuthInterceptor;
import org.springframework.context.annotation.Configuration;
import org.springframework.lang.NonNull;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.Objects;

/**
 * Web MVC配置类
 * 注册认证拦截器
 */
@Configuration
public class WebMvcConfig implements WebMvcConfigurer {
    
    private final AuthInterceptor authInterceptor;
    
    public WebMvcConfig(AuthInterceptor authInterceptor) {
        this.authInterceptor = authInterceptor;
    }
    
    @Override
    public void addInterceptors(@NonNull InterceptorRegistry registry) {
        registry.addInterceptor(Objects.requireNonNull(authInterceptor))
                .addPathPatterns("/**")  // 拦截所有请求
                .excludePathPatterns(
                        "/auth/callback",      // 排除回调接口（由AiPlus调用）
                        "/auth/logout",        // 排除登出接口
                        "/auth/register",      // 排除注册接口（允许未登录用户访问）
                        "/auth/current-user",  // 排除获取当前用户接口（支持AiPlus token和系统token转换）
                        "/auth/company/register",
                        "/auth/company/login",
                        "/auth/company/code-login",
                        "/auth/company/reset-password",
                        "/auth/company/ocr/**",
                        "/auth/company/verify/**",
                        "/auth/admin/login",   // 排除管理后台登录接口
                        "/auth/teacher/login", // 排除教师登录接口（允许未登录用户访问）
                        "/auth/login-url",     // 排除获取登录URL接口
                        "/v1/wcu/ai-plus-login", // 排除AiPlus登录接口（前端调用）
                        "/country-codes",      // 排除国家代码接口（允许未登录用户访问，用于注册页面）
                        "/country-codes/**",   // 排除国家代码接口（支持子路径）
                        "/sms/**",             // 排除短信验证码接口（允许未登录用户访问，用于注册/登录）
                        "/email/**",
                        "/v1/registration-config/public/**", // 排除报名配置公开接口（用户端无需登录）
                        "/v1/payment/notify",  // 排除支付回调接口（第三方支付平台回调，无需token认证）
                        "/v1/payment/create",  // 排除支付创建接口（开放式接口，使用固定秘钥串验证）
                        // 注意：报名相关接口（创建、查询、支付）已改为需要token认证
                        // 注意：考试相关接口（报名、开始、提交、查询）已改为需要token认证
                        "/regions",            // 排除行政地区接口（所有方法都无需token）
                        "/regions/**",         // 排除行政地区接口（支持子路径）
                        "/error",              // 排除错误页面
                        "/favicon.ico"         // 排除favicon
                );
    }
    
    /**
     * 配置静态资源处理器
     * 明确指定静态资源的路径，避免API路径被误当作静态资源处理
     * 注意：application.yml 中已设置 spring.web.resources.add-mappings=false
     * 这样可以完全禁用默认的静态资源处理，只使用这里明确配置的路径
     */
    @Override
    public void addResourceHandlers(@NonNull ResourceHandlerRegistry registry) {
        // 只处理明确的静态资源路径，其他路径由Controller处理
        // 这样可以避免API路径被误当作静态资源处理
        registry.addResourceHandler("/static/**")
                .addResourceLocations("classpath:/static/");
        registry.addResourceHandler("/public/**")
                .addResourceLocations("classpath:/public/");
        // 如果需要提供 favicon.ico，可以取消下面的注释
        // registry.addResourceHandler("/favicon.ico")
        //         .addResourceLocations("classpath:/static/favicon.ico");
    }
}

