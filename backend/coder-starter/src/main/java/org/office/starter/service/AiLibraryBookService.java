package org.office.starter.service;

import org.office.starter.common.PageResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/**
 * AI图书馆书籍业务接口
 */
public interface AiLibraryBookService {
    
    /**
     * 上传PDF文件并创建书籍
     * @param file PDF文件
     * @param cover 封面图片（可选）
     * @param title 标题
     * @param author 作者（可选）
     * @param organization 发布机构（可选）
     * @param categoryId 分类ID
     * @param categoryCode 分类代码（如果用户新增分类）
     * @param categoryName 分类名称（如果用户新增分类）
     * @param description 描述（可选）
     * @param tags 标签，逗号分隔（可选）
     * @param userId 上传用户ID
     * @return 书籍上传结果
     * @throws Exception 上传失败异常
     */
    BookUploadResult uploadBook(MultipartFile file, MultipartFile cover, String title,
                               String author, String organization, Long categoryId,
                               String categoryCode, String categoryName, String description,
                               String tags, Long userId) throws Exception;
    
    /**
     * 上传PDF文件并创建书籍（通过URL，封面直接使用OSS URL）
     * @param file PDF文件
     * @param coverUrl 封面图片OSS URL（可选）
     * @param title 标题
     * @param author 作者（可选）
     * @param organization 发布机构（可选）
     * @param categoryId 分类ID
     * @param categoryCode 分类代码（如果用户新增分类）
     * @param categoryName 分类名称（如果用户新增分类）
     * @param description 描述（可选）
     * @param tags 标签，逗号分隔（可选）
     * @param userId 上传用户ID
     * @return 书籍上传结果
     * @throws Exception 上传失败异常
     */
    BookUploadResult uploadBookByUrl(MultipartFile file, String coverUrl, String title,
                                    String author, String organization, Long categoryId,
                                    String categoryCode, String categoryName, String description,
                                    String tags, Long userId) throws Exception;
    
    /**
     * 上传PDF文件并创建书籍（通过PDF URL，直接存储URL不下载）
     * @param pdfUrl PDF文件URL
     * @param pdfFilename PDF文件名
     * @param coverUrl 封面图片OSS URL（可选）
     * @param title 标题
     * @param author 作者（可选）
     * @param organization 发布机构（可选）
     * @param categoryId 分类ID
     * @param categoryCode 分类代码（如果用户新增分类）
     * @param categoryName 分类名称（如果用户新增分类）
     * @param description 描述（可选）
     * @param tags 标签，逗号分隔（可选）
     * @param userId 上传用户ID
     * @return 书籍上传结果
     * @throws Exception 上传失败异常
     */
    BookUploadResult uploadBookByPdfUrl(String pdfUrl, String pdfFilename, String coverUrl, String title,
                                        String author, String organization, Long categoryId,
                                        String categoryCode, String categoryName, String description,
                                        String tags, Long userId) throws Exception;
    
    /**
     * 查询处理状态
     * @param bookId 书籍ID
     * @return 处理状态信息
     */
    ProcessingStatus getProcessingStatus(Long bookId);
    
    /**
     * 获取书籍列表（分页）
     * @param categoryId 分类ID（可选）
     * @param keyword 搜索关键词（可选）
     * @param page 页码（默认1）
     * @param pageSize 每页数量（默认10）
     * @param sort 排序方式（可选）
     * @param userId 当前用户ID（用于查询收藏状态和阅读进度）
     * @return 分页结果
     */
    PageResponse<BookListItem> getBooks(Long categoryId, String keyword, Integer page, 
                                       Integer pageSize, String sort, Long userId);
    
    /**
     * 获取书籍详情
     * @param bookId 书籍ID
     * @param userId 当前用户ID（用于查询收藏状态和阅读进度）
     * @return 书籍详情
     */
    BookDetail getBookDetail(Long bookId, Long userId);
    
    /**
     * 获取书籍页数
     * @param bookId 书籍ID
     * @return 书籍页数
     */
    Integer getBookPages(Long bookId);
    
    /**
     * 获取AI推荐书籍列表
     * @param userId 用户ID（可选，如果提供则基于用户偏好推荐）
     * @param limit 推荐数量（默认4）
     * @return 推荐书籍列表
     */
    List<BookListItem> getRecommendations(Long userId, Integer limit);

