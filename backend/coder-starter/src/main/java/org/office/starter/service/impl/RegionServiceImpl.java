package org.office.starter.service.impl;

import org.office.starter.entity.Region;
import org.office.starter.repository.RegionRepository;
import org.office.starter.service.RegionService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/**
 * 行政地区服务实现类
 */
@Service
public class RegionServiceImpl implements RegionService {

    private final RegionRepository regionRepository;

    public RegionServiceImpl(RegionRepository regionRepository) {
        this.regionRepository = regionRepository;
    }

    @Override
    public Region getById(Integer id) {
        return regionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "地区不存在"));
    }

    @Override
    public List<Region> getByParentId(Integer pid, String keyword) {
        // 如果提供了keyword，则使用模糊搜索
        if (keyword != null && !keyword.trim().isEmpty()) {
            return regionRepository.findByPidAndNameContaining(pid, keyword.trim());
        }
        // 否则只根据pid查询
        return regionRepository.findByPid(pid);
    }

    @Override
    @Transactional
    public Region save(Region region) {
        if (region == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "地区信息不能为空");
        }

        // 验证必填字段
        if (region.getLevel() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "层级不能为空");
        }
        if (region.getAreaCode() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "行政代码不能为空");
        }
        if (region.getName() == null || region.getName().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "名称不能为空");
        }

        // 如果是修改操作
        if (region.getId() != null) {
            Region existingRegion = regionRepository.findById(region.getId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "地区不存在"));
            
            // 更新字段
            existingRegion.setLevel(region.getLevel());
            existingRegion.setParentCode(region.getParentCode());
            existingRegion.setPid(region.getPid());
            existingRegion.setAreaCode(region.getAreaCode());
            existingRegion.setZipCode(region.getZipCode());
            existingRegion.setCityCode(region.getCityCode());
            existingRegion.setName(region.getName());
            existingRegion.setShortName(region.getShortName());
            existingRegion.setMergerName(region.getMergerName());
            existingRegion.setPinyin(region.getPinyin());
            existingRegion.setLng(region.getLng());
            existingRegion.setLat(region.getLat());
            
            return regionRepository.save(existingRegion);
        } else {
            // 新增操作
            // 设置默认值
            if (region.getParentCode() == null) {
                region.setParentCode(0L);
            }
            if (region.getPid() == null) {
                region.setPid(0);
            }
            if (region.getZipCode() == null) {
                region.setZipCode(0);
            }
            if (region.getCityCode() == null) {
                region.setCityCode("");
            }
            if (region.getShortName() == null) {
                region.setShortName(region.getName());
            }
            if (region.getMergerName() == null) {
                region.setMergerName(region.getName());
            }
            if (region.getPinyin() == null) {
                region.setPinyin("");
            }
            
            return regionRepository.save(region);
        }
    }
}
