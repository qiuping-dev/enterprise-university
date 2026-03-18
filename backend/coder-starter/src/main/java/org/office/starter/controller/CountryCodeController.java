package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.dto.CountryCodeResponse;
import org.office.starter.service.CountryCodeService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 国家代码控制器
 */
@RestController
@RequestMapping("/country-codes")
public class CountryCodeController {

    private final CountryCodeService countryCodeService;

    public CountryCodeController(CountryCodeService countryCodeService) {
        this.countryCodeService = countryCodeService;
    }

    /**
     * 获取所有启用的国家代码列表
     *
     * @return 国家代码列表
     */
    @GetMapping
    public ApiResponse<List<CountryCodeResponse>> getAllCountryCodes() {
        List<CountryCodeResponse> countryCodes = countryCodeService.getAllEnabledCountryCodes();
        return ApiResponse.success(countryCodes);
    }

    /**
     * 根据代码获取国家代码信息
     *
     * @param code 国家代码（如：+86）
     * @return 国家代码信息
     */
    @GetMapping("/{code}")
    public ApiResponse<CountryCodeResponse> getByCode(@PathVariable String code) {
        CountryCodeResponse countryCode = countryCodeService.getByCode(code);
        if (countryCode == null) {
            return ApiResponse.error(404, "国家代码不存在");
        }
        return ApiResponse.success(countryCode);
    }

    /**
     * 手动初始化国家代码数据（管理接口）
     * 注意：如果数据库已有数据，不会重复初始化
     *
     * @return 响应结果
     */
    @PostMapping("/init")
    public ApiResponse<String> initCountryCodes() {
        countryCodeService.initCountryCodes();
        return ApiResponse.success("国家代码数据初始化完成");
    }
}

