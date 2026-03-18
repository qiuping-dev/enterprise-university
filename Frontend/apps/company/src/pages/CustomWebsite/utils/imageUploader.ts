import type { ComponentConfig, PageConfig } from '../types';
import { ComponentType } from '../types';
import { uploadFile } from '../../../api/company';

/**
 * 从组件配置中提取所有图片URL
 * @param component 组件配置
 * @returns 图片URL数组
 */
function extractImageUrlsFromComponent(component: ComponentConfig): string[] {
  const urls: string[] = [];

  switch (component.type) {
    case ComponentType.IMAGE:
      // 图片组件的 src
      if (component.props?.src && typeof component.props.src === 'string') {
        urls.push(component.props.src);
      }
      break;

    case ComponentType.SLIDESHOW:
    case ComponentType.ALBUM:
      // 幻灯片和相册的 images 数组
      if (Array.isArray(component.props?.images)) {
        component.props.images.forEach((img: any) => {
          if (typeof img === 'string' && img.trim()) {
            urls.push(img);
          }
        });
      }
      // 支持 mobileImages（移动端图片）
      if (Array.isArray(component.props?.mobileImages)) {
        component.props.mobileImages.forEach((img: any) => {
          if (typeof img === 'string' && img.trim()) {
            urls.push(img);
          }
        });
      }
      break;

    case ComponentType.IMAGE_TEXT:
      // 图文模块的 imageSrc
      if (component.props?.imageSrc && typeof component.props.imageSrc === 'string') {
        urls.push(component.props.imageSrc);
      }
      break;

    case ComponentType.GRID_LAYOUT:
      // 栅格布局的 cells 数组中的 src
      if (Array.isArray(component.props?.cells)) {
        component.props.cells.forEach((cell: any) => {
          if (cell && typeof cell === 'object' && cell.src && typeof cell.src === 'string') {
            urls.push(cell.src);
          }
        });
      }
      break;

    case ComponentType.NAVIGATION:
      // 导航栏的 logoImages
      if (Array.isArray(component.props?.logoImages)) {
        component.props.logoImages.forEach((logo: any) => {
          if (typeof logo === 'string' && logo.trim()) {
            urls.push(logo);
          }
        });
      }
      break;

    case ComponentType.FULLSCREEN_PAGE:
      // 全屏页面组件的 pages 数组
      if (Array.isArray(component.props?.pages)) {
        component.props.pages.forEach((page: any) => {
          // 提取背景视频
          if (Array.isArray(page.background?.videos)) {
            page.background.videos.forEach((video: any) => {
              if (video && typeof video.src === 'string' && video.src.trim()) {
                urls.push(video.src);
              }
            });
          }
          // 提取背景图片
          if (Array.isArray(page.background?.images)) {
            page.background.images.forEach((img: any) => {
              if (img && typeof img.src === 'string' && img.src.trim()) {
                urls.push(img.src);
              }
            });
          }
          // 提取内容中的图片
          if (Array.isArray(page.content?.items)) {
            page.content.items.forEach((item: any) => {
              if (item.type === 'image' && item.imageSrc && typeof item.imageSrc === 'string') {
                urls.push(item.imageSrc);
              }
            });
          }
          // 提取按钮图片
          if (page.button?.buttonType === 'image' && page.button?.imageSrc && typeof page.button.imageSrc === 'string') {
            urls.push(page.button.imageSrc);
          }
        });
      }
      // 提取全屏页面内嵌导航栏的图片
      if (component.props?.navigation?.config) {
        urls.push(...extractImageUrlsFromComponent(component.props.navigation.config));
      }
      break;
  }

  return urls;
}

/**
 * 判断是否为本地资源（base64、blob URL 或相对路径）
 * @param url 资源URL
 * @returns 是否为本地资源
 */
function isLocalResource(url: string): boolean {
  return (
    url.startsWith('data:') ||
    url.startsWith('blob:') ||
    url.startsWith('/') ||
    url.startsWith('http://localhost') ||
    url.includes('localhost')
  );
}

/**
 * 判断是否为OSS URL（已经是上传后的URL）
 * @param url 资源URL
 * @returns 是否为OSS URL
 */
function isOSSUrl(url: string): boolean {
  return (
    url.startsWith('https://') &&
    !url.includes('localhost') &&
    (url.includes('oss') || url.includes('cdn') || url.includes('aliyuncs') || url.includes('corporate-advisory.cn'))
  );
}

/**
 * 从文件路径获取文件类型
 * @param path 文件路径
 * @returns MIME类型
 */
