package org.office.starter.service;

import org.office.starter.entity.Region;

import java.util.List;

/**
 * 行政地区服务接口
 */
public interface RegionService {

    /**
     * 根据ID查询地区
     *
     * @param id 地区ID
     * @return 地区信息
     */
    Region getById(Integer id);

    /**
     * 根据父级ID查询子级地区列表
     *
     * @param pid 父级ID
     * @param keyword 名称关键字（可选，用于模糊搜索name字段）
     * @return 子级地区列表
     */
    List<Region> getByParentId(Integer pid, String keyword);

    /**
     * 保存地区（新增或修改）
     * 如果region的id不为null，则为修改；如果id为null，则为新增
     *
     * @param region 地区对象
     * @return 保存后的地区信息
     */
    Region save(Region region);
}
