package org.office.starter.service.impl;

import org.office.starter.common.PageResponse;
import org.office.starter.entity.CustomWebsiteConfig;
import org.office.starter.repository.CustomWebsiteConfigRepository;
import org.office.starter.service.CustomWebsiteConfigService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.orm.jpa.JpaSystemException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import jakarta.persistence.criteria.Predicate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/**
 * 自定义网站配置业务实现
 */
@Service
public class CustomWebsiteConfigServiceImpl implements CustomWebsiteConfigService {

    private static final Logger logger = LoggerFactory.getLogger(CustomWebsiteConfigServiceImpl.class);
    private final CustomWebsiteConfigRepository repository;

    public CustomWebsiteConfigServiceImpl(CustomWebsiteConfigRepository repository) {
        this.repository = repository;
    }

    @Override
    @Transactional
    public CustomWebsiteConfig createConfig(CustomWebsiteConfig config) {
        Objects.requireNonNull(config, "配置对象不能为空");
        Objects.requireNonNull(config.getEnterpriseId(), "企业ID不能为空");
        Objects.requireNonNull(config.getRoutePath(), "路由路径不能为空");
        Objects.requireNonNull(config.getPageConfig(), "页面配置不能为空");
        Objects.requireNonNull(config.getCoverImage(), "封面图片不能为空");

        // 检查路由路径是否已存在（未删除的）
        repository.findByRoutePathAndIsDeletedFalse(config.getRoutePath())
                .ifPresent(existing -> {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "路由路径已存在: " + config.getRoutePath());
                });

        // 设置默认值
        if (config.getVersion() == null || config.getVersion().isEmpty()) {
            config.setVersion("1.0.0");
        }
        if (config.getStatus() == null) {
            config.setStatus(0);
        }
        if (config.getViewCount() == null) {
            config.setViewCount(0L);
        }
        if (config.getIsDeleted() == null) {
            config.setIsDeleted(false);
        }
        if (config.getTimestamp() == null) {
            config.setTimestamp(System.currentTimeMillis());
        }
        if (config.getPageType() == null) {
            config.setPageType(org.office.starter.entity.PageType.HOME);
        }
        // coverImage 字段已在上面进行非空校验，无需设置默认值

        CustomWebsiteConfig saved = repository.save(config);
        