function getFileTypeFromPath(path: string): string {
  const ext = path.split('.').pop()?.toLowerCase();
  const typeMap: Record<string, string> = {
    'png': 'image/png',
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'gif': 'image/gif',
    'webp': 'image/webp',
    'svg': 'image/svg+xml',
    'mp4': 'video/mp4',
    'webm': 'video/webm',
    'mov': 'video/quicktime',
  };
  return typeMap[ext || ''] || 'application/octet-stream';
}

/**
 * 下载本地资源并转换为File对象
 * @param url 资源URL（相对路径或完整URL）
 * @returns Promise<File>
 */
async function downloadResourceToFile(url: string): Promise<File> {
  // base64 数据
  if (url.startsWith('data:')) {
    const response = await fetch(url);
    const blob = await response.blob();
    const fileName = `resource-${Date.now()}.${blob.type.split('/')[1] || 'png'}`;
    return new File([blob], fileName, { type: blob.type });
  }
  
  // blob URL
  if (url.startsWith('blob:')) {
    const response = await fetch(url);
    const blob = await response.blob();
    const fileName = `resource-${Date.now()}.${blob.type.split('/')[1] || 'png'}`;
    return new File([blob], fileName, { type: blob.type });
  }
  
  // 相对路径或完整URL
  let fullUrl = url;
  if (url.startsWith('/')) {
    // 相对路径，使用当前域名
    fullUrl = `${window.location.origin}${url}`;
  }
  
  try {
    const response = await fetch(fullUrl);
    if (!response.ok) {
      throw new Error(`下载资源失败: ${url} (${response.status})`);
    }
    
    const blob = await response.blob();
    const fileName = url.split('/').pop() || `resource-${Date.now()}`;
    const fileType = blob.type || getFileTypeFromPath(url);
    
    return new File([blob], fileName, { type: fileType });
  } catch (error) {
    console.error(`下载资源失败: ${url}`, error);
    throw new Error(`无法下载资源: ${url}`);
  }
}

/**
 * 上传资源到OSS并返回URL映射
 * @param urls 资源URL数组（图片、视频等）
 * @returns Promise<Map<string, string>> URL映射（原URL -> OSS URL）
 */
async function uploadImagesToOSS(urls: string[]): Promise<Map<string, string>> {
  const urlMap = new Map<string, string>();
  const uploadPromises: Promise<void>[] = [];

  urls.forEach((url) => {
    // 如果已经是OSS URL，直接使用
    if (isOSSUrl(url)) {
      urlMap.set(url, url);
      return;
    }
    
    // 如果是本地资源（相对路径、base64、blob等），需要上传
    if (isLocalResource(url)) {
      const uploadPromise = downloadResourceToFile(url)
        .then((file) => uploadFile(file))
        .then((ossUrl) => {
          urlMap.set(url, ossUrl);
        })
        .catch((error) => {
          console.error(`上传资源失败: ${url}`, error);
          // 上传失败时，保留原URL（可能是外部资源）
          urlMap.set(url, url);
        });
      uploadPromises.push(uploadPromise);
    } else {
      // 其他情况（外部URL等），直接使用
      urlMap.set(url, url);
    }
  });

  await Promise.all(uploadPromises);
  return urlMap;
}

/**
 * 替换组件配置中的图片URL
 * @param component 组件配置
 * @param urlMap URL映射
 * @returns 更新后的组件配置
 */