    /**
     * 按书籍进行AI问答
     * @param bookId 书籍ID
     * @param message 用户问题
     * @param conversationId 会话ID（可选）
     * @param userId 当前用户ID
     * @return AI回答
     */
    AiChatResult chatWithBook(Long bookId, String message, String conversationId, Long userId);
    
    /**
     * 书籍上传结果
     */
    class BookUploadResult {
        private Long bookId;
        private Long fileId;
        private String status;
        private String message;
        
        public BookUploadResult() {
        }
        
        public BookUploadResult(Long bookId, Long fileId, String status, String message) {
            this.bookId = bookId;
            this.fileId = fileId;
            this.status = status;
            this.message = message;
        }
        
        // Getters and Setters
        public Long getBookId() {
            return bookId;
        }
        
        public void setBookId(Long bookId) {
            this.bookId = bookId;
        }
        
        public Long getFileId() {
            return fileId;
        }
        
        public void setFileId(Long fileId) {
            this.fileId = fileId;
        }
        
        public String getStatus() {
            return status;
        }
        
        public void setStatus(String status) {
            this.status = status;
        }
        
        public String getMessage() {
            return message;
        }
        
        public void setMessage(String message) {
            this.message = message;
        }
    }
    
    /**
     * 处理状态信息
     */
    class ProcessingStatus {
        private Long bookId;
        private String status;
        private Integer progress;
        private String message;
        
        public ProcessingStatus() {
        }
        
        public ProcessingStatus(Long bookId, String status, Integer progress, String message) {
            this.bookId = bookId;
            this.status = status;
            this.progress = progress;
            this.message = message;
        }
        
        // Getters and Setters
        public Long getBookId() {
            return bookId;
        }
        
        public void setBookId(Long bookId) {
            this.bookId = bookId;
        }
        
        public String getStatus() {
            return status;
        }
        
        public void setStatus(String status) {
            this.status = status;
        }
        
        public Integer getProgress() {
            return progress;
        }
        
        public void setProgress(Integer progress) {
            this.progress = progress;
        }
        
        public String getMessage() {
            return message;
        }
        
        public void setMessage(String message) {
            this.message = message;
        }
    }
    
    /**
     * 书籍列表项
     */
    class BookListItem {
        private Long id;
        private String title;
        private String author;
        private String organization;
        private String cover;
        private String description;
        private Integer pages;
        private Integer publishYear;
        private Integer readingProgress;
        private Boolean isFavorite;
        private java.util.List<String> tags;
        private String summary;
        private CategoryInfo category;
        
        // Getters and Setters
        public Long getId() {
            return id;
        }
        
        public void setId(Long id) {
            this.id = id;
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
        
        public String getCover() {
            return cover;
        }
        
        public void setCover(String cover) {
            this.cover = cover;
        }
        
        public String getDescription() {
            return description;
        }
        
        public void setDescription(String description) {
            this.description = description;
        }
        
        public Integer getPages() {
            return pages;
        }
        
        public void setPages(Integer pages) {
            this.pages = pages;
        }
        
        public Integer getPublishYear() {
            return publishYear;
        }
        
        public void setPublishYear(Integer publishYear) {
            this.publishYear = publishYear;
        }
        
        public Integer getReadingProgress() {
            return readingProgress;
        }
        
        public void setReadingProgress(Integer readingProgress) {
            this.readingProgress = readingProgress;
        }
        
        public Boolean getIsFavorite() {
            return isFavorite;
        }
        
        public void setIsFavorite(Boolean isFavorite) {
            this.isFavorite = isFavorite;
        }
        
        public java.util.List<String> getTags() {
            return tags;
        }
        
        public void setTags(java.util.List<String> tags) {
            this.tags = tags;
        }
        
        public String getSummary() {
            return summary;
        }
        
        public void setSummary(String summary) {
            this.summary = summary;
        }
        
        public CategoryInfo getCategory() {
            return category;
        }
        
        public void setCategory(CategoryInfo category) {
            this.category = category;
        }
    }
    
    /**
     * 分类信息
     */
    class CategoryInfo {
        private Long id;
        private String code;
        private String name;
        
        public CategoryInfo() {
        }
        
        public CategoryInfo(Long id, String code, String name) {
            this.id = id;
            this.code = code;
            this.name = name;
        }
        
        // Getters and Setters
        public Long getId() {
            return id;
        }
        
        public void setId(Long id) {
            this.id = id;
        }
        
        public String getCode() {
            return code;
        }
        