        return saved;
    }

    @Override
    public CustomWebsiteConfig getConfigById(Long id) {
        Objects.requireNonNull(id, "ID不能为空");
        CustomWebsiteConfig config = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "配置不存在: " + id));
        
        // 检查是否已删除
        if (Boolean.TRUE.equals(config.getIsDeleted())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "配置已删除: " + id);
        }
        
        return config;
    }

    @Override
    public PageResponse<CustomWebsiteConfig> getConfigs(Integer page, Integer pageSize, Long enterpriseId, Integer status, String routePath, String pageName) {
        // 默认值处理
        if (page == null || page < 1) {
            page = 1;
        }
        if (pageSize == null || pageSize < 1) {
            pageSize = 10;
        }
        
        // 限制最大页面大小，避免排序内存溢出
        final int MAX_PAGE_SIZE = 100;
        if (pageSize > MAX_PAGE_SIZE) {
            pageSize = MAX_PAGE_SIZE;
        }

        try {
            // 构建动态查询条件
            Specification<CustomWebsiteConfig> spec = (root, query, cb) -> {
                List<Predicate> predicates = new ArrayList<>();

                // 只查询未删除的记录（这是最常用的过滤条件，放在最前面有助于使用索引）
                predicates.add(cb.equal(root.get("isDeleted"), false));

                // 状态筛选（如果提供，有助于使用复合索引 idx_deleted_status_created）
                if (status != null) {
                    predicates.add(cb.equal(root.get("status"), status));
                }

                // 企业ID筛选
                if (enterpriseId != null) {
                    predicates.add(cb.equal(root.get("enterpriseId"), enterpriseId));
                }

                // 路由路径模糊搜索（注意：模糊查询可能无法使用索引）
                if (StringUtils.hasText(routePath)) {
                    predicates.add(cb.like(cb.lower(root.get("routePath")),
                            "%" + routePath.toLowerCase() + "%"));
                }

                // 页面名称模糊搜索（注意：模糊查询可能无法使用索引）
                if (StringUtils.hasText(pageName)) {
                    predicates.add(cb.like(cb.lower(root.get("pageName")),
                            "%" + pageName.toLowerCase() + "%"));
                }

                // 强制使用 ID 降序排序以避免 MySQL 排序内存溢出
                // 原因：即使有索引，当数据量很大时，MySQL 仍然可能因为排序操作超出 sort_buffer_size 而报错
                // 解决方案：使用主键索引（ID）排序，因为主键索引是聚簇索引，排序效率最高且不会溢出
                // 然后在内存中对当前页数据按 created_at 重新排序，确保结果正确
                query.orderBy(cb.desc(root.get("id")));

                return cb.and(predicates.toArray(new Predicate[0]));
            };

            // 创建分页请求，page从0开始
            Pageable pageable = PageRequest.of(page - 1, pageSize);
            Page<CustomWebsiteConfig> pageResult = repository.findAll(spec, pageable);

            // 在内存中对当前页数据按 created_at 重新排序，确保结果按创建时间倒序
            // 这样既避免了 MySQL 排序内存溢出，又保证了排序结果的正确性
            // 注意：pageResult.getContent() 返回的是不可修改的列表，需要创建新的 ArrayList
            List<CustomWebsiteConfig> content;
            if (pageResult != null && pageResult.getContent() != null) {
                content = new ArrayList<>(pageResult.getContent());
                if (!content.isEmpty()) {
                    try {
                        // 对当前页的数据按创建时间倒序排序
                        content.sort((a, b) -> {
                            if (a == null || b == null) {
                                return a == null ? (b == null ? 0 : 1) : -1;
                            }
                            LocalDateTime aTime = a.getCreatedAt();
                            LocalDateTime bTime = b.getCreatedAt();
                            if (aTime == null && bTime == null) return 0;
                            if (aTime == null) return 1;
                            if (bTime == null) return -1;
                            return bTime.compareTo(aTime);
                        });
                    } catch (Exception sortException) {
                        // 如果排序失败，使用原始顺序（按ID排序的结果）
                        // 不抛出异常，保证查询能够返回结果
                    }
                }
            } else {
                content = new ArrayList<>();
            }

            long totalElements = pageResult != null ? pageResult.getTotalElements() : 0;
            return new PageResponse<>(
                    totalElements,
                    page,
                    pageSize,
                    content
            );
        } catch (ResponseStatusException e) {
            // 重新抛出 ResponseStatusException，保持原有的错误信息
            throw e;
        } catch (JpaSystemException e) {
            // 处理 JPA 系统异常（包括数据库连接、排序内存溢出等）
            Throwable cause = e;
            while (cause != null) {
                String message = cause.getMessage();
                if (message != null) {
                    // 检查是否是排序内存溢出错误
                    if (message.contains("sort memory") || message.contains("Out of sort memory")) {
                        throw new ResponseStatusException(
                            HttpStatus.INTERNAL_SERVER_ERROR, 
                            "数据量过大导致查询失败。建议：1. 添加更多筛选条件（如企业ID、状态等）；2. 减小页面大小；3. 联系管理员检查数据库索引配置。");
                    }
                    // 检查是否是数据库连接错误
                    if (message.contains("Connection") || message.contains("timeout") || message.contains("timed out")) {
                        throw new ResponseStatusException(
                            HttpStatus.SERVICE_UNAVAILABLE, 
                            "数据库连接异常，请稍后重试");
                    }
                    // 检查是否是死锁错误
                    if (message.contains("Deadlock") || message.contains("deadlock") || message.contains("Lock wait timeout")) {
                        throw new ResponseStatusException(
                            HttpStatus.SERVICE_UNAVAILABLE, 
                            "数据库繁忙，请稍后重试");
                    }
                }
                cause = cause.getCause();
            }
            // 其他 JPA 异常，返回通用错误信息
            throw new ResponseStatusException(
                HttpStatus.INTERNAL_SERVER_ERROR, 
                "数据查询异常，请稍后重试");
        } catch (Exception e) {
            // 处理其他所有异常
            Throwable cause = e;
            while (cause != null) {
                String message = cause.getMessage();
                if (message != null) {
                    // 检查是否是排序内存溢出错误
                    if (message.contains("sort memory") || message.contains("Out of sort memory")) {
                        throw new ResponseStatusException(
                            HttpStatus.INTERNAL_SERVER_ERROR, 
                            "数据量过大导致查询失败。建议：1. 添加更多筛选条件（如企业ID、状态等）；2. 减小页面大小；3. 联系管理员检查数据库索引配置。");
                    }
                    // 检查是否是数据库连接错误
                    if (message.contains("Connection") || message.contains("timeout") || message.contains("timed out")) {
                        throw new ResponseStatusException(
                            HttpStatus.SERVICE_UNAVAILABLE, 
                            "数据库连接异常，请稍后重试");
                    }
                }
                cause = cause.getCause();
            }
            // 其他未知异常，返回通用错误信息
            throw new ResponseStatusException(
                HttpStatus.INTERNAL_SERVER_ERROR, 
                "查询失败，请稍后重试");
        }
    }

    @Override
    @Transactional
    public CustomWebsiteConfig updateConfig(Long id, CustomWebsiteConfig config) {
        Objects.requireNonNull(id, "ID不能为空");
        Objects.requireNonNull(config, "配置对象不能为空");

        CustomWebsiteConfig existing = getConfigById(id);

        // 更新字段
        if (config.getEnterpriseId() != null) {
            existing.setEnterpriseId(config.getEnterpriseId());
        }
        if (config.getRoutePath() != null) {
            // 检查新路由路径是否与其他记录冲突
            repository.findByRoutePathAndIsDeletedFalse(config.getRoutePath())
                    .ifPresent(conflict -> {
                        if (!conflict.getId().equals(id)) {
                            throw new ResponseStatusException(HttpStatus.CONFLICT, "路由路径已存在: " + config.getRoutePath());
                        }
                    });
            existing.setRoutePath(config.getRoutePath());
        }
        if (config.getPageConfig() != null) {
            existing.setPageConfig(config.getPageConfig());
        }
        if (config.getVersion() != null) {
            existing.setVersion(config.getVersion());
        }
        if (config.getStatus() != null) {
            existing.setStatus(config.getStatus());
        }
        if (config.getDescription() != null) {
            existing.setDescription(config.getDescription());
        }
        if (config.getPageName() != null) {
            existing.setPageName(config.getPageName());
        }
        if (config.getPageType() != null) {
            existing.setPageType(config.getPageType());
        }
        if (config.getCoverImage() != null) {
            existing.setCoverImage(config.getCoverImage());
        }
        if (config.getTimestamp() != null) {
            existing.setTimestamp(config.getTimestamp());
        }

        CustomWebsiteConfig saved = repository.save(existing);
        
        return saved;
    }

    @Override
    @Transactional
    public void deleteConfig(Long id) {
        Objects.requireNonNull(id, "ID不能为空");
        CustomWebsiteConfig config = getConfigById(id);
        
        // 逻辑删除
        config.setIsDeleted(true);
        config.setDeletedAt(LocalDateTime.now());
        repository.save(config);
    }

    @Override
    public CustomWebsiteConfig getConfigByRoutePath(String routePath) {
        Objects.requireNonNull(routePath, "路由路径不能为空");
        return repository.findByRoutePathAndIsDeletedFalse(routePath)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "配置不存在: " + routePath));
    }

    @Override
    public List<CustomWebsiteConfig> getConfigsByEnterpriseId(Long enterpriseId) {
        Objects.requireNonNull(enterpriseId, "企业ID不能为空");
        return repository.findByEnterpriseId(enterpriseId).stream()
                .filter(config -> !Boolean.TRUE.equals(config.getIsDeleted()))
                .toList();
    }

    @Override
    @Transactional
    public CustomWebsiteConfig incrementViewCount(Long id) {
        Objects.requireNonNull(id, "ID不能为空");
        CustomWebsiteConfig config = getConfigById(id);
        
        Long currentCount = config.getViewCount() != null ? config.getViewCount() : 0L;
        config.setViewCount(currentCount + 1);
        
        return repository.save(config);
    }
    
    @Override
    public CustomWebsiteConfig getUniqueConfigByEnterpriseId(Long enterpriseId) {
        if (enterpriseId == null) {
            return null;
        }
        return repository.findByEnterpriseIdAndIsDeletedFalse(enterpriseId).orElse(null);
    }
}





