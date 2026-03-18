package org.office.starter.service.impl;

import com.aliyun.cloudauth20190307.Client;
import com.aliyun.cloudauth20190307.models.Id2MetaVerifyRequest;
import com.aliyun.cloudauth20190307.models.Id2MetaVerifyResponse;
import com.aliyun.cloudauth20190307.models.Id2MetaVerifyResponseBody;
import com.aliyun.ocr_api20210707.models.VerifyBusinessLicenseRequest;
import com.aliyun.ocr_api20210707.models.VerifyBusinessLicenseResponse;
import com.aliyun.ocr_api20210707.models.VerifyBusinessLicenseResponseBody;
import com.aliyun.teaopenapi.models.Config;
import org.office.starter.config.ImageTranslationProperties;
import org.office.starter.dto.BusinessLicenseVerifyResponse;
import org.office.starter.dto.IdCardVerifyResponse;
import org.office.starter.service.CompanyVerifyService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.Locale;

/**
 * 企业证件二要素验证实现
 * <p>
 * 使用和 OCR 相同的阿里云 SDK 配置（AccessKeyId + AccessKeySecret）
 * <p>
 * 身份证二要素验证：阿里云实人认证 API - Id2MetaVerify
 * 营业执照核验：阿里云 OCR API - VerifyBusinessLicense
 * <p>
 * 文档：
 * - 身份证二要素：https://help.aliyun.com/document_detail/China-2Elements.html
 * - 企业二要素：https://help.aliyun.com/document_detail/enterprise-element-verification.html
 */
@Service
public class CompanyVerifyServiceImpl implements CompanyVerifyService {

    private static final Logger log = LoggerFactory.getLogger(CompanyVerifyServiceImpl.class);

    /**
     * 阿里云实人认证服务 Endpoint
     */
    private static final String CLOUDAUTH_ENDPOINT = "cloudauth.cn-shanghai.aliyuncs.com";

    private final ImageTranslationProperties properties;

    public CompanyVerifyServiceImpl(ImageTranslationProperties properties) {
        this.properties = properties;
    }

    // ==================== 身份证二要素验证 ====================

    @Override
    public IdCardVerifyResponse verifyIdCard(String name, String idNumber) {
        // 1. 前置格式校验
        String formatError = validateIdCardFormat(name, idNumber);
        if (formatError != null) {
            return new IdCardVerifyResponse(false, formatError);
        }

        // 2. 尝试阿里云实人认证 API（使用和 OCR 相同的 AccessKey 配置）
        if (hasAliyunConfig()) {
            try {
                return verifyIdCardViaAliyun(name.trim(), idNumber.trim().toUpperCase(Locale.ROOT));
            } catch (Exception ex) {
                log.error("阿里云身份证二要素核验调用失败: {}", ex.getMessage(), ex);
                return new IdCardVerifyResponse(false, "身份证核验服务调用失败: " + ex.getMessage());
            }
        }

        log.warn("未配置阿里云 AccessKey，无法进行身份证核验");
        return new IdCardVerifyResponse(false, "身份证核验服务未配置，请联系管理员");
    }

    /**
     * 阿里云实人认证 - 身份证二要素核验
     * 使用和 OCR 相同的 AccessKeyId / AccessKeySecret 配置
     */
    private IdCardVerifyResponse verifyIdCardViaAliyun(String name, String idNumber) throws Exception {
        Client client = buildCloudAuthClient();

        Id2MetaVerifyRequest request = new Id2MetaVerifyRequest()
                .setUserName(name)
                .setIdentifyNum(idNumber)
                // 阿里云二要素核验要求显式传入参数类型
                .setParamType("normal");

        Id2MetaVerifyResponse response = client.id2MetaVerify(request);
        Id2MetaVerifyResponseBody body = response.getBody();

        if (body == null) {
            throw new RuntimeException("身份证核验响应为空");
        }

        String code = body.getCode();
        String message = body.getMessage();

        // code=200 表示接口调用成功，需要看 ResultObject 判断核验结果
        if ("200".equals(code)) {
            Id2MetaVerifyResponseBody.Id2MetaVerifyResponseBodyResultObject result = body.getResultObject();
            if (result != null) {
                String bizCode = result.getBizCode();
                // bizCode=1: 一致；bizCode=2: 不一致；bizCode=3: 无记录
                if ("1".equals(bizCode)) {
                    return new IdCardVerifyResponse(true, "身份证二要素核验一致", 100);
                } else if ("2".equals(bizCode)) {
                    return new IdCardVerifyResponse(false, "姓名与身份证号码不一致", 0);
                } else if ("3".equals(bizCode)) {
                    return new IdCardVerifyResponse(false, "身份证号码无法查询到相关记录");
                } else {
                    return new IdCardVerifyResponse(false, "核验结果未知: " + bizCode);
                }
            }
            return new IdCardVerifyResponse(false, "核验结果为空");
        }

        // 其他错误
        return new IdCardVerifyResponse(false, "核验查询失败: " + message);
    }

