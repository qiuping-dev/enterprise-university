package org.office.starter.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

/**
 * 行政地区实体，对应数据库中的 wcu_region 表
 */
@Entity
@Table(name = "wcu_region", indexes = {
    @Index(name = "idx_parent_code", columnList = "parent_code"),
    @Index(name = "idx_parent_id", columnList = "pid"),
    @Index(name = "uk_code", columnList = "area_code", unique = true)
})
public class Region {

    /**
     * 主键ID
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Integer id;

    /**
     * 层级（1-省/直辖市，2-市，3-区/县，4-街道/镇等）
     */
    @Column(name = "level", nullable = false)
    private Integer level;

    /**
     * 父级行政代码
     */
    @Column(name = "parent_code", nullable = false)
    private Long parentCode;

    /**
     * 父级ID
     */
    @Column(name = "pid", nullable = false)
    private Integer pid;

    /**
     * 行政代码（唯一）
     */
    @Column(name = "area_code", nullable = false, unique = true)
    private Long areaCode;

    /**
     * 邮政编码
     */
    @Column(name = "zip_code", nullable = false, length = 6, columnDefinition = "MEDIUMINT(6) UNSIGNED ZEROFILL")
    private Integer zipCode;

    /**
     * 区号
     */
    @Column(name = "city_code", nullable = false, length = 6)
    private String cityCode;

    /**
     * 名称
     */
    @Column(name = "name", nullable = false, length = 50)
    private String name;

    /**
     * 简称
     */
    @Column(name = "short_name", nullable = false, length = 50)
    private String shortName;

    /**
     * 组合名（如：北京市,北京市,东城区）
     */
    @Column(name = "merger_name", nullable = false, length = 255)
    private String mergerName;

    /**
     * 拼音
     */
    @Column(name = "pinyin", nullable = false, length = 50)
    private String pinyin;

    /**
     * 经度
     */
    @Column(name = "lng", nullable = false, precision = 10, scale = 6)
    private BigDecimal lng;

    /**
     * 纬度
     */
    @Column(name = "lat", nullable = false, precision = 10, scale = 6)
    private BigDecimal lat;

    public Region() {
    }

    public Region(Integer level, Long parentCode, Integer pid, Long areaCode, 
                    Integer zipCode, String cityCode, String name, String shortName, 
                    String mergerName, String pinyin, BigDecimal lng, BigDecimal lat) {
        this.level = level;
        this.parentCode = parentCode;
        this.pid = pid;
        this.areaCode = areaCode;
        this.zipCode = zipCode;
        this.cityCode = cityCode;
        this.name = name;
        this.shortName = shortName;
        this.mergerName = mergerName;
        this.pinyin = pinyin;
        this.lng = lng;
        this.lat = lat;
    }

    // Getters and Setters

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Integer getLevel() {
        return level;
    }

    public void setLevel(Integer level) {
        this.level = level;
    }

    public Long getParentCode() {
        return parentCode;
    }

    public void setParentCode(Long parentCode) {
        this.parentCode = parentCode;
    }

    public Integer getPid() {
        return pid;
    }

    public void setPid(Integer pid) {
        this.pid = pid;
    }

    public Long getAreaCode() {
        return areaCode;
    }

    public void setAreaCode(Long areaCode) {
        this.areaCode = areaCode;
    }

    public Integer getZipCode() {
        return zipCode;
    }

    public void setZipCode(Integer zipCode) {
        this.zipCode = zipCode;
    }

    public String getCityCode() {
        return cityCode;
    }

    public void setCityCode(String cityCode) {
        this.cityCode = cityCode;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getShortName() {
        return shortName;
    }

    public void setShortName(String shortName) {
        this.shortName = shortName;
    }

    public String getMergerName() {
        return mergerName;
    }

    public void setMergerName(String mergerName) {
        this.mergerName = mergerName;
    }

    public String getPinyin() {
        return pinyin;
    }

    public void setPinyin(String pinyin) {
        this.pinyin = pinyin;
    }

    public BigDecimal getLng() {
        return lng;
    }

    public void setLng(BigDecimal lng) {
        this.lng = lng;
    }

    public BigDecimal getLat() {
        return lat;
    }

    public void setLat(BigDecimal lat) {
        this.lat = lat;
    }
}

