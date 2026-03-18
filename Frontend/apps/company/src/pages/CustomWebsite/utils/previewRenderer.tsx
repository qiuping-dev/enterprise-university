import type { ComponentConfig } from '../types';
import { componentDefinitions } from '../data/componentDefinitions';
import type { FullPageConfig } from './pageSerializer';
import { getImageUrl } from './imageUrl';

/**
 * 渲染预览HTML（支持完整页面配置）
 * @param pageConfig 完整的页面配置
 * @param currentPageId 当前要预览的页面ID
 * @returns HTML字符串
 */
export const renderPreviewHTML = (
  pageConfig: FullPageConfig,
  currentPageId: string
): string => {
  // 查找当前页面
  const currentPage = pageConfig.pages.find((p) => p.id === currentPageId) || pageConfig.pages[0];
  
  // 渲染所有页面的组件HTML（用于页面切换）
  const pagesHTML = pageConfig.pages.map((page) => {
    const pageComponentsHTML = page.components
      .map((config) => {
        return renderComponentPreview(config, pageConfig);
      })
      .join('');
    
    return {
      id: page.id,
      name: page.name,
      html: pageComponentsHTML || '<div style="text-align: center; color: #999; padding: 40px;">暂无内容</div>',
    };
  });

  // 渲染全局导航栏（如果有）
  const globalNavHTML = pageConfig.globalNavigation
    ? renderComponentPreview(pageConfig.globalNavigation, pageConfig)
    : '';
  
  // 判断导航栏是否为fixed定位
  const isFixedNav = pageConfig.globalNavigation?.props?.position === 'fixed';
  
  // 检查是否有全屏页面组件
  const hasFullscreenPage = pageConfig.pages.some(page => 
    page.components.some(comp => comp.type === 'fullscreenPage')
  );

  const pageTitle = currentPage?.name || '页面预览';
  
  // 将页面配置数据嵌入到HTML中，供JavaScript使用
  const pageConfigJSON = JSON.stringify(pageConfig).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');

  // 如果有全屏页面组件，设置无滚动条样式
  const bodyOverflowStyle = hasFullscreenPage ? 'overflow: hidden;' : 'overflow-x: hidden;';
  const htmlBodyHeightStyle = hasFullscreenPage ? 'height: 100vh; overflow: hidden;' : 'height: 100%;';
  const containerHeightStyle = hasFullscreenPage ? 'height: 100vh; overflow: hidden; position: relative;' : '';
  const pageContentContainerStyle = hasFullscreenPage 
    ? `height: 100vh; overflow: hidden; position: relative; ${isFixedNav ? 'margin-top: 0; padding-top: 0;' : ''}`
    : `${isFixedNav ? 'margin-top: 0;' : ''}`;

  return `
    <!DOCTYPE html>
    <html lang="zh-CN">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${pageTitle}</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          html, body {
            width: 100%;
            ${htmlBodyHeightStyle}
            ${bodyOverflowStyle}
          }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
            background-color: #ffffff;
            padding: 0;
            line-height: 1.6;
            margin: 0;
          }
          .container {
            max-width: 100%;
            margin: 0;
            width: 100%;
            padding: 0;
            ${containerHeightStyle}
          }
          .page-content {
            display: none;
            ${hasFullscreenPage ? 'height: 100vh; overflow: hidden;' : ''}
          }
          .page-content.active {
            display: block;
            ${hasFullscreenPage ? 'height: 100vh; overflow: hidden;' : ''}
          }
          .nav-link {
            cursor: pointer;
            transition: all 0.3s;
          }
        </style>
      </head>
      <body>
        <div class="container">
          ${globalNavHTML}
          <div id="page-content-container" style="${pageContentContainerStyle}">
            ${pagesHTML.map((page, index) => `
              <div class="page-content" data-page-id="${page.id}" ${index === 0 || page.id === currentPageId ? 'style="display: block;"' : ''}>
                ${page.html}
              </div>
            `).join('')}
          </div>
        </div>
        <script>
          // 页面配置数据
          const pageConfig = ${pageConfigJSON};
          const currentPageId = '${currentPageId}';
          
          // 页面切换函数
          function switchPage(pageId) {
            // 隐藏所有页面
            document.querySelectorAll('.page-content').forEach(el => {
              el.classList.remove('active');
              el.style.display = 'none';
            });
            
            // 显示目标页面
            const targetPage = document.querySelector(\`.page-content[data-page-id="\${pageId}"]\`);
            if (targetPage) {
              targetPage.classList.add('active');
              targetPage.style.display = 'block';
            }
          }
          
          // 初始化：显示当前页面
          switchPage(currentPageId);
          
          // 更新导航栏活动状态函数
          function updateNavActiveState(activePageId) {
            document.querySelectorAll('.nav-link').forEach(link => {
              const linkPageId = link.dataset.pageId;
              const navConfig = pageConfig.globalNavigation;
              if (!navConfig) return;
              
              const activeColor = navConfig.props.activeColor || '#1890ff';
              const activeBgColorRaw = navConfig.props.activeBackgroundColor || '#e6f7ff';
              const activeBgColor = (activeBgColorRaw === 'none' || activeBgColorRaw === 'transparent') ? 'transparent' : activeBgColorRaw;
              const activeStyleType = navConfig.props.activeStyleType || 'underline';
              const activeUnderlineColor = navConfig.props.activeUnderlineColor || '#1890ff';
              const activeUnderlineHeight = navConfig.props.activeUnderlineHeight || '2px';
              const isFloating = navConfig.props.position === 'fixed' || navConfig.props.position === 'sticky';
              
              if (linkPageId === activePageId) {
                link.classList.add('active');
                // 应用活动样式
                link.style.color = activeColor;
                
                // 背景样式 - 下划线模式下不显示背景色
                if (activeStyleType === 'background' || activeStyleType === 'both') {
                  // 处理 'none' 和 'transparent' 值
                  link.style.backgroundColor = activeBgColor;
                } else {
                  // 下划线模式：明确设置为透明
                  link.style.backgroundColor = 'transparent';
                }
                
                // 下划线样式
                let underline = link.querySelector('.nav-underline');
                if (activeStyleType === 'underline' || activeStyleType === 'both') {
                  if (!underline) {
                    underline = document.createElement('span');
                    underline.className = 'nav-underline';
                    underline.style.cssText = \`position: absolute; bottom: 0; left: 0; right: 0; height: \${activeUnderlineHeight}; background-color: \${activeUnderlineColor};\`;
                    link.appendChild(underline);
                  }
                  underline.style.display = 'block';
                } else if (underline) {
                  underline.style.display = 'none';
                }
              } else {
                link.classList.remove('active');
                link.style.color = isFloating ? '#d8deff' : '#333';
                link.style.backgroundColor = 'transparent';
                
                // 移除下划线
                const underline = link.querySelector('.nav-underline');
                if (underline) {
                  underline.style.display = 'none';
                }
              }
            });
          }
          
          // 初始化导航栏活动状态
          updateNavActiveState(currentPageId);
          
          // 监听导航栏点击事件
          document.addEventListener('click', function(e) {
            const navLink = e.target.closest('.nav-link');
            if (navLink && navLink.dataset.pageId) {
              e.preventDefault();
              const targetPageId = navLink.dataset.pageId;
              switchPage(targetPageId);
              updateNavActiveState(targetPageId);
            }
            
            // 监听组件点击跳转事件
            const linkBtn = e.target.closest('.link-to-page-btn');
            if (linkBtn && linkBtn.dataset.linkToPageId) {
              e.preventDefault();
              e.stopPropagation();
              const targetPageId = linkBtn.dataset.linkToPageId;
              switchPage(targetPageId);
              updateNavActiveState(targetPageId);
            }
          });
        </script>
      </body>
    </html>
  `;
};