        public void setCode(String code) {
            this.code = code;
        }
        
        public String getName() {
            return name;
        }
        
        public void setName(String name) {
            this.name = name;
        }
    }
    
    /**
     * 书籍详情
     */
    class BookDetail {
        private Long id;
        private String title;
        private String author;
        private String organization;
        private String cover;
        private String description;
        private Integer pages;
        private Integer publishYear;
        private java.util.List<String> tags;
        private String summary;
        private CategoryInfo category;
        private java.util.List<ChapterInfo> chapters;
        private ReadingProgressInfo readingProgress;
        private String pdfUrl;
        
        // Getters and Setters
        public Long getId() {
            return id;
        }
        
        public void setId(Long id) {
            this.id = id;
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
        
        public String getCover() {
            return cover;
        }
        
        public void setCover(String cover) {
            this.cover = cover;
        }
        
        public String getDescription() {
            return description;
        }
        
        public void setDescription(String description) {
            this.description = description;
        }
        
        public Integer getPages() {
            return pages;
        }
        
        public void setPages(Integer pages) {
            this.pages = pages;
        }
        
        public Integer getPublishYear() {
            return publishYear;
        }
        
        public void setPublishYear(Integer publishYear) {
            this.publishYear = publishYear;
        }
        
        public java.util.List<String> getTags() {
            return tags;
        }
        
        public void setTags(java.util.List<String> tags) {
            this.tags = tags;
        }
        
        public String getSummary() {
            return summary;
        }
        
        public void setSummary(String summary) {
            this.summary = summary;
        }
        
        public CategoryInfo getCategory() {
            return category;
        }
        
        public void setCategory(CategoryInfo category) {
            this.category = category;
        }
        
        public java.util.List<ChapterInfo> getChapters() {
            return chapters;
        }
        
        public void setChapters(java.util.List<ChapterInfo> chapters) {
            this.chapters = chapters;
        }
        
        public ReadingProgressInfo getReadingProgress() {
            return readingProgress;
        }
        
        public void setReadingProgress(ReadingProgressInfo readingProgress) {
            this.readingProgress = readingProgress;
        }
        
        public String getPdfUrl() {
            return pdfUrl;
        }
        
        public void setPdfUrl(String pdfUrl) {
            this.pdfUrl = pdfUrl;
        }
    }
    
    /**
     * 章节信息
     */
    class ChapterInfo {
        private Long id;
        private String title;
        private String content;
        private String duration;
        private Integer startPage;
        private Integer endPage;
        private Integer wordCount;
        
        // Getters and Setters
        public Long getId() {
            return id;
        }
        
        public void setId(Long id) {
            this.id = id;
        }
        
        public String getTitle() {
            return title;
        }
        
        public void setTitle(String title) {
            this.title = title;
        }
        
        public String getContent() {
            return content;
        }
        
        public void setContent(String content) {
            this.content = content;
        }
        
        public String getDuration() {
            return duration;
        }
        
        public void setDuration(String duration) {
            this.duration = duration;
        }
        
        public Integer getStartPage() {
            return startPage;
        }
        
        public void setStartPage(Integer startPage) {
            this.startPage = startPage;
        }
        
        public Integer getEndPage() {
            return endPage;
        }
        
        public void setEndPage(Integer endPage) {
            this.endPage = endPage;
        }
        
        public Integer getWordCount() {
            return wordCount;
        }
        
        public void setWordCount(Integer wordCount) {
            this.wordCount = wordCount;
        }
    }
    
    /**
     * 阅读进度信息
     */
    class ReadingProgressInfo {
        private Long currentChapterId;
        private Integer currentPage;
        private Double progressPercentage;
        
        // Getters and Setters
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
        
        public Double getProgressPercentage() {
            return progressPercentage;
        }
        
        public void setProgressPercentage(Double progressPercentage) {
            this.progressPercentage = progressPercentage;
        }
    }

    class AiChatResult {
        private String answer;
        private String conversationId;

        public AiChatResult() {
        }

        public AiChatResult(String answer, String conversationId) {
            this.answer = answer;
            this.conversationId = conversationId;
        }

        public String getAnswer() {
            return answer;
        }

        public void setAnswer(String answer) {
            this.answer = answer;
        }

        public String getConversationId() {
            return conversationId;
        }

        public void setConversationId(String conversationId) {
            this.conversationId = conversationId;
        }
    }
}
