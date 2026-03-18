package org.office.starter.service.impl;

import org.office.starter.entity.AiLibraryBook;
import org.office.starter.entity.AiLibraryReadingProgress;
import org.office.starter.entity.AiLibraryUserFavorite;
import org.office.starter.repository.AiLibraryBookRepository;
import org.office.starter.repository.AiLibraryReadingProgressRepository;
import org.office.starter.repository.AiLibraryUserFavoriteRepository;
import org.office.starter.service.AiLibraryUserOperationService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Objects;
import java.util.Optional;

/**
 * AI图书馆用户操作业务实现
 */
@Service
public class AiLibraryUserOperationServiceImpl implements AiLibraryUserOperationService {
    
    private final AiLibraryUserFavoriteRepository favoriteRepository;
    private final AiLibraryReadingProgressRepository progressRepository;
    private final AiLibraryBookRepository bookRepository;
    
    public AiLibraryUserOperationServiceImpl(
            AiLibraryUserFavoriteRepository favoriteRepository,
            AiLibraryReadingProgressRepository progressRepository,
            AiLibraryBookRepository bookRepository) {
        this.favoriteRepository = favoriteRepository;
        this.progressRepository = progressRepository;
        this.bookRepository = bookRepository;
    }
    
    @Override
    @Transactional
    public FavoriteResult favoriteBook(Long bookId, Long userId, String action) {
        Objects.requireNonNull(bookId, "书籍ID不能为空");
        Objects.requireNonNull(userId, "用户ID不能为空");
        Objects.requireNonNull(action, "操作类型不能为空");
        
        // 验证书籍是否存在
        bookRepository.findById(bookId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "书籍不存在: " + bookId));
        
        if ("add".equals(action)) {
            // 收藏
            Optional<AiLibraryUserFavorite> existing = favoriteRepository.findByUserIdAndBookId(userId, bookId);
            if (existing.isPresent()) {
                return new FavoriteResult(true);
            }
            
            AiLibraryUserFavorite favorite = new AiLibraryUserFavorite();
            favorite.setUserId(userId);
            favorite.setBookId(bookId);
            favoriteRepository.save(favorite);
            
            // TODO: 更新用户偏好（增加该分类的权重）
            
            return new FavoriteResult(true);
            
        } else if ("remove".equals(action)) {
            // 取消收藏
            favoriteRepository.deleteByUserIdAndBookId(userId, bookId);
            
            // TODO: 更新用户偏好（减少该分类的权重）
            
            return new FavoriteResult(false);
            
        } else {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "操作类型错误，必须是 add 或 remove");
        }
    }
    
    @Override
    @Transactional
    public ReadingProgressResult updateReadingProgress(Long bookId, Long userId, 
                                                        Long currentChapterId, Integer currentPage) {
        Objects.requireNonNull(bookId, "书籍ID不能为空");
        Objects.requireNonNull(userId, "用户ID不能为空");
        Objects.requireNonNull(currentPage, "当前页数不能为空");
        
        // 验证书籍是否存在
        AiLibraryBook book = bookRepository.findById(bookId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "书籍不存在: " + bookId));
        
        // 验证页数是否合法
        if (currentPage < 1) {
            currentPage = 1;
        }
        if (book.getPages() > 0 && currentPage > book.getPages()) {
            currentPage = book.getPages();
        }
        
        // 查询或创建阅读进度
        Optional<AiLibraryReadingProgress> progressOpt = progressRepository.findByUserIdAndBookId(userId, bookId);
        AiLibraryReadingProgress progress;
        
        if (progressOpt.isPresent()) {
            progress = progressOpt.get();
        } else {
            progress = new AiLibraryReadingProgress();
            progress.setUserId(userId);
            progress.setBookId(bookId);
        }
        
        // 更新进度
        progress.setCurrentChapterId(currentChapterId);
        progress.setCurrentPage(currentPage);
        progress = progressRepository.save(progress);
        
        // 计算进度百分比
        double progressPercentage = 0.0;
        if (book.getPages() > 0) {
            progressPercentage = (double) currentPage / book.getPages() * 100;
        }
        
        return new ReadingProgressResult(
            progress.getCurrentChapterId(),
            progress.getCurrentPage(),
            progressPercentage
        );
    }
}
