package org.office.starter;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.retry.annotation.EnableRetry;
import org.springframework.scheduling.annotation.EnableAsync;

/**
 * 启动类
 * @author zibocoder
 * @date 2025/6/27 10:18:02
 */
@SpringBootApplication
@EnableRetry  // 启用Spring Retry重试机制
@EnableAsync  // 启用异步支持
public class Main {
    public static void main(String[] args) {
        SpringApplication.run(Main.class, args);
    }
}
