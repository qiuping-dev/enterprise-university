package org.office.starter.service;

import org.office.starter.dto.CompanyBusinessLicenseOcrResponse;
import org.office.starter.dto.CompanyIdCardOcrResponse;

public interface CompanyOcrService {

    CompanyIdCardOcrResponse recognizeIdCard(String frontFileUrl, String backFileUrl);

    CompanyBusinessLicenseOcrResponse recognizeBusinessLicense(String fileUrl);
}
