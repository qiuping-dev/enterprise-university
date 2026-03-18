package org.office.starter.service.impl;

import jakarta.persistence.criteria.Predicate;
import org.office.starter.entity.*;
import org.office.starter.repository.*;
import org.office.starter.common.PageResponse;
import org.office.starter.service.AiLibraryBookService;
import org.office.starter.service.AiLibraryCategoryService;
import org.office.starter.service.RagflowSyncService;
import org.office.starter.util.FileUploadUtils;
import org.office.starter.util.JsonUtils;
import org.office.starter.util.ReadingTimeUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.scheduling.annotation.Async;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDDocumentInformation;
import org.apache.pdfbox.pdmodel.interactive.documentnavigation.outline.PDDocumentOutline;
import org.apache.pdfbox.pdmodel.interactive.documentnavigation.outline.PDOutlineItem;
import org.apache.pdfbox.pdmodel.interactive.documentnavigation.outline.PDOutlineNode;
import org.apache.pdfbox.text.PDFTextStripper;

import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.net.URL;
import java.nio.file.Files;
import java.time.LocalDateTime;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * AI图书馆书籍业务实现
 */
@Service
public class AiLibraryBookServiceImpl implements AiLibraryBookService {
    
    private static final Logger logger = LoggerFactory.getLogger(AiLibraryBookServiceImpl.class);
    private static final long CHAT_RETRY_MAX_FIRST_CALL_MS = 5000L;
    
    private final AiLibraryBookRepository bookRepository;
    private final AiLibraryCategoryRepository categoryRepository;
    private final AiLibraryPdfFileRepository pdfFileRepository;
    private final AiLibraryChapterRepository chapterRepository;
    private final AiLibraryUserFavoriteRepository favoriteRepository;
    private final AiLibraryReadingProgressRepository progressRepository;
    private final AiLibraryUserPreferenceRepository preferenceRepository;
    private final AiLibraryCategoryService categoryService;
    private final RagflowSyncService ragflowSyncService;
    
    public AiLibraryBookServiceImpl(
            AiLibraryBookRepository bookRepository,
            AiLibraryCategoryRepository categoryRepository,
            AiLibraryPdfFileRepository pdfFileRepository,
            AiLibraryChapterRepository chapterRepository,
            AiLibraryUserFavoriteRepository favoriteRepository,
            AiLibraryReadingProgressRepository progressRepository,
            AiLibraryUserPreferenceRepository preferenceRepository,
            AiLibraryCategoryService categoryService,
            RagflowSyncService ragflowSyncService) {
        this.bookRepository = bookRepository;
        this.categoryRepository = categoryRepository;
        this.pdfFileRepository = pdfFileRepository;
        this.chapterRepository = chapterRepository;
        this.favoriteRepository = favoriteRepository;
        this.progressRepository = progressRepository;
        this.preferenceRepository = preferenceRepository;
        this.categoryService = categoryService;
        this.ragflowSyncService = ragflowSyncService;
    }
    
