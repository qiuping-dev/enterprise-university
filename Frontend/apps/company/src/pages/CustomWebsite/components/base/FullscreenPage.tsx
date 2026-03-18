import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { ComponentConfig } from '../../types';
import { getImageUrl } from '../../utils/imageUrl';
import { Navigation } from './Navigation';
import { usePageContextOptional } from '../PageBuilder';

interface FullscreenPageProps {
  config: ComponentConfig;
  isSelected?: boolean;
  onClick?: () => void;
  onConfigChange?: (config: ComponentConfig) => void;
}

interface PageItem {
  index: number;
  background?: {
    type: 'video' | 'image' | 'color' | 'gradient';
    videos?: Array<{ src: string; type?: string }>;
    images?: Array<{ src: string; alt?: string }>;
    color?: string;
    gradient?: string;
    carousel?: {
      interval?: number;
      effect?: 'fade' | 'slide' | '3d';
      autoplay?: boolean;
      loop?: boolean;
      muted?: boolean;
      preload?: 'auto' | 'metadata' | 'none';
      filter?: {
        brightness?: number;
        saturate?: number;
      };
      objectFit?: 'cover' | 'contain';
      deviceAdapt?: {
        pc?: 'video' | 'image';
        mobile?: 'video' | 'image';
        wechat?: 'video' | 'image';
      };
      lazyLoad?: boolean;
    };
  };
  overlay?: {
    show?: boolean;
    color?: string;
    opacity?: number;
    gradient?: boolean;
    position?: 'fixed' | 'relative';
  };
  content?: {
    items?: Array<{
      type: 'text' | 'container' | 'image';
      text?: string;
      imageSrc?: string;
      imageAlt?: string;
      imageStyle?: {
        width?: string;
        height?: string;
        maxWidth?: string;
        maxHeight?: string;
        objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
        borderRadius?: string;
        marginTop?: string;
        marginBottom?: string;
        marginLeft?: string;
        marginRight?: string;
      };
      style?: {
        type?: 'title' | 'text' | 'highlight';
        color?: string;
        fontSize?: string;
        fontWeight?: string | number;
        letterSpacing?: string;
        textAlign?: 'left' | 'center' | 'right';
        lineHeight?: string;
        marginTop?: string;
        marginBottom?: string;
      };
      positionX?: string; // X轴定位（百分比，如 '50%'）
      positionY?: string; // Y轴定位（百分比，如 '50%'）
      numberHighlight?: {
        text: string;
        color?: string;
        fontSize?: string;
        fontWeight?: string | number;
        letterSpacing?: string;
      };
      items?: Array<{
        type: 'text';
        text?: string;
        style?: {
          color?: string;
          fontSize?: string;
          fontWeight?: string | number;
          letterSpacing?: string;
          textAlign?: 'left' | 'center' | 'right';
          lineHeight?: string;
        };
      }>;
    }>;
    position?: 'top' | 'center' | 'bottom' | 'left' | 'right';
    positionX?: string; // X轴定位（百分比，如 '50%'）
    positionY?: string; // Y轴定位（百分比，如 '50%'）
    align?: 'left' | 'center' | 'right';
    maxWidth?: string;
    padding?: string;
    animation?: 'fadeIn' | 'slideIn';
  };
  button?: {
    show?: boolean;
    buttonType?: 'text' | 'image'; // 按钮类型：文本或图片
    text?: string;
    imageSrc?: string; // 图片按钮的图片地址
    imageStyle?: {
      width?: string;
      height?: string;
      maxWidth?: string;
      maxHeight?: string;
      objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
    };
    positionX?: string; // X轴定位（百分比，如 '50%'）
    positionY?: string; // Y轴定位（百分比，如 '50%'）
    style?: {
      size?: 'small' | 'medium' | 'large';
      color?: string;
      background?: string;
      border?: string;
      borderRadius?: string;
      padding?: string;
      fontSize?: string;
    };
    hover?: {
      background?: string;
      opacity?: number; // 图片按钮悬停透明度
      transform?: string; // 图片按钮悬停变换
    };
    animation?: 'pulse' | 'scale';
    action?: {
      type: 'custom' | 'link' | 'none' | 'goToPage' | 'goBack';
      handler?: string;
      link?: string;
      targetPageId?: string; // 跳转页面的目标页面ID
    };
  };
  clickAction?: 'next' | 'custom' | 'none';
  showIndicator?: boolean;
}

// 定义内容项类型
type ContentItem = NonNullable<PageItem['content']>['items'] extends (infer T)[] | undefined ? T : never;

// 定义子项类型
interface SubItem {
  type: 'text';
  text?: string;
  style?: {
    color?: string;
    fontSize?: string;
    fontWeight?: string | number;
    letterSpacing?: string;
    textAlign?: 'left' | 'center' | 'right';
    lineHeight?: string;
  };
}

