package org.office.starter.service.impl;

import com.aliyun.ocr_api20210707.Client;
import com.aliyun.ocr_api20210707.models.RecognizeBusinessLicenseRequest;
import com.aliyun.ocr_api20210707.models.RecognizeBusinessLicenseResponse;
import com.aliyun.ocr_api20210707.models.RecognizeIdcardRequest;
import com.aliyun.ocr_api20210707.models.RecognizeIdcardResponse;
import com.aliyun.teaopenapi.models.Config;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.office.starter.config.ImageTranslationProperties;
import org.office.starter.dto.CompanyBusinessLicenseOcrResponse;
import org.office.starter.dto.CompanyIdCardOcrResponse;
import org.office.starter.entity.DocumentOcrRecord;
import org.office.starter.repository.DocumentOcrRecordRepository;
import org.office.starter.service.CompanyOcrService;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.lang.reflect.Array;
import java.net.URI;
import java.net.URISyntaxException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR;

@Service
public class CompanyOcrServiceImpl implements CompanyOcrService {

    private static final TypeReference<Map<String, Object>> MAP_TYPE = new TypeReference<>() {
    };
    private static final TypeReference<Object> OBJECT_TYPE = new TypeReference<>() {
    };

    private final RestTemplate restTemplate;
    private final ImageTranslationProperties imageTranslationProperties;
    private final DocumentOcrRecordRepository documentOcrRecordRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public CompanyOcrServiceImpl(RestTemplate restTemplate,
                                 ImageTranslationProperties imageTranslationProperties,
                                 DocumentOcrRecordRepository documentOcrRecordRepository) {
        this.restTemplate = restTemplate;
        this.imageTranslationProperties = imageTranslationProperties;
        this.documentOcrRecordRepository = documentOcrRecordRepository;
    }

    @Override
    public CompanyIdCardOcrResponse recognizeIdCard(String frontFileUrl, String backFileUrl) {
        String normalizedFrontFileUrl = normalizeFileUrl(frontFileUrl);
        String normalizedBackFileUrl = normalizeFileUrl(backFileUrl);

        DocumentOcrRecord record = new DocumentOcrRecord();
        record.setBizType("ID_CARD");
        record.setFrontFileUrl(normalizedFrontFileUrl);
        record.setBackFileUrl(normalizedBackFileUrl);
        record.setOcrProvider(resolveProviderName());

        try {
            Map<String, Object> rawResult = recognizeIdCardViaProvider(normalizedFrontFileUrl, normalizedBackFileUrl);
            CompanyIdCardOcrResponse response = parseIdCardResponse(rawResult);
            String ocrStatus = determineIdCardStatus(rawResult);
            enrichIdCardResponse(response, normalizedFrontFileUrl, normalizedBackFileUrl, ocrStatus, rawResult);
            record.setOcrStatus(ocrStatus);
            record.setParsedResultJson(toJson(response));
            record.setRawResultJson(toJson(rawResult));
            documentOcrRecordRepository.save(record);
            return response;
        } catch (Exception ex) {
            Map<String, Object> errorRaw = buildErrorRaw("ID_CARD", ex.getMessage(), normalizedFrontFileUrl, normalizedBackFileUrl);
            record.setOcrStatus("FAILED");
            record.setParsedResultJson("{}");
            record.setRawResultJson(toJson(errorRaw));
            record.setErrorMessage(ex.getMessage());
            documentOcrRecordRepository.save(record);
            throw wrapAsOcrException(ex, "身份证OCR识别失败");
        }
    }

    @Override
    public CompanyBusinessLicenseOcrResponse recognizeBusinessLicense(String fileUrl) {
        String normalizedFileUrl = normalizeFileUrl(fileUrl);

        DocumentOcrRecord record = new DocumentOcrRecord();
        record.setBizType("BUSINESS_LICENSE");
        record.setSingleFileUrl(normalizedFileUrl);
        record.setOcrProvider(resolveProviderName());

        try {
            Map<String, Object> rawResult = recognizeBusinessLicenseViaProvider(normalizedFileUrl);
            CompanyBusinessLicenseOcrResponse response = parseBusinessLicenseResponse(rawResult);
            String ocrStatus = determineBusinessLicenseStatus(rawResult);
            enrichBusinessLicenseResponse(response, normalizedFileUrl, ocrStatus, rawResult);
            record.setOcrStatus(ocrStatus);
            record.setParsedResultJson(toJson(response));
            record.setRawResultJson(toJson(rawResult));
            documentOcrRecordRepository.save(record);
            return response;
        } catch (Exception ex) {
            Map<String, Object> errorRaw = buildErrorRaw("BUSINESS_LICENSE", ex.getMessage(), normalizedFileUrl, null);
            record.setOcrStatus("FAILED");
            record.setParsedResultJson("{}");
            record.setRawResultJson(toJson(errorRaw));
            record.setErrorMessage(ex.getMessage());
            documentOcrRecordRepository.save(record);
            throw wrapAsOcrException(ex, "营业执照OCR识别失败");
        }
    }