const renderComponentPreview = (config: ComponentConfig, pageConfig?: FullPageConfig): string => {
  // pageConfig用于在预览中支持页面切换功能
  void pageConfig; // 标记为已使用，避免lint警告
  const { type, props } = config;
  const definition = componentDefinitions.find((def) => def.type === type);
  const defaultProps = definition?.defaultProps || {};

  switch (type) {
    case 'navigation': {
      // 允许空值，如果props.items存在（包括空数组），使用它，否则使用默认值
      const navItems = props.items !== undefined ? props.items : (defaultProps.items || []);
      const navAlign = props.navAlign || defaultProps.navAlign || 'center';
      const activeIndex = props.activeIndex !== undefined ? props.activeIndex : 0;
      const activeColor = props.activeColor || defaultProps.activeColor || '#1890ff';
      const activeBackgroundColorRaw = props.activeBackgroundColor !== undefined ? props.activeBackgroundColor : (defaultProps.activeBackgroundColor !== undefined ? defaultProps.activeBackgroundColor : '#e6f7ff');
      const activeBackgroundColor = (activeBackgroundColorRaw === 'none' || activeBackgroundColorRaw === 'transparent') ? 'transparent' : activeBackgroundColorRaw;
      const activeStyleType = props.activeStyleType || defaultProps.activeStyleType || 'underline';
      const activeUnderlineColor = props.activeUnderlineColor || defaultProps.activeUnderlineColor || '#1890ff';
      const activeUnderlineHeight = props.activeUnderlineHeight || defaultProps.activeUnderlineHeight || '2px';
      const pageLinks = props.pageLinks || [];
      const navPosition = props.position || defaultProps.position || 'static';
      const navBackgroundColorRaw = props.backgroundColor !== undefined ? props.backgroundColor : (defaultProps.backgroundColor !== undefined ? defaultProps.backgroundColor : 'transparent');
      const navBackgroundColor = (navBackgroundColorRaw === 'none' || navBackgroundColorRaw === 'transparent') ? 'transparent' : navBackgroundColorRaw;
      const navBackgroundOpacity = props.backgroundOpacity !== undefined ? props.backgroundOpacity : (defaultProps.backgroundOpacity !== undefined ? defaultProps.backgroundOpacity : 1);
      const navZIndex = props.zIndex || defaultProps.zIndex || 1000;
      const navLogoImages = props.logoImages || defaultProps.logoImages || [];
      
      const navJustifyContentMap: Record<string, string> = {
        left: 'flex-start',
        center: 'center',
        right: 'flex-end',
      };
      const navJustifyContent = navJustifyContentMap[navAlign] || 'center';
      
      // 判断是否为浮动定位
      const isFloating = navPosition === 'fixed' || navPosition === 'sticky';
      
      // 处理背景色和透明度
      const getNavBackgroundColorWithOpacity = (): string => {
        if (!navBackgroundColor || navBackgroundColor === 'transparent' || navBackgroundColor === 'none') {
          return 'transparent';
        }
        
        const opacity = typeof navBackgroundOpacity === 'number' ? navBackgroundOpacity : 1;
        
        // 如果背景色是rgba格式，需要提取rgb部分并应用透明度
        if (navBackgroundColor.startsWith('rgba')) {
          const rgbaMatch = navBackgroundColor.match(/rgba?\(([^)]+)\)/);
          if (rgbaMatch) {
            const values = rgbaMatch[1].split(',').map((v: string) => v.trim());
            if (values.length >= 3) {
              return `rgba(${values[0]}, ${values[1]}, ${values[2]}, ${opacity})`;
            }
          }
        }
        
        // 如果是hex颜色，转换为rgba
        if (navBackgroundColor.startsWith('#')) {
          const hex = navBackgroundColor.replace('#', '');
          const r = hex.length === 3 
            ? parseInt(hex[0] + hex[0], 16)
            : parseInt(hex.substring(0, 2), 16);
          const g = hex.length === 3
            ? parseInt(hex[1] + hex[1], 16)
            : parseInt(hex.substring(2, 4), 16);
          const b = hex.length === 3
            ? parseInt(hex[2] + hex[2], 16)
            : parseInt(hex.substring(4, 6), 16);
          return `rgba(${r}, ${g}, ${b}, ${opacity})`;
        }
        
        // rgb格式转换为rgba
        if (navBackgroundColor.startsWith('rgb(')) {
          const rgbMatch = navBackgroundColor.match(/rgb\(([^)]+)\)/);
          if (rgbMatch) {
            const values = rgbMatch[1].split(',').map((v: string) => v.trim());
            if (values.length >= 3) {
              return `rgba(${values[0]}, ${values[1]}, ${values[2]}, ${opacity})`;
            }
          }
        }
        
        return navBackgroundColor;
      };
      
      const navContainerStyle = `
        position: ${navPosition};
        ${isFloating ? `top: 0; left: 0; right: 0; width: 100%;` : ''}
        background-color: ${getNavBackgroundColorWithOpacity()};
        z-index: ${isFloating ? navZIndex : 'auto'};
        ${isFloating ? 'box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);' : ''}
        padding: ${isFloating ? '0' : '16px'};
      `;
      
      // 如果没有logo，菜单应该根据navAlign对齐
      const hasLogo = navLogoImages.length > 0;
      const navInnerJustifyContent = hasLogo 
        ? 'space-between'
        : navJustifyContent;  // 没有logo时，使用navAlign对齐
      
      const navInnerStyle = `
        display: flex;
        align-items: center;
        justify-content: ${navInnerJustifyContent};
        width: 100%;
        max-width: ${isFloating ? '1200px' : '100%'};
        margin: ${isFloating ? '0 auto' : '0'};
        padding: ${isFloating ? '0 24px' : '0'};
      `;
      
      const logoHtml = navLogoImages.length > 0 ? `
        <div style="display: flex; align-items: center; gap: 1rem; cursor: pointer; padding: ${isFloating ? '12px 0' : '0.5rem 0'}; flex-shrink: 0;">
          ${navLogoImages.map((logo: string, index: number) => {
            const logoUrl = typeof logo === 'string' ? getImageUrl(logo) : '';
            const logoHeight = isFloating ? (index === 0 ? '50px' : '40px') : (index === 0 ? '60px' : '45px');
            const logoMaxWidth = index === 0 ? '200px' : '150px';
            return logoUrl ? `<img src="${logoUrl}" alt="Logo ${index + 1}" style="height: ${logoHeight}; width: auto; max-width: ${logoMaxWidth}; object-fit: contain;" />` : '';
          }).join('')}
        </div>
      ` : '';
      
      const navMenuStyle = `
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 24px;
        justify-content: ${navJustifyContent};
        flex: ${navLogoImages.length > 0 ? '1' : '0'};
        flex-wrap: nowrap;
      `;
      
      const textColor = props.textColor || defaultProps.textColor || '#333333';
      
      const navItemsHtml = navItems.map((item: string, index: number) => {
        const isActive = index === activeIndex;
        const linkedPageId = pageLinks[index] || '';
        const pageIdAttr = linkedPageId ? `data-page-id="${linkedPageId}"` : '';
        const linkClass = `nav-link ${isActive ? 'active' : ''}`;
        const navItemColor = isActive ? activeColor : textColor;
        
        // 根据activeStyleType构建样式
        let navItemStyle = `
          text-decoration: none;
          color: ${navItemColor};
          font-size: 16px;
          padding: 8px 16px;
          border-radius: ${isFloating ? '999px' : '4px'};
          transition: all 0.3s;
          cursor: pointer;
          white-space: nowrap;
          display: inline-block;
          position: relative;
        `;
        
        // 背景样式 - 下划线模式下不显示背景色
        if (activeStyleType === 'background' || activeStyleType === 'both') {
          const bgColor = isActive ? activeBackgroundColor : 'transparent';
          navItemStyle += `background-color: ${(bgColor === 'none' || bgColor === 'transparent') ? 'transparent' : bgColor};`;
        } else {
          // 下划线模式：明确设置为透明
          navItemStyle += `background-color: transparent;`;
        }
        
        // 下划线样式
        let underlineStyle = '';
        if ((activeStyleType === 'underline' || activeStyleType === 'both') && isActive) {
          underlineStyle = `<span style="position: absolute; bottom: 0; left: 0; right: 0; height: ${activeUnderlineHeight}; background-color: ${activeUnderlineColor};"></span>`;
        }
        
        return `<a href="#" class="${linkClass}" ${pageIdAttr} style="${navItemStyle}">${item || ''}${underlineStyle}</a>`;
      }).join('');
      
      return `<nav style="${navContainerStyle}">
        <div style="${navInnerStyle}">
          ${logoHtml}
          <nav style="${navMenuStyle}">
            ${navItemsHtml}
          </nav>
        </div>
      </nav>`;
    }

    case 'slideshow': {
      const slideshowImages = props.images || defaultProps.images || [];
      const slideshowMediaTypes = props.mediaTypes || [];
      const firstSlideMedia = slideshowImages[0];
      const firstSlideMediaUrl = firstSlideMedia && typeof firstSlideMedia === 'string' ? getImageUrl(firstSlideMedia) : '';
      const firstSlideMediaType = slideshowMediaTypes[0] || (firstSlideMedia && typeof firstSlideMedia === 'string' && firstSlideMedia.startsWith('data:video') ? 'video' : 'image');
      const isVideo = firstSlideMediaType === 'video' || (firstSlideMedia && typeof firstSlideMedia === 'string' && firstSlideMedia.startsWith('data:video'));
      const slideshowLinkToPageId = props.linkToPageId || '';
      const slideshowOverlayText = props.overlayText || '';
      const slideshowOverlayTextColor = props.overlayTextColor || '#ffffff';
      const slideshowOverlayTextSize = props.overlayTextSize || '24px';
      const slideshowOverlayTextPosition = props.overlayTextPosition || 'center';
      
      // 文字覆盖位置样式
      const getSlideshowOverlayStyle = () => {
        const baseStyle = `position: absolute; left: 0; right: 0; color: ${slideshowOverlayTextColor}; font-size: ${slideshowOverlayTextSize}; font-weight: bold; text-align: center; padding: 16px; text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5); z-index: 20; pointer-events: none; white-space: pre-wrap; word-wrap: break-word; overflow-wrap: break-word;`;
        switch (slideshowOverlayTextPosition) {
          case 'top':
            return `${baseStyle} top: 0; bottom: auto;`;
          case 'bottom':
            return `${baseStyle} top: auto; bottom: 0;`;
          case 'center':
          default:
            return `${baseStyle} top: 50%; transform: translateY(-50%);`;
        }
      };
      
      if (firstSlideMediaUrl) {
        const mediaTag = isVideo 
          ? `<video src="${firstSlideMediaUrl}" style="width: 100%; height: auto; display: block;" controls autoplay loop muted playsinline></video>`
          : `<img src="${firstSlideMediaUrl}" alt="幻灯片" style="width: 100%; height: auto; display: block;" />`;
        const overlayHtml = slideshowOverlayText ? `<div style="${getSlideshowOverlayStyle()}">${slideshowOverlayText.replace(/\n/g, '<br>')}</div>` : '';
        
        if (slideshowLinkToPageId) {
          return `<div style="position: relative; display: inline-block; width: 100%;">
            ${mediaTag}
            ${overlayHtml}
            <button class="link-to-page-btn" data-link-to-page-id="${slideshowLinkToPageId}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: none; background: transparent; cursor: pointer; padding: 0; margin: 0; outline: none;"></button>
          </div>`;
        }
        return `<div style="position: relative; width: 100%;">
          ${mediaTag}
          ${overlayHtml}
        </div>`;
      }
      return `<div style="background: #f0f0f0; display: flex; align-items: center; justify-content: center; border-radius: 4px; padding: 16px;">${firstSlideMedia || '幻灯片媒体'}</div>`;
    }

    case 'image': {
      const imageSrc = props.src || defaultProps.src || '';
      const imageUrl = getImageUrl(imageSrc);
      const imageAlt = props.alt || defaultProps.alt || '图片';
      const imageLinkToPageId = props.linkToPageId || '';
      const imageMediaType = props.mediaType || 'image';
      const isImageVideo = imageMediaType === 'video' || (typeof imageSrc === 'string' && imageSrc.startsWith('data:video'));
      const overlayText = props.overlayText || '';
      const overlayTextColor = props.overlayTextColor || '#ffffff';
      const overlayTextSize = props.overlayTextSize || '24px';
      const overlayTextPosition = props.overlayTextPosition || 'center';
      
      // 媒体宽度100%，高度自适应
      const mediaStyle = 'display: block; width: 100%; height: auto;';
      
      // 文字覆盖位置样式
      const getOverlayTextStyle = () => {
        const baseStyle = `position: absolute; left: 0; right: 0; color: ${overlayTextColor}; font-size: ${overlayTextSize}; font-weight: bold; text-align: center; padding: 16px; text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5); z-index: 10; pointer-events: none; white-space: pre-wrap; word-wrap: break-word; overflow-wrap: break-word;`;
        switch (overlayTextPosition) {
          case 'top':
            return `${baseStyle} top: 0; bottom: auto;`;
          case 'bottom':
            return `${baseStyle} top: auto; bottom: 0;`;
          case 'center':
          default:
            return `${baseStyle} top: 50%; transform: translateY(-50%);`;
        }
      };
      
      if (imageUrl) {
        const mediaTag = isImageVideo
          ? `<video src="${imageUrl}" style="${mediaStyle}" controls autoplay loop muted playsinline></video>`
          : `<img src="${imageUrl}" alt="${imageAlt}" style="${mediaStyle}" />`;
        
        const overlayHtml = overlayText ? `<div style="${getOverlayTextStyle()}">${overlayText.replace(/\n/g, '<br>')}</div>` : '';
        
        if (imageLinkToPageId) {
          return `<div style="position: relative; display: inline-block; width: 100%;">
            ${mediaTag}
            ${overlayHtml}
            <button class="link-to-page-btn" data-link-to-page-id="${imageLinkToPageId}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: none; background: transparent; cursor: pointer; padding: 0; margin: 0; outline: none;"></button>
          </div>`;
        }
        return `<div style="position: relative; width: 100%;">
          ${mediaTag}
          ${overlayHtml}
        </div>`;
      }
      return `<div style="height: 200px; background: #f0f0f0; display: flex; align-items: center; justify-content: center; color: #999;">${isImageVideo ? '视频' : '图片'}占位符</div>`;
    }

    case 'text': {
      // 允许空值，如果props.content存在（包括空字符串），使用它，否则使用默认值
      const textContent = (props.content !== undefined ? props.content : (defaultProps.content || '')).replace(/\n/g, '<br>');
      const textFontSize = props.fontSize || defaultProps.fontSize || '16px';
      const textColor = props.color || defaultProps.color || '#333';
      const textAlign = props.textAlign || defaultProps.textAlign || 'left';
      const textFontWeight = props.fontWeight || defaultProps.fontWeight || 'normal';
      const textFontFamily = props.fontFamily || defaultProps.fontFamily || 'inherit';
      const textLinkToPageId = props.linkToPageId || '';
      
      const textDiv = `<div style="font-size: ${textFontSize}; color: ${textColor}; text-align: ${textAlign}; font-weight: ${textFontWeight}; font-family: ${textFontFamily}; white-space: pre-wrap; word-wrap: break-word; overflow-wrap: break-word;">
        ${textContent}
      </div>`;
      
      if (textLinkToPageId) {
        return `<div style="position: relative; display: inline-block; width: 100%;">
          ${textDiv}
          <button class="link-to-page-btn" data-link-to-page-id="${textLinkToPageId}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: none; background: transparent; cursor: pointer; padding: 0; margin: 0; outline: none;"></button>
        </div>`;
      }
      return textDiv;
    }

    case 'imageText': {
      const imageTextPosition = props.imagePosition || defaultProps.imagePosition || 'left';
      const imageTextAlign = props.imageTextAlign || defaultProps.imageTextAlign || 'left';
      const isVertical = imageTextPosition === 'top' || imageTextPosition === 'bottom';
      const isTop = imageTextPosition === 'top';
      const isLeft = imageTextPosition === 'left';
      // 允许空值，如果props.title/content存在（包括空字符串），使用它，否则使用默认值
      const imageTextTitle = props.title !== undefined ? props.title : (defaultProps.title || '');
      const imageTextContent = props.content !== undefined ? props.content : (defaultProps.content || '');
      const titleFontSize = props.titleFontSize || defaultProps.titleFontSize || '18px';
      const titleFontWeight = props.titleFontWeight || defaultProps.titleFontWeight || 'bold';
      const titleColor = props.titleColor || defaultProps.titleColor || '#333';
      const titleFontFamily = props.titleFontFamily || defaultProps.titleFontFamily || 'inherit';
      const contentColor = props.contentColor || defaultProps.contentColor || '#666';
      const contentFontSize = props.contentFontSize || defaultProps.contentFontSize || '16px';
      const contentFontWeight = props.contentFontWeight || defaultProps.contentFontWeight || 'normal';
      const contentFontFamily = props.contentFontFamily || defaultProps.contentFontFamily || 'inherit';
      const imageTextSrc = props.imageSrc || defaultProps.imageSrc || '';
      const imageTextUrl = getImageUrl(imageTextSrc);
      const imageTextMediaType = props.mediaType || 'image';
      const isImageTextVideo = imageTextMediaType === 'video' || (typeof imageTextSrc === 'string' && imageTextSrc.startsWith('data:video'));
      const imageTextOverlayText = props.overlayText || '';
      const imageTextOverlayTextColor = props.overlayTextColor || '#ffffff';
      const imageTextOverlayTextSize = props.overlayTextSize || '24px';
      const imageTextOverlayTextPosition = props.overlayTextPosition || 'center';
      
      // 文字覆盖位置样式
      const getImageTextOverlayStyle = () => {
        const baseStyle = `position: absolute; left: 0; right: 0; color: ${imageTextOverlayTextColor}; font-size: ${imageTextOverlayTextSize}; font-weight: bold; text-align: center; padding: 16px; text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5); z-index: 10; pointer-events: none; white-space: pre-wrap; word-wrap: break-word; overflow-wrap: break-word;`;
        switch (imageTextOverlayTextPosition) {
          case 'top':
            return `${baseStyle} top: 0; bottom: auto;`;
          case 'bottom':
            return `${baseStyle} top: auto; bottom: 0;`;
          case 'center':
          default:
            return `${baseStyle} top: 50%; transform: translateY(-50%);`;
        }
      };
      
      const imageHtml = imageTextUrl 
        ? `<div style="position: relative; width: 100%;">
            ${isImageTextVideo 
              ? `<video src="${imageTextUrl}" style="width: 100%; height: auto; display: block;" controls autoplay loop muted playsinline></video>`
              : `<img src="${imageTextUrl}" alt="" style="width: 100%; height: auto; display: block;" />`}
            ${imageTextOverlayText ? `<div style="${getImageTextOverlayStyle()}">${imageTextOverlayText.replace(/\n/g, '<br>')}</div>` : ''}
          </div>`
        : `<div style="width: 100%; background: #f0f0f0; flex-shrink: 0; border-radius: 4px; display: flex; align-items: center; justify-content: center; color: #999; padding: 16px;"><span style="font-size: 14px;">${isImageTextVideo ? '视频' : '图片'}</span></div>`;
      
      const imageDiv = isVertical
        ? `<div style="width: 100%; flex-shrink: 0;">${imageHtml}</div>`
        : `<div style="width: 200px; flex-shrink: 0;">${imageHtml}</div>`;
      
      const imageTextTextDiv = `<div style="flex: 1; text-align: ${imageTextAlign};">
        <h3 style="margin: 0 0 8px 0; font-size: ${titleFontSize}; font-weight: ${titleFontWeight}; color: ${titleColor}; font-family: ${titleFontFamily}; word-wrap: break-word; overflow-wrap: break-word; word-break: break-word;">${imageTextTitle}</h3>
        <p style="margin: 0; color: ${contentColor}; font-size: ${contentFontSize}; font-weight: ${contentFontWeight}; font-family: ${contentFontFamily}; word-wrap: break-word; overflow-wrap: break-word; word-break: break-word; white-space: pre-wrap;">${imageTextContent}</p>
      </div>`;
      
      const imageTextLinkToPageId = props.linkToPageId || '';
      const imageTextContentHtml = isVertical
        ? `<div style="display: flex; flex-direction: ${isTop ? 'column' : 'column-reverse'}; gap: 16px;">
          ${isTop ? imageDiv + imageTextTextDiv : imageTextTextDiv + imageDiv}
        </div>`
        : `<div style="display: flex; flex-direction: ${isLeft ? 'row' : 'row-reverse'}; gap: 16px;">
          ${imageDiv}${imageTextTextDiv}
        </div>`;
      
      if (imageTextLinkToPageId) {
        return `<div style="position: relative; display: inline-block; width: 100%;">
          ${imageTextContentHtml}
          <button class="link-to-page-btn" data-link-to-page-id="${imageTextLinkToPageId}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: none; background: transparent; cursor: pointer; padding: 0; margin: 0; outline: none;"></button>
        </div>`;
      }
      return imageTextContentHtml;
    }

    case 'album': {
      const albumColumns = props.columns || defaultProps.columns || 2;
      const albumImages = props.images || defaultProps.images || [];
      const albumLinkToPageId = props.linkToPageId || '';
      
      const albumGridHtml = `<div style="display: grid; grid-template-columns: repeat(${albumColumns}, 1fr); gap: 16px;">
        ${albumImages.map((img: string) => {
          const albumImageUrl = typeof img === 'string' ? getImageUrl(img) : '';
          return albumImageUrl
            ? `<img src="${albumImageUrl}" alt="相册图片" style="width: 100%; height: auto; display: block;" />`
            : `<div style="background: #f0f0f0; border-radius: 4px; display: flex; align-items: center; justify-content: center; color: #999; padding: 16px;">${img}</div>`;
        }).join('')}
      </div>`;
      
      if (albumLinkToPageId) {
        return `<div style="position: relative; display: inline-block; width: 100%;">
          ${albumGridHtml}
          <button class="link-to-page-btn" data-link-to-page-id="${albumLinkToPageId}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: none; background: transparent; cursor: pointer; padding: 0; margin: 0; outline: none;"></button>
        </div>`;
      }
      return albumGridHtml;
    }

    case 'gridLayout': {
      const gridColumns = props.columns || defaultProps.columns || 2;
      const gridRows = props.rows || defaultProps.rows || 2;
      const gridGap = props.gap || defaultProps.gap || '16px';
      const gridCells = props.cells || [];
      const totalCells = gridColumns * gridRows;
      const gridAutoScroll = props.autoScroll || false;
      const gridCellWidth = props.cellWidth || '';
      const gridCellHeight = props.cellHeight || '';
      
      // 处理cells数据，确保每个格子都有内容
      const processedCells = Array.from({ length: totalCells }).map((_, index) => {
        const cell = gridCells[index];
        if (cell && typeof cell === 'object') {
          return {
            type: cell.type || 'text',
            content: cell.content !== undefined ? cell.content : (cell.type === 'image' ? '' : `栅格 ${index + 1}`),
            src: cell.src || '',
            alt: cell.alt || `栅格 ${index + 1}`,
            fontSize: cell.fontSize || '14px',
            fontFamily: cell.fontFamily || 'inherit',
            fontWeight: cell.fontWeight || 'normal',
            color: cell.color || undefined,
          };
        }
        return {
          content: `栅格 ${index + 1}`,
          type: 'text',
          src: '',
          alt: `栅格 ${index + 1}`,
          fontSize: '14px',
          fontFamily: 'inherit',
          fontWeight: 'normal',
        };
      });
      
      const gridId = `grid-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const gridContainerStyle = gridAutoScroll 
        ? 'overflow: hidden; position: relative;'
        : '';
      const gridColumnTemplate = gridCellWidth 
        ? `repeat(${gridAutoScroll ? gridColumns * 2 : gridColumns}, ${gridCellWidth})`
        : (gridAutoScroll 
          ? `repeat(${gridColumns * 2}, minmax(200px, 1fr))`
          : `repeat(${gridColumns}, 1fr)`);
      const gridRowTemplate = gridCellHeight 
        ? `repeat(${gridRows}, ${gridCellHeight})`
        : `repeat(${gridRows}, 1fr)`;
      const hasPercentageWidth = gridCellWidth && typeof gridCellWidth === 'string' && gridCellWidth.includes('%');
      const gridStyle = gridAutoScroll || hasPercentageWidth
        ? `display: grid; grid-template-columns: ${gridColumnTemplate}; grid-template-rows: ${gridRowTemplate}; gap: ${gridGap}; min-height: 200px; overflow-x: auto; overflow-y: visible; scrollbar-width: none; -ms-overflow-style: none; scroll-behavior: smooth;`
        : `display: grid; grid-template-columns: ${gridColumnTemplate}; grid-template-rows: ${gridRowTemplate}; gap: ${gridGap}; min-height: 200px;`;
      
      const gridHTML = `<div id="${gridId}" style="${gridStyle}">
        ${processedCells.map((cell: any, i: number) => {
          const isImage = cell.type === 'image' && cell.src && cell.src.trim() !== '';
          const cellImageUrl = isImage && typeof cell.src === 'string' ? getImageUrl(cell.src) : '';
          const displayContent = cell.content !== undefined && cell.content !== null ? String(cell.content) : '';
          const hasContent = displayContent.trim() !== '';
          
          return cellImageUrl
            ? `<img src="${cellImageUrl}" alt="${cell.alt || `栅格 ${i + 1}`}" style="width: 100%; height: auto; display: block; border-radius: 4px;" />`
            : `<div style="display: flex; align-items: center; justify-content: center; color: #999; border-radius: 4px; padding: 8px; min-height: 60px;">
                <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: ${cell.fontSize || '14px'}; font-family: ${cell.fontFamily || 'inherit'}; font-weight: ${cell.fontWeight || 'normal'}; color: ${cell.color || (hasContent ? '#333' : '#999')}; word-break: break-word; overflow-wrap: break-word; text-align: center; white-space: pre-wrap; padding: 4px;">${hasContent ? displayContent : `栅格 ${i + 1}`}</div>
              </div>`;
        }).join('')}
        ${gridAutoScroll ? processedCells.map((cell: any, i: number) => {
          const isImage = cell.type === 'image' && cell.src && cell.src.trim() !== '';
          const cellImageUrl = isImage && typeof cell.src === 'string' ? getImageUrl(cell.src) : '';
          const displayContent = cell.content !== undefined && cell.content !== null ? String(cell.content) : '';
          const hasContent = displayContent.trim() !== '';
          
          return cellImageUrl
            ? `<img src="${cellImageUrl}" alt="${cell.alt || `栅格 ${i + 1}`}" style="width: 100%; height: auto; display: block; border-radius: 4px;" />`
            : `<div style="display: flex; align-items: center; justify-content: center; color: #999; border-radius: 4px; padding: 8px; min-height: 60px;">
                <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: ${cell.fontSize || '14px'}; font-family: ${cell.fontFamily || 'inherit'}; font-weight: ${cell.fontWeight || 'normal'}; color: ${cell.color || (hasContent ? '#333' : '#999')}; word-break: break-word; overflow-wrap: break-word; text-align: center; white-space: pre-wrap; padding: 4px;">${hasContent ? displayContent : `栅格 ${i + 1}`}</div>
              </div>`;
        }).join('') : ''}
      </div>`;
      
      // 如果开启自动滚动，添加JavaScript代码
      const autoScrollScript = gridAutoScroll
        ? `
          <script>
            (function() {
              const grid = document.getElementById('${gridId}');
              if (!grid) return;
              
              let scrollInterval = null;
              
              function startAutoScroll() {
                if (scrollInterval) clearInterval(scrollInterval);
                
                setTimeout(function() {
                  if (!grid) return;
                  
                  // 计算原始内容的宽度（复制前的内容）
                  const originalWidth = grid.scrollWidth / 2;
                  
                  // 重置滚动位置到开始
                  grid.scrollLeft = 0;
                  
                  const firstCell = grid.children[0];
                  if (firstCell) {
                    const cellWidth = firstCell.offsetWidth;
                    const gapValue = parseInt('${gridGap}') || 16;
                    const scrollAmount = cellWidth + gapValue;
                    
                    scrollInterval = setInterval(function() {
                      if (!grid) return;
                      
                      const currentScroll = grid.scrollLeft;
                      
                      // 计算下一次滚动位置
                      const nextScroll = currentScroll + scrollAmount;
                      
                      // 如果滚动到原始内容的末尾（复制内容的开始），无缝跳回原始内容的开始
                      if (nextScroll >= originalWidth) {
                        // 无缝跳回：计算超出部分，从0开始继续滚动
                        const overflow = nextScroll - originalWidth;
                        grid.scrollLeft = overflow;
                      } else {
                        grid.scrollLeft = nextScroll;
                      }
                    }, 3000);
                  }
                }, 100);
              }
              
              // 延迟执行以确保DOM渲染完成
              setTimeout(startAutoScroll, 100);
              
              // 监听窗口大小变化
              const resizeObserver = new ResizeObserver(function() {
                setTimeout(function() {
                  startAutoScroll();
                }, 50);
              });
              
              resizeObserver.observe(grid);
              if (grid.parentElement) {
                resizeObserver.observe(grid.parentElement);
              }
              
              // 监听窗口resize
              window.addEventListener('resize', function() {
                setTimeout(startAutoScroll, 50);
              });
              
              // 清理函数
              window.addEventListener('beforeunload', function() {
                if (scrollInterval) clearInterval(scrollInterval);
                resizeObserver.disconnect();
              });
            })();
          </script>
          <style>
            #${gridId}::-webkit-scrollbar {
              display: none;
            }
          </style>
        `
        : '';
      
      return `<div style="${gridContainerStyle}">${gridHTML}${autoScrollScript}</div>`;
    }

    case 'button': {
      const buttonText = props.text || defaultProps.text || '点击按钮';
      const buttonType = props.buttonType || defaultProps.buttonType || 'primary';
      const buttonBackgroundColor = props.backgroundColor || defaultProps.backgroundColor || '#1890ff';
      const buttonTextColor = props.textColor || defaultProps.textColor || '#ffffff';
      const buttonFontSize = props.fontSize || defaultProps.fontSize || '16px';
      const buttonPadding = props.padding || defaultProps.padding || '12px 24px';
      const buttonBorderRadius = props.borderRadius || defaultProps.borderRadius || '4px';
      const buttonBorderWidth = props.borderWidth || defaultProps.borderWidth || '0px';
      const buttonBorderColor = props.borderColor || defaultProps.borderColor || '#1890ff';
      const onClickAction = props.onClickAction || defaultProps.onClickAction || 'none';
      const buttonTextAlign = props.textAlign || defaultProps.textAlign || 'center';
      
      // 根据按钮类型设置样式
      let buttonStyle = '';
      const borderStyle = buttonBorderWidth === '0px' ? 'none' : (buttonBorderWidth + ' solid ' + (buttonBorderColor || buttonBackgroundColor || '#1890ff'));
      switch (buttonType) {
        case 'primary':
          const primaryBgColor = (buttonBackgroundColor === 'none' || buttonBackgroundColor === 'transparent') ? 'transparent' : buttonBackgroundColor;
          buttonStyle = `background-color: ${primaryBgColor}; color: ${buttonTextColor}; border: ${borderStyle};`;
          break;
        case 'secondary':
          const secondaryBorderColor = buttonBorderColor || '#d9d9d9';
          const secondaryBorderStyle = buttonBorderWidth === '0px' ? 'none' : (buttonBorderWidth + ' solid ' + secondaryBorderColor);
          const secondaryBgColor = (buttonBackgroundColor === 'none' || buttonBackgroundColor === 'transparent') ? 'transparent' : (buttonBackgroundColor || '#f0f0f0');
          buttonStyle = `background-color: ${secondaryBgColor}; color: ${buttonTextColor || '#333'}; border: ${secondaryBorderStyle};`;
          break;
        case 'outline':
          const outlineBorderColor = buttonBorderColor || buttonBackgroundColor || '#1890ff';
          const outlineBorderWidth = buttonBorderWidth || '1px';
          buttonStyle = `background-color: transparent; color: ${buttonTextColor || buttonBackgroundColor || '#1890ff'}; border: ${outlineBorderWidth} solid ${outlineBorderColor};`;
          break;
        case 'text':
          buttonStyle = `background-color: transparent; color: ${buttonTextColor || buttonBackgroundColor || '#1890ff'}; border: none; padding: 8px 16px;`;
          break;
        default:
          const defaultBgColor = (buttonBackgroundColor === 'none' || buttonBackgroundColor === 'transparent') ? 'transparent' : buttonBackgroundColor;
          buttonStyle = `background-color: ${defaultBgColor}; color: ${buttonTextColor};`;
      }
      
      const fullButtonStyle = `${buttonStyle} font-size: ${buttonFontSize}; padding: ${buttonType === 'text' ? '8px 16px' : buttonPadding}; border-radius: ${buttonBorderRadius}; cursor: pointer; text-align: ${buttonTextAlign}; transition: all 0.3s; font-weight: 500; display: inline-block; user-select: none;`;
      
      // 生成点击事件处理脚本
      const buttonId = `btn-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const buttonScript = onClickAction === 'click'
        ? `
          <script>
            (function() {
              const btn = document.getElementById('${buttonId}');
              if (!btn) return;
              btn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
              });
            })();
          </script>
        `
        : '';
      
      // 根据位置设置容器样式
      const containerStyle = `width: 100%; text-align: ${buttonTextAlign};`;
      
      return `<div style="${containerStyle}"><button id="${buttonId}" style="${fullButtonStyle}" onmouseover="this.style.opacity='0.8'; this.style.transform='translateY(-1px)';" onmouseout="this.style.opacity='1'; this.style.transform='translateY(0)';" onmousedown="this.style.transform='translateY(0)';" onmouseup="this.style.transform='translateY(-1px)';"> 
        ${buttonText}
      </button>${buttonScript}</div>`;
    }

    case 'fullscreenPage':
      return renderFullscreenPagePreview(config, pageConfig);

    default:
      return `<div>未知组件类型: ${type}</div>`;
  }
};

