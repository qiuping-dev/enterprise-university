package org.office.starter.service;

import org.office.starter.dto.BusinessLicenseVerifyResponse;
import org.office.starter.dto.IdCardVerifyResponse;

/**
 * 企业证件二要素验证服务
 * <p>
 * 身份证二要素：姓名 + 身份证号码 → 核验是否一致
 * 营业执照二要素：企业名称 + 统一社会信用代码 → 核验是否一致
 */
public interface CompanyVerifyService {

    /**
     * 身份证二要素验证（姓名 + 身份证号码）
     *
     * @param name     身份证姓名
     * @param idNumber 身份证号码
     * @return 验证结果
     */
    IdCardVerifyResponse verifyIdCard(String name, String idNumber);

    /**
     * 营业执照三要素验证（企业名称 + 统一社会信用代码 + 法人姓名）
     * 调用阿里云 VerifyBusinessLicense 进行核验
     *
     * @param companyName     企业名称
     * @param creditCode      统一社会信用代码
     * @param legalPersonName 法人姓名（OCR识别获取）
     * @return 验证结果
     */
    BusinessLicenseVerifyResponse verifyBusinessLicense(String companyName, String creditCode, String legalPersonName);
}