    private Map<String, Object> recognizeIdCardViaProvider(String frontFileUrl, String backFileUrl) throws Exception {
        if (hasAliyunConfig()) {
            Map<String, Object> raw = new LinkedHashMap<>();
            raw.put("provider", "ALIYUN_OCR");
            raw.put("front", callAliyunIdCard(frontFileUrl));
            raw.put("back", callAliyunIdCard(backFileUrl));
            return raw;
        }
        return callGenericProvider(Map.of(
                "bizType", "ID_CARD",
                "frontFileUrl", frontFileUrl,
                "backFileUrl", backFileUrl
        ));
    }

    private Map<String, Object> recognizeBusinessLicenseViaProvider(String fileUrl) throws Exception {
        if (hasAliyunConfig()) {
            Map<String, Object> raw = new LinkedHashMap<>();
            raw.put("provider", "ALIYUN_OCR");
            raw.put("result", callAliyunBusinessLicense(fileUrl));
            return raw;
        }
        return callGenericProvider(Map.of(
                "bizType", "BUSINESS_LICENSE",
                "fileUrl", fileUrl
        ));
    }

    private Map<String, Object> callAliyunIdCard(String fileUrl) throws Exception {
        RecognizeIdcardRequest request = new RecognizeIdcardRequest()
                .setUrl(fileUrl)
                .setOutputFigure(Boolean.FALSE);
        RecognizeIdcardResponse response = buildAliyunClient().recognizeIdcard(request);
        return normalizeAliyunResponse(
                Objects.requireNonNull(response.getBody(), "身份证 OCR 响应为空"),
                fileUrl
        );
    }

    private Map<String, Object> callAliyunBusinessLicense(String fileUrl) throws Exception {
        RecognizeBusinessLicenseRequest request = new RecognizeBusinessLicenseRequest().setUrl(fileUrl);
        RecognizeBusinessLicenseResponse response = buildAliyunClient().recognizeBusinessLicense(request);
        return normalizeAliyunResponse(
                Objects.requireNonNull(response.getBody(), "营业执照 OCR 响应为空"),
                fileUrl
        );
    }

    private Client buildAliyunClient() throws Exception {
        Config config = new Config()
                .setAccessKeyId(imageTranslationProperties.getOcrAccessKeyId())
                .setAccessKeySecret(imageTranslationProperties.getOcrAccessKeySecret());
        config.endpoint = imageTranslationProperties.getOcrEndpoint();
        return new Client(config);
    }

    private boolean hasAliyunConfig() {
        return hasText(imageTranslationProperties.getOcrAccessKeyId())
                && hasText(imageTranslationProperties.getOcrAccessKeySecret());
    }

    private Map<String, Object> normalizeAliyunResponse(Object responseBody, String fileUrl) {
        Map<String, Object> normalized = objectMapper.convertValue(responseBody, MAP_TYPE);
        Object code = normalized.get("code");
        if (code != null && !isSuccessfulCode(String.valueOf(code))) {
            String message = firstNonBlank(scalarAsString(normalized.get("message")), "阿里云OCR识别失败");
            throw new ResponseStatusException(INTERNAL_SERVER_ERROR, message);
        }

        Object rawData = normalized.get("data");
        Object parsedData = parseJsonLikeValue(rawData);
        if (parsedData != null) {
            normalized.put("data", parsedData);
        }
        normalized.putIfAbsent("sourceUrl", fileUrl);
        return normalized;
    }

