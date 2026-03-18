import { getRegions } from './region';
import type { Region } from './region';
import type { AppLocale } from '../i18n/shared-locale';
import { getLocale } from '../i18n/shared-locale';
export type { Region } from './region';

// 地区数据缓存
const regionCache = new Map<string, {
  data: Region[];
  timestamp: number;
}>();

// 缓存有效期：10分钟
const CACHE_DURATION = 10 * 60 * 1000;

/**
 * 获取地区列表（带缓存）
 * @param pid 父级ID
 * @param keyword 关键字（可选）
 * @returns 地区列表
 */
export async function getRegionsWithCache(
  pid: number = 0,
  keyword?: string,
  locale: AppLocale = getLocale()
): Promise<Region[]> {
  const cacheKey = buildRegionCacheKey(pid, keyword, locale);

  // 检查缓存
  const cached = regionCache.get(cacheKey);
  const now = Date.now();

  if (cached && (now - cached.timestamp) < CACHE_DURATION) {
    // 缓存有效，直接返回
    return cached.data;
  }

  // 缓存无效或不存在，重新获取
  try {
    const regions = await getRegions(pid, keyword);
    
    // 更新缓存
    regionCache.set(cacheKey, {
      data: regions,
      timestamp: now,
    });

    return regions;
  } catch (error) {
    // 如果请求失败，尝试返回缓存数据（即使过期）
    if (cached) {
      return cached.data;
    }
    throw error;
  }
}

/**
 * 清除指定pid的缓存
 */
export function clearRegionCache(pid?: number) {
  if (pid !== undefined) {
    const prefix = `:${pid}:`;
    for (const key of regionCache.keys()) {
      if (key.includes(prefix)) {
        regionCache.delete(key);
      }
    }
  } else {
    regionCache.clear();
  }
}

function buildRegionCacheKey(
  pid: number,
  keyword?: string,
  locale: AppLocale = getLocale(),
) {
  return `${locale}:${pid}:${keyword?.trim().toLowerCase() ?? ''}`;
}