    @Override
    @Transactional
    public BookUploadResult uploadBook(MultipartFile file, MultipartFile cover, String title,
                                      String author, String organization, Long categoryId,
                                      String categoryCode, String categoryName, String description,
                                      String tags, Long userId) throws Exception {
        
        // 1. 校验必填参数
        Objects.requireNonNull(file, "PDF文件不能为空");
        Objects.requireNonNull(title, "标题不能为空");
        Objects.requireNonNull(categoryId, "分类ID不能为空");
        Objects.requireNonNull(userId, "用户ID不能为空");
        
        // 2. 保存PDF文件
        FileUploadUtils.FileInfo pdfFileInfo = FileUploadUtils.savePdfFile(file);
        
        // 3. 检查文件是否已存在（根据MD5）
        Optional<AiLibraryPdfFile> existingPdfFile = pdfFileRepository.findByFileHash(pdfFileInfo.getFileHash());
        if (existingPdfFile.isPresent()) {
            // 文件已存在，查找对应的书籍
            AiLibraryPdfFile pdfFile = existingPdfFile.get();
            List<AiLibraryBook> existingBooks = bookRepository.findByPdfFileId(pdfFile.getId());
            if (!existingBooks.isEmpty()) {
                AiLibraryBook existingBook = existingBooks.get(0);
                return new BookUploadResult(
                    existingBook.getId(),
                    pdfFile.getId(),
                    existingBook.getStatus(),
                    "文件已存在，返回已上传的书籍"
                );
            }
        }
        
        // 4. 处理分类（如果用户新增分类）
        if (categoryCode != null && categoryName != null && !categoryCode.trim().isEmpty() 
                && !categoryName.trim().isEmpty()) {
            try {
                // 检查分类代码是否已存在，如果存在则使用已存在的分类
                Optional<AiLibraryCategory> existingCategory = categoryRepository.findByCode(categoryCode);
                if (existingCategory.isPresent()) {
                    // 分类已存在，使用已存在的分类ID
                    categoryId = existingCategory.get().getId();
                    logger.info("分类代码已存在，使用已存在的分类: code={}, id={}", categoryCode, categoryId);
                } else {
                    // 分类不存在，创建新分类
                    AiLibraryCategory newCategory = new AiLibraryCategory();
                    newCategory.setCode(categoryCode);
                    newCategory.setName(categoryName);
                    newCategory.setCreatedBy(userId);
                    AiLibraryCategory createdCategory = categoryService.createCategory(newCategory);
                    
                    // 更新categoryId为新创建的分类ID
                    categoryId = createdCategory.getId();
                    logger.info("创建新分类: code={}, id={}", categoryCode, categoryId);
                }
            } catch (ResponseStatusException e) {
                throw e;
            } catch (Exception e) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "创建分类失败: " + e.getMessage());
            }
        }
        
        // 5. 保存封面图片（如果提供）
        String coverUrl = null;
        if (cover != null && !cover.isEmpty()) {
            try {
                FileUploadUtils.FileInfo coverFileInfo = FileUploadUtils.saveCoverImage(cover);
                coverUrl = "/" + coverFileInfo.getFilePath().replace("\\", "/");
            } catch (Exception e) {
                logger.warn("封面图片上传失败: {}", e.getMessage());
                // 封面图片上传失败不影响主流程
            }
        }
        
        // 6. 创建PDF文件记录
        AiLibraryPdfFile pdfFile = new AiLibraryPdfFile();
        pdfFile.setOriginalFilename(pdfFileInfo.getOriginalFilename());
        pdfFile.setStoredFilename(pdfFileInfo.getStoredFilename());
        pdfFile.setFilePath(pdfFileInfo.getFilePath());
        pdfFile.setFileSize(pdfFileInfo.getFileSize());
        pdfFile.setFileHash(pdfFileInfo.getFileHash());
        pdfFile.setUploadUserId(userId);
        pdfFile.setProcessingStatus("pending");
        pdfFile = pdfFileRepository.save(pdfFile);
        
        // 7. 创建书籍记录
        AiLibraryBook book = new AiLibraryBook();
        book.setTitle(title);
        book.setAuthor(author);
        book.setOrganization(organization);
        book.setCoverUrl(coverUrl);
        book.setDescription(description);
        book.setCategoryId(categoryId);
        book.setPdfFileId(pdfFile.getId());
        book.setStatus("processing");
        book.setCreatedBy(userId);
        
        // 处理标签（逗号分隔转JSON）
        if (tags != null && !tags.trim().isEmpty()) {
            List<String> tagList = Arrays.stream(tags.split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .collect(Collectors.toList());
            book.setTags(JsonUtils.toJson(tagList));
        }
        
        book = bookRepository.save(book);
        
        // 8. 异步触发PDF处理任务（TODO: 实现异步处理）
        // 目前先标记为处理中，后续需要实现PDF解析任务
        processPdfAsync(pdfFile.getId(), book.getId());
        
        return new BookUploadResult(
            book.getId(),
            pdfFile.getId(),
            "processing",
            "文件已上传，正在处理中..."
        );
    }
    
    @Override
    @Transactional
    public BookUploadResult uploadBookByUrl(MultipartFile file, String coverUrl, String title,
                                           String author, String organization, Long categoryId,
                                           String categoryCode, String categoryName, String description,
                                           String tags, Long userId) throws Exception {
        
        // 1. 校验必填参数
        Objects.requireNonNull(file, "PDF文件不能为空");
        Objects.requireNonNull(title, "标题不能为空");
        Objects.requireNonNull(categoryId, "分类ID不能为空");
        Objects.requireNonNull(userId, "用户ID不能为空");
        
        // 2. 保存PDF文件到本地
        FileUploadUtils.FileInfo pdfFileInfo = FileUploadUtils.savePdfFile(file);
        
        // 3. 检查文件是否已存在（根据MD5）
        Optional<AiLibraryPdfFile> existingPdfFileOpt = pdfFileRepository.findByFileHash(pdfFileInfo.getFileHash());
        AiLibraryPdfFile pdfFile;
        
        if (existingPdfFileOpt.isPresent()) {
            // 文件已存在，使用已存在的PDF文件记录
            pdfFile = existingPdfFileOpt.get();
            
            // 检查是否已有对应的书籍
            List<AiLibraryBook> existingBooks = bookRepository.findByPdfFileId(pdfFile.getId());
            if (!existingBooks.isEmpty()) {
                // 如果已有书籍，返回已存在的书籍
                AiLibraryBook existingBook = existingBooks.get(0);
                return new BookUploadResult(
                    existingBook.getId(),
                    pdfFile.getId(),
                    existingBook.getStatus(),
                    "文件已存在，返回已上传的书籍"
                );
            }
            // 如果文件存在但没有对应的书籍，继续使用已存在的PDF文件记录创建新书籍
        } else {
            // 文件不存在，创建新的PDF文件记录
            pdfFile = new AiLibraryPdfFile();
            pdfFile.setOriginalFilename(pdfFileInfo.getOriginalFilename());
            pdfFile.setStoredFilename(pdfFileInfo.getStoredFilename());
            pdfFile.setFilePath(pdfFileInfo.getFilePath());
            pdfFile.setFileSize(pdfFileInfo.getFileSize());
            pdfFile.setFileHash(pdfFileInfo.getFileHash());
            pdfFile.setUploadUserId(userId);
            pdfFile.setProcessingStatus("pending");
            pdfFile = pdfFileRepository.save(pdfFile);
        }
        
        // 4. 处理分类（如果用户新增分类）
        if (categoryCode != null && categoryName != null && !categoryCode.trim().isEmpty() 
                && !categoryName.trim().isEmpty()) {
            try {
                // 检查分类代码是否已存在
                categoryRepository.findByCode(categoryCode).ifPresent(c -> {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "分类代码已存在: " + categoryCode);
                });
                
                // 创建新分类
                AiLibraryCategory newCategory = new AiLibraryCategory();
                newCategory.setCode(categoryCode);
                newCategory.setName(categoryName);
                newCategory.setCreatedBy(userId);
                AiLibraryCategory createdCategory = categoryService.createCategory(newCategory);
                
                // 更新categoryId为新创建的分类ID
                categoryId = createdCategory.getId();
            } catch (ResponseStatusException e) {
                throw e;
            } catch (Exception e) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "创建分类失败: " + e.getMessage());
            }
        }
        
        String finalCoverUrl = null;
        if (coverUrl != null && !coverUrl.trim().isEmpty()) {
            finalCoverUrl = coverUrl.trim();
        }
        
        // 6. 创建书籍记录
        AiLibraryBook book = new AiLibraryBook();
        book.setTitle(title);
        book.setAuthor(author);
        book.setOrganization(organization);
        book.setCoverUrl(finalCoverUrl);  // 直接使用OSS URL
        book.setDescription(description);
        book.setCategoryId(categoryId);
        book.setPdfFileId(pdfFile.getId());
        book.setStatus("processing");
        book.setCreatedBy(userId);
        
        // 处理标签（逗号分隔转JSON）
        if (tags != null && !tags.trim().isEmpty()) {
            List<String> tagList = Arrays.stream(tags.split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .collect(Collectors.toList());
            book.setTags(JsonUtils.toJson(tagList));
        }
        
        book = bookRepository.save(book);
        
        // 8. 异步触发PDF处理任务
        processPdfAsync(pdfFile.getId(), book.getId());
        
        return new BookUploadResult(
            book.getId(),
            pdfFile.getId(),
            "processing",
            "文件已上传，正在处理中..."
        );
    }
    
    @Override
    @Transactional
    public BookUploadResult uploadBookByPdfUrl(String pdfUrl, String pdfFilename, String coverUrl, String title,
                                               String author, String organization, Long categoryId,
                                               String categoryCode, String categoryName, String description,
                                               String tags, Long userId) throws Exception {
        
        // 1. 校验必填参数
        Objects.requireNonNull(pdfUrl, "PDF文件URL不能为空");
        Objects.requireNonNull(pdfFilename, "PDF文件名不能为空");
        Objects.requireNonNull(title, "标题不能为空");
        Objects.requireNonNull(categoryId, "分类ID不能为空");
        Objects.requireNonNull(userId, "用户ID不能为空");
        
        // 2. 规范化PDF URL（如果是相对路径，拼接域名）
        String normalizedPdfUrl = pdfUrl.trim();
        if (!normalizedPdfUrl.startsWith("http://") && !normalizedPdfUrl.startsWith("https://")) {
            // 相对路径，确保以/开头
            if (!normalizedPdfUrl.startsWith("/")) {
                normalizedPdfUrl = "/" + normalizedPdfUrl;
            }
            // 规范化路径：去除多余的斜杠（但保留开头的单个斜杠）
            normalizedPdfUrl = normalizedPdfUrl.replaceAll("/+", "/");
        }
        final String finalPdfUrl = normalizedPdfUrl; // 用于lambda表达式
        
        // 3. 检查URL是否已存在（根据URL查找）
        // 注意：由于URL可能不同但指向同一文件，这里只做简单检查
        // 可以根据实际需求决定是否需要更严格的去重逻辑
        Optional<AiLibraryPdfFile> existingPdfFileOpt = pdfFileRepository.findAll().stream()
                .filter(pf -> finalPdfUrl.equals(pf.getFilePath()))
                .findFirst();
        
        AiLibraryPdfFile pdfFile;
        
        if (existingPdfFileOpt.isPresent()) {
            // URL已存在，使用已存在的PDF文件记录
            pdfFile = existingPdfFileOpt.get();
            
            // 检查是否已有对应的书籍
            List<AiLibraryBook> existingBooks = bookRepository.findByPdfFileId(pdfFile.getId());
            if (!existingBooks.isEmpty()) {
                // 如果已有书籍，返回已存在的书籍
                AiLibraryBook existingBook = existingBooks.get(0);
                return new BookUploadResult(
                    existingBook.getId(),
                    pdfFile.getId(),
                    existingBook.getStatus(),
                    "文件URL已存在，返回已上传的书籍"
                );
            }
            // 如果URL存在但没有对应的书籍，继续使用已存在的PDF文件记录创建新书籍
        } else {
            // URL不存在，创建新的PDF文件记录
            pdfFile = new AiLibraryPdfFile();
            pdfFile.setOriginalFilename(pdfFilename);
            pdfFile.setStoredFilename(pdfFilename); // URL方式使用原始文件名
            pdfFile.setFilePath(finalPdfUrl); // 直接存储URL
            pdfFile.setFileSize(0L); // URL方式无法获取文件大小，设为0
            pdfFile.setFileHash("url:" + String.valueOf(finalPdfUrl.hashCode())); // 使用URL的hash作为唯一标识
            pdfFile.setUploadUserId(userId);
            pdfFile.setProcessingStatus("pending");
            pdfFile = pdfFileRepository.save(pdfFile);
        }
        
        // 4. 处理分类（如果用户新增分类）
        if (categoryCode != null && categoryName != null && !categoryCode.trim().isEmpty() 
                && !categoryName.trim().isEmpty()) {
            try {
                // 检查分类代码是否已存在，如果存在则使用已存在的分类
                Optional<AiLibraryCategory> existingCategory = categoryRepository.findByCode(categoryCode);
                if (existingCategory.isPresent()) {
                    // 分类已存在，使用已存在的分类ID
                    categoryId = existingCategory.get().getId();
                    logger.info("分类代码已存在，使用已存在的分类: code={}, id={}", categoryCode, categoryId);
                } else {
                    // 分类不存在，创建新分类
                    AiLibraryCategory newCategory = new AiLibraryCategory();
                    newCategory.setCode(categoryCode);
                    newCategory.setName(categoryName);
                    newCategory.setCreatedBy(userId);
                    AiLibraryCategory createdCategory = categoryService.createCategory(newCategory);
                    
                    // 更新categoryId为新创建的分类ID
                    categoryId = createdCategory.getId();
                    logger.info("创建新分类: code={}, id={}", categoryCode, categoryId);
                }
            } catch (ResponseStatusException e) {
                throw e;
            } catch (Exception e) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "创建分类失败: " + e.getMessage());
            }
        }
        
        // 5. 直接使用传入的封面URL（不下载，不重新保存）
        String finalCoverUrl = null;
        if (coverUrl != null && !coverUrl.trim().isEmpty()) {
            finalCoverUrl = coverUrl.trim();
        }
        
        // 6. 创建书籍记录
        AiLibraryBook book = new AiLibraryBook();
        book.setTitle(title);
        book.setAuthor(author);
        book.setOrganization(organization);
        book.setCoverUrl(finalCoverUrl);  // 直接使用OSS URL
        book.setDescription(description);
        book.setCategoryId(categoryId);
        book.setPdfFileId(pdfFile.getId());
        book.setStatus("active"); // URL方式直接设为active，不需要处理
        book.setCreatedBy(userId);
        
        // 处理标签（逗号分隔转JSON）
        if (tags != null && !tags.trim().isEmpty()) {
            List<String> tagList = Arrays.stream(tags.split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .collect(Collectors.toList());
            book.setTags(JsonUtils.toJson(tagList));
        }
        
        book = bookRepository.save(book);

        // 7. 同步到固定 RAGFlow 数据集并触发解析（任一步失败都抛错，触发接口失败）
        String ragflowDownloadUrl = resolvePdfDownloadUrlForRagflow(finalPdfUrl);
        byte[] pdfBytes = downloadPdfBytesForRagflow(ragflowDownloadUrl);
        List<String> ragflowDocumentIds = ragflowSyncService.syncDocumentAndParse(pdfBytes, pdfFilename);
        String ragflowDocumentId = pickLatestRagflowDocumentId(ragflowDocumentIds, "上传后同步");
        pdfFile.setRagflowDocumentId(ragflowDocumentId);
        pdfFileRepository.save(pdfFile);
        logger.info("已保存 RAGFlow document_id: bookId={}, pdfFileId={}, documentId={}",
                book.getId(), pdfFile.getId(), ragflowDocumentId);
        
        // 8. 启动异步处理PDF（从URL加载，提取页数、章节等信息）
        processPdfAsync(pdfFile.getId(), book.getId());
        
        return new BookUploadResult(
            book.getId(),
            pdfFile.getId(),
            "pending", // 改为pending，等待异步处理完成
            "上传成功，正在处理中"
        );
    }

    private String resolvePdfDownloadUrlForRagflow(String rawPdfUrl) {
        String url = rawPdfUrl == null ? "" : rawPdfUrl.trim();
        if (url.isEmpty()) {
            throw new RuntimeException("RAGFlow同步失败：PDF URL 为空");
        }

        if (url.startsWith("http://") || url.startsWith("https://")) {
            return url;
        }

        if (!url.startsWith("/")) {
            url = "/" + url;
        }
        url = url.replaceAll("/+", "/");
        return "https://doc.corporate-advisory.cn" + url;
    }

    private byte[] downloadPdfBytesForRagflow(String pdfUrl) {
        try {
            URL url = new URL(pdfUrl);
            java.net.URLConnection connection = url.openConnection();
            connection.setConnectTimeout(15000);
            connection.setReadTimeout(30000);
            try (InputStream inputStream = connection.getInputStream()) {
                byte[] pdfBytes = inputStream.readAllBytes();
                if (pdfBytes.length == 0) {
                    throw new RuntimeException("RAGFlow同步失败：下载到的PDF文件为空");
                }
                logger.info("RAGFlow同步前下载PDF成功: url={}, size={} bytes", pdfUrl, pdfBytes.length);
                return pdfBytes;
            }
        } catch (java.net.MalformedURLException e) {
            throw new RuntimeException("RAGFlow同步失败：PDF URL格式错误 - " + pdfUrl, e);
        } catch (java.net.SocketTimeoutException e) {
            throw new RuntimeException("RAGFlow同步失败：下载PDF超时 - " + pdfUrl, e);
        } catch (java.io.FileNotFoundException e) {
            throw new RuntimeException("RAGFlow同步失败：PDF文件不存在或无法访问 - " + pdfUrl, e);
        } catch (IOException e) {
            throw new RuntimeException("RAGFlow同步失败：下载PDF失败 - " + e.getMessage(), e);
        }
    }

    private byte[] loadPdfBytesForRagflow(AiLibraryPdfFile pdfFile) {
        String filePath = pdfFile.getFilePath();
        if (filePath == null || filePath.trim().isEmpty()) {
            throw new RuntimeException("RAGFlow同步失败：PDF文件路径为空");
        }

        String normalizedPath = filePath.trim().replace("\\", "/");
        if (normalizedPath.startsWith("http://") || normalizedPath.startsWith("https://")) {
            return downloadPdfBytesForRagflow(normalizedPath);
        }

        if (normalizedPath.startsWith("/storage/") || normalizedPath.startsWith("storage/")) {
            String ossRelativePath = normalizedPath.startsWith("/") ? normalizedPath : "/" + normalizedPath;
            String ragflowDownloadUrl = resolvePdfDownloadUrlForRagflow(ossRelativePath);
            return downloadPdfBytesForRagflow(ragflowDownloadUrl);
        }

        try {
            File localFile = new File(normalizedPath);
            if (!localFile.exists()) {
                throw new RuntimeException("RAGFlow同步失败：本地PDF文件不存在 - " + normalizedPath);
            }
            if (!localFile.isFile()) {
                throw new RuntimeException("RAGFlow同步失败：路径不是文件 - " + normalizedPath);
            }
            byte[] bytes = Files.readAllBytes(localFile.toPath());
            if (bytes.length == 0) {
                throw new RuntimeException("RAGFlow同步失败：本地PDF文件为空 - " + normalizedPath);
            }
            logger.info("RAGFlow同步前读取本地PDF成功: path={}, size={} bytes", normalizedPath, bytes.length);
            return bytes;
        } catch (IOException e) {
            throw new RuntimeException("RAGFlow同步失败：读取本地PDF失败 - " + e.getMessage(), e);
        }
    }

    private String ensureRagflowDocumentId(AiLibraryPdfFile pdfFile) {
        String existingId = pdfFile.getRagflowDocumentId();
        if (existingId != null && !existingId.trim().isEmpty()) {
            return existingId.trim();
        }

        String filename = pdfFile.getOriginalFilename();
        if (filename == null || filename.trim().isEmpty()) {
            filename = pdfFile.getStoredFilename();
        }
        if (filename == null || filename.trim().isEmpty()) {
            filename = "document.pdf";
        }

        byte[] pdfBytes = loadPdfBytesForRagflow(pdfFile);
        List<String> ragflowDocumentIds = ragflowSyncService.syncDocumentAndParse(pdfBytes, filename);
        if (ragflowDocumentIds == null || ragflowDocumentIds.isEmpty()) {
            throw new RuntimeException("RAGFlow同步失败：未返回document_id");
        }

        String newDocumentId = pickLatestRagflowDocumentId(ragflowDocumentIds, "自动补齐");
        if (newDocumentId == null || newDocumentId.trim().isEmpty()) {
            throw new RuntimeException("RAGFlow同步失败：返回的document_id为空");
        }

        pdfFile.setRagflowDocumentId(newDocumentId.trim());
        pdfFileRepository.save(pdfFile);
        logger.info("自动补齐RAGFlow document_id成功: pdfFileId={}, documentId={}", pdfFile.getId(), newDocumentId);
        return newDocumentId.trim();
    }

    /**
     * RAGFlow 上传接口在部分场景下可能返回多个 document_id。
     * 为避免误取历史文档，优先选择列表末尾的非空ID（通常对应当前最新上传）。
     */
    private String pickLatestRagflowDocumentId(List<String> ragflowDocumentIds, String operation) {
        if (ragflowDocumentIds == null || ragflowDocumentIds.isEmpty()) {
            throw new RuntimeException("RAGFlow" + operation + "失败：未返回document_id");
        }
        for (int i = ragflowDocumentIds.size() - 1; i >= 0; i--) {
            String candidate = ragflowDocumentIds.get(i);
            if (candidate != null && !candidate.trim().isEmpty()) {
                return candidate.trim();
            }
        }
        throw new RuntimeException("RAGFlow" + operation + "失败：返回的document_id为空");
    }
    
    @Override
    public ProcessingStatus getProcessingStatus(Long bookId) {
        Objects.requireNonNull(bookId, "书籍ID不能为空");
        
        AiLibraryBook book = bookRepository.findById(bookId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "书籍不存在: " + bookId));
        
        AiLibraryPdfFile pdfFile = pdfFileRepository.findById(book.getPdfFileId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "PDF文件不存在"));
        
        String status = book.getStatus();
        int progress = 0;
        String message = "";
        
        if ("processing".equals(status)) {
            progress = 50; // 默认进度
            message = "正在提取章节信息...";
        } else if ("active".equals(status)) {
            progress = 100;
            message = "处理完成";
        } else if ("failed".equals(status)) {
            progress = 0;
            message = "处理失败: " + pdfFile.getProcessingError();
        }
        
        return new ProcessingStatus(bookId, status, progress, message);
    }

    @Override
    public AiChatResult chatWithBook(Long bookId, String message, String conversationId, Long userId) {
        Objects.requireNonNull(bookId, "书籍ID不能为空");
        Objects.requireNonNull(userId, "用户ID不能为空");
        if (message == null || message.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "消息内容不能为空");
        }

        AiLibraryBook book = bookRepository.findById(bookId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "书籍不存在: " + bookId));

        AiLibraryPdfFile pdfFile = pdfFileRepository.findById(book.getPdfFileId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "PDF文件不存在"));

        String ragflowDocumentId = pdfFile.getRagflowDocumentId();
        if (ragflowDocumentId == null || ragflowDocumentId.trim().isEmpty()) {
            try {
                ragflowDocumentId = ensureRagflowDocumentId(pdfFile);
            } catch (Exception e) {
                logger.error("自动补齐RAGFlow文档失败: bookId={}, pdfFileId={}", bookId, pdfFile.getId(), e);
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "文档尚未完成RAGFlow同步，请稍后重试");
            }
        }

        String userMessage = message.trim();
        boolean forceCurrentDocument = isAnalyzeCurrentDocumentCommand(userMessage);
        String effectiveConversationId = forceCurrentDocument ? null : normalizeConversationId(conversationId);
        String ragflowMessage = buildRagflowMessage(book, userMessage, forceCurrentDocument);

        logger.info(
                "AI图书馆问答请求: bookId={}, pdfFileId={}, documentId={}, incomingConversationId={}, effectiveConversationId={}, forceCurrentDocument={}",
                bookId,
                pdfFile.getId(),
                ragflowDocumentId,
                conversationId,
                effectiveConversationId,
                forceCurrentDocument
        );

        long firstCallStart = System.currentTimeMillis();
        RagflowSyncService.RagflowChatResult chatResult = ragflowSyncService.chatWithDocuments(
                ragflowMessage,
                effectiveConversationId,
                List.of(ragflowDocumentId)
        );
        long firstCallCostMs = System.currentTimeMillis() - firstCallStart;

        String answer = chatResult.getAnswer();
        String finalConversationId = chatResult.getConversationId();

        // 会话中可能带入了历史上下文；若当前文档未命中，尝试清空会话再检索一次当前文档。
        // 为避免请求普遍变慢，仅在首轮耗时较短时才触发二次重试。
        if (shouldRetryWithFreshConversation(answer, effectiveConversationId, firstCallCostMs)) {
            RagflowSyncService.RagflowChatResult retryResult = ragflowSyncService.chatWithDocuments(
                    ragflowMessage,
                    null,
                    List.of(ragflowDocumentId)
            );
            if (retryResult.getAnswer() != null && !retryResult.getAnswer().trim().isEmpty()) {
                answer = retryResult.getAnswer();
                finalConversationId = retryResult.getConversationId();
            }
        }

        return new AiChatResult(answer, finalConversationId);
    }

    private String normalizeConversationId(String conversationId) {
        if (conversationId == null) {
            return null;
        }
        String normalized = conversationId.trim();
        return normalized.isEmpty() ? null : normalized;
    }

    private boolean isAnalyzeCurrentDocumentCommand(String message) {
        if (!StringUtils.hasText(message)) {
            return false;
        }
        String normalized = message.trim().replaceAll("\\s+", "");
        return "分析此文档".equals(normalized)
                || "分析这个文档".equals(normalized)
                || "分析该文档".equals(normalized)
                || "分析这份文档".equals(normalized)
                || "分析当前文档".equals(normalized)
                || "请分析此文档".equals(normalized)
                || "请分析当前文档".equals(normalized);
    }

    private String buildRagflowMessage(AiLibraryBook book, String message, boolean forceCurrentDocument) {
        if (!forceCurrentDocument) {
            return message;
        }
        String title = StringUtils.hasText(book.getTitle()) ? book.getTitle().trim() : "当前文档";
        StringBuilder builder = new StringBuilder();
        builder.append("当前文档标题：").append(title).append("\n");
        builder.append("请严格仅基于当前文档回答，不要引用其他文档内容。");
        builder.append("若当前文档未找到相关信息，请明确回复“当前文档未找到相关信息”。\n");
        builder.append("用户问题：").append(message);
        return builder.toString();
    }

    private boolean shouldRetryWithFreshConversation(String answer, String conversationId, long firstCallCostMs) {
        if (conversationId == null || conversationId.trim().isEmpty()) {
            return false;
        }
        if (firstCallCostMs > CHAT_RETRY_MAX_FIRST_CALL_MS) {
            return false;
        }
        if (answer == null) {
            return true;
        }
        String normalized = answer.trim();
        if (normalized.isEmpty()) {
            return true;
        }

        // 命中这类文案时通常是当前文档召回不足，先清空会话重试一次再决定返回。
        return normalized.length() <= 200
                && (normalized.contains("未找到您的答案")
                || normalized.contains("未找到相关信息")
                || normalized.contains("无法从知识库")
                || normalized.contains("没有找到相关内容"));
    }
    
    @Override
    public PageResponse<BookListItem> getBooks(Long categoryId, String keyword, Integer page,
                                              Integer pageSize, String sort, Long userId) {
        // 参数校验和默认值处理
        if (page == null || page < 1) {
            page = 1;
        }
        if (pageSize == null || pageSize < 1) {
            pageSize = 10;
        }
        
        // 构建查询条件
        Specification<AiLibraryBook> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            
            // 仅查询可用状态的书籍
            predicates.add(cb.equal(root.get("status"), "active"));
            
            // 分类筛选
            if (categoryId != null) {
                predicates.add(cb.equal(root.get("categoryId"), categoryId));
            }
            
            // 关键词搜索（标题、描述、标签）
            if (StringUtils.hasText(keyword)) {
                String keywordPattern = "%" + keyword.trim() + "%";
                Predicate titlePredicate = cb.like(root.get("title"), keywordPattern);
                Predicate descPredicate = cb.like(root.get("description"), keywordPattern);
                Predicate tagPredicate = cb.like(root.get("tags"), keywordPattern);
                predicates.add(cb.or(titlePredicate, descPredicate, tagPredicate));
            }
            
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        
        // 排序
        Sort sortObj = Sort.by(Sort.Direction.DESC, "createdAt");
        if (StringUtils.hasText(sort)) {
            if ("pages".equals(sort)) {
                sortObj = Sort.by(Sort.Direction.DESC, "pages");
            }
        }
        
        // 分页查询
        Pageable pageable = PageRequest.of(page - 1, pageSize, sortObj);
        Page<AiLibraryBook> pageResult = bookRepository.findAll(spec, pageable);
        
        // 转换为响应对象
        List<BookListItem> list = pageResult.getContent().stream()
                .map(book -> convertToBookListItem(book, userId))
                .collect(Collectors.toList());
        
        return new PageResponse<>(
            pageResult.getTotalElements(),
            page,
            pageSize,
            list
        );
    }
    
    @Override
    public BookDetail getBookDetail(Long bookId, Long userId) {
        Objects.requireNonNull(bookId, "书籍ID不能为空");
        
        AiLibraryBook book = bookRepository.findById(bookId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "书籍不存在: " + bookId));
        
        if (!"active".equals(book.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "书籍尚未处理完成");
        }
        
        BookDetail detail = new BookDetail();
        detail.setId(book.getId());
        detail.setTitle(book.getTitle());
        detail.setAuthor(book.getAuthor());
        detail.setOrganization(book.getOrganization());
        detail.setCover(book.getCoverUrl());
        detail.setDescription(book.getDescription());
        detail.setPages(book.getPages());
        detail.setPublishYear(book.getPublishYear());
        detail.setSummary(book.getSummary());
        
        // 解析标签
        if (book.getTags() != null) {
            detail.setTags(JsonUtils.fromJsonList(book.getTags(), String.class));
        }
        
        // 分类信息
        AiLibraryCategory category = categoryRepository.findById(book.getCategoryId()).orElse(null);
        if (category != null) {
            detail.setCategory(new CategoryInfo(category.getId(), category.getCode(), category.getName()));
        }
        
        // 章节信息
        List<AiLibraryChapter> chapters = chapterRepository.findByBookIdOrderByChapterOrderAsc(bookId);
        List<AiLibraryBookService.ChapterInfo> chapterInfos = chapters.stream()
                .map(chapter -> {
                    AiLibraryBookService.ChapterInfo chapterInfo = new AiLibraryBookService.ChapterInfo();
                    chapterInfo.setId(chapter.getId());
                    chapterInfo.setTitle(chapter.getTitle());
                    chapterInfo.setContent(chapter.getContent());
                    chapterInfo.setStartPage(chapter.getStartPage());
                    chapterInfo.setEndPage(chapter.getEndPage());
                    chapterInfo.setWordCount(chapter.getWordCount());
                    chapterInfo.setDuration(ReadingTimeUtils.formatReadingTime(chapter.getWordCount()));
                    return chapterInfo;
                })
                .collect(Collectors.toList());
        detail.setChapters(chapterInfos);
        
        // 阅读进度
        if (userId != null) {
            progressRepository.findByUserIdAndBookId(userId, bookId).ifPresent(progress -> {
                ReadingProgressInfo progressInfo = new ReadingProgressInfo();
                progressInfo.setCurrentChapterId(progress.getCurrentChapterId());
                progressInfo.setCurrentPage(progress.getCurrentPage());
                if (book.getPages() > 0) {
                    double percentage = (double) progress.getCurrentPage() / book.getPages() * 100;
                    progressInfo.setProgressPercentage(percentage);
                }
                detail.setReadingProgress(progressInfo);
            });
        }
        
        // PDF文件URL
        pdfFileRepository.findById(book.getPdfFileId()).ifPresent(pdfFile -> {
            String filePath = pdfFile.getFilePath().replace("\\", "/");
            // 确保路径格式正确，如果已经是完整URL则直接使用
            if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
                detail.setPdfUrl(filePath);
            } else {
                // 相对路径，去除开头的多个斜杠，只保留一个
                while (filePath.startsWith("//")) {
                    filePath = filePath.substring(1);
                }
                // 确保以/开头（但不要重复添加）
                if (!filePath.startsWith("/")) {
                    filePath = "/" + filePath;
                }
                detail.setPdfUrl(filePath);
            }
        });
        
        return detail;
    }
    
    @Override
    public Integer getBookPages(Long bookId) {
        Objects.requireNonNull(bookId, "书籍ID不能为空");
        
        AiLibraryBook book = bookRepository.findById(bookId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "书籍不存在: " + bookId));
        
        return book.getPages() != null ? book.getPages() : 0;
    }
    
    @Override
    public List<BookListItem> getRecommendations(Long userId, Integer limit) {
        if (limit == null || limit < 1) {
            limit = 4;
        }
        
        // 获取所有可用书籍
        List<AiLibraryBook> allBooks = bookRepository.findByStatusOrderByCreatedAtDesc("active");
        
        // 如果用户已登录，基于用户偏好推荐
        if (userId != null) {
            // 获取用户已收藏的书籍ID列表（排除这些书籍）
            Set<Long> favoriteBookIds = favoriteRepository.findByUserIdOrderByCreatedAtDesc(userId)
                    .stream()
                    .map(AiLibraryUserFavorite::getBookId)
                    .collect(Collectors.toSet());
            
            // 计算用户偏好（基于收藏历史）
            Map<Long, Double> categoryWeights = new HashMap<>(); // 分类ID -> 权重
            Map<String, Double> tagWeights = new HashMap<>(); // 标签 -> 权重
            
            // 从收藏记录中计算偏好
            List<AiLibraryUserFavorite> favorites = favoriteRepository.findByUserIdOrderByCreatedAtDesc(userId);
            for (AiLibraryUserFavorite favorite : favorites) {
                Optional<AiLibraryBook> bookOpt = bookRepository.findById(favorite.getBookId());
                if (bookOpt.isPresent()) {
                    AiLibraryBook book = bookOpt.get();
                    // 增加分类权重
                    categoryWeights.put(book.getCategoryId(), 
                            categoryWeights.getOrDefault(book.getCategoryId(), 0.0) + 1.0);
                    
                    // 增加标签权重
                    if (book.getTags() != null) {
                        List<String> tags = JsonUtils.fromJsonList(book.getTags(), String.class);
                        if (tags != null) {
                            for (String tag : tags) {
                                tagWeights.put(tag, tagWeights.getOrDefault(tag, 0.0) + 1.0);
                            }
                        }
                    }
                }
            }
            
            // 归一化权重（使最大值变为1.0）
            if (!categoryWeights.isEmpty()) {
                double maxCategoryWeight = Collections.max(categoryWeights.values());
                if (maxCategoryWeight > 0) {
                    categoryWeights.replaceAll((k, v) -> v / maxCategoryWeight);
                }
            }
            if (!tagWeights.isEmpty()) {
                double maxTagWeight = Collections.max(tagWeights.values());
                if (maxTagWeight > 0) {
                    tagWeights.replaceAll((k, v) -> v / maxTagWeight);
                }
            }
            
            // 计算每本书的推荐分数
            List<BookWithScore> booksWithScores = new ArrayList<>();
            for (AiLibraryBook book : allBooks) {
                // 跳过已收藏的书籍
                if (favoriteBookIds.contains(book.getId())) {
                    continue;
                }
                
                double score = 0.0;
                
                // 分类匹配度 (权重 0.5)
                double categoryScore = categoryWeights.getOrDefault(book.getCategoryId(), 0.0);
                score += categoryScore * 0.5;
                
                // 标签匹配度 (权重 0.3)
                double tagScore = 0.0;
                if (book.getTags() != null) {
                    List<String> bookTags = JsonUtils.fromJsonList(book.getTags(), String.class);
                    if (bookTags != null && !bookTags.isEmpty() && !tagWeights.isEmpty()) {
                        double totalTagWeight = 0.0;
                        for (String tag : bookTags) {
                            totalTagWeight += tagWeights.getOrDefault(tag, 0.0);
                        }
                        tagScore = totalTagWeight / bookTags.size(); // 平均标签权重
                    }
                }
                score += tagScore * 0.3;
                
                // 热度（收藏数）(权重 0.2)
                long favoriteCount = favoriteRepository.countByBookId(book.getId());
                double popularityScore = Math.min(1.0, favoriteCount / 10.0); // 10个收藏为满分
                score += popularityScore * 0.2;
                
                booksWithScores.add(new BookWithScore(book, score));
            }
            
            // 按分数排序，取前limit本
            booksWithScores.sort((a, b) -> Double.compare(b.score, a.score));
            return booksWithScores.stream()
                    .limit(limit)
                    .map(bookWithScore -> convertToBookListItem(bookWithScore.book, userId))
                    .collect(Collectors.toList());
        } else {
            // 用户未登录，按热度和创建时间排序
            List<BookWithScore> booksWithScores = new ArrayList<>();
            for (AiLibraryBook book : allBooks) {
                // 热度（收藏数）
                long favoriteCount = favoriteRepository.countByBookId(book.getId());
                double score = favoriteCount * 0.5; // 收藏数权重
                
                // 时间衰减（新书加分）
                if (book.getCreatedAt() != null) {
                    long daysSinceCreation = java.time.temporal.ChronoUnit.DAYS.between(
                            book.getCreatedAt(), LocalDateTime.now());
                    double timeScore = Math.max(0, 1.0 - daysSinceCreation / 365.0); // 一年内新书有加分
                    score += timeScore * 0.5;
                }
                
                booksWithScores.add(new BookWithScore(book, score));
            }
            
            // 按分数排序，取前limit本
            booksWithScores.sort((a, b) -> Double.compare(b.score, a.score));
            return booksWithScores.stream()
                    .limit(limit)
                    .map(bookWithScore -> convertToBookListItem(bookWithScore.book, null))
                    .collect(Collectors.toList());
        }
    }
    
    /**
     * 书籍与推荐分数的辅助类
     */
    private static class BookWithScore {
        final AiLibraryBook book;
        final double score;
        
        BookWithScore(AiLibraryBook book, double score) {
            this.book = book;
            this.score = score;
        }
    }
    
    /**
     * 转换为书籍列表项
     */
    private BookListItem convertToBookListItem(AiLibraryBook book, Long userId) {
        BookListItem item = new BookListItem();
        item.setId(book.getId());
        item.setTitle(book.getTitle());
        item.setAuthor(book.getAuthor());
        item.setOrganization(book.getOrganization());
        item.setCover(book.getCoverUrl());
        item.setDescription(book.getDescription());
        // 确保页数不为null，如果为null则设置为0
        item.setPages(book.getPages() != null ? book.getPages() : 0);
        item.setPublishYear(book.getPublishYear());
        item.setSummary(book.getSummary());
        
        // 解析标签
        if (book.getTags() != null) {
            item.setTags(JsonUtils.fromJsonList(book.getTags(), String.class));
        }
        
        // 分类信息
        AiLibraryCategory category = categoryRepository.findById(book.getCategoryId()).orElse(null);
        if (category != null) {
            item.setCategory(new CategoryInfo(category.getId(), category.getCode(), category.getName()));
        }
        
        // 收藏状态
        if (userId != null) {
            item.setIsFavorite(favoriteRepository.findByUserIdAndBookId(userId, book.getId()).isPresent());
        }
        
        // 阅读进度
        if (userId != null) {
            progressRepository.findByUserIdAndBookId(userId, book.getId()).ifPresent(progress -> {
                if (book.getPages() != null && book.getPages() > 0) {
                    int percentage = (int) ((double) progress.getCurrentPage() / book.getPages() * 100);
                    item.setReadingProgress(percentage);
                }
            });
        }
        
        return item;
    }
    
    /**
     * 异步处理PDF（实现PDF解析逻辑）
     */
    @Async
    public void processPdfAsync(Long pdfFileId, Long bookId) {
        try {
            logger.info("开始处理PDF: pdfFileId={}, bookId={}", pdfFileId, bookId);
            
            // 1. 查询PDF文件和书籍信息
            AiLibraryPdfFile pdfFile = pdfFileRepository.findById(pdfFileId)
                    .orElseThrow(() -> new RuntimeException("PDF文件不存在: " + pdfFileId));
            AiLibraryBook book = bookRepository.findById(bookId)
                    .orElseThrow(() -> new RuntimeException("书籍不存在: " + bookId));
            
            // 2. 更新处理状态为"processing"
            pdfFile.setProcessingStatus("processing");
            pdfFile.setProcessingAt(LocalDateTime.now());
            pdfFileRepository.save(pdfFile);
            
            // 3. 使用PDFBox加载PDF（支持本地文件和URL）
            PDDocument document;
            String filePath = pdfFile.getFilePath();
            
            // 规范化文件路径：如果是OSS相对路径（/storage/开头），转换为完整URL
            if (!filePath.startsWith("http://") && !filePath.startsWith("https://")) {
                if (filePath.startsWith("/storage/")) {
                    // OSS相对路径，转换为完整URL
                    // 规范化路径：去除多余的斜杠
                    String normalizedPath = filePath.replaceAll("/+", "/");
                    filePath = "https://doc.corporate-advisory.cn" + normalizedPath;
                    logger.info("将OSS相对路径转换为完整URL: {}", filePath);
                }
                // 其他相对路径（如 temp/ai-library/pdfs/xxx.pdf）保持原样，作为本地文件处理
            }
            
            try {
                if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
                    // URL方式：从网络加载
                    logger.info("从URL加载PDF: {}", filePath);
                    try {
                        URL url = new URL(filePath);
                        // 设置连接超时和读取超时（各30秒）
                        java.net.URLConnection connection = url.openConnection();
                        connection.setConnectTimeout(30000);
                        connection.setReadTimeout(30000);
                        try (InputStream inputStream = connection.getInputStream()) {
                            byte[] pdfBytes = inputStream.readAllBytes();
                            if (pdfBytes.length == 0) {
                                throw new RuntimeException("PDF文件为空或无法下载");
                            }
                            logger.info("成功下载PDF文件，大小: {} 字节", pdfBytes.length);
                            document = Loader.loadPDF(pdfBytes);
                        }
                    } catch (java.net.MalformedURLException e) {
                        throw new RuntimeException("PDF URL格式错误: " + filePath + " - " + e.getMessage(), e);
                    } catch (java.net.SocketTimeoutException e) {
                        throw new RuntimeException("下载PDF文件超时: " + filePath + " - " + e.getMessage(), e);
                    } catch (java.io.FileNotFoundException e) {
                        throw new RuntimeException("PDF文件不存在或无法访问: " + filePath + " - " + e.getMessage(), e);
                    }
                } else {
                    // 本地文件方式
                    File pdfFilePath = new File(filePath);
                    if (!pdfFilePath.exists()) {
                        throw new RuntimeException("PDF文件不存在: " + filePath);
                    }
                    if (!pdfFilePath.isFile()) {
                        throw new RuntimeException("路径不是文件: " + filePath);
                    }
                    if (pdfFilePath.length() == 0) {
                        throw new RuntimeException("PDF文件为空: " + filePath);
                    }
                    logger.info("从本地文件加载PDF: {}, 大小: {} 字节", filePath, pdfFilePath.length());
                    document = Loader.loadPDF(pdfFilePath);
                }
            } catch (IOException e) {
                // 检查是否是PDF格式错误
                if (e.getMessage() != null && (e.getMessage().contains("Invalid") || 
                    e.getMessage().contains("corrupt") || e.getMessage().contains("not a PDF"))) {
                    throw new RuntimeException("PDF文件格式错误或已损坏: " + e.getMessage(), e);
                }
                throw new RuntimeException("加载PDF文件失败: " + e.getMessage(), e);
            }
            
            try {
                // 4. 获取总页数
                int totalPages = document.getNumberOfPages();
                logger.info("PDF总页数: {}", totalPages);
                
                // 5. 提取PDF元信息（作者、标题等）
                PDDocumentInformation docInfo = document.getDocumentInformation();
                if (docInfo != null) {
                    if (book.getAuthor() == null && docInfo.getAuthor() != null) {
                        book.setAuthor(docInfo.getAuthor());
                    }
                    if (docInfo.getTitle() != null && !docInfo.getTitle().trim().isEmpty()) {
                        // 如果用户没有提供标题，使用PDF元数据中的标题
                        if (book.getTitle() == null || book.getTitle().trim().isEmpty()) {
                            book.setTitle(docInfo.getTitle());
                        }
                    }
                    // 提取年份
                    if (docInfo.getCreationDate() != null) {
                        Calendar calendar = docInfo.getCreationDate();
                        int year = calendar.get(Calendar.YEAR);
                        book.setPublishYear(year);
                    }
                }
                
                // 6. 提取章节（优先从书签/目录）
                List<PdfChapterInfo> chapters = extractChaptersFromBookmarks(document);
                if (chapters.isEmpty()) {
                    // 如果没有书签，尝试从文本识别章节
                    logger.info("PDF没有书签，尝试从文本识别章节");
                    chapters = extractChaptersFromText(document);
                }
                
                // 7. 如果仍然没有识别到章节，将整个文档作为一章
                if (chapters.isEmpty()) {
                    logger.info("未能识别章节，将整个文档作为一章");
                    PdfChapterInfo singleChapter = new PdfChapterInfo();
                    singleChapter.setChapterOrder(1);
                    singleChapter.setTitle(book.getTitle() != null ? book.getTitle() : "完整文档");
                    singleChapter.setStartPage(1);
                    singleChapter.setEndPage(totalPages);
                    chapters.add(singleChapter);
                }
                
                // 8. 提取章节内容并保存
                int chapterOrder = 1;
                for (PdfChapterInfo chapterInfo : chapters) {
                    try {
                        // 提取章节文本内容
                        String content = extractTextFromPages(document, 
                                chapterInfo.getStartPage(), chapterInfo.getEndPage());
                        
                        // 计算字数（去除空格和换行符）
                        int wordCount = content.replaceAll("\\s+", "").length();
                        
                        // 保存章节
                        AiLibraryChapter chapter = new AiLibraryChapter();
                        chapter.setBookId(bookId);
                        chapter.setChapterOrder(chapterOrder++);
                        chapter.setTitle(chapterInfo.getTitle());
                        chapter.setContent(content);
                        chapter.setStartPage(chapterInfo.getStartPage());
                        chapter.setEndPage(chapterInfo.getEndPage());
                        chapter.setWordCount(wordCount);
                        chapterRepository.save(chapter);
                        
                        logger.info("保存章节: {}, 页数: {}-{}, 字数: {}", 
                                chapterInfo.getTitle(), chapterInfo.getStartPage(), 
                                chapterInfo.getEndPage(), wordCount);
                    } catch (Exception e) {
                        logger.error("提取章节内容失败: {}", chapterInfo.getTitle(), e);
                        // 继续处理下一个章节
                    }
                }
                
                // 9. 生成摘要（使用前500字符作为简单摘要）
                String fullText = extractFullText(document);
                String summary = generateSummary(fullText, book.getTitle());
                
                // 10. 更新书籍信息
                book.setPages(totalPages);
                book.setSummary(summary);
                book.setStatus("active");
                bookRepository.save(book);
                
                // 11. 更新PDF文件状态
                pdfFile.setProcessingStatus("completed");
                pdfFile.setProcessingAt(LocalDateTime.now());
                pdfFileRepository.save(pdfFile);
                
                logger.info("PDF处理完成: bookId={}, pages={}, chapters={}", 
                        bookId, totalPages, chapters.size());
                
            } finally {
                document.close();
            }
            
        } catch (Exception e) {
            logger.error("PDF处理失败: pdfFileId={}, bookId={}", pdfFileId, bookId, e);
            
            // 更新失败状态
            try {
                AiLibraryPdfFile pdfFile = pdfFileRepository.findById(pdfFileId).orElse(null);
                if (pdfFile != null) {
                    pdfFile.setProcessingStatus("failed");
                    // 记录详细的错误信息，包括异常类型和消息
                    String errorMessage = e.getClass().getSimpleName() + ": " + e.getMessage();
                    if (e.getCause() != null) {
                        errorMessage += " (原因: " + e.getCause().getMessage() + ")";
                    }
                    pdfFile.setProcessingError(errorMessage);
                    pdfFile.setProcessingAt(LocalDateTime.now());
                    pdfFileRepository.save(pdfFile);
                }
                
                AiLibraryBook book = bookRepository.findById(bookId).orElse(null);
                if (book != null) {
                    book.setStatus("failed");
                    bookRepository.save(book);
                }
            } catch (Exception ex) {
                logger.error("更新失败状态时出错", ex);
            }
        }
    }
    
    /**
     * 从PDF书签提取章节
     */
    private List<PdfChapterInfo> extractChaptersFromBookmarks(PDDocument document) throws IOException {
        List<PdfChapterInfo> chapters = new ArrayList<>();
        
        PDDocumentOutline outline = document.getDocumentCatalog().getDocumentOutline();
        if (outline == null) {
            return chapters;
        }
        
        PDFTextStripper stripper = new PDFTextStripper();
        int pageCount = document.getNumberOfPages();
        
        // 递归提取书签
        extractBookmarksRecursive(outline, chapters, stripper, document, pageCount);
        
        // 如果没有提取到有效的章节，返回空列表
        if (chapters.isEmpty()) {
            return chapters;
        }
        
        // 确保章节顺序正确，并设置结束页码
        for (int i = 0; i < chapters.size(); i++) {
            PdfChapterInfo chapter = chapters.get(i);
            chapter.setChapterOrder(i + 1);
            
            // 设置结束页码
            if (i < chapters.size() - 1) {
                PdfChapterInfo nextChapter = chapters.get(i + 1);
                chapter.setEndPage(nextChapter.getStartPage() - 1);
            } else {
                chapter.setEndPage(pageCount);
            }
        }
        
        return chapters;
    }
    
    /**
     * 递归提取书签
     */
    private void extractBookmarksRecursive(PDOutlineNode bookmark, List<PdfChapterInfo> chapters,
                                           PDFTextStripper stripper, PDDocument document, 
                                           int totalPages) throws IOException {
        PDOutlineItem current = bookmark.getFirstChild();
        while (current != null) {
            try {
                // 获取书签标题
                String title = current.getTitle();
                if (title != null && !title.trim().isEmpty()) {
                    // 获取书签对应的页码（如果有）
                    int pageNumber = -1;
                    try {
                        // PDFBox 3.x API变化，尝试获取页面
                        var destination = current.getDestination();
                        if (destination != null) {
                            // 获取页码需要遍历文档，这里简化处理
                            // 实际页码可能需要通过destination计算
                        }
                    } catch (Exception e) {
                        logger.debug("无法获取书签页码: {}", title);
                    }
                    
                    // 如果没有获取到页码，使用当前章节数+1作为估算
                    if (pageNumber <= 0) {
                        pageNumber = chapters.isEmpty() ? 1 : chapters.get(chapters.size() - 1).getEndPage() + 1;
                    }
                    
                    // 确保页码在有效范围内
                    if (pageNumber > 0 && pageNumber <= totalPages) {
                        PdfChapterInfo chapter = new PdfChapterInfo();
                        chapter.setTitle(title.trim());
                        chapter.setStartPage(pageNumber);
                        chapters.add(chapter);
                    }
                }
                
                // 递归处理子书签
                if (current.hasChildren()) {
                    extractBookmarksRecursive(current, chapters, stripper, document, totalPages);
                }
                
                current = current.getNextSibling();
            } catch (Exception e) {
                logger.warn("提取书签失败: {}", current.getTitle(), e);
                current = current.getNextSibling();
            }
        }
    }
    
    /**
     * 从文本识别章节（使用正则表达式识别章节标题模式）
     */
    private List<PdfChapterInfo> extractChaptersFromText(PDDocument document) throws IOException {
        List<PdfChapterInfo> chapters = new ArrayList<>();
        
        PDFTextStripper stripper = new PDFTextStripper();
        int totalPages = document.getNumberOfPages();
        
        // 定义章节标题模式（中文和英文）
        Pattern[] patterns = {
            // 中文模式
            Pattern.compile("^第[一二三四五六七八九十百千万\\d]+章[\\s\\S]*?$"),
            Pattern.compile("^第[一二三四五六七八九十百千万\\d]+节[\\s\\S]*?$"),
            Pattern.compile("^第[一二三四五六七八九十百千万\\d]+部分[\\s\\S]*?$"),
            // 英文模式
            Pattern.compile("^Chapter[\\s]+\\d+[\\s\\S]*?$", Pattern.CASE_INSENSITIVE),
            Pattern.compile("^Section[\\s]+\\d+[\\s\\S]*?$", Pattern.CASE_INSENSITIVE),
            Pattern.compile("^Part[\\s]+\\d+[\\s\\S]*?$", Pattern.CASE_INSENSITIVE),
            // 数字模式
            Pattern.compile("^\\d+\\.[\\s]+[^\\d].*?$"),  // 1. 标题
            Pattern.compile("^\\d+\\.\\d+[\\s]+.*?$"),   // 1.1 标题
        };
        
        // 逐页提取文本，查找章节标题
        for (int page = 1; page <= Math.min(totalPages, 50); page++) {  // 只检查前50页
            stripper.setStartPage(page);
            stripper.setEndPage(page);
            String pageText = stripper.getText(document);
            
            if (pageText == null || pageText.trim().isEmpty()) {
                continue;
            }
            
            // 按行分割文本
            String[] lines = pageText.split("\\r?\\n");
            for (String line : lines) {
                String trimmedLine = line.trim();
                if (trimmedLine.isEmpty() || trimmedLine.length() < 2) {
                    continue;
                }
                
                // 检查是否匹配章节标题模式
                for (Pattern pattern : patterns) {
                    Matcher matcher = pattern.matcher(trimmedLine);
                    if (matcher.matches()) {
                        PdfChapterInfo chapter = new PdfChapterInfo();
                        chapter.setTitle(trimmedLine);
                        chapter.setStartPage(page);
                        chapters.add(chapter);
                        break;  // 找到匹配后跳出模式循环
                    }
                }
            }
            
            // 如果找到足够多的章节（如10个），停止搜索
            if (chapters.size() >= 10) {
                break;
            }
        }
        
        // 如果没有找到章节，返回空列表
        if (chapters.isEmpty()) {
            return chapters;
        }
        
        // 设置章节顺序和结束页码
        for (int i = 0; i < chapters.size(); i++) {
            PdfChapterInfo chapter = chapters.get(i);
            chapter.setChapterOrder(i + 1);
            
            if (i < chapters.size() - 1) {
                PdfChapterInfo nextChapter = chapters.get(i + 1);
                chapter.setEndPage(nextChapter.getStartPage() - 1);
            } else {
                chapter.setEndPage(totalPages);
            }
        }
        
        return chapters;
    }
    
    /**
     * 提取指定页范围的文本
     */
    private String extractTextFromPages(PDDocument document, int startPage, int endPage) throws IOException {
        PDFTextStripper stripper = new PDFTextStripper();
        stripper.setStartPage(startPage);
        stripper.setEndPage(Math.min(endPage, document.getNumberOfPages()));
        return stripper.getText(document);
    }
    
    /**
     * 提取完整文本
     */
    private String extractFullText(PDDocument document) throws IOException {
        PDFTextStripper stripper = new PDFTextStripper();
        return stripper.getText(document);
    }
    
    /**
     * 生成摘要（简单实现：取前500字符）
     */
    private String generateSummary(String fullText, String title) {
        if (fullText == null || fullText.trim().isEmpty()) {
            return title != null ? title + "的摘要" : "暂无摘要";
        }
        
        // 清理文本（去除多余的空白字符）
        String cleanedText = fullText.replaceAll("\\s+", " ").trim();
        
        // 取前500字符作为摘要
        int summaryLength = Math.min(500, cleanedText.length());
        String summary = cleanedText.substring(0, summaryLength);
        
        // 如果文本被截断，添加省略号
        if (cleanedText.length() > summaryLength) {
            summary += "...";
        }
        
        return summary;
    }
    
    /**
     * PDF章节信息辅助类（用于PDF处理过程中）
     */
    private static class PdfChapterInfo {
        private String title;
        private int startPage;
        private int endPage;
        
        public void setChapterOrder(int chapterOrder) {
        }
        
        public String getTitle() {
            return title;
        }
        
        public void setTitle(String title) {
            this.title = title;
        }
        
        public int getStartPage() {
            return startPage;
        }
        
        public void setStartPage(int startPage) {
            this.startPage = startPage;
        }
        
        public int getEndPage() {
            return endPage;
        }
        
        public void setEndPage(int endPage) {
            this.endPage = endPage;
        }
    }
}
