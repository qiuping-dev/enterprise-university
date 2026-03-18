package org.office.starter.service;

/**
 * AI图书馆用户操作业务接口
 * 包括收藏、阅读进度等操作
 */
public interface AiLibraryUserOperationService {
    
    /**
     * 收藏/取消收藏书籍
     * @param bookId 书籍ID
     * @param userId 用户ID
     * @param action 操作：add(收藏) 或 remove(取消收藏)
     * @return 收藏状态
     */
    FavoriteResult favoriteBook(Long bookId, Long userId, String action);
    
    /**
     * 更新阅读进度
     * @param bookId 书籍ID
     * @param userId 用户ID
     * @param currentChapterId 当前章节ID
     * @param currentPage 当前页数
     * @return 更新后的阅读进度
     */
    ReadingProgressResult updateReadingProgress(Long bookId, Long userId, 
                                               Long currentChapterId, Integer currentPage);
    
    /**
     * 收藏结果
     */
    class FavoriteResult {
        private Boolean isFavorite;
        
        public FavoriteResult() {
        }
        
        public FavoriteResult(Boolean isFavorite) {
            this.isFavorite = isFavorite;
        }
        
        public Boolean getIsFavorite() {
            return isFavorite;
        }
        
        public void setIsFavorite(Boolean isFavorite) {
            this.isFavorite = isFavorite;
        }
    }
    
    /**
     * 阅读进度结果
     */
    class ReadingProgressResult {
        private Long currentChapterId;
        private Integer currentPage;
        private Double progressPercentage;
        
        public ReadingProgressResult() {
        }
        
        public ReadingProgressResult(Long currentChapterId, Integer currentPage, Double progressPercentage) {
            this.currentChapterId = currentChapterId;
            this.currentPage = currentPage;
            this.progressPercentage = progressPercentage;
        }
        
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
}
