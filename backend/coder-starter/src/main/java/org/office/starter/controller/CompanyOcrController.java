package org.office.starter.controller;

import jakarta.validation.Valid;
import org.office.starter.common.ApiResponse;
import org.office.starter.dto.CompanyBusinessLicenseOcrRequest;
import org.office.starter.dto.CompanyBusinessLicenseOcrResponse;
import org.office.starter.dto.CompanyIdCardOcrRequest;
import org.office.starter.dto.CompanyIdCardOcrResponse;
import org.office.starter.service.CompanyOcrService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/auth/company/ocr")
public class CompanyOcrController {

    private final CompanyOcrService companyOcrService;

    public CompanyOcrController(CompanyOcrService companyOcrService) {
        this.companyOcrService = companyOcrService;
    }

    @PostMapping("/id-card")
    public ApiResponse<CompanyIdCardOcrResponse> recognizeIdCard(@Valid @RequestBody CompanyIdCardOcrRequest request) {
        try {
            return ApiResponse.success(companyOcrService.recognizeIdCard(request.getFrontFileUrl(), request.getBackFileUrl()));
        } catch (ResponseStatusException ex) {
            return ApiResponse.error(ex.getStatusCode().value(), ex.getReason());
        } catch (Exception ex) {
            return ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "身份证识别失败: " + ex.getMessage());
        }
    }

    @PostMapping("/business-license")
    public ApiResponse<CompanyBusinessLicenseOcrResponse> recognizeBusinessLicense(@Valid @RequestBody CompanyBusinessLicenseOcrRequest request) {
        try {
            return ApiResponse.success(companyOcrService.recognizeBusinessLicense(request.getFileUrl()));
        } catch (ResponseStatusException ex) {
            return ApiResponse.error(ex.getStatusCode().value(), ex.getReason());
        } catch (Exception ex) {
            return ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "营业执照识别失败: " + ex.getMessage());
        }
    }
}
