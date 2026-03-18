package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.entity.AccreditationCertificate;
import org.office.starter.service.AccreditationCertificateService;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/**
 * 企业入驻认证证书控制器
 */
@RestController
@RequestMapping("/accreditation-certificates")
public class AccreditationCertificateController {

    private final AccreditationCertificateService service;

    public AccreditationCertificateController(AccreditationCertificateService service) {
        this.service = service;
    }

    /**
     * 根据企业申请ID查询认证证书（含 certificateUrl 用于下载）
     */
    @GetMapping("/by-application/{applicationId}")
    public ApiResponse<AccreditationCertificate> getByApplicationId(@PathVariable Long applicationId) {
        Optional<AccreditationCertificate> cert = service.getByEnterpriseApplicationId(applicationId);
        return cert.map(ApiResponse::success)
                .orElse(ApiResponse.error(404, "该企业尚未获得认证证书"));
    }

    /**
     * 公开验证认证证书真伪（无需登录）
     */
    @GetMapping("/verify/{verifyCode}")
    public ApiResponse<Map<String, Object>> verify(@PathVariable String verifyCode) {
        Optional<AccreditationCertificate> certOpt = service.getByVerifyCode(verifyCode);
        if (certOpt.isEmpty()) {
            Map<String, Object> result = new HashMap<>();
            result.put("valid", false);
            result.put("message", "证书不存在");
            return ApiResponse.success(result);
        }

        AccreditationCertificate cert = certOpt.get();
        Map<String, Object> result = new HashMap<>();
        result.put("valid", true);
        result.put("certificateNumber", cert.getCertificateNumber());
        result.put("universityName", cert.getUniversityName());
        result.put("issuedAt", cert.getIssuedAt().toString());
        result.put("expiresAt", cert.getExpiresAt() != null ? cert.getExpiresAt().toString() : "永久有效");
        return ApiResponse.success(result);
    }

    /**
     * 重新生成PDF并上传OSS
     */
    @PostMapping("/{id}/regenerate-pdf")
    public ApiResponse<Void> regeneratePdf(@PathVariable Long id) {
        service.regeneratePdf(id);
        return ApiResponse.success();
    }
}
