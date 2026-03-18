import request from '../services/request';

/**
 * 地区信息
 */
export interface Region {
  id: number;
  pid: number;
  name: string;
  level: number;
}

/**
 * 获取地区列表
 * @param pid 父级ID，不传默认为0（获取顶级列表）
 * @param keyword 名称关键字（可选），用于模糊搜索name字段
 * @returns Promise<ApiResponse<Region[]>>
 */
export function getRegions(pid?: number, keyword?: string) {
  const params: Record<string, any> = {};
  if (pid !== undefined) {
    params.pid = pid;
  }
  if (keyword) {
    params.keyword = keyword;
  }
  return request.get<Region[]>('/regions', { params });
}

/**
 * 获取地区详情
 * @param id 地区ID
 * @returns Promise<ApiResponse<Region>>
 */
export function getRegionInfo(id: number) {
  return request.get<Region>(`/regions/info/${id}`);
}

/**
 * 根据ID批量获取地区信息（用于地址显示）
 * @param ids 地区ID数组
 * @returns Promise<Region[]> 返回地区信息数组
 */
export async function getRegionsByIds(ids: number[]): Promise<Region[]> {
  const uniqueIds = Array.from(new Set(ids.filter(id => id != null && id > 0)));
  
  // 并发查询所有地区信息
  const promises = uniqueIds.map(id => 
    getRegionInfo(id).then(res => res.data).catch(() => null)
  );
  
  const results = await Promise.all(promises);
  return results.filter((region): region is Region => region !== null);
}

/**
 * 根据ID获取地区名称（带缓存）
 */
const regionCache = new Map<number, string>();

export async function getRegionName(id: number | null | undefined): Promise<string> {
  if (!id || id <= 0) {
    return '';
  }
  
  // 检查缓存
  if (regionCache.has(id)) {
    return regionCache.get(id)!;
  }
  
  try {
    const response = await getRegionInfo(id);
    const region = response.data;
    if (region && region.name) {
      regionCache.set(id, region.name);
      return region.name;
    }
  } catch (error) {
    // Error logged silently(`获取地区信息失败 (id: ${id}):`, error);
  }
  
  return '';
}

/**
 * 根据多个ID获取地区名称数组（带缓存）
 */
export async function getRegionNames(ids: (number | null | undefined)[]): Promise<string[]> {
  const uniqueIds = Array.from(new Set(ids.filter((id): id is number => id != null && id > 0)));
  
  // 先检查缓存
  const cachedNames: string[] = [];
  const uncachedIds: number[] = [];
  
  uniqueIds.forEach(id => {
    if (regionCache.has(id)) {
      cachedNames.push(regionCache.get(id)!);
    } else {
      uncachedIds.push(id);
    }
  });
  
  // 查询未缓存的地区
  if (uncachedIds.length > 0) {
    const regions = await getRegionsByIds(uncachedIds);
    regions.forEach(region => {
      regionCache.set(region.id, region.name);
    });
  }
  
  // 返回所有地区名称（按原始顺序）
  return ids.map(id => {
    if (!id || id <= 0) return '';
    return regionCache.get(id) || '';
  });
}

