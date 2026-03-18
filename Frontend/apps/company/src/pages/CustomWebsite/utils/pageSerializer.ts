import type { PageConfig, ComponentConfig } from '../types';

// 完整的页面配置结构
export interface FullPageConfig {
  pages: PageConfig[];
  globalNavigation: ComponentConfig | null;
  timestamp: number;
  version?: string;
}

/**
 * 序列化页面配置为JSON
 * @param pages 所有页面配置
 * @param globalNavigation 全局导航栏配置
 * @returns 序列化后的JSON字符串
 */
export function serializePageConfig(
  pages: PageConfig[],
  globalNavigation: ComponentConfig | null
): string {
  const config: FullPageConfig = {
    pages,
    globalNavigation,
    timestamp: Date.now(),
    version: '1.0.0',
  };
  return JSON.stringify(config, null, 2);
}

/**
 * 获取页面配置对象（不序列化为字符串）
 * @param pages 所有页面配置
 * @param globalNavigation 全局导航栏配置
 * @returns 页面配置对象
 */
export function getPageConfig(
  pages: PageConfig[],
  globalNavigation: ComponentConfig | null
): FullPageConfig {
  return {
    pages,
    globalNavigation,
    timestamp: Date.now(),
    version: '1.0.0',
  };
}

/**
 * 从JSON字符串反序列化页面配置
 * @param jsonString JSON字符串
 * @returns 页面配置对象
 */
export function deserializePageConfig(jsonString: string): FullPageConfig {
  return JSON.parse(jsonString);
}





