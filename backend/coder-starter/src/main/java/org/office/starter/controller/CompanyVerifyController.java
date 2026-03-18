package org.office.starter.controller;

import jakarta.validation.Valid;
import org.office.starter.common.ApiResponse;
import org.office.starter.dto.BusinessLicenseVerifyRequest;
import org.office.starter.dto.BusinessLicenseVerifyResponse;
import org.office.starter.dto.IdCardVerifyRequest;
import org.office.starter.dto.IdCardVerifyResponse;
import org.office.starter.service.CompanyVerifyService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

/**
 * 企业证件二要素验证控制器
 * <p>
 * 身份证二要素：POST /auth/company/verify/id-card
 * 营业执照二要素：POST /auth/company/verify/business-license
 */
@RestController
@RequestMapping("/auth/company/verify")
public class CompanyVerifyController {

    private final CompanyVerifyService companyVerifyService;

    public CompanyVerifyController(CompanyVerifyService companyVerifyService) {
        this.companyVerifyService = companyVerifyService;
    }

    /**
     * 身份证二要素验证（姓名 + 身份证号码）
     */
    @PostMapping("/id-card")
    public ApiResponse<IdCardVerifyResponse> verifyIdCard(@Valid @RequestBody IdCardVerifyRequest request) {
        try {
            IdCardVerifyResponse result = companyVerifyService.verifyIdCard(
                    request.getName(),
                    request.getIdNumber()
            );
            return ApiResponse.success(result);
        } catch (Exception ex) {
            return ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
                    "身份证核验服务异常: " + ex.getMessage());
        }
    }

    /**
     * 营业执照三要素验证（企业名称 + 统一社会信用代码 + 法人姓名）
     * 调用阿里云 VerifyBusinessLicense 进行核验
     */
    @PostMapping("/business-license")
    public ApiResponse<BusinessLicenseVerifyResponse> verifyBusinessLicense(
            @Valid @RequestBody BusinessLicenseVerifyRequest request) {
        try {
            BusinessLicenseVerifyResponse result = companyVerifyService.verifyBusinessLicense(
                    request.getCompanyName(),
                    request.getCreditCode(),
                    request.getLegalPersonName()
            );
            return ApiResponse.success(result);
        } catch (Exception ex) {
            return ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
                    "营业执照核验服务异常: " + ex.getMessage());
        }
    }
}
