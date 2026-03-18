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












