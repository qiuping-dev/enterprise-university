/**
 * 页面配置序列化工具
 * 用于序列化和反序列化页面配置JSON
 */

import type { ComponentConfig, PageConfig, FullPageConfig } from '../components/PageRenderer';

// 重新导出类型，方便其他模块使用
export type { ComponentConfig, PageConfig, FullPageConfig } from '../components/PageRenderer';

/**
 * 从JSON字符串反序列化页面配置
 * @param jsonString JSON字符串
 * @returns 页面配置对象
 */
export function deserializePageConfig(jsonString: string): FullPageConfig {
  try {
    const parsed = JSON.parse(jsonString);
    
    // 验证并确保结构正确
    return {
      pages: parsed.pages || [],
      globalNavigation: parsed.globalNavigation || null,
      timestamp: parsed.timestamp || Date.now(),
      version: parsed.version || '1.0.0',
    };
  } catch (error) {
    throw new Error('无效的页面配置JSON');
  }
}

/**
 * 安全地解析页面配置，失败时返回 null
 * @param jsonString JSON字符串
 * @returns 页面配置对象或 null
 */
export function safeParsePageConfig(jsonString: string): FullPageConfig | null {
  try {
    return deserializePageConfig(jsonString);
  } catch (error) {
    return null;
  }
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

