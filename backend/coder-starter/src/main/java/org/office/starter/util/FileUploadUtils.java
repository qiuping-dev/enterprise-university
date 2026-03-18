package org.office.starter.util;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.net.URL;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.security.MessageDigest;
import java.util.UUID;

/**
 * 文件上传工具类
 * 提供文件保存、MD5计算等功能
 */
public class FileUploadUtils {
    
    private static final Logger logger = LoggerFactory.getLogger(FileUploadUtils.class);
    
    /**
     * PDF文件临时存储目录
     */
    private static final String PDF_UPLOAD_DIR = "temp/ai-library/pdfs";
    
    /**
     * 封面图片临时存储目录
     */
    private static final String COVER_UPLOAD_DIR = "temp/ai-library/covers";
    
    /**
     * 最大PDF文件大小（100MB）
     */
    private static final long MAX_PDF_SIZE = 100 * 1024 * 1024;
    
    /**
     * 最大封面图片大小（5MB）
     */
    private static final long MAX_COVER_SIZE = 5 * 1024 * 1024;
    
    /**
     * 保存PDF文件
     * 
     * @param file 文件对象
     * @return 文件信息对象，包含存储路径、文件名、大小、哈希值
     * @throws IOException 文件保存失败
     */
    public static FileInfo savePdfFile(MultipartFile file) throws IOException {
        // 校验文件
        validatePdfFile(file);
        
        // 生成唯一文件名
        String originalFilename = file.getOriginalFilename();
        String extension = getFileExtension(originalFilename);
        String storedFilename = UUID.randomUUID().toString() + "." + extension;
        
        // 创建上传目录
        Path uploadDir = Paths.get(PDF_UPLOAD_DIR);
        if (!Files.exists(uploadDir)) {
            Files.createDirectories(uploadDir);
        }
        
        // 保存文件
        Path filePath = uploadDir.resolve(storedFilename);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
        
        // 计算文件MD5
        String fileHash = calculateMD5(filePath.toFile());
        
        logger.info("PDF文件上传成功: 原始文件名={}, 存储文件名={}, 文件大小={}字节", 
                originalFilename, storedFilename, file.getSize());
        
        return new FileInfo(originalFilename, storedFilename, filePath.toString(), file.getSize(), fileHash);
    }
    
    /**
     * 保存封面图片
     * 
     * @param file 图片文件对象
     * @return 文件信息对象，包含存储路径、文件名、大小、哈希值
     * @throws IOException 文件保存失败
     */
    public static FileInfo saveCoverImage(MultipartFile file) throws IOException {
        // 校验文件
        validateCoverImage(file);
        
        // 生成唯一文件名
        String originalFilename = file.getOriginalFilename();
        String extension = getFileExtension(originalFilename);
        String storedFilename = UUID.randomUUID().toString() + "." + extension;
        
        // 创建上传目录
        Path uploadDir = Paths.get(COVER_UPLOAD_DIR);
        if (!Files.exists(uploadDir)) {
            Files.createDirectories(uploadDir);
        }
        
        // 保存文件
        Path filePath = uploadDir.resolve(storedFilename);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
        
        // 计算文件MD5
        String fileHash = calculateMD5(filePath.toFile());
        
        logger.info("封面图片上传成功: 原始文件名={}, 存储文件名={}, 文件大小={}字节", 
                originalFilename, storedFilename, file.getSize());
        
        return new FileInfo(originalFilename, storedFilename, filePath.toString(), file.getSize(), fileHash);
    }
    
    /**
     * 校验PDF文件
     */
    private static void validatePdfFile(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("PDF文件不能为空");
        }
        
        String filename = file.getOriginalFilename();
        if (filename == null || !filename.toLowerCase().endsWith(".pdf")) {
            throw new IllegalArgumentException("仅支持PDF文件格式");
        }
        
