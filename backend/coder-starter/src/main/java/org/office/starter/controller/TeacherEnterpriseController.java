package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.dto.TeacherEnterpriseDTO;
import org.office.starter.entity.EnterpriseApplication;
import org.office.starter.entity.TeacherInfo;
import org.office.starter.repository.TeacherInfoRepository;
import org.office.starter.service.TeacherEnterpriseDetailService;
import org.office.starter.service.TeacherEnterpriseService;
import org.office.starter.util.TokenUtil;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import jakarta.servlet.http.HttpServletRequest;
import java.util.List;

/**
 * 教师企业关联控制器
 * 提供教师企业关联管理的完整功能
 */
@RestController
@RequestMapping("/teacher/enterprises")
public class TeacherEnterpriseController {

    private final TeacherEnterpriseDetailService teacherEnterpriseDetailService;
    private final TeacherEnterpriseService teacherEnterpriseService;
    private final TeacherInfoRepository teacherInfoRepository;
    private final TokenUtil tokenUtil;

    public TeacherEnterpriseController(
            TeacherEnterpriseDetailService teacherEnterpriseDetailService,
            TeacherEnterpriseService teacherEnterpriseService,
            TeacherInfoRepository teacherInfoRepository,
            TokenUtil tokenUtil) {
        this.teacherEnterpriseDetailService = teacherEnterpriseDetailService;
        this.teacherEnterpriseService = teacherEnterpriseService;
        this.teacherInfoRepository = teacherInfoRepository;
        this.tokenUtil = tokenUtil;
    }

    /**
     * 获取当前登录教师关联的企业列表
     * GET /teacher/enterprises (实际路径: /api/teacher/enterprises，因为context-path=/api)
     * 
     * Response:
     * {
     *   "code": 200,
     *   "message": "success",
     *   "data": [
     *     {
     *       "id": 1,
     *       "teacherInfoId": 3,
     *       "enterpriseApplicationId": 5,
     *       "enterpriseId": 10,
     *       "companyName": "企业名称",
     *       "status": 1,
     *       "associatedAt": "2024-01-01T10:00:00",
     *       "videoCount": 10
     *     }
     *   ]
     * }
     */
    @GetMapping
    public ApiResponse<List<TeacherEnterpriseDTO>> getTeacherEnterprises(HttpServletRequest request) {
        try {
            // 获取当前登录用户ID
            Long userId = tokenUtil.getUserId(request);
            if (userId == null) {
                return ApiResponse.error(401, "未登录");
            }

            // 根据用户ID查找教师信息
            TeacherInfo teacherInfo = teacherInfoRepository.findFirstByUserIdOrderByCreatedAtDesc(
                    String.valueOf(userId))
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, 
                            "未找到教师信息，请先申请成为教师"));

            // 获取教师关联的企业列表
            List<TeacherEnterpriseDTO> enterprises = teacherEnterpriseDetailService
                    .getTeacherEnterprisesWithDetails(teacherInfo.getId());

