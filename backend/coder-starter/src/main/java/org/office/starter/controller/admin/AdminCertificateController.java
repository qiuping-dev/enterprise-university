package org.office.starter.controller.admin;

import org.office.starter.common.ApiResponse;
import org.office.starter.dto.CertificateDTO;
import org.office.starter.entity.Certificate;
import org.office.starter.entity.EnterpriseApplication;
import org.office.starter.repository.EnterpriseApplicationRepository;
import org.office.starter.service.CertificateService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * 证书管理控制器（管理端）
 */
@RestController
@RequestMapping("/admin/certificates")
public class AdminCertificateController {

    private static final Logger logger = LoggerFactory.getLogger(AdminCertificateController.class);

    private final CertificateService certificateService;
    private final EnterpriseApplicationRepository enterpriseApplicationRepository;

    public AdminCertificateController(CertificateService certificateService,
                                      EnterpriseApplicationRepository enterpriseApplicationRepository) {
        this.certificateService = certificateService;
        this.enterpriseApplicationRepository = enterpriseApplicationRepository;
    }

    /**
     * 查询证书列表（按机构筛选）
     * GET /admin/certificates?enterpriseId=xxx
     */
    @GetMapping
    public ApiResponse<List<CertificateDTO>> listCertificates(
            @RequestParam(required = false) Long enterpriseId) {
        try {
            List<Certificate> certificates;
            if (enterpriseId != null) {
                certificates = certificateService.getEnterpriseCertificates(enterpriseId);
            } else {
                // 无筛选时返回空列表（避免全量查询）
                return ApiResponse.success(List.of());
            }

            List<CertificateDTO> dtos = certificates.stream()
                    .map(this::toDTO)
                    .collect(Collectors.toList());
            return ApiResponse.success(dtos);
        } catch (Exception e) {
            logger.error("查询证书列表失败: enterpriseId={}", enterpriseId, e);
            return ApiResponse.error(500, "查询证书列表失败: " + e.getMessage());
        }
    }

    /**
     * 查询证书详情
     * GET /admin/certificates/{id}
     */
    @GetMapping("/{id}")
    public ApiResponse<CertificateDTO> getCertificateDetail(@PathVariable Long id) {
        try {
            Optional<Certificate> certOpt = certificateService.getCertificateById(id);
            if (certOpt.isEmpty()) {
                return ApiResponse.error(404, "证书不存在");
            }
            return ApiResponse.success(toDTO(certOpt.get()));
        } catch (Exception e) {
            logger.error("查询证书详情失败: certId={}", id, e);
            return ApiResponse.error(500, "查询证书详情失败: " + e.getMessage());
        }
    }

    /**
     * 重新生成证书PDF
     * POST /admin/certificates/{id}/regenerate-pdf
     */
    @PostMapping("/{id}/regenerate-pdf")
    public ApiResponse<String> regeneratePdf(@PathVariable Long id) {
        try {
            certificateService.regeneratePdf(id);
            return ApiResponse.success("已触发PDF重新生成");
        } catch (Exception e) {
            logger.error("重新生成证书PDF失败: certId={}", id, e);
            return ApiResponse.error(500, "重新生成失败: " + e.getMessage());
        }
    }

    /**
     * 更新企业大学签章信息
     * PUT /admin/enterprise-applications/{id}/seal
     */
    @PutMapping("/enterprise-applications/{id}/seal")
    public ApiResponse<String> updateSeal(
            @PathVariable Long id,
            @RequestBody Map<String, String> sealInfo) {
        try {
            Optional<EnterpriseApplication> appOpt = enterpriseApplicationRepository.findById(id);
            if (appOpt.isEmpty()) {
                return ApiResponse.error(404, "企业大学不存在");
            }

            EnterpriseApplication app = appOpt.get();

            if (sealInfo.containsKey("principalName")) {
                app.setPrincipalName(sealInfo.get("principalName"));
            }
            if (sealInfo.containsKey("principalSignatureUrl")) {
                app.setPrincipalSignatureUrl(sealInfo.get("principalSignatureUrl"));
            }
            if (sealInfo.containsKey("sealImageUrl")) {
                app.setSealImageUrl(sealInfo.get("sealImageUrl"));
            }

            enterpriseApplicationRepository.save(app);
            logger.info("更新签章信息成功: enterpriseAppId={}", id);
            return ApiResponse.success("签章信息更新成功");
        } catch (Exception e) {
            logger.error("更新签章信息失败: enterpriseAppId={}", id, e);
            return ApiResponse.error(500, "更新签章信息失败: " + e.getMessage());
        }
    }

    private CertificateDTO toDTO(Certificate cert) {
        CertificateDTO dto = new CertificateDTO();
        dto.setId(cert.getId());
        dto.setExamId(cert.getExamId());
        dto.setExamName(cert.getCourseName());
        dto.setCertificateNumber(cert.getCertificateNumber());
        dto.setIssuedAt(cert.getIssuedAt());
        dto.setCertificateUrl(cert.getCertificateUrl());
        dto.setHolderName(cert.getHolderName());
        dto.setHolderGender(cert.getHolderGender());
        dto.setCourseName(cert.getCourseName());
        dto.setUniversityName(cert.getUniversityName());
        dto.setPrincipalName(cert.getPrincipalName());
        dto.setScore(cert.getScore());
        dto.setVerifyCode(cert.getVerifyCode());
        dto.setPdfGenerationStatus(cert.getPdfGenerationStatus());
        return dto;
    }
}
