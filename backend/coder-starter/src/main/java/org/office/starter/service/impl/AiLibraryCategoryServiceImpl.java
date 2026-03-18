package org.office.starter.service.impl;

import org.office.starter.entity.AiLibraryCategory;
import org.office.starter.repository.AiLibraryCategoryRepository;
import org.office.starter.service.AiLibraryCategoryService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Objects;
import java.util.UUID;

/**
 * AI图书馆分类业务实现
 */
@Service
public class AiLibraryCategoryServiceImpl implements AiLibraryCategoryService {
    
    private final AiLibraryCategoryRepository categoryRepository;
    
    public AiLibraryCategoryServiceImpl(AiLibraryCategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }
    
    @Override
    public List<AiLibraryCategory> getCategories(Boolean includeUserCreated) {
        if (includeUserCreated == null || includeUserCreated) {
            // 返回所有分类（系统预设 + 用户创建）
            return categoryRepository.findAllByOrderBySortOrderAsc();
        } else {
            // 仅返回系统预设分类
            return categoryRepository.findByIsSystemTrueOrderBySortOrderAsc();
        }
    }
    
    @Override
    public AiLibraryCategory getCategoryById(Long id) {
        Objects.requireNonNull(id, "分类ID不能为空");
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "分类不存在: " + id));
    }
    
    @Override
    @Transactional
    public AiLibraryCategory createCategory(AiLibraryCategory category) {
        Objects.requireNonNull(category, "分类对象不能为空");
        
        // 如果用户未提供分类代码，自动生成
        if (category.getCode() == null || category.getCode().trim().isEmpty()) {
            String code = "custom_" + UUID.randomUUID().toString().substring(0, 8);
            category.setCode(code);
        } else {
            // 检查分类代码是否已存在
            categoryRepository.findByCode(category.getCode())
                    .ifPresent(existing -> {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, 
                                "分类代码已存在: " + category.getCode());
                    });
        }
        
        // 设置默认值
        category.setIsSystem(false); // 用户创建的分类
        if (category.getSortOrder() == null) {
            category.setSortOrder(0);
        }
        
        return categoryRepository.save(category);
    }
    
    @Override
    public AiLibraryCategory getCategoryByCode(String code) {
        Objects.requireNonNull(code, "分类代码不能为空");
        return categoryRepository.findByCode(code)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "分类不存在: " + code));
    }
}