    /**
     * 构建阿里云实人认证 Client
     * 复用 OCR 相同的 AccessKeyId / AccessKeySecret
     */
    private Client buildCloudAuthClient() throws Exception {
        Config config = new Config()
                .setAccessKeyId(properties.getOcrAccessKeyId())
                .setAccessKeySecret(properties.getOcrAccessKeySecret());
        config.endpoint = CLOUDAUTH_ENDPOINT;
        return new Client(config);
    }

    // ==================== 营业执照三要素核验 ====================

    @Override
    public BusinessLicenseVerifyResponse verifyBusinessLicense(String companyName, String creditCode, String legalPersonName) {
        // 1. 参数校验
        if (companyName == null || companyName.trim().isEmpty()) {
            return new BusinessLicenseVerifyResponse(false, "企业名称不能为空");
        }
        if (creditCode == null || creditCode.trim().isEmpty()) {
            return new BusinessLicenseVerifyResponse(false, "统一社会信用代码不能为空");
        }
        if (legalPersonName == null || legalPersonName.trim().isEmpty()) {
            return new BusinessLicenseVerifyResponse(false, "法人姓名不能为空");
        }

        // 2. 必须走阿里云核验，不做本地验证
        if (!hasAliyunConfig()) {
            log.error("未配置阿里云 AccessKey，无法进行营业执照核验");
            return new BusinessLicenseVerifyResponse(false,
                    "营业执照核验服务未配置，请联系管理员");
        }

            try {
            return verifyBusinessLicenseViaAliyun(
                    companyName.trim(),
                    creditCode.trim().toUpperCase(Locale.ROOT),
                    legalPersonName.trim()
            );
            } catch (Exception ex) {
            log.error("阿里云营业执照三要素核验调用失败: {}", ex.getMessage(), ex);
                return new BusinessLicenseVerifyResponse(false,
                        "营业执照核验服务调用失败: " + ex.getMessage());
            }
        }

    /**
     * 阿里云 OCR - 营业执照三要素核验
     * 企业名称 + 统一社会信用代码 + 法人姓名
     */
    private BusinessLicenseVerifyResponse verifyBusinessLicenseViaAliyun(String companyName, String creditCode, String legalPersonName) throws Exception {
        com.aliyun.ocr_api20210707.Client ocrClient = buildOcrClient();
        VerifyBusinessLicenseRequest request = new VerifyBusinessLicenseRequest()
                .setCompanyName(companyName)
                .setCreditCode(creditCode)
                .setLegalPerson(legalPersonName);

        VerifyBusinessLicenseResponse response = ocrClient.verifyBusinessLicense(request);
        VerifyBusinessLicenseResponseBody body = response.getBody();

        if (body == null) {
            throw new RuntimeException("企业核验响应为空");
        }

        String data = body.getData();
        Integer statusCode = response.getStatusCode();

        // 阿里云返回格式可能是 JSON: {"code":"0","data":true,"message":"..."}
        // 也可能是简单字符串: "true" / "false" / "20001" 等
        if (hasText(data)) {
            String trimmedData = data.trim();
            
            // 尝试解析 JSON 格式响应
            if (trimmedData.startsWith("{")) {
                try {
                    com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
                    com.fasterxml.jackson.databind.JsonNode jsonNode = mapper.readTree(trimmedData);
                    
                    String code = jsonNode.has("code") ? jsonNode.get("code").asText() : null;
                    boolean dataValue = jsonNode.has("data") && jsonNode.get("data").asBoolean(false);
                    String message = jsonNode.has("message") ? jsonNode.get("message").asText() : null;
                    
                    // code=0 且 data=true 表示核验通过
                    if ("0".equals(code) && dataValue) {
                        return new BusinessLicenseVerifyResponse(true, 
                                hasText(message) ? message : "企业工商信息核验一致");
                    }
                    
                    // 核验失败，返回具体原因
                    return new BusinessLicenseVerifyResponse(false, 
                            hasText(message) ? message : "企业信息不匹配");
                } catch (Exception e) {
                    log.warn("解析阿里云响应JSON失败，尝试按字符串处理: {}", e.getMessage());
                }
            }
            
            // 简单字符串格式处理
            if ("true".equalsIgnoreCase(trimmedData)) {
                return new BusinessLicenseVerifyResponse(true, "企业工商信息核验一致");
            }
            if ("20001".equals(trimmedData)) {
                return new BusinessLicenseVerifyResponse(false, "公司不存在");
            }
            if ("20002".equals(trimmedData)) {
                return new BusinessLicenseVerifyResponse(false, "法人姓名不一致");
            }
            if ("20003".equals(trimmedData)) {
                return new BusinessLicenseVerifyResponse(false, "统一社会信用代码不一致");
            }
            if ("false".equalsIgnoreCase(trimmedData)) {
                return new BusinessLicenseVerifyResponse(false, "企业信息不匹配");
            }
        }

        // HTTP 状态码 200 也可能表示成功
        if (statusCode != null && statusCode == 200) {
            return new BusinessLicenseVerifyResponse(true, "企业工商信息核验一致");
        }

        return new BusinessLicenseVerifyResponse(false, 
                hasText(data) ? "营业执照核验失败: " + data : "营业执照核验失败");
    }

