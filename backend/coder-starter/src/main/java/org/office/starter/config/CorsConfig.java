package org.office.starter.config;

import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.core.Ordered;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;

import java.util.Arrays;
import java.util.List;

@Configuration
public class CorsConfig {

    /**
     * 创建 CorsFilter 并使用 FilterRegistrationBean 注册，确保最高优先级
     * 这样可以保证在任何其他 Filter 或 Interceptor 之前处理 CORS
     * 
     * 只在非生产环境启用（本地开发、测试环境）
     * 生产环境的 CORS 由 Nginx 处理，避免冲突
     */
    @Bean
    @Profile("!prod")
    public FilterRegistrationBean<CorsFilter> corsFilterRegistration() {
        CorsConfiguration config = new CorsConfiguration();
        
        // 当 setAllowCredentials(true) 时，不能使用 addAllowedOriginPattern("*")
        // 必须指定具体的域名
        List<String> allowedOrigins = Arrays.asList(
            // 本地开发环境
            "http://localhost:5173",  // Vite 默认端口
            "http://localhost:5174",
                "http://localhost:5175", // Company应用端口
             "http://localhost:5176",
            "http://localhost:3000",
            "http://127.0.0.1:5173",
            "http://127.0.0.1:5174",
            "http://127.0.0.1:5175",
            "http://127.0.0.1:5176",
            "http://127.0.0.1:3000",
            // dev 测试环境
            "https://dev.admin.wcu.corporate-advisory.cn",
            "https://dev.company.wcu.corporate-advisory.cn",
            "https://dev.enterprise.wcu.corporate-advisory.cn",
            "https://dev.teacher.wcu.corporate-advisory.cn",
            "https://dev.user.wcu.corporate-advisory.cn",
            // 生产环境
            "https://wcu.corporate-advisory.cn",           // 官网域名
            "https://user.wcu.corporate-advisory.cn",      // 用户端
            "https://admin.wcu.corporate-advisory.cn",     // 管理员端
            "https://company.wcu.corporate-advisory.cn"   // 企业端
        );
        
        config.setAllowedOrigins(allowedOrigins);
        // 允许跨域发送cookie
        config.setAllowCredentials(true);
        // 放行全部原始头信息
        config.addAllowedHeader("*");
        // 允许所有请求方法 GET, POST, PUT, DELETE, OPTIONS...
        config.addAllowedMethod("*");
        // 暴露响应头，让前端可以读取自定义响应头
        config.addExposedHeader("*");
        
        // 预检请求的有效期，单位秒（1小时）
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        // 对所有接口配置跨域设置
        source.registerCorsConfiguration("/**", config);
        
        // 使用 FilterRegistrationBean 注册 CorsFilter，并设置最高优先级
        FilterRegistrationBean<CorsFilter> bean = new FilterRegistrationBean<>(new CorsFilter(source));
        // 设置最高优先级，确保在所有其他 Filter 之前执行
        bean.setOrder(Ordered.HIGHEST_PRECEDENCE);
        return bean;
    }
}

