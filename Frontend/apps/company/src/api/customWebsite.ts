import request from '../services/request';
import type { PageConfig, ComponentConfig } from '../pages/CustomWebsite/types';

/**
 * 保存草稿的数据结构
 */
export interface SaveDraftData {
  pages: PageConfig[];
  globalNavigation: ComponentConfig | null;
  timestamp: number;
}

/**
 * 自定义网站配置接口（对应后端 CustomWebsiteConfig）
 */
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
  coverImage?: string; // 封面图片URL（可选，不传则保留原值）
}

/**
 * 获取企业ID
 * @returns 企业ID
 */
function getEnterpriseId(): number {
  try {
    const enterpriseInfoStr = localStorage.getItem('company_enterpriseInfo');
    if (enterpriseInfoStr) {
      const enterpriseInfo = JSON.parse(enterpriseInfoStr);
      if (enterpriseInfo.id !== undefined && enterpriseInfo.id !== null) {
        return typeof enterpriseInfo.id === 'number' 
          ? enterpriseInfo.id 
          : parseInt(String(enterpriseInfo.id), 10);
      }
    }
  } catch (error) {
    // Error logged silently('获取企业信息失败:', error);
  }
  throw new Error('无法获取企业ID，请先登录');
}

/**
 * 保存网站草稿
 * 逻辑说明：
 * 1. 每个企业ID只对应一条配置数据
 * 2. 后端会根据企业ID判断是创建还是更新
 * 3. 如果已发布的配置保存草稿，后端会保持发布状态，只更新内容
 * 4. 路由路径可以不传，后端会给默认值
 * 
 * @param pages 页面配置数组
 * @param globalNavigation 全局导航栏配置
 * @param coverImage 封面图片URL（可选，如果不提供则使用默认占位图）
 * @returns Promise<ApiResponse<CustomWebsiteConfig>>
 */
export function saveDraft(
  pages: PageConfig[],
  globalNavigation: ComponentConfig | null,
  coverImage?: string
): Promise<any> {
  const enterpriseId = getEnterpriseId();
  const pageConfig = JSON.stringify({
    pages,
    globalNavigation,
    timestamp: Date.now(),
  });

  // 封面图片和路由路径一样，不传默认值，让后端使用原值（如果已有数据）
  const config: CustomWebsiteConfig = {
    enterpriseId,
    // 路由路径不传，后端会根据企业ID生成默认值或保留原值
    pageConfig,
    status: 0, // 草稿（如果已发布，后端会保持发布状态）
    timestamp: Date.now(),
  };

  // 只有在有封面图片时才传，否则让后端保留原值
  if (coverImage && coverImage.trim()) {
    config.coverImage = coverImage.trim();
  }

  // 统一使用 POST 接口，后端会根据企业ID判断是创建还是更新
  return request.post('/custom-website-configs', config);
}

/**
 * 发布网站
 * 逻辑说明：
 * 1. 每个企业ID只对应一条配置数据
 * 2. 后端会根据企业ID判断是创建还是更新
 * 3. status=1 表示发布，后端会直接将状态更新为已发布
 * 
 * @param pages 页面配置数组
 * @param globalNavigation 全局导航栏配置
 * @param routePath 路由路径
 * @param description 描述
 * @param version 版本号
 * @param pageName 页面名称
 * @param coverImage 封面图片URL
 * @param existingConfigId 已存在的配置ID（已废弃，保留参数兼容旧调用）
 * @returns Promise<ApiResponse<CustomWebsiteConfig>>
 */
export async function publishWebsite(
  pages: PageConfig[],
  globalNavigation: ComponentConfig | null,
  routePath: string,
  description: string,
  version: string,
  pageName: string,
  coverImage: string,
  _existingConfigId?: number // 已废弃，保留参数兼容旧调用
): Promise<any> {
  const enterpriseId = getEnterpriseId();
  const pageConfig = JSON.stringify({
    pages,
    globalNavigation,
    timestamp: Date.now(),
  });

  const config: CustomWebsiteConfig = {
    enterpriseId,
    routePath,
    pageConfig,
    version,
    status: 1, // 已发布
    description,
    pageName,
    coverImage,
    timestamp: Date.now(),
  };

  // 统一使用 POST 接口，后端会根据企业ID判断是创建还是更新
  return request.post('/custom-website-configs', config);
}

/**
 * 获取网站草稿（兼容旧接口）
 * @returns Promise<ApiResponse<SaveDraftData>>
 */
export function getDraft() {
  return request.get<SaveDraftData>('/custom-website/draft');
}

