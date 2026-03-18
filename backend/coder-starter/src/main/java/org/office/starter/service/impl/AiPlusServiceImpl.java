package org.office.starter.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.office.starter.config.AiPlusConfig;
import org.office.starter.dto.AiPlusLoginResponse;
import org.office.starter.dto.AiPlusTokenBundle;
import org.office.starter.service.AiPlusService;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestTemplate;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * AiPlus服务实现类
 */
@Service
public class AiPlusServiceImpl implements AiPlusService {

    private static final org.slf4j.Logger logger = org.slf4j.LoggerFactory.getLogger(AiPlusServiceImpl.class);

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final AiPlusConfig aiPlusConfig;

    public AiPlusServiceImpl(AiPlusConfig aiPlusConfig, RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
        this.objectMapper = new ObjectMapper();
        this.aiPlusConfig = aiPlusConfig;
    }

    @Override
    public AiPlusTokenBundle exchangeAuthorizationCode(String code, String redirectUri, String codeVerifier) {
        LinkedHashMap<String, String> form = new LinkedHashMap<>();
        form.put("grant_type", "authorization_code");
        form.put("code", code);
        form.put("redirect_uri", redirectUri);
        applyClientAuthentication(form);
        if (StringUtils.hasText(codeVerifier)) {
            form.put("code_verifier", codeVerifier);
        }
        JsonNode json = requestForToken(aiPlusConfig.buildApiUrl("/api/oauth2/token"), form);
        return toTokenBundle(json);
    }

    @Override
    public AiPlusLoginResponse.CompanyUser getUserInfoByAccessToken(String accessToken) {
        try {
            JsonNode data = requestForData(
                    aiPlusConfig.buildApiUrl("/api/oauth2/me"),
                    HttpMethod.GET,
                    null,
                    accessToken
            );
            return toCompanyUser(data);
        } catch (RuntimeException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("调用AiPlus API失败: " + e.getMessage(), e);
        }
    }

    @Override
    public AiPlusTokenBundle refreshAccessToken(String refreshToken) {
        LinkedHashMap<String, String> form = new LinkedHashMap<>();
        form.put("grant_type", "refresh_token");
        form.put("refresh_token", refreshToken);
        applyClientAuthentication(form);
        JsonNode json = requestForToken(aiPlusConfig.buildApiUrl("/api/oauth2/token"), form);
        AiPlusTokenBundle bundle = toTokenBundle(json);
        if (!StringUtils.hasText(bundle.getRefreshToken())) {
            bundle.setRefreshToken(refreshToken);
            bundle.setRefreshTokenExpireAt(parseExpireAtFromJwt(refreshToken));
        }
        return bundle;
    }

    @Override
    public void logout(String accessToken, String refreshToken) {
        try {
            requestForSuccessOnly(
                aiPlusConfig.buildApiUrl("/api/oauth2/logout"),
                HttpMethod.POST,
                null,
                accessToken
            );
        } catch (RuntimeException ex) {
            logger.warn("调用新 AiPlus 登出接口失败: {}", ex.getMessage());
        }
    }

    private void requestForSuccessOnly(String url, HttpMethod method, Object body, String bearerToken) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setAccept(java.util.Collections.singletonList(MediaType.APPLICATION_JSON));
            if (StringUtils.hasText(bearerToken)) {
                headers.setBearerAuth(bearerToken);
            }

