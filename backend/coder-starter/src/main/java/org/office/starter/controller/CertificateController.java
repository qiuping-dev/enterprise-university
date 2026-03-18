package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.dto.CertificateDTO;
import org.office.starter.dto.CertificateVerifyDTO;
import org.office.starter.entity.Certificate;
import org.office.starter.entity.Enterprise;
import org.office.starter.repository.EnterpriseRepository;
import org.office.starter.service.CertificateService;
import org.office.starter.util.CertificateSignUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * 证书控制器（学员端）
 */
@RestController
@RequestMapping("/certificates")
public class CertificateController {

    private static final Logger logger = LoggerFactory.getLogger(CertificateController.class);

    private final CertificateService certificateService;
    private final CertificateSignUtil certificateSignUtil;
    private final EnterpriseRepository enterpriseRepository;

    public CertificateController(CertificateService certificateService,
                                 CertificateSignUtil certificateSignUtil,
                                 EnterpriseRepository enterpriseRepository) {
        this.certificateService = certificateService;
        this.certificateSignUtil = certificateSignUtil;
        this.enterpriseRepository = enterpriseRepository;
    }

    /**
     * 查询当前用户的证书列表
     */
    @GetMapping
    public ApiResponse<List<CertificateDTO>> getMyCertificates(
            @RequestHeader("X-User-Id") Long userId) {
        try {
            List<Certificate> certificates = certificateService.getUserCertificates(userId.intValue());
            List<CertificateDTO> dtos = certificates.stream()
                    .map(this::toDTO)
                    .collect(Collectors.toList());
            return ApiResponse.success(dtos);
        } catch (Exception e) {
            logger.error("查询用户证书失败: userId={}", userId, e);
            return ApiResponse.error(500, "查询证书失败: " + e.getMessage());
        }
    }

    /**
     * 查询证书详情
     */
    @GetMapping("/{id}")
    public ApiResponse<CertificateDTO> getCertificateDetail(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id) {
        try {
            Optional<Certificate> certOpt = certificateService.getCertificateById(id);
            if (certOpt.isEmpty()) {
                return ApiResponse.error(404, "证书不存在");
            }

            Certificate cert = certOpt.get();
            if (!cert.getUserId().equals(userId.intValue())) {
                return ApiResponse.error(403, "无权查看此证书");
            }

            return ApiResponse.success(toDTO(cert));
        } catch (Exception e) {
            logger.error("查询证书详情失败: certId={}", id, e);
            return ApiResponse.error(500, "查询证书详情失败: " + e.getMessage());
        }
    }

    /**
     * 重新生成证书PDF
     */
    @PostMapping("/{id}/regenerate-pdf")
    public ApiResponse<String> regeneratePdf(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id) {
        try {
            Optional<Certificate> certOpt = certificateService.getCertificateById(id);
            if (certOpt.isEmpty()) {
                return ApiResponse.error(404, "证书不存在");
            }
            Certificate cert = certOpt.get();
            if (!cert.getUserId().equals(userId.intValue())) {
                return ApiResponse.error(403, "无权操作此证书");
            }
            certificateService.regeneratePdf(id);
            return ApiResponse.success("PDF生成已触发");
        } catch (Exception e) {
            logger.error("重新生成PDF失败: certId={}", id, e);
            return ApiResponse.error(500, "重新生成失败: " + e.getMessage());
        }
    }

    /**
     * 公开验证证书真伪（无需登录）
     */
    @GetMapping("/verify/{verifyCode}")
    public ApiResponse<CertificateVerifyDTO> verifyCertificate(@PathVariable String verifyCode) {
        try {
            Optional<Certificate> certOpt = certificateService.getCertificateByVerifyCode(verifyCode);

            CertificateVerifyDTO dto = new CertificateVerifyDTO();

            if (certOpt.isEmpty()) {
                dto.setValid(false);
                dto.setStatus("证书不存在");
                return ApiResponse.success(dto);
            }

            Certificate cert = certOpt.get();

            boolean signatureValid = certificateSignUtil.verify(
                    cert.getHmacSignature(),
                    cert.getCertificateNumber(),
                    cert.getHolderName(),
                    cert.getCourseName(),
                    cert.getIssuedAt());

            dto.setValid(signatureValid);
            dto.setCertificateNumber(cert.getCertificateNumber());
            dto.setHolderName(maskName(cert.getHolderName()));
            dto.setCourseName(cert.getCourseName());
            dto.setUniversityName(cert.getUniversityName());
            dto.setIssuedAt(cert.getIssuedAt());
            dto.setStatus(signatureValid ? "有效" : "签名验证失败");

            return ApiResponse.success(dto);
        } catch (Exception e) {
            logger.error("验证证书失败: verifyCode={}", verifyCode, e);
            return ApiResponse.error(500, "验证失败: " + e.getMessage());
        }
    }

    private String maskName(String name) {
        if (name == null || name.length() <= 1) {
            return name;
        }
        return name.charAt(0) + "*".repeat(name.length() - 1);
    }

    /**
     * Certificate实体转DTO
     * 从企业表实时补全 universityName 和 principalName（不依赖证书快照，确保数据准确）
     */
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
        dto.setScore(cert.getScore());
        dto.setVerifyCode(cert.getVerifyCode());
        dto.setPdfGenerationStatus(cert.getPdfGenerationStatus());

        // 从 wcu_enterprise 表实时取企业名称和法人
        dto.setUniversityName(cert.getUniversityName());
        dto.setPrincipalName(cert.getPrincipalName());

        if (cert.getEnterpriseId() != null && cert.getEnterpriseId() > 0) {
            enterpriseRepository.findById(cert.getEnterpriseId()).ifPresent(ent -> {
                if (ent.getName() != null && !ent.getName().isBlank()) {
                    dto.setUniversityName(ent.getName());
                }
                String president = ent.getLegalPersonName();
                if (president == null || president.isBlank()) president = ent.getContactPerson();
                if (president != null && !president.isBlank()) {
                    dto.setPrincipalName(president);
                }
            });
        }

        return dto;
    }
}
