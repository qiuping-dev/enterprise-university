package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.common.PageResponse;
import org.office.starter.entity.Enterprise;
import org.office.starter.service.EnterpriseService;
import org.springframework.web.bind.annotation.*;

/**
 * 企业信息控制器
 * 提供企业信息的查询接口
 */
@RestController
@RequestMapping("/enterprises")
public class EnterpriseController {

    private final EnterpriseService enterpriseService;

    public EnterpriseController(EnterpriseService enterpriseService) {
        this.enterpriseService = enterpriseService;
    }

    /**
     * 分页查询所有企业
     * GET /enterprises?page=1&pageSize=10
     */
    @GetMapping
    public ApiResponse<PageResponse<Enterprise>> getEnterprises(
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize) {
        PageResponse<Enterprise> result = enterpriseService.getAllEnterprises(page, pageSize);
        return ApiResponse.success(result);
    }

    /**
     * 根据ID查询企业详情
     * GET /enterprises/{id}
     */
    @GetMapping("/{id}")
    public ApiResponse<Enterprise> getEnterpriseById(@PathVariable Long id) {
        Enterprise result = enterpriseService.getEnterpriseById(id);
        if (result == null) {
            return ApiResponse.error(404, "企业不存在");
        }
        return ApiResponse.success(result);
    }
}