            HttpEntity<?> entity = body == null ? new HttpEntity<>(headers) : new HttpEntity<>(body, headers);
            ResponseEntity<String> response = restTemplate.exchange(url, method, entity, String.class);
            String responseBody = response.getBody();
            if (!response.getStatusCode().is2xxSuccessful() || !StringUtils.hasText(responseBody)) {
                throw new RuntimeException("AiPlus 返回非成功响应");
            }
            JsonNode json = objectMapper.readTree(responseBody);
            int code = json.has("code") ? json.get("code").asInt() : 200;
            if (code != 200) {
                String message = getText(json, "message");
                throw new RuntimeException(StringUtils.hasText(message) ? message : "AiPlus 返回业务失败");
            }
        } catch (org.springframework.web.client.HttpStatusCodeException ex) {
            String responseBody = ex.getResponseBodyAsString();
            String message = StringUtils.hasText(responseBody) ? responseBody : ex.getMessage();
            throw new RuntimeException("AiPlus HTTP 调用失败: " + message, ex);
        } catch (Exception ex) {
            throw new RuntimeException("AiPlus 调用失败: " + ex.getMessage(), ex);
        }
    }

    private JsonNode requestForToken(String url, Map<String, String> formParams) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);
            headers.setAccept(java.util.Collections.singletonList(MediaType.APPLICATION_JSON));
            applyClientAuthentication(headers, formParams);

            String body = formParams.entrySet().stream()
                    .filter(entry -> StringUtils.hasText(entry.getValue()))
                    .map(entry -> encodeFormField(entry.getKey()) + "=" + encodeFormField(entry.getValue()))
                    .collect(Collectors.joining("&"));

            HttpEntity<String> entity = new HttpEntity<>(body, headers);
            ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.POST, entity, String.class);
            String responseBody = response.getBody();
            if (!response.getStatusCode().is2xxSuccessful() || !StringUtils.hasText(responseBody)) {
                throw new RuntimeException("AiPlus token 端点返回非成功响应");
            }
            return objectMapper.readTree(responseBody);
        } catch (org.springframework.web.client.HttpStatusCodeException ex) {
            throw new RuntimeException("AiPlus token 调用失败: " + ex.getResponseBodyAsString(), ex);
        } catch (Exception ex) {
            throw new RuntimeException("AiPlus token 调用失败: " + ex.getMessage(), ex);
        }
    }

    private JsonNode requestForData(String url, HttpMethod method, Object body, String bearerToken) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setAccept(java.util.Collections.singletonList(MediaType.APPLICATION_JSON));
            if (StringUtils.hasText(bearerToken)) {
                headers.setBearerAuth(bearerToken);
            }

            HttpEntity<?> entity = body == null ? new HttpEntity<>(headers) : new HttpEntity<>(body, headers);
            ResponseEntity<String> response = restTemplate.exchange(url, method, entity, String.class);
            String responseBody = response.getBody();
            if (!response.getStatusCode().is2xxSuccessful() || !StringUtils.hasText(responseBody)) {
                throw new RuntimeException("AiPlus 返回非成功响应");
            }

            JsonNode json = objectMapper.readTree(responseBody);
            int code = json.has("code") ? json.get("code").asInt() : 200;
            if (code != 200) {
                String message = getText(json, "message");
                throw new RuntimeException(StringUtils.hasText(message) ? message : "AiPlus 返回业务失败");
            }
            JsonNode data = json.get("data");
            if (data == null || data.isNull()) {
                throw new RuntimeException("AiPlus 返回空数据");
            }
            return data;
        } catch (org.springframework.web.client.HttpStatusCodeException ex) {
            String responseBody = ex.getResponseBodyAsString();
            String message = StringUtils.hasText(responseBody) ? responseBody : ex.getMessage();
            throw new RuntimeException("AiPlus HTTP 调用失败: " + message, ex);
        } catch (Exception ex) {
            throw new RuntimeException("AiPlus 调用失败: " + ex.getMessage(), ex);
        }
    }

    private AiPlusTokenBundle toTokenBundle(JsonNode json) {
        AiPlusTokenBundle bundle = new AiPlusTokenBundle();
        String accessToken = getText(json, "access_token");
        String refreshToken = getText(json, "refresh_token");
        bundle.setAccessToken(accessToken);
        bundle.setRefreshToken(refreshToken);

        Long expiresIn = getLong(json, "expires_in");
        if (expiresIn != null) {
            bundle.setAccessTokenExpireAt(LocalDateTime.now().plusSeconds(expiresIn));
        } else {
            bundle.setAccessTokenExpireAt(parseExpireAtFromJwt(accessToken));
        }
        bundle.setRefreshTokenExpireAt(parseExpireAtFromJwt(refreshToken));
        return bundle;
    }

    private AiPlusLoginResponse.CompanyUser toCompanyUser(JsonNode data) {
        AiPlusLoginResponse.CompanyUser user = new AiPlusLoginResponse.CompanyUser();
        user.setId(data.hasNonNull("id") ? data.get("id").asInt() : null);
        user.setName(firstText(data, "nickname", "username", "name"));
        user.setEmail(getText(data, "email"));
        user.setPhone(getText(data, "phone"));
        user.setAi_plus_no(firstText(data, "uuid", "ai_plus_no"));
        return user;
    }

    private String firstText(JsonNode data, String... fields) {
        for (String field : fields) {
            String value = getText(data, field);
            if (StringUtils.hasText(value)) {
                return value;
            }
        }
        return null;
    }

    private String getText(JsonNode data, String field) {
        if (data == null || !data.has(field) || data.get(field).isNull()) {
            return null;
        }
        return data.get(field).asText();
    }

    private Long getLong(JsonNode data, String field) {
        if (data == null || !data.has(field) || data.get(field).isNull()) {
            return null;
        }
        try {
            return data.get(field).asLong();
        } catch (Exception ignored) {
            return null;
        }
    }

    private String encodeFormField(String value) {
        return java.net.URLEncoder.encode(value, java.nio.charset.StandardCharsets.UTF_8);
    }

    private void applyClientAuthentication(LinkedHashMap<String, String> form) {
        form.put("client_id", aiPlusConfig.getAppId());
        if (!StringUtils.hasText(aiPlusConfig.getPersonal().getClientSecret())) {
            return;
        }
        form.remove("client_secret");
    }

    private void applyClientAuthentication(HttpHeaders headers, Map<String, String> formParams) {
        String clientSecret = aiPlusConfig.getPersonal().getClientSecret();
        if (StringUtils.hasText(clientSecret)) {
            headers.setBasicAuth(aiPlusConfig.getAppId(), clientSecret);
            formParams.remove("client_id");
            formParams.remove("client_secret");
            return;
        }
        formParams.put("client_id", aiPlusConfig.getAppId());
    }

    private LocalDateTime parseExpireAtFromJwt(String token) {
        try {
            if (!StringUtils.hasText(token)) {
                return null;
            }
            String[] parts = token.split("\\.");
            if (parts.length != 3) {
                return null;
            }

            byte[] decodedBytes = Base64.getUrlDecoder().decode(parts[1]);
            JsonNode payloadNode = objectMapper.readTree(new String(decodedBytes));
            if (payloadNode.has("exp")) {
                long exp = payloadNode.get("exp").asLong();
                return LocalDateTime.ofInstant(Instant.ofEpochSecond(exp), ZoneId.systemDefault());
            }
            return null;
        } catch (Exception ignored) {
            return null;
        }
    }
}

