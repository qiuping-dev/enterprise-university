package org.office.starter.service;

import org.office.starter.dto.CountryCodeResponse;

import java.util.List;

/**
 * 国家代码服务接口
 */
public interface CountryCodeService {

    /**
     * 获取所有启用的国家代码列表
     *
     * @return 国家代码列表
     */
    List<CountryCodeResponse> getAllEnabledCountryCodes();

    /**
     * 根据代码获取国家代码信息
     *
     * @param code 国家代码（如：+86）
     * @return 国家代码信息
     */
    CountryCodeResponse getByCode(String code);

    /**
     * 初始化国家代码数据
     */
    void initCountryCodes();
}