    private Map<String, Object> callGenericProvider(Map<String, Object> body) {
        if (!hasText(imageTranslationProperties.getOcrUrl())) {
            throw new ResponseStatusException(INTERNAL_SERVER_ERROR, "未配置可用OCR服务");
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set(HttpHeaders.ACCEPT, MediaType.APPLICATION_JSON_VALUE);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
        String ocrUrl = Objects.requireNonNull(imageTranslationProperties.getOcrUrl());
        ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                ocrUrl,
                Objects.requireNonNull(org.springframework.http.HttpMethod.POST),
                entity,
                new ParameterizedTypeReference<>() {
                }
        );
        if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
            throw new ResponseStatusException(INTERNAL_SERVER_ERROR, "OCR服务调用失败");
        }

        Map<String, Object> rawBody = Objects.requireNonNull(response.getBody());
        Map<String, Object> normalized = new LinkedHashMap<>();
        for (Map.Entry<?, ?> entry : rawBody.entrySet()) {
            normalized.put(String.valueOf(entry.getKey()), parseJsonLikeValue(entry.getValue()));
        }
        Object nested = normalized.get("data");
        if (nested instanceof Map<?, ?> nestedMap) {
            Map<String, Object> dataMap = new LinkedHashMap<>();
            for (Map.Entry<?, ?> entry : nestedMap.entrySet()) {
                dataMap.put(String.valueOf(entry.getKey()), parseJsonLikeValue(entry.getValue()));
            }
            normalized.put("data", dataMap);
        }
        return normalized;
    }

    private CompanyIdCardOcrResponse parseIdCardResponse(Map<String, Object> rawResult) {
        CompanyIdCardOcrResponse response = new CompanyIdCardOcrResponse();
        response.setIdCardName(firstStringDeep(rawResult, "idCardName", "name", "姓名", "holderName", "姓名name"));
        response.setIdCardNumber(firstStringDeep(rawResult, "idCardNumber", "idNumber", "身份证号", "公民身份号码", "cardNumber", "号码"));
        response.setIdCardAddress(firstStringDeep(rawResult, "idCardAddress", "address", "住址", "地址"));
        response.setIdCardValidPeriod(extractValidPeriod(rawResult));
        response.setLegalPersonName(firstNonBlank(
                response.getIdCardName(),
                firstStringDeep(rawResult, "legalPersonName", "personName", "姓名")
        ));
        return response;
    }

    private CompanyBusinessLicenseOcrResponse parseBusinessLicenseResponse(Map<String, Object> rawResult) {
        CompanyBusinessLicenseOcrResponse response = new CompanyBusinessLicenseOcrResponse();
        response.setCompanyName(firstStringDeep(rawResult,
                "companyName", "enterpriseName", "name", "企业名称", "名称", "单位名称"));
        response.setCreditCode(firstStringDeep(rawResult,
                "creditCode", "registrationNumber", "统一社会信用代码", "统一社会信用代码/注册号", "社会信用代码"));
        response.setLegalPersonName(firstStringDeep(rawResult,
                "legalPersonName", "法人", "法人代表", "法定代表人", "代表人"));
        response.setCompanyAddress(firstStringDeep(rawResult,
                "companyAddress", "address", "住所", "营业场所", "公司住所", "经营场所"));
        return response;
    }

    private String determineIdCardStatus(Map<String, Object> rawResult) {
        boolean hasName = hasText(firstStringDeep(rawResult, "idCardName", "name", "姓名", "holderName"));
        boolean hasNumber = hasText(firstStringDeep(rawResult, "idCardNumber", "idNumber", "身份证号", "公民身份号码", "cardNumber"));
        return hasName && hasNumber ? "SUCCESS" : "PARTIAL_SUCCESS";
    }

    private String determineBusinessLicenseStatus(Map<String, Object> rawResult) {
        boolean hasCompanyName = hasText(firstStringDeep(rawResult, "companyName", "enterpriseName", "企业名称", "名称"));
        boolean hasCreditCode = hasText(firstStringDeep(rawResult, "creditCode", "registrationNumber", "统一社会信用代码", "统一社会信用代码/注册号"));
        return hasCompanyName && hasCreditCode ? "SUCCESS" : "PARTIAL_SUCCESS";
    }

    private String extractValidPeriod(Map<String, Object> rawResult) {
        String validPeriod = firstStringDeep(rawResult, "idCardValidPeriod", "validPeriod", "有效期限", "有效期");
        if (hasText(validPeriod)) {
            return validPeriod;
        }

        String startDate = firstStringDeep(rawResult, "startDate", "start_date", "签发日期", "起始日期");
        String endDate = firstStringDeep(rawResult, "endDate", "end_date", "失效日期", "截止日期");
        if (hasText(startDate) && hasText(endDate)) {
            return startDate + "-" + endDate;
        }
        return null;
    }

    private void enrichIdCardResponse(CompanyIdCardOcrResponse response,
                                      String frontFileUrl,
                                      String backFileUrl,
                                      String ocrStatus,
                                      Map<String, Object> raw) {
        response.setLegalRepIdCardFrontUrl(frontFileUrl);
        response.setLegalRepIdCardBackUrl(backFileUrl);
        response.setOcrStatus(ocrStatus);
        response.setRaw(raw);
    }

    private void enrichBusinessLicenseResponse(CompanyBusinessLicenseOcrResponse response,
                                               String fileUrl,
                                               String ocrStatus,
                                               Map<String, Object> raw) {
        response.setBusinessLicenseUrl(fileUrl);
        response.setOcrStatus(ocrStatus);
        response.setRaw(raw);
    }

    private Map<String, Object> buildErrorRaw(String bizType, String errorMessage, String primaryUrl, String secondaryUrl) {
        Map<String, Object> raw = new LinkedHashMap<>();
        raw.put("bizType", bizType);
        raw.put("provider", resolveProviderName());
        raw.put("failed", true);
        raw.put("errorMessage", errorMessage);
        raw.put("primaryUrl", primaryUrl);
        if (hasText(secondaryUrl)) {
            raw.put("secondaryUrl", secondaryUrl);
        }
        return raw;
    }

    private String normalizeFileUrl(String url) {
        if (!hasText(url)) {
            throw new ResponseStatusException(BAD_REQUEST, "文件地址不能为空");
        }

        String normalizedUrl = url.trim();
        if (!normalizedUrl.startsWith("http://") && !normalizedUrl.startsWith("https://")) {
            if (normalizedUrl.startsWith("/storage/") || normalizedUrl.startsWith("storage/")) {
                String baseUrl = imageTranslationProperties.getFileBaseUrl();
                if (!hasText(baseUrl)) {
                    throw new ResponseStatusException(BAD_REQUEST, "文件地址缺少域名，且服务端未配置文件基础地址");
                }
                String cleanBaseUrl = baseUrl.endsWith("/") ? baseUrl.substring(0, baseUrl.length() - 1) : baseUrl;
                String cleanPath = normalizedUrl.startsWith("/") ? normalizedUrl : "/" + normalizedUrl;
                normalizedUrl = cleanBaseUrl + cleanPath;
            }
        }

        validateTrustedUrl(normalizedUrl);
        return normalizedUrl;
    }

    private void validateTrustedUrl(String url) {
        try {
            URI uri = new URI(url.trim());
            String scheme = uri.getScheme();
            String host = uri.getHost();
            if (!"http".equalsIgnoreCase(scheme) && !"https".equalsIgnoreCase(scheme)) {
                throw new ResponseStatusException(BAD_REQUEST, "仅支持http或https文件地址");
            }
            if (!hasText(host) || !host.toLowerCase(Locale.ROOT).endsWith("corporate-advisory.cn")) {
                throw new ResponseStatusException(BAD_REQUEST, "仅允许识别受信任OSS域名文件");
            }
        } catch (URISyntaxException ex) {
            throw new ResponseStatusException(BAD_REQUEST, "文件地址格式错误");
        }
    }

    private String resolveProviderName() {
        if (hasAliyunConfig()) {
            return "ALIYUN_OCR";
        }
        if (hasText(imageTranslationProperties.getOcrUrl())) {
            return "CUSTOM_OCR";
        }
        return hasText(imageTranslationProperties.getProviderName())
                ? imageTranslationProperties.getProviderName()
                : "UNCONFIGURED_OCR";
    }

    private ResponseStatusException wrapAsOcrException(Exception ex, String defaultMessage) {
        if (ex instanceof ResponseStatusException responseStatusException) {
            return responseStatusException;
        }
        String message = hasText(ex.getMessage()) ? ex.getMessage() : defaultMessage;
        return new ResponseStatusException(INTERNAL_SERVER_ERROR, message, ex);
    }

    private String firstStringDeep(Object source, String... keys) {
        Set<String> normalizedKeys = new LinkedHashSet<>();
        for (String key : keys) {
            normalizedKeys.add(normalizeKey(key));
        }
        return findFirstStringDeep(source, normalizedKeys);
    }

    private String findFirstStringDeep(Object source, Set<String> normalizedKeys) {
        if (source == null) {
            return null;
        }
        if (source instanceof Map<?, ?> map) {
            for (Map.Entry<?, ?> entry : map.entrySet()) {
                if (normalizedKeys.contains(normalizeKey(String.valueOf(entry.getKey())))) {
                    String scalar = scalarAsString(entry.getValue());
                    if (hasText(scalar)) {
                        return scalar;
                    }
                }
            }
            for (Object value : map.values()) {
                String nested = findFirstStringDeep(value, normalizedKeys);
                if (hasText(nested)) {
                    return nested;
                }
            }
            return null;
        }
        if (source instanceof JsonNode jsonNode) {
            if (jsonNode.isObject()) {
                for (String key : iterable(jsonNode.fieldNames())) {
                    if (normalizedKeys.contains(normalizeKey(key))) {
                        String scalar = scalarAsString(jsonNode.get(key));
                        if (hasText(scalar)) {
                            return scalar;
                        }
                    }
                }
                for (JsonNode child : iterable(jsonNode.elements())) {
                    String nested = findFirstStringDeep(child, normalizedKeys);
                    if (hasText(nested)) {
                        return nested;
                    }
                }
            } else if (jsonNode.isArray()) {
                for (JsonNode child : jsonNode) {
                    String nested = findFirstStringDeep(child, normalizedKeys);
                    if (hasText(nested)) {
                        return nested;
                    }
                }
            }
            return null;
        }
        if (source instanceof Collection<?> collection) {
            for (Object item : collection) {
                String nested = findFirstStringDeep(item, normalizedKeys);
                if (hasText(nested)) {
                    return nested;
                }
            }
            return null;
        }
        if (source.getClass().isArray()) {
            int length = Array.getLength(source);
            for (int index = 0; index < length; index++) {
                String nested = findFirstStringDeep(Array.get(source, index), normalizedKeys);
                if (hasText(nested)) {
                    return nested;
                }
            }
            return null;
        }
        if (source instanceof String text) {
            Object parsed = parseJsonLikeValue(text);
            if (parsed != null && parsed != text) {
                return findFirstStringDeep(parsed, normalizedKeys);
            }
        }
        return null;
    }

    private <T> Iterable<T> iterable(java.util.Iterator<T> iterator) {
        List<T> items = new ArrayList<>();
        iterator.forEachRemaining(items::add);
        return items;
    }

    private Object parseJsonLikeValue(Object value) {
        if (!(value instanceof String text) || !hasText(text)) {
            return value;
        }
        String trimmed = text.trim();
        if (!(trimmed.startsWith("{") && trimmed.endsWith("}"))
                && !(trimmed.startsWith("[") && trimmed.endsWith("]"))) {
            return value;
        }
        try {
            return objectMapper.readValue(trimmed, OBJECT_TYPE);
        } catch (IOException ex) {
            return value;
        }
    }

    private String scalarAsString(Object value) {
        if (value == null) {
            return null;
        }
        if (value instanceof JsonNode jsonNode) {
            if (jsonNode.isValueNode()) {
                return hasText(jsonNode.asText()) ? jsonNode.asText().trim() : null;
            }
            return null;
        }
        if (value instanceof Map<?, ?> || value instanceof Collection<?> || value.getClass().isArray()) {
            return null;
        }
        String stringValue = String.valueOf(value).trim();
        return hasText(stringValue) ? stringValue : null;
    }

    private String normalizeKey(String key) {
        if (key == null) {
            return "";
        }
        return key.replace("_", "")
                .replace("-", "")
                .replace(" ", "")
                .toLowerCase(Locale.ROOT)
                .trim();
    }

    private boolean isSuccessfulCode(String code) {
        String normalized = code == null ? "" : code.trim().toLowerCase(Locale.ROOT);
        return normalized.isEmpty() || "200".equals(normalized) || "ok".equals(normalized) || "success".equals(normalized);
    }

    private String firstNonBlank(String preferred, String fallback) {
        return hasText(preferred) ? preferred : fallback;
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }

    private String toJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (JsonProcessingException e) {
            return "{}";
        }
    }
}
