package org.office.starter.service;

import org.office.starter.entity.AiLibraryCategory;

import java.util.List;

/**
 * AI图书馆分类业务接口
 */
public interface AiLibraryCategoryService {
    
    /**
     * 获取分类列表
     * @param includeUserCreated 是否包含用户创建的分类
     * @return 分类列表
     */
    List<AiLibraryCategory> getCategories(Boolean includeUserCreated);
    
    /**
     * 根据ID查询分类
     * @param id 分类ID
     * @return 分类对象
     */
    AiLibraryCategory getCategoryById(Long id);
    
    /**
     * 创建分类
     * @param category 分类对象
     * @return 创建的分类
     */
    AiLibraryCategory createCategory(AiLibraryCategory category);
    
    /**
     * 根据分类代码查询分类
     * @param code 分类代码
     * @return 分类对象
     */
    AiLibraryCategory getCategoryByCode(String code);
}
