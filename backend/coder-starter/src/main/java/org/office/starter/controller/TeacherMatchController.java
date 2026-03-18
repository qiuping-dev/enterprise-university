package org.office.starter.controller;

import jakarta.validation.Valid;
import org.office.starter.common.ApiResponse;
import org.office.starter.dto.MatchDetailDTO;
import org.office.starter.dto.TeacherMatchResponseRequest;
import org.office.starter.entity.TeacherInfo;
import org.office.starter.repository.TeacherInfoRepository;
import org.office.starter.service.TeacherEnterpriseMatchService;
import org.office.starter.util.MatchTokenUtil;
import org.office.starter.util.TokenUtil;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import jakarta.servlet.http.HttpServletRequest;

/**
 * 讲师 - 匹配管理控制器
 */
@RestController
@RequestMapping("/teacher/match")
public class TeacherMatchController {
    
    private final TeacherEnterpriseMatchService matchService;
    private final TeacherInfoRepository teacherInfoRepository;
    private final TokenUtil tokenUtil;
    private final MatchTokenUtil matchTokenUtil;
    
    public TeacherMatchController(
            TeacherEnterpriseMatchService matchService,
            TeacherInfoRepository teacherInfoRepository,
            TokenUtil tokenUtil,
            MatchTokenUtil matchTokenUtil) {
        this.matchService = matchService;
        this.teacherInfoRepository = teacherInfoRepository;
        this.tokenUtil = tokenUtil;
        this.matchTokenUtil = matchTokenUtil;
    }
    
    /**
     * 获取匹配详情（通过token验证）
     * GET /teacher/match/{matchId}?token=xxx
     */
    @GetMapping("/{matchId}")
    public ApiResponse<MatchDetailDTO> getMatchDetail(
            @PathVariable Long matchId,
            @RequestParam(required = false) String token,
            HttpServletRequest request) {
        try {
            Integer teacherInfoId = null;
            
            // 如果有token，使用token验证
            if (token != null && !token.trim().isEmpty()) {
                MatchTokenUtil.TokenInfo tokenInfo = matchTokenUtil.verifyToken(token);
                if (tokenInfo == null || !tokenInfo.getMatchId().equals(matchId)) {
                    return ApiResponse.error(401, "Token无效或已过期");
                }
                teacherInfoId = tokenInfo.getTeacherInfoId();
            } else {
                // 否则使用登录token验证
                Long userId = tokenUtil.getUserId(request);
                if (userId == null) {
                    return ApiResponse.error(401, "未登录");
                }
                
                TeacherInfo teacherInfo = teacherInfoRepository
                        .findFirstByUserIdOrderByCreatedAtDesc(String.valueOf(userId))
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, 
                                "未找到教师信息"));
                teacherInfoId = teacherInfo.getId();
            }
            
            // 验证权限
            if (!matchService.verifyTeacherAccess(matchId, teacherInfoId)) {
                return ApiResponse.error(403, "无权访问该匹配记录");
            }
            
