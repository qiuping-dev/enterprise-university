package org.office.starter.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/**
 * 数据库修复初始化器
 * 用于在系统启动时自动检测并修复数据库结构问题。
 */
@Component
public class DatabaseRepairInitializer implements CommandLineRunner {

    public DatabaseRepairInitializer() {
    }

    @Override
    public void run(String... args) {
        // 数据库修复功能已移除（原功能引用了不带 wcu 前缀的表）
    }
}



