package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.*;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;

/**
 * 视频上传控制器
 */
@RestController
@RequestMapping("/upload")
public class VideoUploadController {

    private static final Logger logger = LoggerFactory.getLogger(VideoUploadController.class);
    
    private static final String OSS_UPLOAD_URL = "https://doc.corporate-advisory.cn/api/v1/upload";
    private static final String API_KEY = "c6d7ab55-fdc1-47b8-aebf-42a33aec5acb";
    
    private final RestTemplate restTemplate;

    public VideoUploadController(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    /**
     * 上传视频文件
     * POST /upload/video
     * Content-Type: multipart/form-data
     * 
     * Form Data:
     * - file: 视频文件
     * - enterpriseId: 企业ID（可选）
     * 
     * Response:
     * {
     *   "code": 200,
     *   "message": "success",
     *   "data": {
     *     "url": "https://storage.example.com/videos/video.mp4",
     *     "fileSize": 1024000000,
     *     "duration": "01:30:00"
     *   }
     * }
     */
    @PostMapping("/video")
    public ApiResponse<Map<String, Object>> uploadVideo(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "enterpriseId", required = false) Long enterpriseId) {
        try {
            // 验证文件
            if (file == null || file.isEmpty()) {
                return ApiResponse.error(400, "视频文件不能为空");
            }

            // 验证文件类型
            String originalFilename = file.getOriginalFilename();
            if (originalFilename == null) {
                return ApiResponse.error(400, "文件名不能为空");
            }

            String lowerFilename = originalFilename.toLowerCase();
            boolean isVideoFile = lowerFilename.endsWith(".mp4") || 
                                 lowerFilename.endsWith(".avi") || 
                                 lowerFilename.endsWith(".mov") || 
                                 lowerFilename.endsWith(".wmv") ||
                                 lowerFilename.endsWith(".flv") ||
                                 lowerFilename.endsWith(".mkv");
            
            if (!isVideoFile) {
                return ApiResponse.error(400, "仅支持视频文件格式（MP4、AVI、MOV、WMV、FLV、MKV）");
            }

            // 验证文件大小（建议不超过2GB）
            long maxSize = 2L * 1024 * 1024 * 1024; // 2GB
            if (file.getSize() > maxSize) {
                return ApiResponse.error(400, "视频文件大小不能超过2GB");
            }

            // 调用OSS上传服务
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("file", file.getResource());
            body.add("apiKey", API_KEY);

            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

            ResponseEntity<Map> response = restTemplate.postForEntity(
                    OSS_UPLOAD_URL, requestEntity, Map.class);

            if (response.getStatusCode() != HttpStatus.OK || response.getBody() == null) {
                return ApiResponse.error(500, "上传到OSS失败");
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> responseBody = (Map<String, Object>) response.getBody();
            String videoUrl = null;

            // 解析响应，获取文件URL
            if (responseBody.get("data") != null && responseBody.get("data") instanceof Map) {
                @SuppressWarnings("unchecked")
                Map<String, Object> data = (Map<String, Object>) responseBody.get("data");
                videoUrl = (String) data.get("url");
            } else if (responseBody.get("url") != null) {
                videoUrl = (String) responseBody.get("url");
            }

            if (videoUrl == null || videoUrl.trim().isEmpty()) {
                return ApiResponse.error(500, "上传成功但未返回文件URL");
            }

            // 构建返回结果（前端期望返回 { url: ... } 格式）
            Map<String, Object> result = new HashMap<>();
            result.put("url", videoUrl);
            result.put("fileSize", file.getSize());
            // 注意：视频时长需要从视频文件中解析，这里暂时返回null
            // 实际项目中可以使用FFmpeg等工具来获取视频时长
            result.put("duration", null); // 前端可以自行解析或使用其他方式获取

            logger.info("视频上传成功: 文件名={}, 文件大小={}字节, URL={}", 
                    originalFilename, file.getSize(), videoUrl);

            return ApiResponse.success(result);
        } catch (Exception e) {
            logger.error("视频上传失败", e);
            return ApiResponse.error(500, "视频上传失败: " + e.getMessage());
        }
    }
}
