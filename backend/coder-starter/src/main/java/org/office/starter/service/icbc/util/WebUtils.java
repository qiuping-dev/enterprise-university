package org.office.starter.service.icbc.util;

import okhttp3.*;
import org.office.starter.service.icbc.constant.IcbcConstants;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.TimeUnit;

/**
 * HTTP 工具类
 * 用于发送 HTTP 请求
 * 
 * @author system
 * @date 2025-01
 */
public class WebUtils {
    
    private static final Logger logger = LoggerFactory.getLogger(WebUtils.class);
    private static final String VERSION = "v2_20170324";
    private static final OkHttpClient httpClient = new OkHttpClient.Builder()
            .connectTimeout(8, TimeUnit.SECONDS)
            .readTimeout(30, TimeUnit.SECONDS)
            .build();
    
    /**
     * GET 请求
     * 
     * @param url 请求URL
     * @param params 请求参数
     * @param charset 字符集
     * @return 响应内容
     * @throws Exception 请求失败时抛出异常
     */
    public static String doGet(String url, Map<String, String> params, String charset) throws Exception {
        String getUrl = buildGetUrl(url, params, charset);
        
        Request request = new Request.Builder()
                .url(getUrl)
                .addHeader(IcbcConstants.VERSION_HEADER_NAME, VERSION)
                .get()
                .build();
        
        try (Response response = httpClient.newCall(request).execute()) {
            if (!response.isSuccessful()) {
                throw new Exception("Response status code is not valid. Status code: " + response.code());
            }
            String body = response.body() != null ? response.body().string() : "";
            return body;
        } catch (IOException e) {
            logger.error("GET request failed", e);
            throw new Exception("GET request failed: " + e.getMessage());
        }
    }
    
    /**
     * POST 请求
     * 
     * @param url 请求URL
     * @param params 请求参数
     * @param charset 字符集
     * @return 响应内容
     * @throws Exception 请求失败时抛出异常
     */
    public static String doPost(String url, Map<String, String> params, String charset) throws Exception {
        FormBody.Builder formBuilder = new FormBody.Builder();
        for (Map.Entry<String, String> entry : params.entrySet()) {
            formBuilder.add(entry.getKey(), entry.getValue());
        }
        
        Request request = new Request.Builder()
                .url(url)
                .addHeader(IcbcConstants.VERSION_HEADER_NAME, VERSION)
                .post(formBuilder.build())
                .build();
        
        try (Response response = httpClient.newCall(request).execute()) {
            if (!response.isSuccessful()) {
                throw new Exception("Response status code is not valid. Status code: " + response.code());
            }
            String body = response.body() != null ? response.body().string() : "";
            return body;
        } catch (IOException e) {
            logger.error("POST request failed", e);
            throw new Exception("POST request failed: " + e.getMessage());
        }
    }
    
    /**
     * 构建 GET URL
     * 
     * @param strUrl 基础URL
     * @param params 参数Map
     * @param charset 字符集
     * @return 完整的GET URL
     */
    public static String buildGetUrl(String strUrl, Map<String, String> params, String charset) {
        if (params == null || params.isEmpty()) {
            return strUrl;
        }
        
        StringBuilder urlBuilder = new StringBuilder(strUrl);
        if (!strUrl.contains("?")) {
            urlBuilder.append("?");
        } else if (!strUrl.endsWith("&") && !strUrl.endsWith("?")) {
            urlBuilder.append("&");
        }
        
        boolean first = true;
        for (Map.Entry<String, String> entry : params.entrySet()) {
            if (!first) {
                urlBuilder.append("&");
            }
            first = false;
            try {
                urlBuilder.append(URLEncoder.encode(entry.getKey(), charset))
                         .append("=")
                         .append(URLEncoder.encode(entry.getValue() != null ? entry.getValue() : "", charset));
            } catch (Exception e) {
                logger.error("URL encoding failed", e);
            }
        }
        
        return urlBuilder.toString();
    }
    
    /**
     * 构建有序签名字符串
     * 
     * @param path URL路径
     * @param params 参数Map
     * @return 有序签名字符串
     */
    public static String buildOrderedSignStr(String path, Map<String, String> params) {
        TreeMap<String, String> sortedParams = new TreeMap<>(params);
        StringBuilder signStr = new StringBuilder(path).append("?");
        
        boolean hasParam = false;
        for (Map.Entry<String, String> entry : sortedParams.entrySet()) {
            String key = entry.getKey();
            String value = entry.getValue();
            
            if (key != null && !key.isEmpty() && value != null && !value.isEmpty()) {
                if (hasParam) {
                    signStr.append("&");
                } else {
                    hasParam = true;
                }
                signStr.append(key).append("=").append(value);
            }
        }
        
        return signStr.toString();
    }
}

