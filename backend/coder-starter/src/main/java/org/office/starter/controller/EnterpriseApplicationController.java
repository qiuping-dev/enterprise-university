package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.common.EnterpriseApplicationPageResponse;
import org.office.starter.entity.EnterpriseApplication;
import org.office.starter.service.EnterpriseApplicationService;
import org.office.starter.util.TokenUtil;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import java.util.Map;

/**
 * 企业入驻申请控制器。
 */
@RestController
@RequestMapping("/enterprise-applications")
public class EnterpriseApplicationController {

    private final EnterpriseApplicationService service;
    private final TokenUtil tokenUtil;

    public EnterpriseApplicationController(EnterpriseApplicationService service, TokenUtil tokenUtil) {
        this.service = service;
        this.tokenUtil = tokenUtil;
    }

    @PostMapping
    public ApiResponse<EnterpriseApplication> createApplication(@RequestBody EnterpriseApplication application) {
        EnterpriseApplication result = service.createApplication(application);
        return ApiResponse.success(result);
    }

    @GetMapping
    public ApiResponse<EnterpriseApplicationPageResponse> getAllApplications(
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) String companyName,
            @RequestParam(required = false) Long enterpriseId,
            HttpServletRequest request) {
        // 获取当前登录用户ID（如果未登录则返回null）
        Long currentUserId = tokenUtil.getUserId(request);
        // 普通用户查询，不跳过权限过滤
        EnterpriseApplicationPageResponse result = service.getAllApplications(page, pageSize, status, companyName, enterpriseId, currentUserId, false);
        return ApiResponse.success(result);
    }

    @GetMapping("/{id}")
    public ApiResponse<EnterpriseApplication> getApplication(@PathVariable Long id) {
        EnterpriseApplication result = service.getApplicationById(id);
        return ApiResponse.success(result);
    }

    @PutMapping("/{id}")
    public ApiResponse<EnterpriseApplication> updateApplication(@PathVariable Long id, @RequestBody EnterpriseApplication application) {
        EnterpriseApplication result = service.updateApplication(id, application);
        return ApiResponse.success(result);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteApplication(@PathVariable Long id) {
        service.deleteApplication(id);
        return ApiResponse.success();
    }

    /**
     * 审核接口
     * body: { "status": 1, "reason": "审核理由（可选）" }
     * status: 1-通过, 2-驳回
     * reason: 审核理由，可选字段
     */
    @PostMapping("/{id}/review")
    public ApiResponse<EnterpriseApplication> reviewApplication(@PathVariable Long id, @RequestBody Map<String, Object> reviewData) {
        // 参数验证
        if (reviewData == null) {
            return ApiResponse.error(400, "请求体不能为空");
        }
        
        Object statusObj = reviewData.get("status");
        if (statusObj == null) {
            return ApiResponse.error(400, "status 参数不能为空");
        }
        
        Integer status;
        try {
            // 处理可能的数字类型转换（Integer 或 Long）
            if (statusObj instanceof Number) {
                status = ((Number) statusObj).intValue();
            } else if (statusObj instanceof String) {
                status = Integer.parseInt((String) statusObj);
            } else {
                return ApiResponse.error(400, "status 参数格式错误，必须是数字");
            }
        } catch (NumberFormatException e) {
            return ApiResponse.error(400, "status 参数格式错误，必须是数字");
        }
        
        // 验证 status 值是否有效
        if (status != 1 && status != 2) {
            return ApiResponse.error(400, "status 参数值无效，只能是 1(通过) 或 2(驳回)");
        }
        
        // 获取 reason 参数（可选）
        String reason = null;
        Object reasonObj = reviewData.get("reason");
        if (reasonObj != null) {
            reason = reasonObj.toString().trim();
            // 如果 reason 为空字符串，设置为 null
            if (reason.isEmpty()) {
                reason = null;
            }
        }
        
        // 如果是驳回操作，建议提供理由（但不强制）
        if (status == 2 && (reason == null || reason.isEmpty())) {
            // 这里可以选择是否强制要求驳回理由，目前设为可选
            // 如果需要强制，可以取消注释下面的代码
            // return ApiResponse.error(400, "驳回操作必须提供审核理由");
        }
        
        try {
            EnterpriseApplication result = service.reviewApplication(id, status, reason);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "审核失败: " + e.getMessage());
        }
    }

    /**
     * 根据统一社会信用代码查询申请状态
     * @param registrationNumber 统一社会信用代码
     * @return 申请状态，如果不存在则返回 -1（表示还没申请过）
     */
    @GetMapping("/status")
    public ApiResponse<Map<String, Integer>> getStatusByRegistrationNumber(@RequestParam String registrationNumber) {
        Integer status = service.getStatusByRegistrationNumber(registrationNumber);
        return ApiResponse.success(Map.of("status", status));
    }

    /**
     * 根据企业ID查询企业名称
     * @param enterpriseId 企业ID
     * @return 企业名称，如果不存在则返回 null
     */
    @GetMapping("/company-name")
    public ApiResponse<Map<String, String>> getCompanyNameByEnterpriseId(@RequestParam Long enterpriseId) {
        if (enterpriseId == null) {
            return ApiResponse.error(400, "企业ID不能为空");
        }
        try {
            String companyName = service.getCompanyNameByEnterpriseId(enterpriseId);
            if (companyName == null) {
                return ApiResponse.error(404, "未找到对应的企业信息");
            }
            return ApiResponse.success(Map.of("companyName", companyName));
        } catch (Exception e) {
            return ApiResponse.error(500, "查询企业名称失败: " + e.getMessage());
        }
    }

    /**
     * 获取所有审核通过的企业列表（用于下拉框选择）
     * @return 企业列表，每个元素包含 id 和 companyName
     */
    @GetMapping("/approved-companies")
    public ApiResponse<List<Map<String, Object>>> getApprovedCompanies() {
        try {
            List<Map<String, Object>> companies = service.getApprovedCompanies();
            return ApiResponse.success(companies);
        } catch (Exception e) {
            return ApiResponse.error(500, "获取企业列表失败: " + e.getMessage());
        }
    }
}