// 渲染全屏页面组件预览
const renderFullscreenPagePreview = (config: ComponentConfig, _pageConfig?: FullPageConfig): string => {
  const { props } = config;
  const pages = props.pages || [];
  const switchMode = props.switchMode || ['scroll', 'click'];
  const switchAnimation = props.switchAnimation || 'slide';
  const throttleDelay = props.throttleDelay || 800;
  const pageIndicator = props.pageIndicator || {
    show: true,
    position: 'right',
    style: 'dots',
    size: '8px',
    activeColor: '#00c1d4',
    inactiveColor: 'rgba(255,255,255,0.5)',
    spacing: '12px',
    clickable: true,
  };
  const navigationButtons = props.navigationButtons || {
    show: true,
    prevIcon: '‹',
    nextIcon: '›',
    position: 'sides',
    hideOnFirst: true,
    hideOnLast: true,
  };
  const navigation = props.navigation || {
    enabled: false,
    config: null,
    pageLinks: [],
  };

  if (pages.length === 0) {
    return '<div style="text-align: center; color: #999; padding: 40px;">暂无页面内容</div>';
  }

  // 生成唯一ID
  const componentId = `fullscreen-page-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  // 渲染单个页面的背景
  const renderPageBackground = (page: any, _pageIndex: number): string => {
    if (!page.background) return '';
    
    const bgType = page.background.type || 'color';
    const carousel = page.background.carousel || {};
    const effect = carousel.effect || 'fade';
    
    // 设备适配逻辑（在JavaScript中处理，这里渲染所有媒体）
    if (bgType === 'video' && page.background.videos && page.background.videos.length > 0) {
      // 处理视频数组：支持字符串或对象格式
      const validVideos = page.background.videos
        .map((v: any) => {
          if (typeof v === 'string') {
            return { src: v };
          }
          return v && v.src ? v : null;
        })
        .filter((v: any) => v !== null);
      
      if (validVideos.length === 0) return '';
      
      const videoHtml = validVideos.map((video: any, idx: number) => {
        if (!video || !video.src) return '';
        const videoUrl = getImageUrl(video.src);
        if (!videoUrl) return '';
        const isActive = idx === 0;
        const videoStyle = `
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          min-width: 100%;
          min-height: 100%;
          max-width: 100%;
          max-height: 100%;
          object-fit: ${carousel.objectFit || 'cover'};
          object-position: center center;
          filter: ${carousel.filter ? `brightness(${carousel.filter.brightness || 1}) saturate(${carousel.filter.saturate || 1})` : 'none'};
          opacity: ${effect === 'fade' ? (isActive ? 1 : 0) : (isActive ? 1 : 0)};
          transform: ${effect === '3d' && !isActive ? 'rotateY(90deg) scale(0.8)' : effect === '3d' && isActive ? 'rotateY(0deg) scale(1)' : 'none'};
          transition: ${effect === 'fade' ? 'opacity 1s ease-in-out' : effect === '3d' ? 'transform 1s ease-in-out, opacity 1s ease-in-out' : 'none'};
          z-index: ${isActive ? 1 : 0};
        `;
        return `<video src="${videoUrl.replace(/"/g, '&quot;')}" autoplay loop muted playsinline preload="${carousel.preload || 'auto'}" style="${videoStyle}"></video>`;
      }).join('');
      
      return `<div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; overflow: hidden; min-width: 100%; min-height: 100%;">${videoHtml}</div>`;
    }
    
    if (bgType === 'image' && page.background.images && page.background.images.length > 0) {
      // 处理图片数组：支持字符串或对象格式
      const validImages = page.background.images
        .map((img: any) => {
          if (typeof img === 'string') {
            return { src: img };
          }
          return img && img.src ? img : null;
        })
        .filter((img: any) => img !== null);
      
      if (validImages.length === 0) return '';
      
      const imageHtml = validImages.map((image: any, idx: number) => {
        if (!image || !image.src) return '';
        const imageUrl = getImageUrl(image.src);
        if (!imageUrl) return '';
        const isActive = idx === 0;
        const imageStyle = `
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          min-width: 100%;
          min-height: 100%;
          max-width: 100%;
          max-height: 100%;
          object-fit: ${carousel.objectFit || 'cover'};
          object-position: center center;
          opacity: ${effect === 'fade' ? (isActive ? 1 : 0) : (isActive ? 1 : 0)};
          transform: ${effect === 'slide' && !isActive ? `translateX(${idx < 0 ? '-100%' : '100%'})` : effect === 'slide' && isActive ? 'translateX(0)' : 'none'};
          transition: ${effect === 'fade' ? 'opacity 1s ease-in-out' : effect === 'slide' ? 'transform 1s ease-in-out, opacity 1s ease-in-out' : 'none'};
          z-index: ${isActive ? 1 : 0};
        `;
        return `<img src="${imageUrl.replace(/"/g, '&quot;')}" alt="${(image.alt || '背景图片').replace(/"/g, '&quot;')}" style="${imageStyle}" />`;
      }).join('');
      
      return `<div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; overflow: hidden; min-width: 100%; min-height: 100%;">${imageHtml}</div>`;
    }
    
    if (bgType === 'color' && page.background.color) {
      return `<div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; background-color: ${page.background.color};"></div>`;
    }
    
    if (bgType === 'gradient' && page.background.gradient) {
      return `<div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: ${page.background.gradient};"></div>`;
    }
    
    return '';
  };

  // 渲染页面内容
  const renderPageContent = (page: any): string => {
    if (!page.content || !page.content.items) return '';
    
    const position = page.content.position || 'center';
    const align = page.content.align || 'center';
    const maxWidth = page.content.maxWidth || '800px';
    const padding = page.content.padding || '2rem';
    
    let positionStyle = '';
    switch (position) {
      case 'top':
        positionStyle = 'top: 0;';
        break;
      case 'bottom':
        positionStyle = 'bottom: 0;';
        break;
      case 'left':
        positionStyle = 'left: 0; top: 50%; transform: translateY(-50%);';
        break;
      case 'right':
        positionStyle = 'right: 0; top: 50%; transform: translateY(-50%);';
        break;
      case 'center':
      default:
        positionStyle = 'top: 50%; left: 50%; transform: translate(-50%, -50%);';
    }
    
    const animationStyle = page.content.animation === 'fadeIn' 
      ? 'opacity: 0; animation: fadeIn 1s ease-in-out forwards;'
      : page.content.animation === 'slideIn'
      ? 'transform: translateY(20px); opacity: 0; animation: slideIn 1s ease-in-out forwards;'
      : '';
    
    const contentItems = page.content.items.map((item: any, _index: number) => {
      if (item.type === 'text') {
        let text = item.text || '';
        if (item.numberHighlight) {
          const highlight = item.numberHighlight;
          const regex = new RegExp(highlight.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
          text = text.replace(regex, (match: string) => {
            return `<span style="color: ${highlight.color || '#ffd700'}; font-size: ${highlight.fontSize || '1.5em'}; font-weight: ${highlight.fontWeight || 'bold'}; letter-spacing: ${highlight.letterSpacing || 'normal'};">${match}</span>`;
          });
        }
        const textStyle = `
          color: ${item.style?.color || '#ffffff'};
          font-size: ${item.style?.fontSize || '1rem'};
          font-weight: ${item.style?.fontWeight || 'normal'};
          letter-spacing: ${item.style?.letterSpacing || 'normal'};
          text-align: ${item.style?.textAlign || 'center'};
          line-height: ${item.style?.lineHeight || '1.5'};
          margin-top: ${item.style?.marginTop || '0'};
          margin-bottom: ${item.style?.marginBottom || '1rem'};
        `;
        return `<div style="${textStyle}">${text}</div>`;
      } else if (item.type === 'image' && item.imageSrc) {
        const imageUrl = getImageUrl(item.imageSrc);
        if (!imageUrl) return '';
        const imageStyle = item.imageStyle || {};
        const imgStyle = `
          width: ${imageStyle.width || 'auto'};
          height: ${imageStyle.height || 'auto'};
          max-width: ${imageStyle.maxWidth || '100%'};
          max-height: ${imageStyle.maxHeight || 'none'};
          object-fit: ${imageStyle.objectFit || 'contain'};
          border-radius: ${imageStyle.borderRadius || '0'};
          display: block;
          margin-top: ${imageStyle.marginTop || item.style?.marginTop || '0'};
          margin-bottom: ${imageStyle.marginBottom || item.style?.marginBottom || '1rem'};
          margin-left: ${imageStyle.marginLeft || 'auto'};
          margin-right: ${imageStyle.marginRight || 'auto'};
        `;
        return `<div style="text-align: ${item.style?.textAlign || 'center'}; display: flex; justify-content: center; align-items: center;"><img src="${imageUrl.replace(/"/g, '&quot;')}" alt="${(item.imageAlt || '内容图片').replace(/"/g, '&quot;')}" style="${imgStyle}" /></div>`;
      } else if (item.type === 'container' && item.items) {
        const containerItems = item.items.map((subItem: any, _subIndex: number) => {
          if (subItem.type === 'text') {
            const subTextStyle = `
              color: ${subItem.style?.color || '#ffffff'};
              font-size: ${subItem.style?.fontSize || '1rem'};
              font-weight: ${subItem.style?.fontWeight || 'normal'};
              letter-spacing: ${subItem.style?.letterSpacing || 'normal'};
              text-align: ${subItem.style?.textAlign || 'center'};
              line-height: ${subItem.style?.lineHeight || '1.5'};
              margin-bottom: 0.5rem;
            `;
            return `<div style="${subTextStyle}">${subItem.text || ''}</div>`;
          }
          return '';
        }).join('');
        const containerStyle = `
          text-align: ${item.style?.textAlign || 'center'};
          margin-top: ${item.style?.marginTop || '0'};
          margin-bottom: ${item.style?.marginBottom || '2rem'};
          color: ${item.style?.color || '#ffffff'};
          font-size: ${item.style?.fontSize || '1rem'};
          line-height: ${item.style?.lineHeight || '1.5'};
          letter-spacing: ${item.style?.letterSpacing || 'normal'};
        `;
        return `<div style="${containerStyle}">${containerItems}</div>`;
      }
      return '';
    }).join('');
    
    const contentStyle = `
      position: absolute;
      z-index: 10;
      padding: ${padding};
      max-width: ${maxWidth};
      width: 100%;
      text-align: ${align};
      ${positionStyle}
      ${animationStyle}
    `;
    
    return `<div data-content style="${contentStyle}">${contentItems}</div>`;
  };

  // 渲染页面按钮
  const renderPageButton = (page: any, pageIndex: number): string => {
    if (!page.button || !page.button.show) return '';
    
    const buttonId = `fullscreen-btn-${componentId}-${pageIndex}`;
    const baseTransform = page.button.positionX !== undefined || page.button.positionY !== undefined
      ? (page.button.positionX !== undefined && page.button.positionY !== undefined
        ? 'translate(-50%, -50%)'
        : page.button.positionX !== undefined
        ? 'translateX(-50%)'
        : 'translateY(-50%)')
      : 'translateX(-50%)';
    
    const buttonStyle = `
      color: ${page.button.style?.color || '#ffffff'};
      background: ${page.button.style?.background || 'rgba(255,255,255,0.1)'};
      border: ${page.button.style?.border || '1px solid rgba(255,255,255,0.3)'};
      border-radius: ${page.button.style?.borderRadius || '8px'};
      padding: ${page.button.style?.padding || '1rem 2rem'};
      font-size: ${page.button.style?.fontSize || '1.1rem'};
      cursor: pointer;
      transition: all 0.3s;
      z-index: 15;
      position: absolute;
    `;
    
    let positionStyle = '';
    if (page.button.positionX !== undefined || page.button.positionY !== undefined) {
      const hasX = page.button.positionX !== undefined && page.button.positionX !== '';
      const hasY = page.button.positionY !== undefined && page.button.positionY !== '';
      positionStyle = `
        left: ${hasX ? page.button.positionX : '50%'};
        top: ${hasY ? page.button.positionY : '50%'};
        transform: ${hasX && hasY ? 'translate(-50%, -50%)' : hasX ? 'translateX(-50%)' : hasY ? 'translateY(-50%)' : 'translate(-50%, -50%)'};
      `;
    } else {
      positionStyle = `
        left: 50%;
        transform: translateX(-50%);
        top: auto;
        bottom: 20%;
      `;
    }
    
    const animationStyle = page.button.animation === 'pulse' 
      ? 'animation: pulse 2s ease-in-out infinite;'
      : page.button.animation === 'scale'
      ? 'transition: transform 0.3s, background 0.3s;'
      : '';
    
    const buttonText = page.button.text || '按钮';
    
    // 处理按钮点击行为
    let actionAttr = '';
    let clickScript = '';
    
    if (page.button.action?.type === 'link' && page.button.action.link) {
      // 跳转链接
      actionAttr = `onclick="window.open('${page.button.action.link.replace(/'/g, "\\'")}', '_blank'); event.stopPropagation();"`;
    } else if (page.button.action?.type === 'goBack') {
      // 返回上一级：使用浏览器历史返回
      actionAttr = `onclick="window.history.back(); event.stopPropagation();"`;
    } else if (page.button.action?.type === 'click') {
      // 监听点击：触发自定义事件
      clickScript = `
      <script>
        (function() {
          const btn = document.getElementById('${buttonId}');
          if (!btn) return;
          btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            // 触发自定义事件
            const clickEvent = new CustomEvent('fullscreenButtonClick', {
              detail: {
                buttonText: '${buttonText.replace(/'/g, "\\'")}',
                pageIndex: ${pageIndex},
              },
              bubbles: true,
            });
            this.dispatchEvent(clickEvent);
          });
        })();
      </script>
    `;
    }
    
    // 添加hover效果脚本
    const baseBgValue = page.button.style?.background || 'rgba(255,255,255,0.1)';
    const hoverBgValue = page.button.hover?.background || baseBgValue;
    const hoverScript = page.button.hover?.background || page.button.animation === 'scale' ? `
      <script>
        (function() {
          const btn = document.getElementById('${buttonId}');
          if (!btn) return;
          const baseBg = '${baseBgValue}';
          const hoverBg = '${hoverBgValue}';
          const baseTransformValue = '${baseTransform}';
          
          btn.addEventListener('mouseenter', function() {
            if ('${page.button.animation}' === 'scale') {
              this.style.transform = baseTransformValue + ' scale(1.05)';
            }
            if (hoverBg !== baseBg) {
              this.style.background = hoverBg;
            }
          });
          
          btn.addEventListener('mouseleave', function() {
            if ('${page.button.animation}' === 'scale') {
              this.style.transform = baseTransformValue;
            }
            this.style.background = baseBg;
          });
        })();
      </script>
    ` : '';
    
    return `<button id="${buttonId}" data-button style="${buttonStyle} ${positionStyle} ${animationStyle}" ${actionAttr}>${buttonText}</button>${hoverScript}${clickScript}`;
  };

  // 渲染页面遮罩
  const renderPageOverlay = (page: any): string => {
    if (!page.overlay || !page.overlay.show) return '';
    
    const overlayStyle = `
      position: ${page.overlay.position || 'relative'};
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: ${page.overlay.color || 'rgba(0,0,0,0.5)'};
      opacity: ${page.overlay.opacity || 0.5};
      z-index: 1;
    `;
    
    return `<div style="${overlayStyle}"></div>`;
  };

  // 渲染单个页面
  const renderPage = (page: any, index: number): string => {
    // slide动画模式下，页面使用相对定位，宽度为100%除以页面数量
    // fade动画模式下，页面使用绝对定位，重叠在一起
    const pageStyle = switchAnimation === 'slide' 
      ? `
        position: relative;
        top: 0;
        left: 0;
        width: ${100 / pages.length}%;
        height: 100%;
        flex-shrink: 0;
        opacity: 1;
      `
      : `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        opacity: ${index === 0 ? 1 : 0};
        transition: opacity 0.5s ease;
      `;
    
    // 所有页面都渲染内容，但通过JavaScript控制显示
    const contentDisplay = index === 0 ? 'block' : 'none';
    const contentHtml = renderPageContent(page).replace('position: absolute;', `position: absolute; display: ${contentDisplay};`);
    const buttonHtml = renderPageButton(page, index).replace('position: absolute;', `position: absolute; display: ${contentDisplay};`);
    
    return `
      <div class="fullscreen-page-${componentId}" data-page-index="${index}" style="${pageStyle}">
        ${renderPageBackground(page, index)}
        ${renderPageOverlay(page)}
        ${contentHtml}
        ${buttonHtml}
      </div>
    `;
  };

  // 渲染页面指示器
  const renderPageIndicator = (): string => {
    if (!pageIndicator.show) return '';
    
    const position = pageIndicator.position || 'right';
    const isVertical = position === 'left' || position === 'right';
    
    let indicatorStyle = '';
    if (isVertical) {
      indicatorStyle = `
        position: absolute;
        ${position}: 20px;
        top: 50%;
        transform: translateY(-50%);
        display: flex;
        flex-direction: column;
        gap: ${pageIndicator.spacing || '12px'};
        z-index: 20;
      `;
    } else {
      indicatorStyle = `
        position: absolute;
        ${position}: 20px;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        flex-direction: row;
        gap: ${pageIndicator.spacing || '12px'};
        z-index: 20;
      `;
    }
    
    const dots = pages.map((_: any, index: number) => {
      const dotStyle = `
        width: ${pageIndicator.size || '8px'};
        height: ${pageIndicator.size || '8px'};
        border-radius: 50%;
        background-color: ${index === 0 ? (pageIndicator.activeColor || '#00c1d4') : (pageIndicator.inactiveColor || 'rgba(255,255,255,0.5)')};
        cursor: ${pageIndicator.clickable ? 'pointer' : 'default'};
        transition: background-color 0.3s;
      `;
      return `<div class="fullscreen-indicator-${componentId}" data-indicator-index="${index}" style="${dotStyle}"></div>`;
    }).join('');
    
    return `<div style="${indicatorStyle}">${dots}</div>`;
  };

  // 渲染导航按钮
  const renderNavigationButtons = (): string => {
    if (!navigationButtons.show) return '';
    
    const prevButton = !(navigationButtons.hideOnFirst) ? `
      <button class="fullscreen-nav-prev-${componentId}" style="
        position: absolute;
        left: ${navigationButtons.position === 'sides' ? '20px' : 'auto'};
        top: 50%;
        transform: translateY(-50%);
        width: 48px;
        height: 48px;
        border-radius: 50%;
        background-color: rgba(255,255,255,0.1);
        color: #ffffff;
        border: none;
        cursor: pointer;
        font-size: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 20;
      ">${navigationButtons.prevIcon || '‹'}</button>
    ` : '';
    
    const nextButton = !(navigationButtons.hideOnLast && pages.length === 1) ? `
      <button class="fullscreen-nav-next-${componentId}" style="
        position: absolute;
        right: ${navigationButtons.position === 'sides' ? '20px' : 'auto'};
        top: 50%;
        transform: translateY(-50%);
        width: 48px;
        height: 48px;
        border-radius: 50%;
        background-color: rgba(255,255,255,0.1);
        color: #ffffff;
        border: none;
        cursor: pointer;
        font-size: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 20;
      ">${navigationButtons.nextIcon || '›'}</button>
    ` : '';
    
    return prevButton + nextButton;
  };

  // 生成JavaScript代码
  const jsCode = `
    <script>
      (function() {
        const componentId = '${componentId}';
        let currentPageIndex = 0;
        const totalPages = ${pages.length};
        let throttleTimer = null;
        const throttleDelay = ${throttleDelay};
        
        // 媒体轮播定时器
        const mediaIntervals = {};
        const pageMediaIndices = {};
        
        // 设备检测
        const userAgent = navigator.userAgent.toLowerCase();
        const isMobile = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini|mobile/i.test(userAgent) || window.innerWidth <= 768;
        const isWeChat = /micromessenger/i.test(userAgent);
        
        // 获取设备适配的背景类型
        const getBackgroundType = (page) => {
          if (!page.background) return 'color';
          const bgType = page.background.type;
          if (bgType === 'video' || bgType === 'image') {
            const carousel = page.background.carousel;
            const deviceAdapt = carousel && carousel.deviceAdapt ? carousel.deviceAdapt : null;
            if (deviceAdapt) {
              if (isWeChat && deviceAdapt.wechat) {
                return deviceAdapt.wechat === 'video' ? 'video' : 'image';
              }
              if (isMobile && deviceAdapt.mobile) {
                return deviceAdapt.mobile === 'video' ? 'video' : 'image';
              }
              if (deviceAdapt.pc) {
                return deviceAdapt.pc === 'video' ? 'video' : 'image';
              }
            }
          }
          return bgType;
        };
        
        // 启动媒体轮播
        const startMediaCarousel = (pageIndex) => {
          // 清理之前的定时器
          if (mediaIntervals[pageIndex]) {
            clearInterval(mediaIntervals[pageIndex]);
            delete mediaIntervals[pageIndex];
          }
          
          const page = ${JSON.stringify(pages)}[pageIndex];
          if (!page || !page.background) return;
          
          const bgType = getBackgroundType(page);
          const carousel = page.background.carousel || {};
          
          if (!carousel.autoplay || !carousel.interval || carousel.interval <= 0) return;
          
          if (bgType === 'video' && page.background.videos && page.background.videos.length > 1) {
            // 处理视频数组：支持字符串或对象格式
            const validVideos = page.background.videos
              .map((v) => {
                if (typeof v === 'string') {
                  return { src: v };
                }
                return v && v.src ? v : null;
              })
              .filter((v) => v !== null);
            
            if (validVideos.length > 1) {
              const pageEl = document.querySelector(\`.fullscreen-page-\${componentId}[data-page-index="\${pageIndex}"]\`);
              if (!pageEl) return;
              
              const videos = pageEl.querySelectorAll('video');
              if (videos.length === 0) return;
              
              let currentIndex = pageMediaIndices[pageIndex] || 0;
              
              mediaIntervals[pageIndex] = setInterval(() => {
                const currentVideo = videos[currentIndex];
                const nextIndex = (currentIndex + 1) % validVideos.length;
                const nextVideo = videos[nextIndex];
                
                if (currentVideo && nextVideo) {
                  const effect = carousel.effect || 'fade';
                  if (effect === 'fade') {
                    currentVideo.style.opacity = '0';
                    nextVideo.style.opacity = '1';
                    nextVideo.style.zIndex = '1';
                    currentVideo.style.zIndex = '0';
                  }
                }
                
                currentIndex = nextIndex;
                pageMediaIndices[pageIndex] = currentIndex;
              }, carousel.interval);
            }
          } else if (bgType === 'image' && page.background.images && page.background.images.length > 1) {
            // 处理图片数组：支持字符串或对象格式
            const validImages = page.background.images
              .map((img) => {
                if (typeof img === 'string') {
                  return { src: img };
                }
                return img && img.src ? img : null;
              })
              .filter((img) => img !== null);
            
            if (validImages.length > 1) {
              const pageEl = document.querySelector(\`.fullscreen-page-\${componentId}[data-page-index="\${pageIndex}"]\`);
              if (!pageEl) return;
              
              const images = pageEl.querySelectorAll('img');
              if (images.length === 0) return;
              
              let currentIndex = pageMediaIndices[pageIndex] || 0;
              
              mediaIntervals[pageIndex] = setInterval(() => {
                const currentImage = images[currentIndex];
                const nextIndex = (currentIndex + 1) % validImages.length;
                const nextImage = images[nextIndex];
                
                if (currentImage && nextImage) {
                  const effect = carousel.effect || 'fade';
                  if (effect === 'fade') {
                    currentImage.style.opacity = '0';
                    nextImage.style.opacity = '1';
                    nextImage.style.zIndex = '1';
                    currentImage.style.zIndex = '0';
                  } else if (effect === 'slide') {
                    currentImage.style.transform = \`translateX(\${currentIndex < nextIndex ? '-100%' : '100%'})\`;
                    currentImage.style.opacity = '0';
                    nextImage.style.transform = 'translateX(0)';
                    nextImage.style.opacity = '1';
                    nextImage.style.zIndex = '1';
                    currentImage.style.zIndex = '0';
                  }
                }
                
                currentIndex = nextIndex;
                pageMediaIndices[pageIndex] = currentIndex;
              }, carousel.interval);
            }
          }
        };
        
        // 清理所有媒体轮播定时器
        const clearAllMediaIntervals = () => {
          Object.values(mediaIntervals).forEach(timer => {
            if (timer) clearInterval(timer);
          });
          Object.keys(mediaIntervals).forEach(key => delete mediaIntervals[key]);
        };
        
        const switchPage = (index) => {
          if (index < 0 || index >= totalPages) return;
          
          // 清理之前的定时器
          clearAllMediaIntervals();
          
          currentPageIndex = index;
          
          const pages = document.querySelectorAll('.fullscreen-page-' + componentId);
          const indicators = document.querySelectorAll('.fullscreen-indicator-' + componentId);
          
          // 更新导航栏活动状态
          const navConfig = ${JSON.stringify(navigation)};
          if (navConfig && navConfig.enabled && navConfig.config) {
            const navProps = navConfig.config.props || {};
            const activeColor = navProps.activeColor || '#1890ff';
            const activeBgColorRaw = navProps.activeBackgroundColor !== undefined ? navProps.activeBackgroundColor : '#e6f7ff';
            const activeBgColor = (activeBgColorRaw === 'none' || activeBgColorRaw === 'transparent') ? 'transparent' : activeBgColorRaw;
            const activeUnderlineColor = navProps.activeUnderlineColor || '#1890ff';
            const activeUnderlineHeight = navProps.activeUnderlineHeight || '2px';
            const activeStyleType = navProps.activeStyleType || 'underline';
            const textColor = navProps.textColor || '#333333';
            const navPageLinks = navConfig.pageLinks || [];
            
            document.querySelectorAll('.fullscreen-nav-link-' + componentId).forEach((link) => {
              const linkEl = link;
              const linkIndex = parseInt(linkEl.dataset.navIndex || '0');
              const linkPageIndex = navPageLinks[linkIndex] !== undefined ? parseInt(navPageLinks[linkIndex]) : linkIndex;
              const isActive = linkPageIndex === index;
              
              if (isActive) {
                linkEl.style.color = activeColor;
                // 根据选中样式类型设置背景色
                if (activeStyleType === 'background' || activeStyleType === 'both') {
                  linkEl.style.backgroundColor = activeBgColor;
                } else {
                  linkEl.style.backgroundColor = 'transparent';
                }
                
                // 下划线样式
                let underline = linkEl.querySelector('.nav-underline');
                if (activeStyleType === 'underline' || activeStyleType === 'both') {
                  if (!underline) {
                    underline = document.createElement('span');
                    underline.className = 'nav-underline';
                    underline.style.cssText = \`position: absolute; bottom: 0; left: 0; right: 0; height: \${activeUnderlineHeight}; background-color: \${activeUnderlineColor};\`;
                    linkEl.appendChild(underline);
                  }
                  underline.style.display = 'block';
                  linkEl.style.paddingBottom = '4px';
                } else if (underline) {
                  underline.style.display = 'none';
                  linkEl.style.paddingBottom = '';
                }
              } else {
                // 非激活状态：清除所有选中样式
                linkEl.style.color = textColor;
                linkEl.style.backgroundColor = 'transparent';
                linkEl.style.paddingBottom = '';
                
                // 移除下划线 - 确保完全移除
                const underline = linkEl.querySelector('.nav-underline');
                if (underline) {
                  underline.style.display = 'none';
                  // 如果下划线是动态创建的，可以考虑移除元素
                  // underline.remove();
                }
              }
            });
          }
          
          pages.forEach((page, idx) => {
            const pageEl = page;
            if ('${switchAnimation}' === 'slide') {
              const container = pageEl.parentElement;
              if (container) {
                // slide模式下，移动容器，每个页面宽度是100%除以页面数量
                const pageWidthPercent = 100 / totalPages;
                container.style.transform = 'translateX(-' + (index * pageWidthPercent) + '%)';
              }
            } else if ('${switchAnimation}' === 'fade') {
              pageEl.style.opacity = idx === index ? '1' : '0';
            }
            
            // 更新内容显示
            const content = pageEl.querySelector('[data-content]');
            const button = pageEl.querySelector('[data-button]');
            if (idx === index) {
              if (content) {
                const contentEl = content;
                contentEl.style.display = 'block';
                // 重新应用动画
                if (contentEl.style.animation) {
                  contentEl.style.animation = 'none';
                  setTimeout(() => {
                    contentEl.style.animation = '';
                  }, 10);
                }
              }
              if (button) {
                const buttonEl = button;
                buttonEl.style.display = 'block';
              }
            } else {
              if (content) {
                const contentEl = content;
                contentEl.style.display = 'none';
              }
              if (button) {
                const buttonEl = button;
                buttonEl.style.display = 'none';
              }
            }
          });
          
          indicators.forEach((indicator, idx) => {
            const indEl = indicator;
            indEl.style.backgroundColor = idx === index 
              ? '${pageIndicator.activeColor || '#00c1d4'}' 
              : '${pageIndicator.inactiveColor || 'rgba(255,255,255,0.5)'}';
          });
          
          // 更新导航按钮显示
          const prevBtn = document.querySelector('.fullscreen-nav-prev-' + componentId);
          const nextBtn = document.querySelector('.fullscreen-nav-next-' + componentId);
          if (prevBtn) {
            prevBtn.style.display = ${navigationButtons.hideOnFirst ? '(index === 0 ? "none" : "flex")' : '"flex"'};
          }
          if (nextBtn) {
            nextBtn.style.display = ${navigationButtons.hideOnLast ? '(index === totalPages - 1 ? "none" : "flex")' : '"flex"'};
          }
          
          // 启动当前页面的媒体轮播
          setTimeout(() => {
            startMediaCarousel(index);
          }, 100);
        };
        
        const throttleSwitch = (direction) => {
          if (throttleTimer) return;
          throttleTimer = setTimeout(() => {
            throttleTimer = null;
          }, throttleDelay);
          
          if (direction === 'next' && currentPageIndex < totalPages - 1) {
            switchPage(currentPageIndex + 1);
          } else if (direction === 'prev' && currentPageIndex > 0) {
            switchPage(currentPageIndex - 1);
          }
        };
        
        // 滚轮切换
        ${switchMode.includes('scroll') ? `
        const container = document.getElementById('fullscreen-container-' + componentId);
        if (container) {
          container.addEventListener('wheel', (e) => {
            e.preventDefault();
            if (e.deltaY > 0) {
              throttleSwitch('next');
            } else {
              throttleSwitch('prev');
            }
          }, { passive: false });
        }
        ` : ''}
        
        // 键盘切换
        ${switchMode.includes('keyboard') ? `
        window.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            throttleSwitch('next');
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            throttleSwitch('prev');
          }
        });
        ` : ''}
        
        // 触摸滑动
        ${switchMode.includes('swipe') ? `
        let touchStart = null;
        const container = document.getElementById('fullscreen-container-' + componentId);
        if (container) {
          container.addEventListener('touchstart', (e) => {
            touchStart = {
              x: e.touches[0].clientX,
              y: e.touches[0].clientY
            };
          });
          
          container.addEventListener('touchend', (e) => {
            if (!touchStart) return;
            const touchEnd = {
              x: e.changedTouches[0].clientX,
              y: e.changedTouches[0].clientY
            };
            const deltaX = touchEnd.x - touchStart.x;
            const deltaY = touchEnd.y - touchStart.y;
            
            if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
              if (deltaX > 0) {
                throttleSwitch('prev');
              } else {
                throttleSwitch('next');
              }
            } else if (Math.abs(deltaY) > 50) {
              if (deltaY > 0) {
                throttleSwitch('prev');
              } else {
                throttleSwitch('next');
              }
            }
            
            touchStart = null;
          });
        }
        ` : ''}
        
        // 点击切换
        ${switchMode.includes('click') ? `
        const pages = document.querySelectorAll('.fullscreen-page-' + componentId);
        pages.forEach((page) => {
          page.addEventListener('click', (e) => {
            const pageData = e.currentTarget.dataset.pageIndex;
            const pageIndex = parseInt(pageData || '0');
            const clickAction = ${JSON.stringify(pages.map((p: any) => p.clickAction || 'none'))}[pageIndex];
            if (clickAction === 'next') {
              e.stopPropagation();
              throttleSwitch('next');
            }
          });
        });
        ` : ''}
        
        // 指示器点击
        ${pageIndicator.clickable ? `
        const indicators = document.querySelectorAll('.fullscreen-indicator-' + componentId);
        indicators.forEach((indicator, index) => {
          indicator.addEventListener('click', (e) => {
            e.stopPropagation();
            switchPage(index);
          });
        });
        ` : ''}
        
        // 导航按钮点击
        const prevBtn = document.querySelector('.fullscreen-nav-prev-' + componentId);
        const nextBtn = document.querySelector('.fullscreen-nav-next-' + componentId);
        if (prevBtn) {
          prevBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            throttleSwitch('prev');
          });
        }
        if (nextBtn) {
          nextBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            throttleSwitch('next');
          });
        }
        
        // 监听导航栏点击事件
        document.querySelectorAll('.fullscreen-nav-link-' + componentId).forEach(link => {
          link.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const navPageLinks = ${JSON.stringify(navigation?.pageLinks || [])};
            const linkIndex = parseInt(link.dataset.navIndex || '0');
            const pageIndex = navPageLinks[linkIndex] !== undefined ? parseInt(navPageLinks[linkIndex]) : linkIndex;
            if (!isNaN(pageIndex) && pageIndex >= 0 && pageIndex < totalPages) {
              switchPage(pageIndex);
            }
          });
        });
        
        // 初始化：更新导航栏状态并启动第一个页面的媒体轮播
        setTimeout(() => {
          // 初始化时确保导航栏状态正确（清除所有非选中项的下划线）
          switchPage(0);
          startMediaCarousel(0);
        }, 500);
        
        // 清理函数
        window.addEventListener('beforeunload', () => {
          clearAllMediaIntervals();
        });
      })();
    </script>
  `;

  // 生成CSS动画
  const cssAnimations = `
    <style>
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes slideIn {
        from { 
          opacity: 0;
          transform: translateY(20px);
        }
        to { 
          opacity: 1;
          transform: translateY(0);
        }
      }
      @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.05); }
      }
    </style>
  `;

  const containerStyle = `
    position: relative;
    width: 100%;
    height: 100vh;
    max-height: 100vh;
    overflow: hidden;
    margin: 0;
    padding: 0;
  `;

  // 获取导航栏高度
  const navHeight = navigation?.enabled ? (navigation.config?.props?.navHeight || 60) : 0;
  
  const pagesContainerStyle = `
    position: relative;
    width: 100%;
    height: 100%;
    max-height: 100vh;
    overflow: hidden;
    padding-top: ${navHeight}px;
    ${switchAnimation === 'slide' ? `transform: translateX(0); display: flex; transition: transform 0.5s ease; width: ${pages.length * 100}%;` : ''}
  `;

  // 渲染导航栏（如果启用）
  const renderNavigationBar = (): string => {
    if (!navigation?.enabled || !navigation?.config) return '';
    
    const navConfig = navigation.config;
    const navProps = navConfig.props || {};
    const navItems = navProps.items || [];
    const navLogoImages = navProps.logoImages || [];
    const navLogoPosition = navProps.logoPosition || 'left';
    const navAlign = navProps.navAlign || 'center';
    const navActiveColor = navProps.activeColor || '#1890ff';
    const navActiveUnderlineColor = navProps.activeUnderlineColor || '#1890ff';
    const navActiveUnderlineHeight = navProps.activeUnderlineHeight || '2px';
    const navActiveStyleType = navProps.activeStyleType || 'underline';
    const navTextColor = navProps.textColor || '#333333';
    const navBackgroundColorRaw = navProps.backgroundColor !== undefined ? navProps.backgroundColor : 'transparent';
    const navBackgroundColor = (navBackgroundColorRaw === 'none' || navBackgroundColorRaw === 'transparent') ? 'transparent' : navBackgroundColorRaw;
    const navBackgroundOpacity = navProps.backgroundOpacity !== undefined ? navProps.backgroundOpacity : 0.95;
    const navPageLinks = navigation.pageLinks || [];
    
    // 处理背景色和透明度
    const getNavBgColor = (): string => {
      if (!navBackgroundColor || navBackgroundColor === 'transparent' || navBackgroundColor === 'none') {
        return 'transparent';
      }
      const opacity = typeof navBackgroundOpacity === 'number' ? navBackgroundOpacity : 0.95;
      if (navBackgroundColor.startsWith('rgba')) {
        const match = navBackgroundColor.match(/rgba?\(([^)]+)\)/);
        if (match) {
          const values = match[1].split(',').map((v: string) => v.trim());
          if (values.length >= 3) {
            return `rgba(${values[0]}, ${values[1]}, ${values[2]}, ${opacity})`;
          }
        }
      }
      if (navBackgroundColor.startsWith('#')) {
        const hex = navBackgroundColor.replace('#', '');
        const r = hex.length === 3 ? parseInt(hex[0] + hex[0], 16) : parseInt(hex.substring(0, 2), 16);
        const g = hex.length === 3 ? parseInt(hex[1] + hex[1], 16) : parseInt(hex.substring(2, 4), 16);
        const b = hex.length === 3 ? parseInt(hex[2] + hex[2], 16) : parseInt(hex.substring(4, 6), 16);
        return `rgba(${r}, ${g}, ${b}, ${opacity})`;
      }
      return navBackgroundColor;
    };
    
    const navJustifyContentMap: Record<string, string> = {
      left: 'flex-start',
      center: 'center',
      right: 'flex-end',
    };
    const navJustifyContent = navJustifyContentMap[navAlign] || 'center';
    const hasLogo = navLogoImages.length > 0;
    const isVerticalLayout = navLogoPosition === 'center' && hasLogo;
    
    const navContainerStyle = `
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      width: 100%;
      height: ${navHeight}px;
      background-color: ${getNavBgColor()};
      z-index: 100;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    `;
    
    const navInnerStyle = `
      display: flex;
      flex-direction: ${isVerticalLayout ? 'column' : 'row'};
      align-items: center;
      justify-content: ${hasLogo ? (navLogoPosition === 'center' ? 'center' : 'space-between') : navJustifyContent};
      width: 100%;
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px;
      height: 100%;
      gap: ${isVerticalLayout ? '16px' : '0'};
    `;
    
    const logoHtml = hasLogo ? `
      <div style="display: flex; align-items: center; gap: 1rem; cursor: pointer; padding: 12px 0; flex-shrink: 0; order: ${navLogoPosition === 'right' ? 1 : 0};">
        ${navLogoImages.map((logo: string, index: number) => {
          const logoUrl = typeof logo === 'string' ? getImageUrl(logo) : '';
          const logoHeight = index === 0 ? '50px' : '40px';
          const logoMaxWidth = index === 0 ? '200px' : '150px';
          return logoUrl ? `<img src="${logoUrl.replace(/"/g, '&quot;')}" alt="Logo ${index + 1}" style="height: ${logoHeight}; width: auto; max-width: ${logoMaxWidth}; object-fit: contain;" />` : '';
        }).join('')}
      </div>
    ` : '';
    
    const navMenuStyle = `
      display: flex;
      flex-direction: row;
      align-items: center;
      gap: 24px;
      justify-content: ${navJustifyContent};
      flex: ${hasLogo && !isVerticalLayout ? '1' : '0'};
      flex-wrap: nowrap;
      width: ${hasLogo ? 'auto' : '100%'};
      order: ${navLogoPosition === 'right' ? 0 : 1};
    `;
    
    const navItemsHtml = navItems.map((item: string, index: number) => {
      // 初始状态：只有页面索引0对应的菜单项激活
      const initialPageIndex = navPageLinks[index] !== undefined ? parseInt(navPageLinks[index]) : index;
      const isActive = initialPageIndex === 0; // 只有第一个页面激活
      const navItemColor = isActive ? navActiveColor : navTextColor;
      
      // 获取选中项背景色
      const navActiveBackgroundColorRaw = navProps.activeBackgroundColor !== undefined ? navProps.activeBackgroundColor : '#e6f7ff';
      const navActiveBackgroundColor = (navActiveBackgroundColorRaw === 'none' || navActiveBackgroundColorRaw === 'transparent') ? 'transparent' : navActiveBackgroundColorRaw;
      
      // 根据选中样式类型设置背景色
      let navItemBgColor = 'transparent';
      if ((navActiveStyleType === 'background' || navActiveStyleType === 'both') && isActive) {
        navItemBgColor = navActiveBackgroundColor;
      }
      
      let navItemStyle = `
        text-decoration: none;
        color: ${navItemColor};
        font-size: 16px;
        padding: 8px 16px;
        border-radius: 4px;
        transition: all 0.3s;
        cursor: pointer;
        white-space: nowrap;
        display: inline-block;
        position: relative;
        background-color: ${navItemBgColor};
      `;
      
      // 下划线样式 - 为所有菜单项添加underline元素，但根据激活状态控制显示
      let underlineStyle = '';
      if (navActiveStyleType === 'underline' || navActiveStyleType === 'both') {
        if (isActive) {
          underlineStyle = `<span class="nav-underline" style="position: absolute; bottom: 0; left: 0; right: 0; height: ${navActiveUnderlineHeight}; background-color: ${navActiveUnderlineColor}; display: block;"></span>`;
          navItemStyle += `padding-bottom: 4px;`;
        } else {
          // 非激活状态：添加但隐藏下划线元素，方便后续通过JS控制
          underlineStyle = `<span class="nav-underline" style="position: absolute; bottom: 0; left: 0; right: 0; height: ${navActiveUnderlineHeight}; background-color: ${navActiveUnderlineColor}; display: none;"></span>`;
        }
      }
      
      return `<a href="#" class="fullscreen-nav-link-${componentId}" data-nav-index="${index}" data-page-index="${initialPageIndex}" style="${navItemStyle}">${item || ''}${underlineStyle}</a>`;
    }).join('');
    
    return `
      <div style="${navContainerStyle}">
        <div style="${navInnerStyle}">
          ${logoHtml}
          <nav style="${navMenuStyle}">
            ${navItemsHtml}
          </nav>
        </div>
      </div>
    `;
  };

  return `
    <div id="fullscreen-container-${componentId}" style="${containerStyle}">
      ${cssAnimations}
      ${renderNavigationBar()}
      <div style="${pagesContainerStyle}">
        ${pages.map((page: any, index: number) => renderPage(page, index)).join('')}
      </div>
      ${renderPageIndicator()}
      ${renderNavigationButtons()}
      ${jsCode}
    </div>
  `;
};
