package org.office.starter.controller.admin;

import jakarta.validation.Valid;
import org.office.starter.common.ApiResponse;
import org.office.starter.common.PageResponse;
import org.office.starter.dto.CreateMatchRequest;
import org.office.starter.dto.MatchDetailDTO;
import org.office.starter.entity.TeacherEnterprise;
import org.office.starter.service.TeacherEnterpriseMatchService;
import org.office.starter.util.TokenUtil;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import jakarta.servlet.http.HttpServletRequest;

/**
 * 管理员 - 讲师企业匹配管理控制器
 */
@RestController
@RequestMapping("/v1/admin/teacher-enterprise/match")
public class AdminTeacherEnterpriseMatchController {
    
    private final TeacherEnterpriseMatchService matchService;
    private final TokenUtil tokenUtil;
    
    public AdminTeacherEnterpriseMatchController(
            TeacherEnterpriseMatchService matchService,
            TokenUtil tokenUtil) {
        this.matchService = matchService;
        this.tokenUtil = tokenUtil;
    }
    
    /**
     * 创建匹配
     * POST /v1/admin/teacher-enterprise/match
     */
    @PostMapping
    public ApiResponse<TeacherEnterprise> createMatch(
            @Valid @RequestBody CreateMatchRequest request,
            HttpServletRequest httpRequest) {
        try {
            // 获取当前登录管理员ID
            Long userId = tokenUtil.getUserId(httpRequest);
            if (userId == null) {
                return ApiResponse.error(401, "未登录");
            }
            
            String matchedBy = userId.toString();
            TeacherEnterprise match = matchService.createMatch(request, matchedBy);
            
            return ApiResponse.success("匹配创建成功", match);
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            return ApiResponse.error(500, "创建匹配失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取匹配列表
     * GET /v1/admin/teacher-enterprise/matches
     */
    @GetMapping("/matches")
    public ApiResponse<PageResponse<MatchDetailDTO>> getMatchList(
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @RequestParam(required = false) Integer teacherInfoId,
            @RequestParam(required = false) Long enterpriseApplicationId,
            @RequestParam(required = false) Integer matchStatus,
            @RequestParam(required = false) String teacherNameOrEmail,
            @RequestParam(required = false) String companyName) {
        try {
            Pageable pageable = PageRequest.of(page - 1, pageSize);
            Page<MatchDetailDTO> result = matchService.getMatchList(
                    teacherInfoId, enterpriseApplicationId, matchStatus, 
                    teacherNameOrEmail, companyName, pageable);
            
            PageResponse<MatchDetailDTO> pageResponse = new PageResponse<>(
                    result.getTotalElements(),
                    page,
                    pageSize,
                    result.getContent()
            );
            
            return ApiResponse.success(pageResponse);
        } catch (Exception e) {
            return ApiResponse.error(500, "获取匹配列表失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取匹配详情
     * GET /v1/admin/teacher-enterprise/match/{matchId}
     */
    @GetMapping("/{matchId}")
    public ApiResponse<MatchDetailDTO> getMatchDetail(@PathVariable Long matchId) {
        try {
            MatchDetailDTO detail = matchService.getMatchDetail(matchId);
            return ApiResponse.success(detail);
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            return ApiResponse.error(500, "获取匹配详情失败: " + e.getMessage());
        }
    }
    
    /**
     * 取消匹配
     * DELETE /v1/admin/teacher-enterprise/match/{matchId}
     */
    @DeleteMapping("/{matchId}")
    public ApiResponse<Void> cancelMatch(@PathVariable Long matchId) {
        try {
            matchService.cancelMatch(matchId);
            return ApiResponse.success();
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            return ApiResponse.error(500, "取消匹配失败: " + e.getMessage());
        }
    }
}