    private com.aliyun.ocr_api20210707.Client buildOcrClient() throws Exception {
        Config config = new Config()
                .setAccessKeyId(properties.getOcrAccessKeyId())
                .setAccessKeySecret(properties.getOcrAccessKeySecret());
        config.endpoint = properties.getOcrEndpoint();
        return new com.aliyun.ocr_api20210707.Client(config);
    }

    // ==================== 配置检查 ====================

    /**
     * 检查是否配置了阿里云 AccessKey（复用 OCR 配置）
     */
    private boolean hasAliyunConfig() {
        return hasText(properties.getOcrAccessKeyId())
                && hasText(properties.getOcrAccessKeySecret());
    }

    // ==================== 格式校验工具 ====================

    /**
     * 身份证号码格式校验（含18位校验位算法）
     */
    private String validateIdCardFormat(String name, String idNumber) {
        if (name == null || name.trim().isEmpty()) {
            return "姓名不能为空";
        }
        if (idNumber == null || idNumber.trim().isEmpty()) {
            return "身份证号码不能为空";
        }

        String id = idNumber.trim().toUpperCase(Locale.ROOT);

        // 15位旧版身份证
        if (id.length() == 15) {
            if (!id.matches("^\\d{15}$")) {
                return "15位身份证号码应全部为数字";
            }
            return null;
        }

        // 18位新版身份证
        if (id.length() != 18) {
            return "身份证号码应为15位或18位";
        }

        if (!id.matches("^\\d{17}[\\dX]$")) {
            return "18位身份证号码格式不正确";
        }

        // 校验位验证
        int[] weights = {7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2};
        char[] checkCodes = {'1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2'};

        int sum = 0;
        for (int i = 0; i < 17; i++) {
            sum += (id.charAt(i) - '0') * weights[i];
        }
        char expectedCheck = checkCodes[sum % 11];
        if (id.charAt(17) != expectedCheck) {
            return "身份证号码校验位不正确";
        }

        return null;
    }

    /**
     * 统一社会信用代码格式校验（18位，含校验位算法）
     * <p>
     * 统一社会信用代码由18位字符组成：
     * - 第1位：登记管理部门代码
     * - 第2位：机构类别代码
     * - 第3-8位：登记管理机关行政区划码
     * - 第9-17位：主体标识码（组织机构代码）
     * - 第18位：校验码
     */
    private String validateCreditCodeFormat(String companyName, String creditCode) {
        if (companyName == null || companyName.trim().isEmpty()) {
            return "企业名称不能为空";
        }
        if (creditCode == null || creditCode.trim().isEmpty()) {
            return "统一社会信用代码不能为空";
        }

        String code = creditCode.trim().toUpperCase(Locale.ROOT);
        if (code.length() != 18) {
            return "统一社会信用代码应为18位";
        }

        // 基础字符集校验（不含 I, O, S, V, Z）
        if (!code.matches("^[0-9A-HJ-NPQRTUWXY]{18}$")) {
            return "统一社会信用代码包含无效字符";
        }

        // 校验位验证（GB 32100-2015 标准）
        String baseChars = "0123456789ABCDEFGHJKLMNPQRTUWXY";
        int[] weights = {1, 3, 9, 27, 19, 26, 16, 17, 20, 29, 25, 13, 8, 24, 10, 30, 28};

        int sum = 0;
        for (int i = 0; i < 17; i++) {
            int charIndex = baseChars.indexOf(code.charAt(i));
            if (charIndex < 0) {
                return "统一社会信用代码包含无效字符";
            }
            sum += charIndex * weights[i];
        }
        int remainder = 31 - (sum % 31);
        if (remainder == 31) {
            remainder = 0;
        }
        char expectedCheck = baseChars.charAt(remainder);
        if (code.charAt(17) != expectedCheck) {
            return "统一社会信用代码校验位不正确";
        }

        return null;
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }
}