export const FullscreenPage: React.FC<FullscreenPageProps> = ({ config, isSelected, onClick, onConfigChange: _onConfigChange }) => {
  const pageContext = usePageContextOptional();
  const {
    pages = [],
    switchMode = ['scroll', 'click'],
    switchAnimation = 'slide',
    throttleDelay = 800,
    pageIndicator = {
      show: true,
      position: 'right',
      style: 'dots',
      size: '8px',
      activeColor: '#00c1d4',
      inactiveColor: 'rgba(255,255,255,0.5)',
      spacing: '12px',
      clickable: true,
    },
    navigationButtons = {
      show: true,
      prevIcon: '‹',
      nextIcon: '›',
      position: 'sides',
      hideOnFirst: true,
      hideOnLast: true,
    },
    navigation,
  } = config.props;

  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [isWeChat, setIsWeChat] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const throttleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  
  // 每个页面的媒体轮播索引
  const [pageMediaIndices, setPageMediaIndices] = useState<Record<number, number>>({});
  const mediaIntervalRefs = useRef<Record<number, ReturnType<typeof setInterval>>>({});
  const loadedPagesRef = useRef<Set<number>>(new Set());

  // 设备检测
  useEffect(() => {
    const checkDevice = () => {
      const userAgent = navigator.userAgent.toLowerCase();
      setIsMobile(/android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini|mobile/i.test(userAgent) || window.innerWidth <= 768);
      setIsWeChat(/micromessenger/i.test(userAgent));
    };
    checkDevice();
    window.addEventListener('resize', checkDevice);
    return () => window.removeEventListener('resize', checkDevice);
  }, []);

  // 页面切换节流
  const throttleSwitch = useCallback((direction: 'next' | 'prev') => {
    if (throttleTimerRef.current) return;
    
    throttleTimerRef.current = setTimeout(() => {
      throttleTimerRef.current = null;
    }, throttleDelay);

    if (direction === 'next' && currentPageIndex < pages.length - 1) {
      setCurrentPageIndex(prev => prev + 1);
    } else if (direction === 'prev' && currentPageIndex > 0) {
      setCurrentPageIndex(prev => prev - 1);
    }
  }, [currentPageIndex, pages.length, throttleDelay]);

  // 滚轮切换
  useEffect(() => {
    if (!switchMode.includes('scroll')) return;
    
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.deltaY > 0) {
        throttleSwitch('next');
      } else {
        throttleSwitch('prev');
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('wheel', handleWheel, { passive: false });
      return () => container.removeEventListener('wheel', handleWheel);
    }
  }, [switchMode, throttleSwitch]);

  // 键盘切换
  useEffect(() => {
    if (!switchMode.includes('keyboard')) return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        throttleSwitch('next');
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        throttleSwitch('prev');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [switchMode, throttleSwitch]);

  // 触摸滑动
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!switchMode.includes('swipe')) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || !switchMode.includes('swipe')) return;
    
    const touchEnd = {
      x: e.changedTouches[0].clientX,
      y: e.changedTouches[0].clientY,
    };
    
    const deltaX = touchEnd.x - touchStartRef.current.x;
    const deltaY = touchEnd.y - touchStartRef.current.y;
    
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
    
    touchStartRef.current = null;
  };

  // 清理媒体轮播定时器
  useEffect(() => {
    return () => {
      Object.values(mediaIntervalRefs.current).forEach(timer => {
        if (timer) clearInterval(timer);
      });
    };
  }, []);

  // 页面切换时，清理之前的定时器并启动新的
  useEffect(() => {
    const currentPage = pages[currentPageIndex] as PageItem | undefined;
    if (!currentPage?.background) return;

    const bgType = getBackgroundType(currentPage);
    const carousel = currentPage.background.carousel;
    
    // 清理所有定时器
    Object.values(mediaIntervalRefs.current).forEach(timer => {
      if (timer) clearInterval(timer);
    });
    mediaIntervalRefs.current = {};

    // 如果当前页面需要轮播
    if (carousel?.autoplay && carousel.interval && carousel.interval > 0) {
      if (bgType === 'video' && currentPage.background.videos && currentPage.background.videos.length > 1) {
        // 过滤有效的视频
        const validVideos = currentPage.background.videos.filter((v: any) => v && v.src);
        if (validVideos.length > 1) {
          // 视频轮播
          const timer = setInterval(() => {
            setPageMediaIndices(prev => {
              const currentIndex = prev[currentPageIndex] || 0;
              const validIndex = Math.min(currentIndex, validVideos.length - 1);
              const nextIndex = (validIndex + 1) % validVideos.length;
              return { ...prev, [currentPageIndex]: nextIndex };
            });
          }, carousel.interval);
          mediaIntervalRefs.current[currentPageIndex] = timer;
        }
      } else if (bgType === 'image' && currentPage.background.images && currentPage.background.images.length > 1) {
        // 过滤有效的图片
        const validImages = currentPage.background.images.filter((img: any) => img && img.src);
        if (validImages.length > 1) {
          // 图片轮播
          const timer = setInterval(() => {
            setPageMediaIndices(prev => {
              const currentIndex = prev[currentPageIndex] || 0;
              const validIndex = Math.min(currentIndex, validImages.length - 1);
              const nextIndex = (validIndex + 1) % validImages.length;
              return { ...prev, [currentPageIndex]: nextIndex };
            });
          }, carousel.interval);
          mediaIntervalRefs.current[currentPageIndex] = timer;
        }
      }
    }

    return () => {
      if (mediaIntervalRefs.current[currentPageIndex]) {
        clearInterval(mediaIntervalRefs.current[currentPageIndex]);
        delete mediaIntervalRefs.current[currentPageIndex];
      }
    };
  }, [currentPageIndex, pages, isMobile, isWeChat]);

  // 获取设备适配的背景类型
  const getBackgroundType = (page: PageItem): 'video' | 'image' | 'color' | 'gradient' => {
    if (!page.background) return 'color';
    
    const bgType = page.background.type;
    if (bgType === 'video' || bgType === 'image') {
      const deviceAdapt = page.background.carousel?.deviceAdapt;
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

  // 渲染背景
  const renderBackground = (page: PageItem, pageIndex: number) => {
    const bgType = getBackgroundType(page);
    if (!page.background) return null;

    const carousel = page.background.carousel;
    const effect = carousel?.effect || 'fade';
    const isCurrentPage = pageIndex === currentPageIndex;
    const shouldLoad = !carousel?.lazyLoad || isCurrentPage || loadedPagesRef.current.has(pageIndex);

    if (shouldLoad) {
      loadedPagesRef.current.add(pageIndex);
    }

    if (bgType === 'video' && page.background.videos && page.background.videos.length > 0) {
      const validVideos = page.background.videos.filter((v: any) => v && v.src);
      if (validVideos.length === 0) return null;
      
      const mediaIndex = Math.min(pageMediaIndices[pageIndex] || 0, validVideos.length - 1);
      const currentVideo = validVideos[mediaIndex];
      if (!currentVideo || !currentVideo.src) return null;
      
      return (
        <div style={{ 
          position: 'absolute', 
          top: 0, 
          left: 0, 
          width: '100%', 
          height: '100%', 
          overflow: 'hidden',
          minWidth: '100%',
          minHeight: '100%',
        }}>
          {validVideos.map((video: any, idx: number) => {
            if (!video || !video.src) return null;
            
            const isActive = idx === mediaIndex;
            const videoUrlItem = shouldLoad ? getImageUrl(video.src) : '';
            
            return (
              <video
                key={idx}
                src={videoUrlItem}
                autoPlay={carousel?.autoplay !== false && isActive}
                loop={carousel?.loop !== false}
                muted={carousel?.muted !== false}
                playsInline
                preload={carousel?.preload || 'auto'}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  minWidth: '100%',
                  minHeight: '100%',
                  maxWidth: '100%',
                  maxHeight: '100%',
                  objectFit: carousel?.objectFit || 'cover',
                  objectPosition: 'center center',
                  filter: carousel?.filter
                    ? `brightness(${carousel.filter.brightness || 1}) saturate(${carousel.filter.saturate || 1})`
                    : undefined,
                  opacity: effect === 'fade' ? (isActive ? 1 : 0) : (isActive ? 1 : 0),
                  transform: effect === '3d' && !isActive 
                    ? 'rotateY(90deg) scale(0.8)' 
                    : effect === '3d' && isActive
                    ? 'rotateY(0deg) scale(1)'
                    : undefined,
                  transition: effect === 'fade' 
                    ? 'opacity 1s ease-in-out' 
                    : effect === '3d'
                    ? 'transform 1s ease-in-out, opacity 1s ease-in-out'
                    : undefined,
                  zIndex: isActive ? 1 : 0,
                }}
              />
            );
          })}
        </div>
      );
    }

    if (bgType === 'image' && page.background.images && page.background.images.length > 0) {
      const validImages = page.background.images.filter((img: any) => img && img.src);
      if (validImages.length === 0) return null;
      
      const mediaIndex = Math.min(pageMediaIndices[pageIndex] || 0, validImages.length - 1);
      const currentImage = validImages[mediaIndex];
      if (!currentImage || !currentImage.src) return null;
      
      return (
        <div style={{ 
          position: 'absolute', 
          top: 0, 
          left: 0, 
          width: '100%', 
          height: '100%', 
          overflow: 'hidden',
          minWidth: '100%',
          minHeight: '100%',
        }}>
          {validImages.map((image: any, idx: number) => {
            if (!image || !image.src) return null;
            
            const isActive = idx === mediaIndex;
            const imageUrl = shouldLoad ? getImageUrl(image.src) : '';
            
            return (
              <img
                key={idx}
                src={imageUrl}
                alt={image.alt || '背景图片'}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  minWidth: '100%',
                  minHeight: '100%',
                  maxWidth: '100%',
                  maxHeight: '100%',
                  objectFit: carousel?.objectFit || 'cover',
                  objectPosition: 'center center',
                  opacity: effect === 'fade' ? (isActive ? 1 : 0) : (isActive ? 1 : 0),
                  transform: effect === 'slide' && !isActive
                    ? `translateX(${idx < mediaIndex ? '-100%' : '100%'})`
                    : effect === 'slide' && isActive
                    ? 'translateX(0)'
                    : undefined,
                  transition: effect === 'fade' 
                    ? 'opacity 1s ease-in-out' 
                    : effect === 'slide'
                    ? 'transform 1s ease-in-out, opacity 1s ease-in-out'
                    : undefined,
                  zIndex: isActive ? 1 : 0,
                }}
              />
            );
          })}
        </div>
      );
    }

    if (bgType === 'color' && page.background.color) {
      return (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: page.background.color,
          }}
        />
      );
    }

    if (bgType === 'gradient' && page.background.gradient) {
      return (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: page.background.gradient,
          }}
        />
      );
    }

    return null;
  };

  // 渲染文本内容（支持数字高亮和独立定位）
  const renderTextItem = (item: ContentItem, index: number) => {
    if (!item || item.type !== 'text') return null;

    const text = item.text || '';
    const numberHighlight = item.numberHighlight;

    // 如果有数字高亮配置，处理文本
    let processedText = text;
    if (numberHighlight && numberHighlight.text) {
      const highlightRegex = new RegExp(numberHighlight.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
      processedText = text.replace(highlightRegex, (match: string) => {
        return `<span style="color: ${numberHighlight.color || '#ffd700'}; font-size: ${numberHighlight.fontSize || '1.5em'}; font-weight: ${numberHighlight.fontWeight || 'bold'}; letter-spacing: ${numberHighlight.letterSpacing || 'normal'};">${match}</span>`;
      });
    }

    // 基础样式
    const baseStyle: React.CSSProperties = {
      color: item.style?.color || '#ffffff',
      fontSize: item.style?.fontSize || '1rem',
      fontWeight: item.style?.fontWeight || 'normal',
      letterSpacing: item.style?.letterSpacing || 'normal',
      textAlign: item.style?.textAlign || 'center',
      lineHeight: item.style?.lineHeight || '1.5',
    };

    // 如果设置了独立定位，使用绝对定位
    const hasPositionX = item.positionX !== undefined && item.positionX !== '';
    const hasPositionY = item.positionY !== undefined && item.positionY !== '';

    if (hasPositionX || hasPositionY) {
      // 使用绝对定位
      baseStyle.position = 'absolute';
      baseStyle.zIndex = 11; // 确保在内容容器之上
      
      if (hasPositionX) {
        baseStyle.left = item.positionX;
      }
      
      if (hasPositionY) {
        baseStyle.top = item.positionY;
      }
      
      // 设置 transform 以实现居中效果
      if (hasPositionX && hasPositionY) {
        baseStyle.transform = 'translate(-50%, -50%)';
      } else if (hasPositionX) {
        baseStyle.transform = 'translateX(-50%)';
      } else if (hasPositionY) {
        baseStyle.transform = 'translateY(-50%)';
      }
    } else {
      // 使用相对定位，保持原有的 margin 行为
      baseStyle.marginTop = item.style?.marginTop || '0';
      baseStyle.marginBottom = item.style?.marginBottom || '1rem';
    }

    return (
      <div
        key={index}
        style={baseStyle}
        dangerouslySetInnerHTML={{ __html: processedText }}
      />
    );
  };

  // 渲染图片内容（支持独立定位）
  const renderImageItem = (item: ContentItem, index: number) => {
    if (!item || item.type !== 'image' || !item.imageSrc) return null;

    const imageUrl = getImageUrl(item.imageSrc);
    const imageStyle = item.imageStyle || {};

    // 检查是否有独立定位
    const hasPositionX = item.positionX !== undefined && item.positionX !== '';
    const hasPositionY = item.positionY !== undefined && item.positionY !== '';

    if (hasPositionX || hasPositionY) {
      // 使用绝对定位，相对于页面容器
      const containerStyle: React.CSSProperties = {
        position: 'absolute',
        zIndex: 11,
      };

      if (hasPositionX) {
        containerStyle.left = item.positionX;
      }

      if (hasPositionY) {
        containerStyle.top = item.positionY;
      }

      // 设置 transform 以实现居中效果
      if (hasPositionX && hasPositionY) {
        containerStyle.transform = 'translate(-50%, -50%)';
      } else if (hasPositionX) {
        containerStyle.transform = 'translateX(-50%)';
      } else if (hasPositionY) {
        containerStyle.transform = 'translateY(-50%)';
      }

      return (
        <div
          key={index}
          style={containerStyle}
        >
          <img
            src={imageUrl}
            alt={item.imageAlt || '内容图片'}
            style={{
              width: imageStyle.width || 'auto',
              height: imageStyle.height || 'auto',
              maxWidth: imageStyle.maxWidth || '100%',
              maxHeight: imageStyle.maxHeight || 'none',
              objectFit: imageStyle.objectFit || 'contain',
              borderRadius: imageStyle.borderRadius || '0',
              display: 'block',
            }}
          />
        </div>
      );
    }

    // 普通布局，保持原有行为
    return (
      <div
        key={index}
        style={{
          marginTop: imageStyle.marginTop || item.style?.marginTop || '0',
          marginBottom: imageStyle.marginBottom || item.style?.marginBottom || '1rem',
          marginLeft: imageStyle.marginLeft || 'auto',
          marginRight: imageStyle.marginRight || 'auto',
          textAlign: item.style?.textAlign || 'center',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <img
          src={imageUrl}
          alt={item.imageAlt || '内容图片'}
          style={{
            width: imageStyle.width || 'auto',
            height: imageStyle.height || 'auto',
            maxWidth: imageStyle.maxWidth || '100%',
            maxHeight: imageStyle.maxHeight || 'none',
            objectFit: imageStyle.objectFit || 'contain',
            borderRadius: imageStyle.borderRadius || '0',
            display: 'block',
          }}
        />
      </div>
    );
  };

  // 渲染容器类型
  const renderContainerItem = (item: ContentItem, index: number) => {
    if (!item || item.type !== 'container' || !item.items) return null;

    return (
      <div
        key={index}
        style={{
          textAlign: item.style?.textAlign || 'center',
          marginTop: item.style?.marginTop || '0',
          marginBottom: item.style?.marginBottom || '2rem',
          color: item.style?.color || '#ffffff',
          fontSize: item.style?.fontSize || '1rem',
          lineHeight: item.style?.lineHeight || '1.5',
          letterSpacing: item.style?.letterSpacing || 'normal',
        }}
      >
        {item.items.map((subItem: SubItem, subIndex: number) => {
          if (subItem.type === 'text') {
            return (
              <div
                key={subIndex}
                style={{
                  color: subItem.style?.color || '#ffffff',
                  fontSize: subItem.style?.fontSize || '1rem',
                  fontWeight: subItem.style?.fontWeight || 'normal',
                  letterSpacing: subItem.style?.letterSpacing || 'normal',
                  textAlign: subItem.style?.textAlign || 'center',
                  lineHeight: subItem.style?.lineHeight || '1.5',
                  marginBottom: '0.5rem',
                }}
                dangerouslySetInnerHTML={{ __html: subItem.text || '' }}
              />
            );
          }
          return null;
        })}
      </div>
    );
  };

  // 渲染内容
  const renderContent = (page: PageItem) => {
    if (!page.content || !page.content.items) return null;

    const positionStyle: React.CSSProperties = {
      position: 'absolute',
      zIndex: 10,
      padding: page.content.padding || '2rem',
      maxWidth: page.content.maxWidth || '800px',
      width: '100%',
      textAlign: page.content.align || 'center',
    };

    // 优先使用百分比定位（positionX/positionY）
    if (page.content.positionX !== undefined || page.content.positionY !== undefined) {
      const hasX = page.content.positionX !== undefined && page.content.positionX !== '';
      const hasY = page.content.positionY !== undefined && page.content.positionY !== '';
      
      if (hasX) {
        positionStyle.left = page.content.positionX;
      }
      
      if (hasY) {
        positionStyle.top = page.content.positionY;
      }
      
      // 设置 transform 以实现居中效果
      if (hasX && hasY) {
        positionStyle.transform = 'translate(-50%, -50%)';
      } else if (hasX) {
        positionStyle.transform = 'translateX(-50%)';
      } else if (hasY) {
        positionStyle.transform = 'translateY(-50%)';
      }
    } else {
      // 使用传统的 position 属性
      switch (page.content.position) {
        case 'top':
          positionStyle.top = 0;
          break;
        case 'bottom':
          positionStyle.bottom = 0;
          break;
        case 'left':
          positionStyle.left = 0;
          positionStyle.top = '50%';
          positionStyle.transform = 'translateY(-50%)';
          break;
        case 'right':
          positionStyle.right = 0;
          positionStyle.top = '50%';
          positionStyle.transform = 'translateY(-50%)';
          break;
        case 'center':
        default:
          positionStyle.top = '50%';
          positionStyle.left = '50%';
          positionStyle.transform = 'translate(-50%, -50%)';
      }
    }

    // 保存定位的 transform，用于动画合并
    const baseTransform = positionStyle.transform || '';
    
    const animationStyle: React.CSSProperties = {};
    let animationKeyframes = '';
    
    if (page.content.animation === 'fadeIn') {
      animationStyle.opacity = 0;
      animationStyle.animation = 'fadeIn 1s ease-in-out forwards';
    } else if (page.content.animation === 'slideIn') {
      // slideIn 动画需要与定位 transform 合并
      animationStyle.opacity = 0;
      // 动态生成动画关键帧，合并基础 transform
      const fromTransform = baseTransform 
        ? `${baseTransform} translateY(20px)` 
        : 'translateY(20px)';
      const toTransform = baseTransform || 'translateY(0)';
      animationKeyframes = `
        @keyframes slideIn-${currentPageIndex} {
          from { 
            opacity: 0;
            transform: ${fromTransform};
          }
          to { 
            opacity: 1;
            transform: ${toTransform};
          }
        }
      `;
      animationStyle.animation = `slideIn-${currentPageIndex} 1s ease-in-out forwards`;
    }

    // 分离有独立定位的项和普通内容项
    const itemsWithPosition: Array<{ item: ContentItem; index: number }> = [];
    const itemsWithoutPosition: Array<{ item: ContentItem; index: number }> = [];

    page.content.items.forEach((item, index) => {
      const hasPositionX = item.positionX !== undefined && item.positionX !== '';
      const hasPositionY = item.positionY !== undefined && item.positionY !== '';
      
      if ((item.type === 'text' || item.type === 'image') && (hasPositionX || hasPositionY)) {
        // 有独立定位的文字或图片项，单独渲染（相对于页面容器）
        itemsWithPosition.push({ item, index });
      } else {
        // 普通内容项，在内容容器中渲染
        itemsWithoutPosition.push({ item, index });
      }
    });

    return (
      <>
        {animationKeyframes && <style>{animationKeyframes}</style>}
        {/* 普通内容项在内容容器中渲染 */}
        <div style={{ ...positionStyle, ...animationStyle }}>
          {itemsWithoutPosition.map(({ item, index }) => {
            if (item.type === 'text') {
              return renderTextItem(item, index);
            } else if (item.type === 'container') {
              return renderContainerItem(item, index);
            } else if (item.type === 'image') {
              return renderImageItem(item, index);
            }
            return null;
          })}
        </div>
        {/* 有独立定位的文字和图片项在页面级别单独渲染（相对于页面容器） */}
        {itemsWithPosition.map(({ item, index }) => {
          if (item.type === 'text') {
            return renderTextItem(item, index);
          } else if (item.type === 'image') {
            return renderImageItem(item, index);
          }
          return null;
        })}
      </>
    );
  };

  // 渲染按钮
  const renderButton = (page: PageItem) => {
    if (!page.button || !page.button.show) return null;

    const isImageButton = page.button.buttonType === 'image' && page.button.imageSrc;

    // 通用定位样式
    const positionStyle: React.CSSProperties = {
      cursor: 'pointer',
      transition: 'all 0.3s',
      zIndex: 15,
      position: 'absolute',
    };

    // 使用自定义定位（百分比）
    if (page.button.positionX !== undefined || page.button.positionY !== undefined) {
      const hasX = page.button.positionX !== undefined && page.button.positionX !== '';
      const hasY = page.button.positionY !== undefined && page.button.positionY !== '';
      
      if (hasX) {
        positionStyle.left = page.button.positionX;
      } else {
        positionStyle.left = '50%';
      }
      
      if (hasY) {
        positionStyle.top = page.button.positionY;
      } else {
        positionStyle.top = '50%';
      }
      
      if (hasX && hasY) {
        positionStyle.transform = 'translate(-50%, -50%)';
      } else if (hasX) {
        positionStyle.transform = 'translateX(-50%)';
      } else if (hasY) {
        positionStyle.transform = 'translateY(-50%)';
      } else {
        positionStyle.transform = 'translate(-50%, -50%)';
      }
    } else {
      positionStyle.left = '50%';
      positionStyle.transform = 'translateX(-50%)';
      
      if (page.content?.position === 'center') {
        positionStyle.top = 'auto';
        positionStyle.bottom = '20%';
        positionStyle.transform = 'translateX(-50%)';
      } else if (page.content?.position === 'top') {
        positionStyle.top = 'auto';
        positionStyle.bottom = '20%';
        positionStyle.transform = 'translateX(-50%)';
      } else if (page.content?.position === 'bottom') {
        positionStyle.top = '20%';
        positionStyle.bottom = 'auto';
        positionStyle.transform = 'translateX(-50%)';
      } else {
        positionStyle.top = 'auto';
        positionStyle.bottom = '20%';
        positionStyle.transform = 'translateX(-50%)';
      }
    }

    const handleButtonClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (page.button?.action?.type === 'link' && page.button.action.link) {
        window.open(page.button.action.link, '_blank');
      } else if (page.button?.action?.type === 'goToPage' && page.button.action.targetPageId) {
        if (pageContext) {
          pageContext.setCurrentPageId(page.button.action.targetPageId);
        }
      } else if (page.button?.action?.type === 'goBack') {
        // 返回上一级：使用浏览器历史返回
        if (pageContext && pageContext.previousPageId) {
          // 如果有上一个页面记录，返回到上一个页面
          pageContext.setCurrentPageId(pageContext.previousPageId);
        } else {
          // 否则使用浏览器历史返回
          window.history.back();
        }
      } else if (page.button?.action?.type === 'custom' && page.button.action.handler) {
        try {
          // eslint-disable-next-line no-eval
          eval(page.button.action.handler);
        } catch (error) {
          // 执行自定义处理函数失败，静默处理
        }
      }
    };

    const baseTransform = positionStyle.transform || '';

    // 图片按钮
    if (isImageButton) {
      const imageStyle: React.CSSProperties = {
        ...positionStyle,
        width: page.button.imageStyle?.width || 'auto',
        height: page.button.imageStyle?.height || 'auto',
        maxWidth: page.button.imageStyle?.maxWidth || '100%',
        maxHeight: page.button.imageStyle?.maxHeight || 'none',
        objectFit: page.button.imageStyle?.objectFit || 'contain',
        border: 'none',
        background: 'transparent',
        padding: 0,
      };

      const animationStyle: React.CSSProperties = {};
      if (page.button.animation === 'pulse') {
        animationStyle.animation = 'pulse 2s ease-in-out infinite';
      }

      return (
        <img
          src={getImageUrl(page.button.imageSrc!)}
          alt={page.button.text || '按钮'}
          onClick={handleButtonClick}
          onMouseEnter={(e) => {
            if (page.button?.hover?.opacity !== undefined) {
              e.currentTarget.style.opacity = String(page.button.hover.opacity);
            }
            if (page.button?.animation === 'scale' || page.button?.hover?.transform) {
              const hoverTransform = page.button?.hover?.transform || 'scale(1.05)';
              if (baseTransform.includes('translate')) {
                e.currentTarget.style.transform = baseTransform + ' ' + hoverTransform;
              } else {
                e.currentTarget.style.transform = hoverTransform;
              }
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = '1';
            e.currentTarget.style.transform = baseTransform;
          }}
          style={{ ...imageStyle, ...animationStyle }}
        />
      );
    }

    // 文本按钮
    const buttonStyle: React.CSSProperties = {
      ...positionStyle,
      color: page.button.style?.color || '#ffffff',
      background: page.button.style?.background || 'rgba(255,255,255,0.1)',
      border: page.button.style?.border || '1px solid rgba(255,255,255,0.3)',
      borderRadius: page.button.style?.borderRadius || '8px',
      padding: page.button.style?.padding || '1rem 2rem',
      fontSize: page.button.style?.fontSize || '1.1rem',
    };

    const animationStyle: React.CSSProperties = {};
    if (page.button.animation === 'pulse') {
      animationStyle.animation = 'pulse 2s ease-in-out infinite';
    } else if (page.button.animation === 'scale') {
      animationStyle.transition = 'transform 0.3s, background 0.3s';
    }

    return (
      <button
        onClick={handleButtonClick}
        onMouseEnter={(e) => {
          if (page.button?.hover?.background) {
            e.currentTarget.style.background = page.button.hover.background;
          }
          if (page.button?.animation === 'scale') {
            if (baseTransform.includes('translate')) {
              e.currentTarget.style.transform = baseTransform + ' scale(1.05)';
            } else {
              e.currentTarget.style.transform = 'scale(1.05)';
            }
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = page.button?.style?.background || 'rgba(255,255,255,0.1)';
          if (page.button?.animation === 'scale') {
            e.currentTarget.style.transform = baseTransform;
          }
        }}
        style={{ ...buttonStyle, ...animationStyle }}
      >
        {page.button.text || '按钮'}
      </button>
    );
  };

  // 处理页面点击
  const handlePageClick = (e: React.MouseEvent, page: PageItem) => {
    if (onClick) {
      onClick();
      return;
    }
    
    if (page.clickAction === 'next' && switchMode.includes('click')) {
      e.stopPropagation();
      throttleSwitch('next');
    }
  };

  return (
    <div
      ref={containerRef}
      onClick={onClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      style={{
        position: 'relative',
        width: '100%',
        height: '100vh',
        overflow: 'hidden',
        border: isSelected ? '2px solid #1890ff' : '1px solid #e8e8e8',
        borderRadius: '4px',
        cursor: 'pointer',
        ...config.style,
      }}
    >
      <style>{`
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
      `}</style>

      {/* 内嵌导航栏 */}
      {navigation?.enabled && navigation?.config && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 100,
          }}
        >
          <Navigation
            config={{
              ...navigation.config,
              props: {
                ...navigation.config.props,
                activeIndex: currentPageIndex,
              },
            }}
            currentPageIndex={currentPageIndex}
            onPageSwitch={(pageIndex: number) => {
              if (pageIndex >= 0 && pageIndex < pages.length) {
                setCurrentPageIndex(pageIndex);
              }
            }}
          />
        </div>
      )}
      
      {/* 页面容器 */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          transform: switchAnimation === 'slide'
            ? `translateX(-${currentPageIndex * 100}%)`
            : undefined,
          display: 'flex',
          transition: switchAnimation === 'slide' ? 'transform 0.5s ease' : undefined,
        }}
      >
        {pages.map((page: PageItem, index: number) => (
          <div
            key={index}
            onClick={(e) => handlePageClick(e, page)}
            style={{
              position: 'absolute',
              top: 0,
              // fade模式：所有页面重叠在 left: 0，通过 opacity 切换
              // slide模式：页面按顺序排列，通过容器 transform 移动
              left: switchAnimation === 'fade' ? 0 : `${index * 100}%`,
              width: '100%',
              height: '100%',
              opacity: switchAnimation === 'fade' ? (index === currentPageIndex ? 1 : 0) : 1,
              transition: switchAnimation === 'fade' ? 'opacity 0.5s ease' : undefined,
              zIndex: switchAnimation === 'fade' ? (index === currentPageIndex ? 1 : 0) : undefined,
            }}
          >
            {/* 背景 */}
            {renderBackground(page, index)}
            
            {/* 遮罩 */}
            {page.overlay?.show && (
              <div
                style={{
                  position: page.overlay.position || 'relative',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  backgroundColor: page.overlay.color || 'rgba(0,0,0,0.5)',
                  opacity: page.overlay.opacity || 0.5,
                  zIndex: 1,
                }}
              />
            )}
            
            {/* 内容 */}
            {index === currentPageIndex && (
              <>
                {renderContent(page)}
                {renderButton(page)}
              </>
            )}
          </div>
        ))}
      </div>

      {/* 页面指示器 */}
      {pageIndicator?.show && (() => {
        const position = pageIndicator.position || 'right';
        const isVertical = position === 'left' || position === 'right';
        const isHorizontal = position === 'top' || position === 'bottom';
        
        const indicatorStyle: React.CSSProperties = {
          position: 'absolute',
          display: 'flex',
          gap: pageIndicator.spacing || '12px',
          zIndex: 20,
        };

        // 根据位置设置样式
        if (isVertical) {
          // 左侧或右侧：垂直排列，垂直居中
          if (position === 'left') {
            indicatorStyle.left = '20px';
          } else {
            indicatorStyle.right = '20px';
          }
          indicatorStyle.top = '50%';
          indicatorStyle.transform = 'translateY(-50%)';
          indicatorStyle.flexDirection = 'column';
        } else if (isHorizontal) {
          // 顶部或底部：水平排列，水平居中
          if (position === 'top') {
            indicatorStyle.top = '20px';
          } else {
            indicatorStyle.bottom = '20px';
          }
          indicatorStyle.left = '50%';
          indicatorStyle.transform = 'translateX(-50%)';
          indicatorStyle.flexDirection = 'row';
        }

        return (
          <div style={indicatorStyle}>
            {pages.map((_: PageItem, index: number) => (
              <div
                key={index}
                onClick={(e) => {
                  e.stopPropagation();
                  if (pageIndicator.clickable) {
                    setCurrentPageIndex(index);
                  }
                }}
                style={{
                  width: pageIndicator.size || '8px',
                  height: pageIndicator.size || '8px',
                  borderRadius: '50%',
                  backgroundColor: index === currentPageIndex
                    ? (pageIndicator.activeColor || '#00c1d4')
                    : (pageIndicator.inactiveColor || 'rgba(255,255,255,0.5)'),
                  cursor: pageIndicator.clickable ? 'pointer' : 'default',
                  transition: 'background-color 0.3s',
                }}
              />
            ))}
          </div>
        );
      })()}

      {/* 导航按钮 */}
      {navigationButtons?.show && (
        <>
          {!(navigationButtons.hideOnFirst && currentPageIndex === 0) && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                throttleSwitch('prev');
              }}
              style={{
                position: 'absolute',
                left: navigationButtons.position === 'sides' ? '20px' : 'auto',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: 'rgba(255,255,255,0.1)',
                color: '#ffffff',
                border: 'none',
                cursor: 'pointer',
                fontSize: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 20,
              }}
            >
              {navigationButtons.prevIcon || '‹'}
            </button>
          )}
          {!(navigationButtons.hideOnLast && currentPageIndex === pages.length - 1) && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                throttleSwitch('next');
              }}
              style={{
                position: 'absolute',
                right: navigationButtons.position === 'sides' ? '20px' : 'auto',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: 'rgba(255,255,255,0.1)',
                color: '#ffffff',
                border: 'none',
                cursor: 'pointer',
                fontSize: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 20,
              }}
            >
              {navigationButtons.nextIcon || '›'}
            </button>
          )}
        </>
      )}
    </div>
  );
};

