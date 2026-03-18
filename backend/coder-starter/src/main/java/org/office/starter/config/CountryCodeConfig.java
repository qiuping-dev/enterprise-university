package org.office.starter.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * 国家代码配置类
 */
@Configuration
@ConfigurationProperties(prefix = "country-code")
public class CountryCodeConfig {

    /**
     * 是否在应用启动时自动初始化国家代码数据
     */
    private Boolean autoInit = true;

    public Boolean getAutoInit() {
        return autoInit;
    }

    public void setAutoInit(Boolean autoInit) {
        this.autoInit = autoInit;
    }
}















