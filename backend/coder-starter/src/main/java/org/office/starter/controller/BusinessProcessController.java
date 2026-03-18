package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.entity.UserBusinessProcess;
import org.office.starter.exception.BusinessProcessExistsException;
import org.office.starter.service.BusinessProcessService;
import org.office.starter.util.TokenUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import java.util.Map;

/**
 * 业务流程管理控制器
 * 提供业务流程的创建、查询、状态检查等接口
 */
@RestController
@RequestMapping("/v1/business-process")
public class BusinessProcessController {
    
    private static final Logger logger = LoggerFactory.getLogger(BusinessProcessController.class);
    
    private final BusinessProcessService businessProcessService;
    private final TokenUtil tokenUtil;
    
    public BusinessProcessController(BusinessProcessService businessProcessService, TokenUtil tokenUtil) {
        this.businessProcessService = businessProcessService;
        this.tokenUtil = tokenUtil;
    }
    
    /**
     * 创建业务流程
     * POST /v1/business-process/create
     * 
     * @param request 请求参数
     * @param httpRequest HTTP请求对象
     * @return 业务流程信息
     */
    @PostMapping("/create")
    public ApiResponse<UserBusinessProcess> createBusinessProcess(
            @RequestBody CreateBusinessProcessRequest request,
            HttpServletRequest httpRequest) {
        try {
            // 从token中获取enterpriseId和userId
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            Long userId = tokenUtil.getUserId(httpRequest);
            
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            UserBusinessProcess process = businessProcessService.createBusinessProcess(
                enterpriseId, userId, request.getServiceCode(), request.getAttach());
            
            return ApiResponse.success(process);
        } catch (BusinessProcessExistsException e) {
            // 如果已存在未完成的业务流程，返回该业务流程，message设置为"业务进行中"
            return ApiResponse.success("业务进行中", e.getExistingProcess());
        } catch (IllegalArgumentException e) {
            return ApiResponse.error(400, e.getMessage());
        } catch (Exception e) {
            logger.error("创建业务流程失败", e);
            return ApiResponse.error(500, "创建业务流程失败: " + e.getMessage());
        }
    }
    
    /**
     * 查询业务流程列表
     * GET /v1/business-process/list?serviceCode=xxx
     * 
     * @param serviceCode 项目代码（可选）
     * @param httpRequest HTTP请求对象
     * @return 业务流程列表
     */
    @GetMapping("/list")
    public ApiResponse<List<UserBusinessProcess>> getBusinessProcessList(
            @RequestParam(required = false) String serviceCode,
            HttpServletRequest httpRequest) {
        try {
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            Long userId = tokenUtil.getUserId(httpRequest);
            
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            List<UserBusinessProcess> processes = businessProcessService.getBusinessProcessList(
                enterpriseId, userId, serviceCode);
            
            return ApiResponse.success(processes);
        } catch (Exception e) {
            logger.error("查询业务流程列表失败", e);
            return ApiResponse.error(500, "查询业务流程列表失败: " + e.getMessage());
        }
    }
    
    /**
     * 检查业务流程状态
     * POST /v1/business-process/check-status
     * 
     * @param request 请求参数
     * @param httpRequest HTTP请求对象
     * @return 业务流程状态信息
     */
    @PostMapping("/check-status")
    public ApiResponse<Map<String, Object>> checkBusinessProcessStatus(
            @RequestBody CheckStatusRequest request,
            HttpServletRequest httpRequest) {
        try {
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            Long userId = tokenUtil.getUserId(httpRequest);
            
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            if (request.getProcessOrderNo() == null || request.getProcessOrderNo().trim().isEmpty()) {
                return ApiResponse.error(400, "流程单号不能为空");
            }
            
            Map<String, Object> result = businessProcessService.checkBusinessProcessStatus(
                enterpriseId, userId, request.getProcessOrderNo());
            
            return ApiResponse.success(result);
        } catch (Exception e) {
            logger.error("检查业务流程状态失败", e);
            return ApiResponse.error(500, "检查业务流程状态失败: " + e.getMessage());
        }
    }
    
    /**
     * 创建业务流程请求DTO
     */
    public static class CreateBusinessProcessRequest {
        private String serviceCode;
        private String attach;
        
        public String getServiceCode() {
            return serviceCode;
        }
        
        public void setServiceCode(String serviceCode) {
            this.serviceCode = serviceCode;
        }
        
        public String getAttach() {
            return attach;
        }
        
        public void setAttach(String attach) {
            this.attach = attach;
        }
    }
    
    /**
     * 检查状态请求DTO
     */
    public static class CheckStatusRequest {
        private String processOrderNo;
        
        public String getProcessOrderNo() {
            return processOrderNo;
        }
        
        public void setProcessOrderNo(String processOrderNo) {
            this.processOrderNo = processOrderNo;
        }
    }
}