        if (file.getSize() > MAX_PDF_SIZE) {
            throw new IllegalArgumentException("PDF文件大小不能超过100MB");
        }
    }
    
    /**
     * 校验封面图片
     */
    private static void validateCoverImage(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("封面图片不能为空");
        }
        
        String filename = file.getOriginalFilename();
        if (filename == null) {
            throw new IllegalArgumentException("文件名不能为空");
        }
        
        String lowerFilename = filename.toLowerCase();
        if (!lowerFilename.endsWith(".jpg") && !lowerFilename.endsWith(".jpeg") 
                && !lowerFilename.endsWith(".png")) {
            throw new IllegalArgumentException("封面图片仅支持jpg、png格式");
        }
        
        if (file.getSize() > MAX_COVER_SIZE) {
            throw new IllegalArgumentException("封面图片大小不能超过5MB");
        }
    }
    
    /**
     * 获取文件扩展名
     */
    private static String getFileExtension(String filename) {
        if (filename == null || !filename.contains(".")) {
            return "";
        }
        return filename.substring(filename.lastIndexOf(".") + 1).toLowerCase();
    }
    
    /**
     * 计算文件MD5哈希值
     */
    public static String calculateMD5(File file) throws IOException {
        try (InputStream is = Files.newInputStream(file.toPath())) {
            MessageDigest md = MessageDigest.getInstance("MD5");
            byte[] buffer = new byte[8192];
            int length;
            while ((length = is.read(buffer)) != -1) {
                md.update(buffer, 0, length);
            }
            
            byte[] digest = md.digest();
            StringBuilder sb = new StringBuilder();
            for (byte b : digest) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (Exception e) {
            logger.error("计算文件MD5失败", e);
            throw new IOException("计算文件MD5失败: " + e.getMessage(), e);
        }
    }
    
    /**
     * 计算输入流的MD5哈希值
     */
    public static String calculateMD5(InputStream inputStream) throws IOException {
        try {
            MessageDigest md = MessageDigest.getInstance("MD5");
            byte[] buffer = new byte[8192];
            int length;
            while ((length = inputStream.read(buffer)) != -1) {
                md.update(buffer, 0, length);
            }
            
            byte[] digest = md.digest();
            StringBuilder sb = new StringBuilder();
            for (byte b : digest) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (Exception e) {
            logger.error("计算输入流MD5失败", e);
            throw new IOException("计算输入流MD5失败: " + e.getMessage(), e);
        }
    }
    
    /**
     * 文件服务器基础URL（用于拼接相对路径）
     */
    private static final String FILE_SERVER_BASE_URL = "https://doc.corporate-advisory.cn";
    
    /**
     * 规范化文件URL：如果是相对路径，拼接域名
     * 
     * @param fileUrl 文件URL（可能是完整URL或相对路径）
     * @return 完整的URL
     */
    private static String normalizeFileUrl(String fileUrl) {
        if (fileUrl == null || fileUrl.trim().isEmpty()) {
            throw new IllegalArgumentException("文件URL不能为空");
        }
        
        // 如果已经是完整URL（以http://或https://开头），直接返回
        if (fileUrl.startsWith("http://") || fileUrl.startsWith("https://")) {
            return fileUrl;
        }
        
        // 相对路径：拼接域名
        // 确保路径以/开头
        String normalizedPath = fileUrl.startsWith("/") ? fileUrl : "/" + fileUrl;
        
        // 确保baseUrl不以/结尾
        String baseUrl = FILE_SERVER_BASE_URL.endsWith("/") 
            ? FILE_SERVER_BASE_URL.substring(0, FILE_SERVER_BASE_URL.length() - 1)
            : FILE_SERVER_BASE_URL;
        
        return baseUrl + normalizedPath;
    }
    
    /**
     * 从URL下载文件并转换为MultipartFile
     * 
     * @param fileUrl 文件URL（可以是完整URL或相对路径）
     * @param filename 文件名
     * @return MultipartFile对象
     * @throws IOException 下载失败
     */
    public static MultipartFile downloadFileFromUrl(String fileUrl, String filename) throws IOException {
        try {
            // 规范化URL：如果是相对路径，自动拼接域名
            String fullUrl = normalizeFileUrl(fileUrl);
            URL url = new URL(fullUrl);
            
            try (InputStream inputStream = url.openStream()) {
                // 读取文件内容到字节数组（兼容Java 8）
                java.io.ByteArrayOutputStream buffer = new java.io.ByteArrayOutputStream();
                byte[] data = new byte[8192];
                int nRead;
                while ((nRead = inputStream.read(data, 0, data.length)) != -1) {
                    buffer.write(data, 0, nRead);
                }
                byte[] fileContent = buffer.toByteArray();
                
                // 根据文件扩展名确定Content-Type
                String contentType = getContentTypeFromFilename(filename);
                
                // 创建自定义的MultipartFile实现
                return new ByteArrayMultipartFile(
                    "file",
                    filename,
                    contentType,
                    fileContent
                );
            }
        } catch (Exception e) {
            logger.error("从URL下载文件失败: {}", fileUrl, e);
            throw new IOException("从URL下载文件失败: " + e.getMessage(), e);
        }
    }
    
    /**
     * 根据文件名获取Content-Type
     */
    private static String getContentTypeFromFilename(String filename) {
        if (filename == null) {
            return "application/octet-stream";
        }
        
        String lowerFilename = filename.toLowerCase();
        if (lowerFilename.endsWith(".pdf")) {
            return "application/pdf";
        } else if (lowerFilename.endsWith(".jpg") || lowerFilename.endsWith(".jpeg")) {
            return "image/jpeg";
        } else if (lowerFilename.endsWith(".png")) {
            return "image/png";
        } else {
            return "application/octet-stream";
        }
    }
    
    /**
     * 自定义MultipartFile实现类（用于从URL下载的文件）
     */
    private static class ByteArrayMultipartFile implements MultipartFile {
        private final String name;
        private final String originalFilename;
        private final String contentType;
        private final byte[] content;
        
        public ByteArrayMultipartFile(String name, String originalFilename, String contentType, byte[] content) {
            this.name = name;
            this.originalFilename = originalFilename;
            this.contentType = contentType;
            this.content = content;
        }
        
        @Override
        public String getName() {
            return name;
        }
        
        @Override
        public String getOriginalFilename() {
            return originalFilename;
        }
        
        @Override
        public String getContentType() {
            return contentType;
        }
        
        @Override
        public boolean isEmpty() {
            return content == null || content.length == 0;
        }
        
        @Override
        public long getSize() {
            return content != null ? content.length : 0;
        }
        
        @Override
        public byte[] getBytes() throws IOException {
            return content != null ? content.clone() : new byte[0];
        }
        
        @Override
        public InputStream getInputStream() throws IOException {
            return new ByteArrayInputStream(content != null ? content : new byte[0]);
        }
        
        @Override
        public void transferTo(File dest) throws IOException, IllegalStateException {
            if (content != null) {
                Files.write(dest.toPath(), content);
            }
        }
    }
    
    /**
     * 文件信息类
     */
    public static class FileInfo {
        private final String originalFilename;
        private final String storedFilename;
        private final String filePath;
        private final long fileSize;
        private final String fileHash;
        
        public FileInfo(String originalFilename, String storedFilename, String filePath, 
                       long fileSize, String fileHash) {
            this.originalFilename = originalFilename;
            this.storedFilename = storedFilename;
            this.filePath = filePath;
            this.fileSize = fileSize;
            this.fileHash = fileHash;
        }
        
        public String getOriginalFilename() {
            return originalFilename;
        }
        
        public String getStoredFilename() {
            return storedFilename;
        }
        
        public String getFilePath() {
            return filePath;
        }
        
        public long getFileSize() {
            return fileSize;
        }
        
        public String getFileHash() {
            return fileHash;
        }
    }
}
