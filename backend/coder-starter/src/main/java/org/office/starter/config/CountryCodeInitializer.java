package org.office.starter.config;

import org.office.starter.service.CountryCodeService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/**
 * 国家代码数据初始化器
 * 应用启动时根据配置决定是否自动初始化国家代码数据
 */
@Component
public class CountryCodeInitializer implements CommandLineRunner {

    private final CountryCodeService countryCodeService;
    private final CountryCodeConfig countryCodeConfig;

    public CountryCodeInitializer(CountryCodeService countryCodeService, CountryCodeConfig countryCodeConfig) {
        this.countryCodeService = countryCodeService;
        this.countryCodeConfig = countryCodeConfig;
    }

    @Override
    public void run(String... args) {
        // 根据配置决定是否自动初始化
        if (Boolean.TRUE.equals(countryCodeConfig.getAutoInit())) {
            countryCodeService.initCountryCodes();
        }
    }
}

