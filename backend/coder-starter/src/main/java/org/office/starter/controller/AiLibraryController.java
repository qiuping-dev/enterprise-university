package org.office.starter.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.office.starter.common.ApiResponse;
import org.office.starter.common.PageResponse;
import org.office.starter.entity.AiLibraryCategory;
import org.office.starter.service.AiLibraryBookService;
import org.office.starter.service.AiLibraryCategoryService;
import org.office.starter.service.AiLibraryUserOperationService;
import org.office.starter.util.TokenUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/**
 * AI图书馆控制器
 * 提供AI智能图书馆相关的所有接口
 */
@RestController
@RequestMapping("/ai-library")
public class AiLibraryController {
    
    private static final Logger logger = LoggerFactory.getLogger(AiLibraryController.class);
    
    private final AiLibraryCategoryService categoryService;
    private final AiLibraryBookService bookService;
    private final AiLibraryUserOperationService userOperationService;
    private final TokenUtil tokenUtil;
    
    public AiLibraryController(
            AiLibraryCategoryService categoryService,
            AiLibraryBookService bookService,
            AiLibraryUserOperationService userOperationService,
            TokenUtil tokenUtil) {
        this.categoryService = categoryService;
        this.bookService = bookService;
        this.userOperationService = userOperationService;
        this.tokenUtil = tokenUtil;
    }
    
    /**
     * 获取分类列表
     * GET /api/ai-library/categories
     * 
     * @param includeUserCreated 是否包含用户创建的分类（默认true）
     * @return 分类列表
     */
    @GetMapping("/categories")
    public ApiResponse<List<AiLibraryCategory>> getCategories(
            @RequestParam(required = false, defaultValue = "true") Boolean includeUserCreated) {
        try {
            List<AiLibraryCategory> categories = categoryService.getCategories(includeUserCreated);
            return ApiResponse.success(categories);
        } catch (Exception e) {
            logger.error("获取分类列表失败", e);
            return ApiResponse.error(500, "获取分类列表失败: " + e.getMessage());
        }
    }
    
    /**
     * 新增分类
     * POST /api/ai-library/categories
     * 
     * @param category 分类对象
     * @return 创建的分类
     */
    @PostMapping("/categories")
    public ApiResponse<AiLibraryCategory> createCategory(@RequestBody AiLibraryCategory category) {
        try {
            if (category.getName() == null || category.getName().trim().isEmpty()) {
                return ApiResponse.error(400, "分类名称不能为空");
            }
            
            AiLibraryCategory result = categoryService.createCategory(category);
            return ApiResponse.success("分类创建成功", result);
        } catch (Exception e) {
            logger.error("创建分类失败", e);
            return ApiResponse.error(500, "创建分类失败: " + e.getMessage());
        }
    }
    