            MatchDetailDTO detail = matchService.getMatchDetail(matchId);
            return ApiResponse.success(detail);
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            return ApiResponse.error(500, "获取匹配详情失败: " + e.getMessage());
        }
    }
    
    /**
     * 讲师响应匹配（同意）- GET方式（用于邮件链接直接调用）
     * GET /teacher/match/{matchId}/agree?token=xxx
     */
    @GetMapping(value = "/{matchId}/agree", produces = MediaType.TEXT_HTML_VALUE)
    public ResponseEntity<String> agreeMatchByGet(
            @PathVariable Long matchId,
            @RequestParam String token) {
        try {
            Integer teacherInfoId = getTeacherInfoId(matchId, token, null);
            
            TeacherMatchResponseRequest request = new TeacherMatchResponseRequest();
            request.setAgree(true);
            
            matchService.teacherResponse(matchId, teacherInfoId, request);
            
            MatchDetailDTO detail = matchService.getMatchDetail(matchId);
            String html = buildSuccessHtml("同意匹配", matchId, detail);
            
            return ResponseEntity.ok()
                    .contentType(MediaType.TEXT_HTML)
                    .body(html);
        } catch (ResponseStatusException e) {
            String html = buildErrorHtml("响应失败", e.getReason());
            return ResponseEntity.ok()
                    .contentType(MediaType.TEXT_HTML)
                    .body(html);
        } catch (Exception e) {
            String html = buildErrorHtml("响应失败", e.getMessage());
            return ResponseEntity.ok()
                    .contentType(MediaType.TEXT_HTML)
                    .body(html);
        }
    }

    /**
     * 讲师响应匹配（同意）
     * POST /teacher/match/{matchId}/agree?token=xxx
     */
    @PostMapping("/{matchId}/agree")
    public ApiResponse<MatchDetailDTO> agreeMatch(
            @PathVariable Long matchId,
            @RequestParam(required = false) String token,
            @RequestBody(required = false) TeacherMatchResponseRequest request,
            HttpServletRequest httpRequest) {
        try {
            Integer teacherInfoId = getTeacherInfoId(matchId, token, httpRequest);
            
            // 构建响应请求
            if (request == null) {
                request = new TeacherMatchResponseRequest();
            }
            request.setAgree(true);
            
            matchService.teacherResponse(matchId, teacherInfoId, request);
            
            MatchDetailDTO detail = matchService.getMatchDetail(matchId);
            return ApiResponse.success("响应成功", detail);
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            return ApiResponse.error(500, "响应失败: " + e.getMessage());
        }
    }
    
    /**
     * 讲师响应匹配（拒绝）- GET方式（用于邮件链接直接调用）
     * GET /teacher/match/{matchId}/reject?token=xxx
     */
    @GetMapping(value = "/{matchId}/reject", produces = MediaType.TEXT_HTML_VALUE)
    public ResponseEntity<String> rejectMatchByGet(
            @PathVariable Long matchId,
            @RequestParam String token) {
        try {
            Integer teacherInfoId = getTeacherInfoId(matchId, token, null);
            
            TeacherMatchResponseRequest request = new TeacherMatchResponseRequest();
            request.setAgree(false);
            
            matchService.teacherResponse(matchId, teacherInfoId, request);
            
            MatchDetailDTO detail = matchService.getMatchDetail(matchId);
            String html = buildSuccessHtml("拒绝匹配", matchId, detail);
            
            return ResponseEntity.ok()
                    .contentType(MediaType.TEXT_HTML)
                    .body(html);
        } catch (ResponseStatusException e) {
            String html = buildErrorHtml("响应失败", e.getReason());
            return ResponseEntity.ok()
                    .contentType(MediaType.TEXT_HTML)
                    .body(html);
        } catch (Exception e) {
            String html = buildErrorHtml("响应失败", e.getMessage());
            return ResponseEntity.ok()
                    .contentType(MediaType.TEXT_HTML)
                    .body(html);
        }
    }

    /**
     * 讲师响应匹配（拒绝）
     * POST /teacher/match/{matchId}/reject?token=xxx
     */
    @PostMapping("/{matchId}/reject")
    public ApiResponse<MatchDetailDTO> rejectMatch(
            @PathVariable Long matchId,
            @RequestParam(required = false) String token,
            @RequestBody(required = false) TeacherMatchResponseRequest request,
            HttpServletRequest httpRequest) {
        try {
            Integer teacherInfoId = getTeacherInfoId(matchId, token, httpRequest);
            
            // 构建响应请求
            if (request == null) {
                request = new TeacherMatchResponseRequest();
            }
            request.setAgree(false);
            
            matchService.teacherResponse(matchId, teacherInfoId, request);
            
            MatchDetailDTO detail = matchService.getMatchDetail(matchId);
            return ApiResponse.success("响应成功", detail);
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            return ApiResponse.error(500, "响应失败: " + e.getMessage());
        }
    }
    
    /**
     * 讲师响应匹配（通用接口，通过请求体指定同意或拒绝）
     * POST /teacher/match/{matchId}/response?token=xxx
     */
    @PostMapping("/{matchId}/response")
    public ApiResponse<MatchDetailDTO> responseMatch(
            @PathVariable Long matchId,
            @RequestParam(required = false) String token,
            @Valid @RequestBody TeacherMatchResponseRequest request,
            HttpServletRequest httpRequest) {
        try {
            Integer teacherInfoId = getTeacherInfoId(matchId, token, httpRequest);
            
            matchService.teacherResponse(matchId, teacherInfoId, request);
            
            MatchDetailDTO detail = matchService.getMatchDetail(matchId);
            return ApiResponse.success("响应成功", detail);
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            return ApiResponse.error(500, "响应失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取讲师信息ID（从token或登录信息）
     */
    private Integer getTeacherInfoId(Long matchId, String token, HttpServletRequest request) {
        // 如果有token，使用token验证
        if (token != null && !token.trim().isEmpty()) {
            MatchTokenUtil.TokenInfo tokenInfo = matchTokenUtil.verifyToken(token);
            if (tokenInfo == null || !tokenInfo.getMatchId().equals(matchId)) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token无效或已过期");
            }
            return tokenInfo.getTeacherInfoId();
        } else {
            // 否则使用登录token验证
            if (request == null) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "未提供token且未登录");
            }
            Long userId = tokenUtil.getUserId(request);
            if (userId == null) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "未登录");
            }
            
            TeacherInfo teacherInfo = teacherInfoRepository
                    .findFirstByUserIdOrderByCreatedAtDesc(String.valueOf(userId))
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, 
                            "未找到教师信息"));
            return teacherInfo.getId();
        }
    }

    /**
     * 构建成功HTML页面
     */
    private String buildSuccessHtml(String action, Long matchId, MatchDetailDTO detail) {
        String teacherName = detail.getTeacherInfo() != null && detail.getTeacherInfo().getFullName() != null
                ? detail.getTeacherInfo().getFullName() : "老师";
        String companyName = detail.getEnterprise() != null && detail.getEnterprise().getCompanyName() != null
                ? detail.getEnterprise().getCompanyName() : "未知企业";
        String statusText = detail.getMatchStatus() != null && detail.getMatchStatus() == 1
                ? "已同意" : "已拒绝";
        String statusColor = detail.getMatchStatus() != null && detail.getMatchStatus() == 1
                ? "#4CAF50" : "#f44336";
        String statusIcon = detail.getMatchStatus() != null && detail.getMatchStatus() == 1
                ? "✓" : "✗";

        return "<!DOCTYPE html>\n" +
                "<html>\n" +
                "<head>\n" +
                "    <meta charset=\"UTF-8\">\n" +
                "    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n" +
                "    <title>匹配响应成功</title>\n" +
                "    <style>\n" +
                "        * { margin: 0; padding: 0; box-sizing: border-box; }\n" +
                "        body { \n" +
                "            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Microsoft YaHei', Arial, sans-serif; \n" +
                "            line-height: 1.6; \n" +
                "            color: #333; \n" +
                "            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);\n" +
                "            min-height: 100vh;\n" +
                "            display: flex;\n" +
                "            align-items: center;\n" +
                "            justify-content: center;\n" +
                "            padding: 20px;\n" +
                "        }\n" +
                "        .container { \n" +
                "            max-width: 600px; \n" +
                "            width: 100%;\n" +
                "            background: white; \n" +
                "            border-radius: 12px; \n" +
                "            box-shadow: 0 10px 40px rgba(0,0,0,0.2);\n" +
                "            overflow: hidden;\n" +
                "        }\n" +
                "        .header { \n" +
                "            background: linear-gradient(135deg, " + statusColor + " 0%, " + statusColor + "dd 100%); \n" +
                "            color: white; \n" +
                "            padding: 40px 20px; \n" +
                "            text-align: center; \n" +
                "        }\n" +
                "        .header h1 { \n" +
                "            font-size: 32px; \n" +
                "            margin-bottom: 10px; \n" +
                "        }\n" +
                "        .header .icon { \n" +
                "            font-size: 64px; \n" +
                "            margin-bottom: 10px; \n" +
                "        }\n" +
                "        .content { \n" +
                "            padding: 30px; \n" +
                "        }\n" +
                "        .success-message { \n" +
                "            text-align: center; \n" +
                "            margin-bottom: 30px; \n" +
                "        }\n" +
                "        .success-message h2 { \n" +
                "            color: " + statusColor + "; \n" +
                "            font-size: 24px; \n" +
                "            margin-bottom: 10px; \n" +
                "        }\n" +
                "        .info-box { \n" +
                "            background: #f8f9fa; \n" +
                "            padding: 20px; \n" +
                "            border-radius: 8px; \n" +
                "            margin: 20px 0; \n" +
                "            border-left: 4px solid " + statusColor + "; \n" +
                "        }\n" +
                "        .info-item { \n" +
                "            margin: 12px 0; \n" +
                "            display: flex; \n" +
                "            justify-content: space-between; \n" +
                "        }\n" +
                "        .info-label { \n" +
                "            font-weight: 600; \n" +
                "            color: #666; \n" +
                "        }\n" +
                "        .info-value { \n" +
                "            color: #333; \n" +
                "            text-align: right; \n" +
                "            flex: 1; \n" +
                "            margin-left: 20px; \n" +
                "        }\n" +
                "        .footer { \n" +
                "            text-align: center; \n" +
                "            padding: 20px; \n" +
                "            color: #999; \n" +
                "            font-size: 14px; \n" +
                "            background: #f8f9fa; \n" +
                "        }\n" +
                "        .status-badge { \n" +
                "            display: inline-block; \n" +
                "            padding: 6px 16px; \n" +
                "            background: " + statusColor + "; \n" +
                "            color: white; \n" +
                "            border-radius: 20px; \n" +
                "            font-size: 14px; \n" +
                "            font-weight: 600; \n" +
                "        }\n" +
                "    </style>\n" +
                "</head>\n" +
                "<body>\n" +
                "    <div class=\"container\">\n" +
                "        <div class=\"header\">\n" +
                "            <div class=\"icon\">" + statusIcon + "</div>\n" +
                "            <h1>响应成功</h1>\n" +
                "        </div>\n" +
                "        <div class=\"content\">\n" +
                "            <div class=\"success-message\">\n" +
                "                <h2>您已成功" + action + "</h2>\n" +
                "                <p style=\"color: #666; margin-top: 10px;\">匹配响应已提交，系统已记录您的选择</p>\n" +
                "            </div>\n" +
                "            \n" +
                "            <div class=\"info-box\">\n" +
                "                <h3 style=\"margin-bottom: 15px; color: #333;\">匹配信息</h3>\n" +
                "                <div class=\"info-item\">\n" +
                "                    <span class=\"info-label\">匹配ID：</span>\n" +
                "                    <span class=\"info-value\">" + matchId + "</span>\n" +
                "                </div>\n" +
                "                <div class=\"info-item\">\n" +
                "                    <span class=\"info-label\">讲师姓名：</span>\n" +
                "                    <span class=\"info-value\">" + teacherName + "</span>\n" +
                "                </div>\n" +
                "                <div class=\"info-item\">\n" +
                "                    <span class=\"info-label\">企业名称：</span>\n" +
                "                    <span class=\"info-value\">" + companyName + "</span>\n" +
                "                </div>\n" +
                "                <div class=\"info-item\">\n" +
                "                    <span class=\"info-label\">响应状态：</span>\n" +
                "                    <span class=\"info-value\"><span class=\"status-badge\">" + statusText + "</span></span>\n" +
                "                </div>\n" +
                "            </div>\n" +
                "            \n" +
                "            <div style=\"text-align: center; margin-top: 30px; padding: 20px; background: #f0f7ff; border-radius: 8px;\">\n" +
                "                <p style=\"color: #666; margin-bottom: 10px;\">感谢您的响应！</p>\n" +
                "                <p style=\"color: #999; font-size: 14px;\">如有任何疑问，请联系系统管理员</p>\n" +
                "            </div>\n" +
                "        </div>\n" +
                "        <div class=\"footer\">\n" +
                "            <p>此页面由系统自动生成</p>\n" +
                "            <p>© 2026 世界企业大学</p>\n" +
                "        </div>\n" +
                "    </div>\n" +
                "</body>\n" +
                "</html>";
    }

    /**
     * 构建错误HTML页面
     */
    private String buildErrorHtml(String title, String message) {
        return "<!DOCTYPE html>\n" +
                "<html>\n" +
                "<head>\n" +
                "    <meta charset=\"UTF-8\">\n" +
                "    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n" +
                "    <title>响应失败</title>\n" +
                "    <style>\n" +
                "        * { margin: 0; padding: 0; box-sizing: border-box; }\n" +
                "        body { \n" +
                "            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Microsoft YaHei', Arial, sans-serif; \n" +
                "            line-height: 1.6; \n" +
                "            color: #333; \n" +
                "            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);\n" +
                "            min-height: 100vh;\n" +
                "            display: flex;\n" +
                "            align-items: center;\n" +
                "            justify-content: center;\n" +
                "            padding: 20px;\n" +
                "        }\n" +
                "        .container { \n" +
                "            max-width: 500px; \n" +
                "            width: 100%;\n" +
                "            background: white; \n" +
                "            border-radius: 12px; \n" +
                "            box-shadow: 0 10px 40px rgba(0,0,0,0.2);\n" +
                "            overflow: hidden;\n" +
                "        }\n" +
                "        .header { \n" +
                "            background: linear-gradient(135deg, #f44336 0%, #f44336dd 100%); \n" +
                "            color: white; \n" +
                "            padding: 40px 20px; \n" +
                "            text-align: center; \n" +
                "        }\n" +
                "        .header .icon { \n" +
                "            font-size: 64px; \n" +
                "            margin-bottom: 10px; \n" +
                "        }\n" +
                "        .header h1 { \n" +
                "            font-size: 28px; \n" +
                "        }\n" +
                "        .content { \n" +
                "            padding: 30px; \n" +
                "            text-align: center; \n" +
                "        }\n" +
                "        .error-message { \n" +
                "            background: #fff3cd; \n" +
                "            border: 1px solid #ffc107; \n" +
                "            border-radius: 8px; \n" +
                "            padding: 20px; \n" +
                "            margin: 20px 0; \n" +
                "            color: #856404; \n" +
                "        }\n" +
                "        .error-message p { \n" +
                "            margin: 10px 0; \n" +
                "            word-break: break-word; \n" +
                "        }\n" +
                "        .footer { \n" +
                "            text-align: center; \n" +
                "            padding: 20px; \n" +
                "            color: #999; \n" +
                "            font-size: 14px; \n" +
                "            background: #f8f9fa; \n" +
                "        }\n" +
                "    </style>\n" +
                "</head>\n" +
                "<body>\n" +
                "    <div class=\"container\">\n" +
                "        <div class=\"header\">\n" +
                "            <div class=\"icon\">⚠</div>\n" +
                "            <h1>" + title + "</h1>\n" +
                "        </div>\n" +
                "        <div class=\"content\">\n" +
                "            <div class=\"error-message\">\n" +
                "                <p><strong>错误信息：</strong></p>\n" +
                "                <p>" + (message != null ? message.replace("<", "&lt;").replace(">", "&gt;") : "未知错误") + "</p>\n" +
                "            </div>\n" +
                "            <p style=\"color: #666; margin-top: 20px;\">\n" +
                "                请检查链接是否有效，或联系系统管理员获取帮助。\n" +
                "            </p>\n" +
                "        </div>\n" +
                "        <div class=\"footer\">\n" +
                "            <p>此页面由系统自动生成</p>\n" +
                "            <p>© 2026 世界企业大学</p>\n" +
                "        </div>\n" +
                "    </div>\n" +
                "</body>\n" +
                "</html>";
    }
}