/**
 * 根据路由路径查询配置
 * @param routePath 路由路径
 * @returns Promise<CustomWebsiteConfig | null>
 */
export async function getConfigByRoutePath(routePath: string): Promise<CustomWebsiteConfig | null> {
  try {
    const response = await request.get<CustomWebsiteConfig>('/custom-website-configs/route', {
      params: {
        routePath,
      },
    });
    return response.data || null;
  } catch (error: any) {
    // 404 或其他错误，返回 null
    if (error?.response?.status === 404) {
      return null;
    }
    // Error logged silently('根据路由路径查询配置失败:', error);
    return null;
  }
}

/**
 * 更新网站配置
 * @param id 配置ID
 * @param pages 页面配置数组
 * @param globalNavigation 全局导航栏配置
 * @param routePath 路由路径
 * @param description 描述
 * @param version 版本号
 * @param pageName 页面名称
 * @param coverImage 封面图片URL
 * @returns Promise<ApiResponse<CustomWebsiteConfig>>
 */
export async function updateWebsiteConfig(
  id: number,
  pages: PageConfig[],
  globalNavigation: ComponentConfig | null,
  routePath: string,
  description: string,
  version: string,
  pageName: string,
  coverImage: string
): Promise<any> {
  const enterpriseId = getEnterpriseId();
  const pageConfig = JSON.stringify({
    pages,
    globalNavigation,
    timestamp: Date.now(),
  });

  const config: CustomWebsiteConfig = {
    enterpriseId,
    routePath,
    pageConfig,
    version,
    status: 1, // 已发布
    description,
    pageName,
    coverImage,
    timestamp: Date.now(),
  };

  return request.put(`/custom-website-configs/${id}`, config);
}

/**
 * 根据企业ID获取网站配置（优先返回已发布的，如果没有则返回草稿）
 * @returns Promise<CustomWebsiteConfig | null>
 */
export async function getWebsiteConfigByEnterpriseId(): Promise<CustomWebsiteConfig | null> {
  const enterpriseId = getEnterpriseId();
  
  try {
    // 先查询已发布的配置
    const publishedResponse = await request.get<{
      total: number;
      page: number;
      pageSize: number;
      list: CustomWebsiteConfig[];
    }>('/custom-website-configs', {
      params: {
        enterpriseId,
        status: 1, // 已发布
        page: 1,
        pageSize: 1,
      },
    });

    const publishedList = publishedResponse.data?.list || [];
    
    // 如果存在已发布的配置，返回最新的
    if (publishedList.length > 0) {
      return publishedList[0];
    }

    // 如果没有已发布的，查询草稿
    const draftResponse = await request.get<{
      total: number;
      page: number;
      pageSize: number;
      list: CustomWebsiteConfig[];
    }>('/custom-website-configs', {
      params: {
        enterpriseId,
        status: 0, // 草稿
        page: 1,
        pageSize: 1,
      },
    });

    const draftList = draftResponse.data?.list || [];
    
    // 如果存在草稿，返回最新的
    if (draftList.length > 0) {
      return draftList[0];
    }

    // 都没有，返回null
    return null;
  } catch (error) {
    // Error logged silently('查询网站配置失败:', error);
    return null;
  }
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
    const publishedResponse = await request.get<{
      total: number;
      page: number;
      pageSize: number;
      list: CustomWebsiteConfig[];
    }>('/custom-website-configs', {
      params: {
        enterpriseId,
        status: 1, // 已发布
        page: 1,
        pageSize: 100, // 获取更多以便过滤
      },
    });

    const publishedList = publishedResponse.data?.list || [];
    
    // 过滤出匹配页面类型的配置（优先匹配 exact，然后匹配 both）
    const filteredPublished = publishedList.filter((config) => {
      // 如果后端返回了 pageType 字段，直接使用
      if ((config as any).pageType) {
        const configPageType = (config as any).pageType.toLowerCase();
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
    const draftResponse = await request.get<{
      total: number;
      page: number;
      pageSize: number;
      list: CustomWebsiteConfig[];
    }>('/custom-website-configs', {
      params: {
        enterpriseId,
        status: 0, // 草稿
        page: 1,
        pageSize: 100, // 获取更多以便过滤
      },
    });

    const draftList = draftResponse.data?.list || [];
    
    // 过滤出匹配页面类型的草稿配置
    const filteredDraft = draftList.filter((config) => {
      // 如果后端返回了 pageType 字段，直接使用
      if ((config as any).pageType) {
        const configPageType = (config as any).pageType.toLowerCase();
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
    // Error logged silently('查询网站配置失败:', error);
    return null;
  }
}
