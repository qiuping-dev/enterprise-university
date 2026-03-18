package org.office.starter.entity;

import jakarta.persistence.*;

/**
 * 国家代码实体
 */
@Entity
@Table(name = "wcu_country_code")
public class CountryCode {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 国家代码（如：+86, +1等）
     */
    @Column(name = "code", nullable = false, unique = true, length = 10)
    private String code;

    /**
     * 国家名称（中文）
     */
    @Column(name = "name_cn", nullable = false, length = 100)
    private String nameCn;

    /**
     * 国家名称（英文）
     */
    @Column(name = "name_en", nullable = false, length = 100)
    private String nameEn;

    /**
     * 手机号格式正则表达式（用于验证）
     */
    @Column(name = "phone_pattern", length = 200)
    private String phonePattern;

    /**
     * 是否启用
     */
    @Column(name = "enabled", nullable = false)
    private Boolean enabled = true;

    /**
     * 排序顺序
     */
    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder = 0;

    public CountryCode() {
    }

    public CountryCode(String code, String nameCn, String nameEn, String phonePattern, Integer sortOrder) {
        this.code = code;
        this.nameCn = nameCn;
        this.nameEn = nameEn;
        this.phonePattern = phonePattern;
        this.sortOrder = sortOrder;
        this.enabled = true;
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

    public String getNameCn() {
        return nameCn;
    }

    public void setNameCn(String nameCn) {
        this.nameCn = nameCn;
    }

    public String getNameEn() {
        return nameEn;
    }

    public void setNameEn(String nameEn) {
        this.nameEn = nameEn;
    }

    public String getPhonePattern() {
        return phonePattern;
    }

    public void setPhonePattern(String phonePattern) {
        this.phonePattern = phonePattern;
    }

    public Boolean getEnabled() {
        return enabled;
    }

    public void setEnabled(Boolean enabled) {
        this.enabled = enabled;
    }

    public Integer getSortOrder() {
        return sortOrder;
    }

    public void setSortOrder(Integer sortOrder) {
        this.sortOrder = sortOrder;
    }
}