            return ApiResponse.success(enterprises);
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            return ApiResponse.error(500, "获取企业列表失败: " + e.getMessage());
        }
    }

    /**
     * 获取企业详情
     * GET /teacher/enterprises/{enterpriseApplicationId} (实际路径: /api/teacher/enterprises/{enterpriseApplicationId})
     * 
     * Response:
     * {
     *   "code": 200,
     *   "message": "success",
     *   "data": {
     *     "id": 5,
     *     "companyName": "企业名称",
     *     "registrationNumber": "统一社会信用代码",
     *     ...
     *   }
     * }
     */
    @GetMapping("/{enterpriseApplicationId}")
    public ApiResponse<EnterpriseApplication> getEnterpriseDetail(
            @PathVariable Long enterpriseApplicationId) {
        try {
            EnterpriseApplication enterprise = teacherEnterpriseDetailService
                    .getEnterpriseDetail(enterpriseApplicationId);
            return ApiResponse.success(enterprise);
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            return ApiResponse.error(500, "获取企业详情失败: " + e.getMessage());
        }
    }

    /**
     * 添加企业关联
     * POST /teacher/enterprises (实际路径: /api/teacher/enterprises)
     * Content-Type: application/json
     * 
     * Request Body:
     * {
     *   "enterpriseApplicationIds": [1, 2, 3]
     * }
     */
    @PostMapping
    public ApiResponse<Void> addTeacherEnterprises(
            @RequestBody AddTeacherEnterprisesRequest request,
            HttpServletRequest httpRequest) {
        try {
            // 获取当前登录用户ID
            Long userId = tokenUtil.getUserId(httpRequest);
            if (userId == null) {
                return ApiResponse.error(401, "未登录");
            }

            // 根据用户ID查找教师信息
            TeacherInfo teacherInfo = teacherInfoRepository.findFirstByUserIdOrderByCreatedAtDesc(
                    String.valueOf(userId))
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, 
                            "未找到教师信息，请先申请成为教师"));

            // 获取现有关联的企业ID列表
            List<Long> existingIds = teacherEnterpriseService
                    .getEnterpriseApplicationIdsByTeacherInfoId(teacherInfo.getId());

            // 合并新的企业ID（去重）
            List<Long> allIds = new java.util.ArrayList<>(existingIds);
            if (request.getEnterpriseApplicationIds() != null) {
                for (Long id : request.getEnterpriseApplicationIds()) {
                    if (!allIds.contains(id)) {
                        allIds.add(id);
                    }
                }
            }

            // 保存关联关系
            teacherEnterpriseService.saveTeacherEnterprises(teacherInfo.getId(), allIds);

            return ApiResponse.success();
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            return ApiResponse.error(500, "添加企业关联失败: " + e.getMessage());
        }
    }

    /**
     * 移除企业关联
     * DELETE /teacher/enterprises/{enterpriseApplicationId} (实际路径: /api/teacher/enterprises/{enterpriseApplicationId})
     */
    @DeleteMapping("/{enterpriseApplicationId}")
    public ApiResponse<Void> removeTeacherEnterprise(
            @PathVariable Long enterpriseApplicationId,
            HttpServletRequest httpRequest) {
        try {
            // 获取当前登录用户ID
            Long userId = tokenUtil.getUserId(httpRequest);
            if (userId == null) {
                return ApiResponse.error(401, "未登录");
            }

            // 根据用户ID查找教师信息
            TeacherInfo teacherInfo = teacherInfoRepository.findFirstByUserIdOrderByCreatedAtDesc(
                    String.valueOf(userId))
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, 
                            "未找到教师信息，请先申请成为教师"));

            // 获取现有关联的企业ID列表
            List<Long> existingIds = teacherEnterpriseService
                    .getEnterpriseApplicationIdsByTeacherInfoId(teacherInfo.getId());

            // 移除指定的企业ID
            existingIds.remove(enterpriseApplicationId);

            // 保存更新后的关联关系
            teacherEnterpriseService.saveTeacherEnterprises(teacherInfo.getId(), existingIds);

            return ApiResponse.success();
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            return ApiResponse.error(500, "移除企业关联失败: " + e.getMessage());
        }
    }

    /**
     * 获取可关联的企业列表（已通过审核的企业）
     * GET /teacher/enterprises/available?keyword=关键词 (实际路径: /api/teacher/enterprises/available)
     * 
     * Query Parameters:
     * - keyword: 搜索关键词（可选，用于搜索企业名称）
     * 
     * Response:
     * {
     *   "code": 200,
     *   "message": "success",
     *   "data": [
     *     {
     *       "id": 1,
     *       "companyName": "企业名称",
     *       "registrationCountry": "中国"
     *     }
     *   ]
     * }
     */
    @GetMapping("/available")
    public ApiResponse<List<AvailableEnterpriseDTO>> getAvailableEnterprises(
            @RequestParam(required = false) String keyword) {
        try {
            List<EnterpriseApplication> enterprises = teacherEnterpriseDetailService
                    .getAvailableEnterprises(keyword);

            // 转换为DTO
            List<AvailableEnterpriseDTO> result = enterprises.stream()
                    .map(e -> {
                        AvailableEnterpriseDTO dto = new AvailableEnterpriseDTO();
                        dto.setId(e.getId());
                        dto.setCompanyName(e.getCompanyName());
                        dto.setRegistrationCountry(e.getRegistrationCountry());
                        return dto;
                    })
                    .collect(java.util.stream.Collectors.toList());

            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "获取可关联企业列表失败: " + e.getMessage());
        }
    }

    /**
     * 添加企业关联请求DTO
     */
    public static class AddTeacherEnterprisesRequest {
        private List<Long> enterpriseApplicationIds;

        public List<Long> getEnterpriseApplicationIds() {
            return enterpriseApplicationIds;
        }

        public void setEnterpriseApplicationIds(List<Long> enterpriseApplicationIds) {
            this.enterpriseApplicationIds = enterpriseApplicationIds;
        }
    }

    /**
     * 可关联企业DTO
     */
    public static class AvailableEnterpriseDTO {
        private Long id;
        private String companyName;
        private String registrationCountry;

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getCompanyName() {
            return companyName;
        }

        public void setCompanyName(String companyName) {
            this.companyName = companyName;
        }

        public String getRegistrationCountry() {
            return registrationCountry;
        }

        public void setRegistrationCountry(String registrationCountry) {
            this.registrationCountry = registrationCountry;
        }
    }
}
