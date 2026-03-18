package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 自定义网站配置实体
 * 对应表：wcu_custom_website_config
 */
@Entity
@Table(name = "wcu_custom_website_config", 
       uniqueConstraints = {
           @UniqueConstraint(name = "uk_route_path", columnNames = "route_path")
       },
       indexes = {
           @Index(name = "idx_enterprise_id", columnList = "enterprise_id"),
           @Index(name = "idx_route_path", columnList = "route_path"),
           @Index(name = "idx_enterprise_status", columnList = "enterprise_id,status"),
           @Index(name = "idx_status", columnList = "status"),
           @Index(name = "idx_enterprise_page_type", columnList = "enterprise_id,page_type"),
           @Index(name = "idx_created_at", columnList = "created_at"),
           @Index(name = "idx_deleted_status_created", columnList = "is_deleted,status,created_at")
       })
public class CustomWebsiteConfig {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 企业ID
     */
    @Column(name = "enterprise_id", nullable = false)
    private Long enterpriseId;

    /**
     * 访问路由路径
     */
    @Column(name = "route_path", nullable = false, length = 500)
    private String routePath;

    /**
     * 页面配置JSON数据
     */
    @Column(name = "page_config", nullable = false, columnDefinition = "JSON")
    private String pageConfig;

    /**
     * 版本号
     */
    @Column(name = "version", length = 20)
    private String version = "1.0.0";

    /**
     * 状态: 0=草稿, 1=已发布, 2=已归档
     */
    @Column(name = "status")
    private Integer status = 0;

    /**
     * 描述
     */
    @Column(name = "description", length = 500)
    private String description;

    /**
     * 访问次数
     */
    @Column(name = "view_count")
    private Long viewCount = 0L;

    /**
     * 配置时间戳
     */
    @Column(name = "timestamp")
    private Long timestamp;

    /**
     * 是否删除
     */
    @Column(name = "is_deleted")
    private Boolean isDeleted = false;

    /**
     * 删除时间
     */
    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    /**
     * 创建时间
     */
    @Column(name = "created_at", insertable = false, updatable = false, columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @Column(name = "updated_at", insertable = false, updatable = false, columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP")
    private LocalDateTime updatedAt;

    /**
     * 页面名称
     */
    @Column(name = "page_name", length = 255)
    private String pageName;

    /**
     * 页面类型: home-首页, official-官网, both-两者都是
     */
    @Column(name = "page_type", nullable = false, length = 20)
    @Enumerated(EnumType.STRING)
    private PageType pageType = PageType.HOME;

    /**
     * 封面图片URL
     */
    @Column(name = "cover_image", nullable = false, length = 500)
    private String coverImage;

    public CustomWebsiteConfig() {
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getEnterpriseId() {
        return enterpriseId;
    }

    public void setEnterpriseId(Long enterpriseId) {
        this.enterpriseId = enterpriseId;
    }

    public String getRoutePath() {
        return routePath;
    }

    public void setRoutePath(String routePath) {
        this.routePath = routePath;
    }

    public String getPageConfig() {
        return pageConfig;
    }

    public void setPageConfig(String pageConfig) {
        this.pageConfig = pageConfig;
    }

    public String getVersion() {
        return version;
    }

    public void setVersion(String version) {
        this.version = version;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Long getViewCount() {
        return viewCount;
    }

    public void setViewCount(Long viewCount) {
        this.viewCount = viewCount;
    }

    public Long getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(Long timestamp) {
        this.timestamp = timestamp;
    }

    public Boolean getIsDeleted() {
        return isDeleted;
    }

    public void setIsDeleted(Boolean isDeleted) {
        this.isDeleted = isDeleted;
    }

    public LocalDateTime getDeletedAt() {
        return deletedAt;
    }

    public void setDeletedAt(LocalDateTime deletedAt) {
        this.deletedAt = deletedAt;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public String getPageName() {
        return pageName;
    }

    public void setPageName(String pageName) {
        this.pageName = pageName;
    }

    public PageType getPageType() {
        return pageType;
    }

    public void setPageType(PageType pageType) {
        this.pageType = pageType;
    }

    public String getCoverImage() {
        return coverImage;
    }

    public void setCoverImage(String coverImage) {
        this.coverImage = coverImage;
    }
}





