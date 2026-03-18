/**
 * 自定义网站配置 API
 */

// 根据环境自动选择 API 地址
const API_BASE_URL = import.meta.env.DEV 
  ? 'http://localhost:59999/api'  // 本地开发环境
  : 'https://api.wcu.corporate-advisory.cn/api';  // 生产环境

export interface CustomWebsiteConfig {
  id?: number;
  enterpriseId: number;
  routePath?: string;
  pageConfig: string; // JSON字符串
  version?: string;
  status: number; // 0=草稿, 1=已发布, 2=已归档
  description?: string;
  viewCount?: number;
  timestamp?: number;
  pageName?: string;
  pageType?: string;
  coverImage: string; // 封面图片URL
}

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface PageResponse<T> {
  total: number;
  page: number;
  pageSize: number;
  list: T[];
}

/**
 * 根据企业ID和页面类型获取网站配置（优先返回已发布的，如果没有则返回草稿）
 * @param enterpriseId 企业ID
 * @param pageType 页面类型：'home' | 'official' | 'both'
 * @returns Promise<CustomWebsiteConfig | null>
 */
export async function getWebsiteConfigByEnterpriseIdAndPageType(
  enterpriseId: number,
  pageType: 'home' | 'official' | 'both' = 'home'
): Promise<CustomWebsiteConfig | null> {
  try {
    // 先查询已发布的配置，按页面类型过滤
    const publishedResponse = await fetch(
      `${API_BASE_URL}/custom-website-configs?enterpriseId=${enterpriseId}&status=1&page=1&pageSize=100`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!publishedResponse.ok) {
      throw new Error(`HTTP error! status: ${publishedResponse.status}`);
    }

    const publishedResult: ApiResponse<PageResponse<CustomWebsiteConfig>> = await publishedResponse.json();
    const publishedList = publishedResult.data?.list || [];
    
    // 过滤出匹配页面类型的配置（优先匹配 exact，然后匹配 both）
    const filteredPublished = publishedList.filter((config) => {
      // 如果后端返回了 pageType 字段，直接使用
      if (config.pageType) {
        const configPageType = config.pageType.toLowerCase();
        return configPageType === pageType || configPageType === 'both';
      }
      // 否则尝试从 pageConfig JSON 中解析
      try {
        const pageConfig = JSON.parse(config.pageConfig);
        const pageInfoType = pageConfig.pageInfo?.type?.toLowerCase();
        return pageInfoType === pageType || pageInfoType === 'both';
      } catch {
        return false;
      }
    });
    
    // 如果存在匹配的已发布配置，返回最新的
    if (filteredPublished.length > 0) {
      return filteredPublished[0];
    }

    // 如果没有已发布的，查询草稿
    const draftResponse = await fetch(
      `${API_BASE_URL}/custom-website-configs?enterpriseId=${enterpriseId}&status=1&page=1&pageSize=100`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!draftResponse.ok) {
      throw new Error(`HTTP error! status: ${draftResponse.status}`);
    }

    const draftResult: ApiResponse<PageResponse<CustomWebsiteConfig>> = await draftResponse.json();
    const draftList = draftResult.data?.list || [];
    
    // 过滤出匹配页面类型的草稿配置
    const filteredDraft = draftList.filter((config) => {
      // 如果后端返回了 pageType 字段，直接使用
      if (config.pageType) {
        const configPageType = config.pageType.toLowerCase();
        return configPageType === pageType || configPageType === 'both';
      }
      // 否则尝试从 pageConfig JSON 中解析
      try {
        const pageConfig = JSON.parse(config.pageConfig);
        const pageInfoType = pageConfig.pageInfo?.type?.toLowerCase();
        return pageInfoType === pageType || pageInfoType === 'both';
      } catch {
        return false;
      }
    });
    
    // 如果存在匹配的草稿，返回最新的
    if (filteredDraft.length > 0) {
      return filteredDraft[0];
    }

    // 都没有，返回null
    return null;
  } catch (error) {
    return null;
  }
}

/**
 * 根据企业ID获取封面图片
 * @param enterpriseId 企业ID
 * @returns Promise<string | null> 封面图片路径，如果没有则返回null
 */
export async function getCoverImageByEnterpriseId(
  enterpriseId: number
): Promise<string | null> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/custom-website-configs?enterpriseId=${enterpriseId}&status=1&page=1&pageSize=100`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result: ApiResponse<PageResponse<CustomWebsiteConfig>> = await response.json();
    const configList = result.data?.list || [];
    
    // 查找第一个有 coverImage 的配置
    for (const config of configList) {
      if (config.coverImage) {
        return config.coverImage;
      }
    }

    return null;
  } catch (error) {
    return null;
  }
}
