/**
 * 从页面配置中提取图片的工具函数
 */

import type { ComponentConfig, FullPageConfig } from '../components/PageRenderer';

/**
 * 从组件配置中提取第一张图片URL
 * @param component 组件配置
 * @returns 图片URL，如果没有则返回null
 */
function extractFirstImageFromComponent(component: ComponentConfig): string | null {
  switch (component.type) {
    case 'image':
      // 图片组件的 src
      if (component.props?.src && typeof component.props.src === 'string' && component.props.src.trim()) {
        return component.props.src;
      }
      break;

    case 'slideshow':
      // 幻灯片的第一张图片
      if (Array.isArray(component.props?.images) && component.props.images.length > 0) {
        const firstImage = component.props.images[0];
        if (typeof firstImage === 'string' && firstImage.trim()) {
          return firstImage;
        }
      }
      break;

    case 'imageText':
      // 图文模块的 imageSrc
      if (component.props?.imageSrc && typeof component.props.imageSrc === 'string' && component.props.imageSrc.trim()) {
        return component.props.imageSrc;
      }
      break;

    case 'album':
      // 相册的第一张图片
      if (Array.isArray(component.props?.images) && component.props.images.length > 0) {
        const firstImage = component.props.images[0];
        if (typeof firstImage === 'string' && firstImage.trim()) {
          return firstImage;
        }
      }
      break;

    case 'gridLayout':
      // 栅格布局的第一张图片
      if (Array.isArray(component.props?.cells)) {
        for (const cell of component.props.cells) {
          if (cell && typeof cell === 'object' && cell.src && typeof cell.src === 'string' && cell.src.trim()) {
            return cell.src;
          }
        }
      }
      break;
  }

  return null;
}

/**
 * 从页面配置中提取第一张图片URL
 * @param pageConfig 页面配置
 * @returns 图片URL，如果没有则返回null
 */
export function extractFirstImageFromPageConfig(pageConfig: FullPageConfig | null): string | null {
  if (!pageConfig) {
    return null;
  }

  // 先检查第一个页面的组件
  if (pageConfig.pages && pageConfig.pages.length > 0) {
    const firstPage = pageConfig.pages[0];
    if (firstPage.components && firstPage.components.length > 0) {
      for (const component of firstPage.components) {
        const imageUrl = extractFirstImageFromComponent(component);
        if (imageUrl) {
          return imageUrl;
        }
      }
    }
  }

  return null;
}

/**
 * 构建完整的图片URL
 * @param imagePath 图片路径
 * @param baseUrl 基础URL
 * @returns 完整的图片URL
 */
export function buildImageUrl(imagePath: string, baseUrl: string = 'https://doc.corporate-advisory.cn/'): string {
  if (!imagePath) {
    return '';
  }
  
  // 如果已经是完整URL，直接返回
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  
  // 构建完整URL
  const normalizedBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  const normalizedPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  return `${normalizedBaseUrl}${normalizedPath}`;
}



















