package org.office.starter.repository;

import org.office.starter.entity.Region;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

/**
 * 行政地区数据访问接口
 */
@Repository
public interface RegionRepository extends JpaRepository<Region, Integer> {

    /**
     * 根据父级ID查询子级地区列表
     *
     * @param pid 父级ID
     * @return 子级地区列表
     */
    List<Region> findByPid(Integer pid);

    /**
     * 根据父级行政代码查询子级地区列表
     *
     * @param parentCode 父级行政代码
     * @return 子级地区列表
     */
    List<Region> findByParentCode(Long parentCode);

    /**
     * 根据行政代码查询地区
     *
     * @param areaCode 行政代码
     * @return 地区信息
     */
    Optional<Region> findByAreaCode(Long areaCode);

    /**
     * 根据层级查询地区列表
     *
     * @param level 层级（1-省/直辖市，2-市，3-区/县，4-街道/镇等）
     * @return 地区列表
     */
    List<Region> findByLevel(Integer level);

    /**
     * 根据名称模糊查询地区列表
     *
     * @param name 名称关键字
     * @return 地区列表
     */
    @Query("SELECT r FROM Region r WHERE r.name LIKE CONCAT('%', :name, '%') OR r.shortName LIKE CONCAT('%', :name, '%')")
    List<Region> findByNameContaining(@Param("name") String name);

    /**
     * 根据拼音查询地区列表
     *
     * @param pinyin 拼音关键字
     * @return 地区列表
     */
    @Query("SELECT r FROM Region r WHERE r.pinyin LIKE CONCAT('%', :pinyin, '%')")
    List<Region> findByPinyinContaining(@Param("pinyin") String pinyin);

    /**
     * 根据经纬度范围查询附近地区
     * 使用简单的矩形范围查询（适用于小范围查询）
     *
     * @param minLng 最小经度
     * @param maxLng 最大经度
     * @param minLat 最小纬度
     * @param maxLat 最大纬度
     * @return 地区列表
     */
    @Query("SELECT r FROM Region r WHERE r.lng BETWEEN :minLng AND :maxLng AND r.lat BETWEEN :minLat AND :maxLat")
    List<Region> findByLocationRange(@Param("minLng") BigDecimal minLng, 
                                         @Param("maxLng") BigDecimal maxLng,
                                         @Param("minLat") BigDecimal minLat, 
                                         @Param("maxLat") BigDecimal maxLat);

    /**
     * 根据父级ID和层级查询子级地区列表
     *
     * @param pid 父级ID
     * @param level 层级
     * @return 地区列表
     */
    List<Region> findByPidAndLevel(Integer pid, Integer level);

    /**
     * 根据父级ID和名称关键字查询地区列表
     *
     * @param pid 父级ID
     * @param keyword 名称关键字（模糊匹配）
     * @return 地区列表
     */
    @Query("SELECT r FROM Region r WHERE r.pid = :pid AND (r.name LIKE CONCAT('%', :keyword, '%') OR r.shortName LIKE CONCAT('%', :keyword, '%'))")
    List<Region> findByPidAndNameContaining(@Param("pid") Integer pid, @Param("keyword") String keyword);
}

