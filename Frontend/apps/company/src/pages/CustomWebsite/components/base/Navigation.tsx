import React from 'react';
import type { ComponentConfig } from '../../types';
import { usePageContextOptional } from '../PageBuilder';
import { getImageUrl } from '../../utils/imageUrl';

// 页面范围类型：每个菜单项可以对应多个页面
export interface PageRange {
  start: number;  // 起始页面索引
  end: number;    // 结束页面索引（包含）
}

interface NavigationProps {
  config: ComponentConfig;
  isSelected?: boolean;
  onClick?: () => void;
  onConfigChange?: (config: ComponentConfig) => void;
  onPageSwitch?: (pageIndex: number) => void;  // 页面切换回调（用于全屏页面内部切换）
  currentPageIndex?: number;  // 当前页面索引（用于根据页面范围判断活动菜单项）
}

export const Navigation: React.FC<NavigationProps> = ({ config, isSelected, onClick, onConfigChange, onPageSwitch, currentPageIndex = 0 }) => {
  const { 
    items = [],
    logoImages = [], // Logo图片数组
    logoPosition = 'left', // Logo位置：'left' | 'center' | 'right'
    navAlign = 'center', // 导航菜单对齐方式
    activeIndex = 0,
    activeColor = '#1890ff', // 选中项文字颜色
    activeBackgroundColor = '#e6f7ff', // 选中项背景色
    activeStyleType = 'underline', // 选中样式类型：'background' | 'underline' | 'both'（默认下划线）
    activeUnderlineColor = '#1890ff', // 选中项下划线颜色
    activeUnderlineHeight = '2px', // 选中项下划线高度
    textColor = '#333333', // 菜单项默认文字颜色
    pageLinks = [], // 每个菜单项关联的页面ID数组（兼容旧格式）
    pageRanges = [] as PageRange[], // 每个菜单项关联的页面范围数组（新格式：一对多）
    position = 'static', // 导航栏位置：'static' | 'fixed' | 'sticky'
    backgroundColor = 'transparent', // 背景色
    backgroundOpacity = 1, // 背景透明度 0-1
    zIndex = 1000, // z-index值
    navHeight = 60, // 导航栏高度
  } = config.props;

  // 获取页面上下文（如果可用）
  const pageContext = usePageContextOptional();
  
  // 获取当前页面ID，用于判断活动状态
  const currentPageId = pageContext?.currentPageId || '';
  
  // 根据当前页面索引和页面范围确定活动菜单项索引
  const getActiveIndex = (): number => {
    // 优先使用页面范围配置（新格式：一对多）
    if (Array.isArray(pageRanges) && pageRanges.length > 0) {
      for (let i = 0; i < pageRanges.length; i++) {
        const range = pageRanges[i];
        if (range && currentPageIndex >= range.start && currentPageIndex <= range.end) {
          return i;
        }
      }
    }
    
    // 兼容旧格式：pageLinks（一对一）
    if (pageContext && Array.isArray(pageLinks)) {
      const index = pageLinks.findIndex(pageId => pageId === currentPageId);
      if (index >= 0) {
        return index;
      }
    }
    
    // 如果使用 currentPageIndex 作为 activeIndex 的判断
    if (Array.isArray(pageLinks) && pageLinks.length > 0) {
      for (let i = 0; i < pageLinks.length; i++) {
        if (parseInt(pageLinks[i]) === currentPageIndex) {
          return i;
        }
      }
    }
    
    return activeIndex;
  };
  
  const actualActiveIndex = getActiveIndex();
  

  const justifyContentMap: Record<string, string> = {
    left: 'flex-start',
    center: 'center',
    right: 'flex-end',
  };

  // 根据logo位置和导航对齐方式确定布局
  const getLayoutOrder = () => {
    if (logoPosition === 'left') {
      return { logoOrder: 0, navOrder: 1 };
    } else if (logoPosition === 'right') {
      return { logoOrder: 1, navOrder: 0 };
    } else {
      // center: logo居中，导航在下方或上方
      return { logoOrder: 0, navOrder: 0 };
    }
  };

  const { logoOrder, navOrder } = getLayoutOrder();

  const handleMenuItemClick = (index: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // 更新activeIndex
    if (onConfigChange) {
      onConfigChange({
        ...config,
        props: {
          ...config.props,
          activeIndex: index,
        },
      });
    }

    // 优先使用页面范围配置（新格式）
    if (onPageSwitch && Array.isArray(pageRanges) && pageRanges[index]) {
      const range = pageRanges[index];
      onPageSwitch(range.start);  // 跳转到该菜单项的第一个页面
      return;
    }

    // 兼容旧格式：使用 onPageSwitch 回调（用于全屏页面内部切换）
    if (onPageSwitch && Array.isArray(pageLinks) && pageLinks[index]) {
      const targetPageIndex = parseInt(pageLinks[index]);
      if (!isNaN(targetPageIndex)) {
        onPageSwitch(targetPageIndex);
        return;
      }
    }

    // 如果没有 onPageSwitch，则使用原有的页面上下文切换逻辑（用于普通页面）
    if (pageContext && Array.isArray(pageLinks) && pageLinks[index]) {
      const targetPageId = pageLinks[index];
      if (pageContext.pages.some((p) => p.id === targetPageId)) {
        pageContext.setCurrentPageId(targetPageId);
      }
    }
  };

  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // 优先使用 onPageSwitch 回调（用于全屏页面内部切换）
    if (onPageSwitch && Array.isArray(pageLinks) && pageLinks.length > 0) {
      const firstPageIndex = parseInt(pageLinks[0]);
      if (!isNaN(firstPageIndex)) {
        onPageSwitch(firstPageIndex);
        return;
      }
    }
    
    // 如果没有 onPageSwitch，则使用原有的页面上下文切换逻辑（用于普通页面）
    if (pageContext && Array.isArray(pageLinks) && pageLinks.length > 0) {
      const firstPageId = pageLinks[0];
      if (pageContext.pages.some((p) => p.id === firstPageId)) {
        pageContext.setCurrentPageId(firstPageId);
      }
    }
  };

  // 判断是否为固定定位样式（用于调整布局）
  const isFloating = position === 'fixed' || position === 'sticky';
  
  // 处理背景色和透明度
  const getBackgroundColorWithOpacity = (): string => {
    if (!backgroundColor || backgroundColor === 'transparent' || backgroundColor === 'none') {
      return 'transparent';
    }
    
    const opacity = typeof backgroundOpacity === 'number' ? backgroundOpacity : 1;
    
    // 如果背景色是rgba格式，需要提取rgb部分并应用透明度
    if (backgroundColor.startsWith('rgba')) {
      const rgbaMatch = backgroundColor.match(/rgba?\(([^)]+)\)/);
      if (rgbaMatch) {
        const values = rgbaMatch[1].split(',').map((v: string) => v.trim());
        if (values.length >= 3) {
          return `rgba(${values[0]}, ${values[1]}, ${values[2]}, ${opacity})`;
        }
      }
    }
    
    // 如果是hex颜色，转换为rgba
    if (backgroundColor.startsWith('#')) {
      const hex = backgroundColor.replace('#', '');
      // 处理3位或6位hex颜色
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
    if (backgroundColor.startsWith('rgb(')) {
      const rgbMatch = backgroundColor.match(/rgb\(([^)]+)\)/);
      if (rgbMatch) {
        const values = rgbMatch[1].split(',').map((v: string) => v.trim());
        if (values.length >= 3) {
          return `rgba(${values[0]}, ${values[1]}, ${values[2]}, ${opacity})`;
        }
      }
    }
    
    // 其他情况，尝试使用CSS变量或直接使用
    return backgroundColor;
  };
  
  const containerStyle: React.CSSProperties = {
    padding: isFloating ? '0' : '16px',
    border: isSelected ? '2px solid #1890ff' : (isFloating ? 'none' : '1px solid #e8e8e8'),
    borderRadius: isFloating ? '0' : '4px',
    backgroundColor: getBackgroundColorWithOpacity(),
    cursor: 'pointer',
    position: position,
    top: isFloating ? 0 : undefined,
    left: isFloating ? 0 : undefined,
    right: isFloating ? 0 : undefined,
    width: isFloating ? '100%' : '100%', // 始终100%宽度
    zIndex: isFloating ? zIndex : (isSelected ? 1 : undefined), // 浮动时使用配置的zIndex，选中时提升层级
    boxShadow: isFloating ? '0 2px 8px rgba(0, 0, 0, 0.1)' : undefined, // 浮动时添加阴影效果
    ...config.style,
  };

  // 获取选中项的样式
  const getActiveStyle = (isActive: boolean): React.CSSProperties => {
    const baseStyle: React.CSSProperties = {
      transition: 'all 0.3s',
    };

    if (!isActive) {
      return baseStyle;
    }

    const styles: React.CSSProperties = { ...baseStyle };

    // 根据选中样式类型应用样式
    if (activeStyleType === 'background' || activeStyleType === 'both') {
      // 如果 activeBackgroundColor 为 'none' 或 'transparent'，设置为透明
      styles.backgroundColor = (activeBackgroundColor === 'none' || activeBackgroundColor === 'transparent') ? 'transparent' : activeBackgroundColor;
    } else {
      // 明确设置为透明，确保不显示背景色
      styles.backgroundColor = 'transparent';
    }

    if (activeStyleType === 'underline' || activeStyleType === 'both') {
      styles.borderBottom = `${activeUnderlineHeight} solid ${activeUnderlineColor}`;
      styles.paddingBottom = '4px';
    } else {
      styles.borderBottom = 'none';
      styles.paddingBottom = '8px'; // 使用具体值代替 undefined，避免与 padding shorthand 冲突
    }

    return styles;
  };

  // 判断是否为垂直布局（logo居中时）
  const isVerticalLayout = logoPosition === 'center' && logoImages.length > 0;
  // 如果没有logo，菜单应该根据navAlign对齐
  const hasLogo = logoImages.length > 0;

  return (
    <div
      onClick={onClick}
      style={{
        ...containerStyle,
        minHeight: `${navHeight}px`,
        height: `${navHeight}px`,
      }}
    >
      <div style={{ 
        display: 'flex', 
        flexDirection: isVerticalLayout ? 'column' : 'row',
        alignItems: isVerticalLayout ? 'center' : 'center',
        justifyContent: hasLogo 
          ? (logoPosition === 'center' ? 'center' : 'space-between')
          : justifyContentMap[navAlign] || 'center',  // 没有logo时，使用navAlign对齐
        width: '100%',
        maxWidth: isFloating ? '1200px' : '100%',
        margin: isFloating ? '0 auto' : '0',
        padding: isFloating ? '0 24px' : '0',
        gap: isVerticalLayout ? '16px' : '0',
        height: '100%',
      }}>
        {/* Logo 区域 */}
        {logoImages.length > 0 && (
          <div
            onClick={handleLogoClick}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              cursor: 'pointer',
              padding: isFloating ? '12px 0' : '0.5rem 0',
              flexShrink: 0,
              order: logoOrder,
              justifyContent: logoPosition === 'center' ? 'center' : 'flex-start',
            }}
          >
            {logoImages.map((logo: string, index: number) => (
              <img
                key={index}
                src={getImageUrl(logo)}
                alt={`Logo ${index + 1}`}
                style={{
                  height: isFloating ? (index === 0 ? '50px' : '40px') : (index === 0 ? '60px' : '45px'),
                  width: 'auto',
                  maxWidth: index === 0 ? '200px' : '150px',
                  objectFit: 'contain',
                }}
                onError={(e) => {
                  // 图片加载失败时隐藏
                  e.currentTarget.style.display = 'none';
                }}
              />
            ))}
          </div>
        )}

        {/* 导航菜单 - 确保水平排列 */}
        <nav 
          style={{ 
            display: 'flex', 
            flexDirection: 'row', // 明确设置为水平排列
            alignItems: 'center', // 垂直居中对齐
            gap: '24px', 
            justifyContent: hasLogo 
              ? (justifyContentMap[navAlign] || 'center')  // 有logo时，根据navAlign对齐
              : justifyContentMap[navAlign] || 'center',  // 没有logo时，也根据navAlign对齐
            flex: (hasLogo && !isVerticalLayout) ? 1 : 0,
            flexWrap: 'nowrap', // 防止换行
            order: navOrder,
            width: isVerticalLayout ? '100%' : (hasLogo ? 'auto' : '100%'),  // 没有logo时，菜单占满宽度
          }}
        >
          {items.map((item: string, index: number) => {
            const isActive = index === actualActiveIndex;
            const navItemColor = isActive ? activeColor : textColor;
            const activeStyle = getActiveStyle(isActive);
            
            return (
              <a
                key={index}
                href="#"
                onClick={(e) => handleMenuItemClick(index, e)}
                style={{
                  textDecoration: 'none',
                  color: navItemColor,
                  fontSize: '16px',
                  paddingTop: '8px',
                  paddingRight: '16px',
                  paddingLeft: '16px',
                  borderRadius: (isFloating && activeStyleType !== 'underline') ? '999px' : '4px',
                  transition: 'all 0.3s',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  display: 'inline-block',
                  position: 'relative',
                  paddingBottom: '8px',
                  ...activeStyle,
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    if (activeStyleType !== 'underline') {
                      e.currentTarget.style.backgroundColor = isFloating ? 'rgba(255, 255, 255, 0.1)' : '#f0f0f0';
                    }
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    if (activeStyleType === 'underline') {
                      e.currentTarget.style.borderBottom = 'none';
                      e.currentTarget.style.paddingBottom = '8px';
                    }
                  } else {
                    const restoredStyle = getActiveStyle(true);
                    e.currentTarget.style.backgroundColor = activeStyleType === 'underline' ? 'transparent' : (restoredStyle.backgroundColor || 'transparent');
                    e.currentTarget.style.borderBottom = String(restoredStyle.borderBottom || 'none');
                    e.currentTarget.style.paddingBottom = String(restoredStyle.paddingBottom || '8px');
                  }
                }}
              >
                {item || ''}
              </a>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