    /**
     * 上传PDF文件（通过文件上传）
     * POST /api/ai-library/books/upload
     * 
     * @param file PDF文件（必填，最大100MB）
     * @param cover 封面图片（可选，支持jpg、png格式，最大5MB）
     * @param title 报告标题（必填）
     * @param author 作者（可选）
     * @param organization 发布机构（可选）
     * @param categoryId 分类ID（必填）
     * @param categoryCode 分类代码（如果用户新增分类）
     * @param categoryName 分类名称（如果用户新增分类）
     * @param description 描述（可选）
     * @param tags 标签，逗号分隔（可选）
     * @param httpRequest HTTP请求对象
     * @return 上传结果
     */
    @PostMapping(value = "/books/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<AiLibraryBookService.BookUploadResult> uploadBook(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "cover", required = false) MultipartFile cover,
            @RequestParam("title") String title,
            @RequestParam(value = "author", required = false) String author,
            @RequestParam(value = "organization", required = false) String organization,
            @RequestParam("categoryId") Long categoryId,
            @RequestParam(value = "categoryCode", required = false) String categoryCode,
            @RequestParam(value = "categoryName", required = false) String categoryName,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "tags", required = false) String tags,
            HttpServletRequest httpRequest) {
        try {
            // 从token中获取用户ID
            Long userId = tokenUtil.getUserId(httpRequest);
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            // 参数校验
            if (file == null || file.isEmpty()) {
                return ApiResponse.error(400, "PDF文件不能为空");
            }
            if (title == null || title.trim().isEmpty()) {
                return ApiResponse.error(400, "标题不能为空");
            }
            if (categoryId == null) {
                return ApiResponse.error(400, "分类ID不能为空");
            }
            
            AiLibraryBookService.BookUploadResult result = bookService.uploadBook(
                    file, cover, title, author, organization, categoryId,
                    categoryCode, categoryName, description, tags, userId);
            
            return ApiResponse.success("上传成功", result);
        } catch (IllegalArgumentException e) {
            logger.error("上传文件参数错误", e);
            return ApiResponse.error(400, e.getMessage());
        } catch (Exception e) {
            logger.error("上传文件失败", e);
            return ApiResponse.error(500, "上传文件失败（同步或解析失败）: " + e.getMessage());
        }
    }
    
    /**
     * 上传PDF文件（通过URL）
     * POST /api/ai-library/books/upload-by-url
     * 
     * @param request 上传请求对象，包含文件URL和元数据
     * @param httpRequest HTTP请求对象
     * @return 上传结果
     */
    @PostMapping(value = "/books/upload-by-url", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ApiResponse<AiLibraryBookService.BookUploadResult> uploadBookByUrl(
            @RequestBody UploadBookByUrlRequest request,
            HttpServletRequest httpRequest) {
        try {
            // 从token中获取用户ID
            Long userId = tokenUtil.getUserId(httpRequest);
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            // 参数校验
            if (request.getPdfUrl() == null || request.getPdfUrl().trim().isEmpty()) {
                return ApiResponse.error(400, "PDF文件URL不能为空");
            }
            if (request.getPdfFilename() == null || request.getPdfFilename().trim().isEmpty()) {
                return ApiResponse.error(400, "PDF文件名不能为空");
            }
            if (request.getTitle() == null || request.getTitle().trim().isEmpty()) {
                return ApiResponse.error(400, "标题不能为空");
            }
            if (request.getCategoryId() == null) {
                return ApiResponse.error(400, "分类ID不能为空");
            }
            
            // 直接使用PDF URL，不下载文件
            String pdfUrl = request.getPdfUrl().trim();
            
            // 直接使用封面URL，不下载（封面已在OSS上）
            String coverUrl = null;
            if (request.getCoverUrl() != null && !request.getCoverUrl().trim().isEmpty()) {
                coverUrl = request.getCoverUrl().trim();
            }
            
            // 调用上传服务（直接传递PDF URL，不下载）
            AiLibraryBookService.BookUploadResult result = bookService.uploadBookByPdfUrl(
                    pdfUrl, request.getPdfFilename(), coverUrl, request.getTitle(), request.getAuthor(), 
                    request.getOrganization(), request.getCategoryId(),
                    request.getCategoryCode(), request.getCategoryName(), 
                    request.getDescription(), request.getTags(), userId);
            
            return ApiResponse.success("上传成功", result);
        } catch (IllegalArgumentException e) {
            logger.error("上传文件参数错误", e);
            return ApiResponse.error(400, e.getMessage());
        } catch (Exception e) {
            logger.error("上传文件失败", e);
            return ApiResponse.error(500, "上传文件失败（同步或解析失败）: " + e.getMessage());
        }
    }

    /**
     * 按书籍进行AI问答
     * POST /api/ai-library/books/{bookId}/ai-chat
     */
    @PostMapping(value = "/books/{bookId}/ai-chat", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ApiResponse<AiLibraryBookService.AiChatResult> chatWithBook(
            @PathVariable Long bookId,
            @RequestBody AiChatRequest request,
            HttpServletRequest httpRequest) {
        try {
            Long userId = tokenUtil.getUserId(httpRequest);
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            if (request == null || request.getMessage() == null || request.getMessage().trim().isEmpty()) {
                return ApiResponse.error(400, "消息内容不能为空");
            }

            AiLibraryBookService.AiChatResult result = bookService.chatWithBook(
                    bookId,
                    request.getMessage(),
                    request.getConversationId(),
                    userId
            );
            return ApiResponse.success(result);
        } catch (IllegalArgumentException e) {
            logger.error("按书AI问答参数错误", e);
            return ApiResponse.error(400, e.getMessage());
        } catch (ResponseStatusException e) {
            logger.error("按书AI问答业务异常", e);
            String rawReason = e.getReason();
            String reason = (rawReason == null || rawReason.trim().isEmpty()) ? "请求失败" : rawReason;
            return ApiResponse.error(e.getStatusCode().value(), reason);
        } catch (Exception e) {
            logger.error("按书AI问答失败", e);
            return ApiResponse.error(500, "按书AI问答失败: " + e.getMessage());
        }
    }
    
    /**
     * 查询处理状态
     * GET /api/ai-library/books/{bookId}/processing-status
     * 
     * @param bookId 书籍ID
     * @return 处理状态信息
     */
    @GetMapping("/books/{bookId}/processing-status")
    public ApiResponse<AiLibraryBookService.ProcessingStatus> getProcessingStatus(@PathVariable Long bookId) {
        try {
            AiLibraryBookService.ProcessingStatus status = bookService.getProcessingStatus(bookId);
            return ApiResponse.success(status);
        } catch (Exception e) {
            logger.error("查询处理状态失败", e);
            return ApiResponse.error(500, "查询处理状态失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取书籍列表
     * GET /api/ai-library/books
     * 
     * @param categoryId 分类ID筛选（可选）
     * @param keyword 搜索关键词（可选）
     * @param page 页码（默认1）
     * @param pageSize 每页数量（默认10）
     * @param sort 排序方式（可选）
     * @param httpRequest HTTP请求对象
     * @return 分页结果
     */
    @GetMapping("/books")
    public ApiResponse<PageResponse<AiLibraryBookService.BookListItem>> getBooks(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @RequestParam(required = false) String sort,
            HttpServletRequest httpRequest) {
        try {
            // 从token中获取用户ID（可选）
            Long userId = tokenUtil.getUserId(httpRequest);
            
            PageResponse<AiLibraryBookService.BookListItem> result = bookService.getBooks(
                    categoryId, keyword, page, pageSize, sort, userId);
            
            return ApiResponse.success(result);
        } catch (Exception e) {
            logger.error("获取书籍列表失败", e);
            return ApiResponse.error(500, "获取书籍列表失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取书籍详情
     * GET /api/ai-library/books/{bookId}
     * 
     * @param bookId 书籍ID
     * @param httpRequest HTTP请求对象
     * @return 书籍详情
     */
    @GetMapping("/books/{bookId}")
    public ApiResponse<AiLibraryBookService.BookDetail> getBookDetail(
            @PathVariable Long bookId,
            HttpServletRequest httpRequest) {
        try {
            // 从token中获取用户ID（可选）
            Long userId = tokenUtil.getUserId(httpRequest);
            
            AiLibraryBookService.BookDetail detail = bookService.getBookDetail(bookId, userId);
            return ApiResponse.success(detail);
        } catch (Exception e) {
            logger.error("获取书籍详情失败", e);
            return ApiResponse.error(500, "获取书籍详情失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取书籍页数
     * GET /api/ai-library/books/{bookId}/pages
     * 
     * @param bookId 书籍ID
     * @return 书籍页数
     */
    @GetMapping("/books/{bookId}/pages")
    public ApiResponse<Integer> getBookPages(@PathVariable Long bookId) {
        try {
            Integer pages = bookService.getBookPages(bookId);
            return ApiResponse.success(pages);
        } catch (Exception e) {
            logger.error("获取书籍页数失败", e);
            return ApiResponse.error(500, "获取书籍页数失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取AI推荐书籍列表
     * GET /api/ai-library/recommendations
     * 
     * @param limit 推荐数量（默认4）
     * @param httpRequest HTTP请求对象
     * @return 推荐书籍列表
     */
    @GetMapping("/recommendations")
    public ApiResponse<List<AiLibraryBookService.BookListItem>> getRecommendations(
            @RequestParam(required = false, defaultValue = "4") Integer limit,
            HttpServletRequest httpRequest) {
        try {
            // 从token中获取用户ID（可选）
            Long userId = tokenUtil.getUserId(httpRequest);
            
            List<AiLibraryBookService.BookListItem> recommendations = bookService.getRecommendations(userId, limit);
            return ApiResponse.success(recommendations);
        } catch (Exception e) {
            logger.error("获取推荐列表失败", e);
            return ApiResponse.error(500, "获取推荐列表失败: " + e.getMessage());
        }
    }
    
    /**
     * 收藏/取消收藏
     * POST /api/ai-library/books/{bookId}/favorite
     * 
     * @param bookId 书籍ID
     * @param request 请求体，包含action字段（add或remove）
     * @param httpRequest HTTP请求对象
     * @return 收藏结果
     */
    @PostMapping("/books/{bookId}/favorite")
    public ApiResponse<AiLibraryUserOperationService.FavoriteResult> favoriteBook(
            @PathVariable Long bookId,
            @RequestBody FavoriteRequest request,
            HttpServletRequest httpRequest) {
        try {
            // 从token中获取用户ID
            Long userId = tokenUtil.getUserId(httpRequest);
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            if (request.getAction() == null || request.getAction().trim().isEmpty()) {
                return ApiResponse.error(400, "操作类型不能为空");
            }
            
            AiLibraryUserOperationService.FavoriteResult result = userOperationService.favoriteBook(
                    bookId, userId, request.getAction());
            
            String message = "add".equals(request.getAction()) ? "收藏成功" : "取消收藏成功";
            return ApiResponse.success(message, result);
        } catch (Exception e) {
            logger.error("收藏操作失败", e);
            return ApiResponse.error(500, "收藏操作失败: " + e.getMessage());
        }
    }
    
    /**
     * 更新阅读进度
     * PUT /api/ai-library/books/{bookId}/reading-progress
     * 
     * @param bookId 书籍ID
     * @param request 请求体，包含currentChapterId和currentPage
     * @param httpRequest HTTP请求对象
     * @return 更新后的阅读进度
     */
    @PutMapping("/books/{bookId}/reading-progress")
    public ApiResponse<AiLibraryUserOperationService.ReadingProgressResult> updateReadingProgress(
            @PathVariable Long bookId,
            @RequestBody ReadingProgressRequest request,
            HttpServletRequest httpRequest) {
        try {
            // 从token中获取用户ID
            Long userId = tokenUtil.getUserId(httpRequest);
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            if (request.getCurrentPage() == null) {
                return ApiResponse.error(400, "当前页数不能为空");
            }
            
            AiLibraryUserOperationService.ReadingProgressResult result = userOperationService.updateReadingProgress(
                    bookId, userId, request.getCurrentChapterId(), request.getCurrentPage());
            
            return ApiResponse.success("进度已更新", result);
        } catch (Exception e) {
            logger.error("更新阅读进度失败", e);
            return ApiResponse.error(500, "更新阅读进度失败: " + e.getMessage());
        }
    }
    
    /**
     * 收藏请求类
     */
    public static class FavoriteRequest {
        private String action;
        
        public String getAction() {
            return action;
        }
        
        public void setAction(String action) {
            this.action = action;
        }
    }
    
    /**
     * 阅读进度请求类
     */
    public static class ReadingProgressRequest {
        private Long currentChapterId;
        private Integer currentPage;
        
        public Long getCurrentChapterId() {
            return currentChapterId;
        }
        
        public void setCurrentChapterId(Long currentChapterId) {
            this.currentChapterId = currentChapterId;
        }
        
        public Integer getCurrentPage() {
            return currentPage;
        }
        
        public void setCurrentPage(Integer currentPage) {
            this.currentPage = currentPage;
        }
    }
    
    /**
     * 通过URL上传书籍请求类
     */
    public static class UploadBookByUrlRequest {
        private String pdfUrl;
        private String pdfFilename;
        private String coverUrl;
        private String coverFilename;
        private String title;
        private String author;
        private String organization;
        private Long categoryId;
        private String categoryCode;
        private String categoryName;
        private String description;
        private String tags;
        
        public String getPdfUrl() {
            return pdfUrl;
        }
        
        public void setPdfUrl(String pdfUrl) {
            this.pdfUrl = pdfUrl;
        }
        
        public String getPdfFilename() {
            return pdfFilename;
        }
        
        public void setPdfFilename(String pdfFilename) {
            this.pdfFilename = pdfFilename;
        }
        
        public String getCoverUrl() {
            return coverUrl;
        }
        
        public void setCoverUrl(String coverUrl) {
            this.coverUrl = coverUrl;
        }
        
        public String getCoverFilename() {
            return coverFilename;
        }
        
        public void setCoverFilename(String coverFilename) {
            this.coverFilename = coverFilename;
        }
        
        public String getTitle() {
            return title;
        }
        
        public void setTitle(String title) {
            this.title = title;
        }
        
        public String getAuthor() {
            return author;
        }
        
        public void setAuthor(String author) {
            this.author = author;
        }
        
        public String getOrganization() {
            return organization;
        }
        
        public void setOrganization(String organization) {
            this.organization = organization;
        }
        
        public Long getCategoryId() {
            return categoryId;
        }
        
        public void setCategoryId(Long categoryId) {
            this.categoryId = categoryId;
        }
        
        public String getCategoryCode() {
            return categoryCode;
        }
        
        public void setCategoryCode(String categoryCode) {
            this.categoryCode = categoryCode;
        }
        
        public String getCategoryName() {
            return categoryName;
        }
        
        public void setCategoryName(String categoryName) {
            this.categoryName = categoryName;
        }
        
        public String getDescription() {
            return description;
        }
        
        public void setDescription(String description) {
            this.description = description;
        }
        
        public String getTags() {
            return tags;
        }
        
        public void setTags(String tags) {
            this.tags = tags;
        }
    }

    public static class AiChatRequest {
        private String message;
        private String conversationId;

        public String getMessage() {
            return message;
        }

        public void setMessage(String message) {
            this.message = message;
        }

        public String getConversationId() {
            return conversationId;
        }

        public void setConversationId(String conversationId) {
            this.conversationId = conversationId;
        }
    }
}