function replaceImageUrlsInComponent(
  component: ComponentConfig,
  urlMap: Map<string, string>
): ComponentConfig {
  const updatedComponent = { ...component, props: { ...component.props } };

  switch (component.type) {
    case ComponentType.IMAGE:
      if (component.props?.src && urlMap.has(component.props.src)) {
        updatedComponent.props.src = urlMap.get(component.props.src)!;
      }
      break;

    case ComponentType.SLIDESHOW:
    case ComponentType.ALBUM:
      if (Array.isArray(component.props?.images)) {
        updatedComponent.props.images = component.props.images.map((img: any) => {
          if (typeof img === 'string' && urlMap.has(img)) {
            return urlMap.get(img)!;
          }
          return img;
        });
      }
      // 处理 mobileImages
      if (Array.isArray(component.props?.mobileImages)) {
        updatedComponent.props.mobileImages = component.props.mobileImages.map((img: any) => {
          if (typeof img === 'string' && urlMap.has(img)) {
            return urlMap.get(img)!;
          }
          return img;
        });
      }
      break;

    case ComponentType.IMAGE_TEXT:
      if (component.props?.imageSrc && urlMap.has(component.props.imageSrc)) {
        updatedComponent.props.imageSrc = urlMap.get(component.props.imageSrc)!;
      }
      break;

    case ComponentType.GRID_LAYOUT:
      if (Array.isArray(component.props?.cells)) {
        updatedComponent.props.cells = component.props.cells.map((cell: any) => {
          if (cell && typeof cell === 'object' && cell.src && urlMap.has(cell.src)) {
            return { ...cell, src: urlMap.get(cell.src)! };
          }
          return cell;
        });
      }
      break;

    case ComponentType.NAVIGATION:
      // 处理导航栏的 logoImages
      if (Array.isArray(component.props?.logoImages)) {
        updatedComponent.props.logoImages = component.props.logoImages.map((logo: any) => {
          if (typeof logo === 'string' && urlMap.has(logo)) {
            return urlMap.get(logo)!;
          }
          return logo;
        });
      }
      break;

    case ComponentType.FULLSCREEN_PAGE:
      // 处理全屏页面组件的 pages 数组
      if (Array.isArray(component.props?.pages)) {
        updatedComponent.props.pages = component.props.pages.map((page: any) => {
          const updatedPage = { ...page };
          
          // 替换背景视频URL
          if (Array.isArray(page.background?.videos)) {
            updatedPage.background = {
              ...updatedPage.background,
              videos: page.background.videos.map((video: any) => {
                if (video && typeof video.src === 'string' && urlMap.has(video.src)) {
                  return { ...video, src: urlMap.get(video.src)! };
                }
                return video;
              }),
            };
          }
          
          // 替换背景图片URL
          if (Array.isArray(page.background?.images)) {
            updatedPage.background = {
              ...updatedPage.background,
              images: page.background.images.map((img: any) => {
                if (img && typeof img.src === 'string' && urlMap.has(img.src)) {
                  return { ...img, src: urlMap.get(img.src)! };
                }
                return img;
              }),
            };
          }
          
          // 替换内容中的图片URL
          if (Array.isArray(page.content?.items)) {
            updatedPage.content = {
              ...updatedPage.content,
              items: page.content.items.map((item: any) => {
                if (item.type === 'image' && item.imageSrc && urlMap.has(item.imageSrc)) {
                  return { ...item, imageSrc: urlMap.get(item.imageSrc)! };
                }
                return item;
              }),
            };
          }
          
          // 替换按钮图片URL
          if (page.button?.buttonType === 'image' && page.button?.imageSrc && urlMap.has(page.button.imageSrc)) {
            updatedPage.button = {
              ...updatedPage.button,
              imageSrc: urlMap.get(page.button.imageSrc)!,
            };
          }
          
          return updatedPage;
        });
      }
      
      // 处理全屏页面内嵌导航栏的图片
      if (component.props?.navigation?.config) {
        updatedComponent.props.navigation = {
          ...component.props.navigation,
          config: replaceImageUrlsInComponent(component.props.navigation.config, urlMap),
        };
      }
      break;
  }

  return updatedComponent;
}

/**
 * 处理页面配置中的所有图片：提取、上传到OSS、替换URL
 * @param pages 页面配置数组
 * @param globalNavigation 全局导航栏配置
 * @returns Promise<{ pages: PageConfig[], globalNavigation: ComponentConfig | null }>
 */
export async function processImagesInPageConfig(
  pages: PageConfig[],
  globalNavigation: ComponentConfig | null
): Promise<{ pages: PageConfig[]; globalNavigation: ComponentConfig | null }> {
  // 提取所有图片URL
  const allImageUrls: string[] = [];

  // 从全局导航栏提取
  if (globalNavigation) {
    allImageUrls.push(...extractImageUrlsFromComponent(globalNavigation));
  }

  // 从所有页面的组件提取
  pages.forEach((page) => {
    page.components.forEach((component) => {
      allImageUrls.push(...extractImageUrlsFromComponent(component));
    });
  });

  // 去重
  const uniqueUrls = Array.from(new Set(allImageUrls));

  // 如果没有图片，直接返回
  if (uniqueUrls.length === 0) {
    return { pages, globalNavigation };
  }

  // 上传图片到OSS
  const urlMap = await uploadImagesToOSS(uniqueUrls);

  // 替换页面配置中的图片URL
  const updatedPages = pages.map((page) => ({
    ...page,
    components: page.components.map((component) =>
      replaceImageUrlsInComponent(component, urlMap)
    ),
  }));

  // 替换全局导航栏中的图片URL
  const updatedGlobalNavigation = globalNavigation
    ? replaceImageUrlsInComponent(globalNavigation, urlMap)
    : null;

  return {
    pages: updatedPages,
    globalNavigation: updatedGlobalNavigation,
  };
}
