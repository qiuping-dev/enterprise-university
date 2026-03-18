package org.office.starter.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.office.starter.common.ApiResponse;
import org.office.starter.entity.Region;
import org.office.starter.service.RegionService;
import org.office.starter.service.TranslateTableService;
import org.office.starter.util.LocaleResolveUtil;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 行政地区控制器
 */
@RestController
@RequestMapping("/regions")
public class RegionController {

    private static final String TABLE_NAME = "wcu_region";
    private static final Map<String, String> FIELD_MAPPINGS = Map.of(
            "name", "name",
            "short_name", "shortName",
            "merger_name", "mergerName"
    );

    private final RegionService regionService;
    private final TranslateTableService translateTableService;
    private final LocaleResolveUtil localeResolveUtil;

    public RegionController(
            RegionService regionService,
            TranslateTableService translateTableService,
            LocaleResolveUtil localeResolveUtil
    ) {
        this.regionService = regionService;
        this.translateTableService = translateTableService;
        this.localeResolveUtil = localeResolveUtil;
    }

    /**
     * 获取地区列表（客户端接口，无需token）
     * GET /api/regions?pid=0&keyword=北京
     *
     * @param pid 父级ID，不传默认为0（获取顶级列表）
     * @param keyword 名称关键字（可选），用于模糊搜索name字段
     * @return 地区列表
     */
    @GetMapping
    public ApiResponse<List<Region>> getList(
            @RequestParam(required = false, defaultValue = "0") Integer pid,
            @RequestParam(required = false) String keyword,
            HttpServletRequest request) {
        List<Region> regions = regionService.getByParentId(pid, keyword);
        regions = translateRegions(regions, request);
        return ApiResponse.success(regions);
    }

    /**
     * 获取地区详情（客户端接口，无需token）
     * GET /api/regions/info/{id}
     *
     * @param id 地区ID
     * @return 地区信息
     */
    @GetMapping("/info/{id}")
    public ApiResponse<Region> getInfo(@PathVariable Integer id, HttpServletRequest request) {
        Region region = regionService.getById(id);
        region = translateRegion(region, request);
        return ApiResponse.success(region);
    }

    /**
     * 保存地区（管理接口，需要token）
     * POST /api/regions/save
     * Body: Region对象，带id为修改，不带id为新增
     *
     * @param region 地区对象
     * @return 保存后的地区信息
     */
    @PostMapping("/save")
    public ApiResponse<Region> save(@RequestBody Region region) {
        Region savedRegion = regionService.save(region);
        return ApiResponse.success(savedRegion);
    }

    private Region translateRegion(Region region, HttpServletRequest request) {
        if (region == null) {
            return null;
        }
        String locale = localeResolveUtil.resolveLocale(request);
        return translateTableService.translateEntity(
                TABLE_NAME,
                region.getId() == null ? null : region.getId().longValue(),
                locale,
                region,
                FIELD_MAPPINGS,
                Map.of()
        );
    }

    private List<Region> translateRegions(List<Region> regions, HttpServletRequest request) {
        String locale = localeResolveUtil.resolveLocale(request);
        return translateTableService.translateEntities(
                TABLE_NAME,
                regions,
                region -> region.getId() == null ? null : region.getId().longValue(),
                locale,
                FIELD_MAPPINGS,
                Map.of()
        );
    }
}
