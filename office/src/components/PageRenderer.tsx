import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { storeRegistrationParams } from '../utils/registrationParams';
import {
  getImageQueueScheduler,
  ImagePriority,
  calculateImagePriority,
  generateTaskId,
} from '../utils/ImageQueueScheduler';

// 优化的图片组件 - 支持智能队列调度和懒加载
interface OptimizedImageProps {
  src: string;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
  onError?: (e: React.SyntheticEvent<HTMLImageElement, Event>) => void;
  onLoad?: () => void;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onMouseEnter?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onMouseLeave?: (e: React.MouseEvent<HTMLDivElement>) => void;
  loading?: 'lazy' | 'eager';
  placeholder?: boolean;
  priority?: ImagePriority; // 手动指定优先级
  isAboveFold?: boolean; // 是否在首屏
  isHero?: boolean; // 是否是Hero图
  isLogo?: boolean; // 是否是Logo
  pageIndex?: number; // 页面索引，用于页面级别的优先级排序
  currentPageIndex?: number; // 当前页面索引
  shouldLoad?: boolean; // 是否应该加载（用于控制页面级别的延迟加载）
}

const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt = '',
  className = '',
  style,
  onError,
  onLoad,
  onClick,
  onMouseEnter,
  onMouseLeave,
  loading = 'lazy',
  placeholder = true,
  priority,
  isAboveFold = false,
  isHero = false,
  isLogo = false,
  pageIndex,
  currentPageIndex,
  shouldLoad = true, // 默认加载，如果为 false 则不添加到队列
}) => {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(!loading || loading === 'eager');
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const taskIdRef = useRef<string | null>(null);
  const schedulerRef = useRef(getImageQueueScheduler());
  const currentPriorityRef = useRef<ImagePriority | null>(null);

  // 计算或获取优先级
  const getPriority = useCallback((): ImagePriority => {
    if (priority) return priority;
    
    // 根据props计算
    if (isLogo || (isHero && isAboveFold)) {
      return ImagePriority.CRITICAL;
    }
    
    // 根据位置自动计算
    return calculateImagePriority(
      containerRef.current,
      isAboveFold,
      isHero,
      isLogo
    );
  }, [priority, isAboveFold, isHero, isLogo]);

  // 初始化图片加载任务
  useEffect(() => {
    if (!src || !shouldLoad) return; // 如果 shouldLoad 为 false，不加载

    const scheduler = schedulerRef.current;
    const currentPriority = getPriority();
    currentPriorityRef.current = currentPriority;

    // 如果不需要懒加载，立即添加到队列
    if (loading === 'eager' || !placeholder) {
      const taskId = generateTaskId('img');
      taskIdRef.current = taskId;

      scheduler.addTask({
        id: taskId,
        src,
        priority: currentPriority,
        element: containerRef.current || undefined,
        pageIndex,
        currentPageIndex,
        onLoad: () => {
          setIsLoaded(true);
          onLoad?.();
        },
        onError: (error) => {
          setHasError(true);
          // 错误会在图片DOM元素的onError中处理
        },
        timestamp: Date.now(),
      });
      return;
    }

    // 懒加载：使用 Intersection Observer
    if (containerRef.current && 'IntersectionObserver' in window) {
      observerRef.current = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setIsInView(true);
              
              // 添加到队列
              const taskId = generateTaskId('img');
              taskIdRef.current = taskId;
              
              // 重新计算优先级（可能位置已变化）
              const dynamicPriority = calculateImagePriority(
                containerRef.current,
                isAboveFold,
                isHero,
                isLogo
              );
              currentPriorityRef.current = dynamicPriority;

              scheduler.addTask({
                id: taskId,
                src,
                priority: dynamicPriority,
                element: containerRef.current || undefined,
                pageIndex,
                currentPageIndex,
                onLoad: () => {
                  setIsLoaded(true);
                  onLoad?.();
                },
                onError: (error) => {
                  setHasError(true);
                  // 错误会在图片DOM元素的onError中处理
                },
                timestamp: Date.now(),
              });

              // 停止观察
              if (observerRef.current && containerRef.current) {
                observerRef.current.unobserve(containerRef.current);
              }
            }
          });
        },
        {
          rootMargin: '100px', // 提前100px开始加载（根据网络自适应调整）
        }
      );

      observerRef.current.observe(containerRef.current);
    } else {
      // 降级方案：直接添加到队列
      const taskId = generateTaskId('img');
      taskIdRef.current = taskId;
      scheduler.addTask({
        id: taskId,
        src,
        priority: currentPriority,
        element: containerRef.current || undefined,
        pageIndex,
        currentPageIndex,
        onLoad: () => {
          setIsLoaded(true);
          onLoad?.();
        },
        onError: (error) => {
          setHasError(true);
          // 错误会在图片DOM元素的onError中处理
        },
        timestamp: Date.now(),
      });
    }

    return () => {
      // 清理观察器
      if (observerRef.current && containerRef.current) {
        observerRef.current.unobserve(containerRef.current);
      }
      
      // 移除任务（如果还在队列中）
      if (taskIdRef.current) {
        scheduler.removeTask(taskIdRef.current);
      }
    };
  }, [src, loading, placeholder, getPriority, isAboveFold, isHero, isLogo, pageIndex, currentPageIndex, shouldLoad, onLoad, onError]);

  // 动态更新优先级（当元素位置变化时）
  useEffect(() => {
    if (!taskIdRef.current || !isInView || isLoaded) return;

    const updatePriority = () => {
      const newPriority = calculateImagePriority(
        containerRef.current,
        isAboveFold,
        isHero,
        isLogo
      );
      
      if (newPriority !== currentPriorityRef.current) {
        currentPriorityRef.current = newPriority;
        schedulerRef.current.updatePriority(taskIdRef.current!, newPriority);
      }
    };

    // 使用 ResizeObserver 或 IntersectionObserver 监听位置变化
    const resizeObserver = new ResizeObserver(updatePriority);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, [isInView, isLoaded, isAboveFold, isHero, isLogo]);

  // 当图片加载完成后，设置src以显示图片
  useEffect(() => {
    if (isLoaded && imgRef.current && src) {
      imgRef.current.src = src;
    }
  }, [isLoaded, src]);

  const handleLoad = () => {
    // 图片DOM元素加载完成
    onLoad?.();
  };

  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    setHasError(true);
    onError?.(e);
  };

  return (
    <div 
      ref={containerRef}
      className="relative" 
      style={style}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {/* 占位符 */}
      {!isLoaded && !hasError && placeholder && (
        <div 
          className="absolute inset-0 bg-gray-100 animate-pulse flex items-center justify-center"
          style={style}
        >
          <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
        </div>
      )}
      
      {/* 图片元素 */}
      {isLoaded && !hasError && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          className={className}
          style={style}
          loading={loading === 'eager' ? 'eager' : 'lazy'}
          onLoad={handleLoad}
          onError={handleError}
        />
      )}
      
      {/* 错误状态 */}
      {hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 text-gray-400">
          <span className="text-sm">图片加载失败</span>
        </div>
      )}
    </div>
  );
};

// 优化的视频组件 - 智能预加载
interface OptimizedVideoProps {
  src: string;
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  playsInline?: boolean;
  preload?: 'auto' | 'metadata' | 'none';
  style?: React.CSSProperties;
  className?: string;
  onError?: (e: React.SyntheticEvent<HTMLVideoElement, Event>) => void;
  isActive?: boolean;
  shouldPreload?: boolean;
}

const OptimizedVideo: React.FC<OptimizedVideoProps> = ({
  src,
  autoPlay = false,
  loop = false,
  muted = false,
  playsInline = true,
  preload = 'none',
  style,
  className = '',
  onError,
  isActive = false,
  shouldPreload = false,
}) => {
  const [hasError, setHasError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // 智能预加载：只预加载当前和下一个视频
  const effectivePreload = shouldPreload || isActive ? (isActive ? 'auto' : 'metadata') : 'none';

  useEffect(() => {
    if (videoRef.current && isActive) {
      videoRef.current.load();
    }
  }, [isActive, src]);

  const handleError = (e: React.SyntheticEvent<HTMLVideoElement, Event>) => {
    setHasError(true);
    onError?.(e);
  };

  if (!src) return null;

  return (
    <div className="relative" style={style}>
      {!hasError && (
        <video
          ref={videoRef}
          src={src}
          autoPlay={autoPlay && isActive}
          loop={loop}
          muted={muted}
          playsInline={playsInline}
          preload={effectivePreload}
          className={className}
          style={style}
          onError={handleError}
        />
      )}
      {hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900 text-gray-400">
          <span className="text-sm">视频加载失败</span>
        </div>
      )}
    </div>
  );
};

// 组件类型定义
export type ComponentType = 
  | 'navigation' 
  | 'slideshow' 
  | 'image' 
  | 'text' 
  | 'imageText' 
  | 'album' 
  | 'gridLayout'
  | 'fullscreenPage';

export interface ComponentConfig {
  id: string;
  type: ComponentType;
  props: Record<string, any>;
  style?: React.CSSProperties;
}

export interface PageConfig {
  id: string;
  name: string;
  components: ComponentConfig[];
  pageTypes?: ('official' | 'home')[];
}

export interface FullPageConfig {
  pages: PageConfig[];
  globalNavigation: ComponentConfig | null;
  timestamp: number;
  version?: string;
}

// 组件定义
const componentDefinitions = [
  {
    type: 'navigation' as ComponentType,
    defaultProps: {
      items: ['首页', '关于', '产品', '联系我们'],
      logoImages: [],
      logoPosition: 'left',
      navAlign: 'center',
      activeIndex: 0,
      activeColor: '#1890ff',
      activeBackgroundColor: '#e6f7ff',
      activeStyleType: 'background',
      activeUnderlineColor: '#1890ff',
      activeUnderlineHeight: '2px',
      textColor: '#333333',
      pageLinks: [],
      position: 'static',
      backgroundColor: 'transparent',
      backgroundOpacity: 1,
      zIndex: 1000,
    },
  },
  {
    type: 'slideshow' as ComponentType,
    defaultProps: {
      images: [],
      autoplay: 0,
      linkToPageId: '',
      mediaTypes: [],
      overlayText: '',
      overlayTextColor: '#ffffff',
      overlayTextSize: '24px',
      overlayTextPosition: 'center',
    },
  },
  {
    type: 'image' as ComponentType,
    defaultProps: {
      src: '',
      alt: '图片',
      width: '100%',
      height: 'auto',
    },
  },
  {
    type: 'text' as ComponentType,
    defaultProps: {
      content: '这是一段文本内容',
      fontSize: '16px',
      color: '#333',
      textAlign: 'left',
      fontWeight: 'normal',
      fontFamily: 'inherit',
    },
  },
  {
    type: 'imageText' as ComponentType,
    defaultProps: {
      imagePosition: 'left',
      imageSrc: '',
      title: '标题',
      content: '这是一段图文内容描述',
      titleColor: '#333',
      titleFontSize: '18px',
      titleFontWeight: 'bold',
      titleFontFamily: 'inherit',
      contentColor: '#666',
      contentFontSize: '16px',
      contentFontWeight: 'normal',
      contentFontFamily: 'inherit',
      imageTextAlign: 'left',
    },
  },
  {
    type: 'album' as ComponentType,
    defaultProps: {
      images: [],
      columns: 2,
    },
  },
  {
    type: 'gridLayout' as ComponentType,
    defaultProps: {
      columns: 2,
      rows: 2,
      gap: '16px',
      cells: [],
    },
  },
];

// 全屏页面组件内部组件
interface FullscreenPageComponentProps {
  config: ComponentConfig;
  getImageUrl: (src: string) => string;
  enterpriseId?: number; // 企业ID，用于跳转到报名表单
  switchPage?: (pageId: string) => void; // 切换到独立页面的回调
  goBack?: () => void; // 返回上一级页面的回调
}

// 内容项接口扩展
interface ContentItem {
  type: 'text' | 'container' | 'image';
  text?: string;
  imageSrc?: string;
  imageAlt?: string;
  positionX?: string; // X轴位置（相对于屏幕宽度的百分比或像素值）
  positionY?: string; // Y轴位置（相对于屏幕高度的百分比或像素值）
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
}

// 页面项接口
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
    items?: ContentItem[];
    position?: 'top' | 'center' | 'bottom' | 'left' | 'right';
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
    positionX?: string;
    positionY?: string;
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
      type: 'link' | 'click' | 'none' | 'goToPage' | 'goBack' | 'custom';
      link?: string;
      targetPageId?: string; // 跳转页面的目标页面ID（全屏页面内部跳转）
      handler?: string; // 自定义处理函数
    };
  };
  clickAction?: 'next' | 'custom' | 'none';
  showIndicator?: boolean;
}

const FullscreenPageComponent: React.FC<FullscreenPageComponentProps> = ({ 
  config, 
  getImageUrl,
  enterpriseId,
  switchPage,
  goBack
}) => {
  const props = config.props || {};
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
    navigation = {
      enabled: false,
      config: null,
      pageLinks: [],
    },
  } = props;

  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [isWeChat, setIsWeChat] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); // 全屏页面导航栏移动端菜单状态
  const containerRef = useRef<HTMLDivElement>(null);
  const throttleTimerRef = useRef<NodeJS.Timeout | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  
  // 每个页面的媒体轮播索引
  const [pageMediaIndices, setPageMediaIndices] = useState<Record<number, number>>({});
  const mediaIntervalRefs = useRef<Record<number, ReturnType<typeof setTimeout>>>({});
  const loadedPagesRef = useRef<Set<number>>(new Set());

  // 设备检测 - 与 Tailwind lg 断点（1024px）保持一致
  useEffect(() => {
    const checkDevice = () => {
      const userAgent = navigator.userAgent.toLowerCase();
      const isMobileDevice = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini|mobile/i.test(userAgent);
      // 使用 1024px 作为断点，与 Tailwind 的 lg 断点一致
      const isSmallScreen = window.innerWidth < 1024;
      setIsMobile(isMobileDevice || isSmallScreen);
      setIsWeChat(/micromessenger/i.test(userAgent));
      
      // 如果从移动端切换到PC端，关闭移动端菜单
      if (!(isMobileDevice || isSmallScreen) && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
        document.body.style.overflow = '';
      }
    };
    checkDevice();
    window.addEventListener('resize', checkDevice);
    return () => window.removeEventListener('resize', checkDevice);
  }, [isMobileMenuOpen]);

  // 页面切换节流
  const throttleSwitch = useCallback((direction: 'next' | 'prev') => {
    if (throttleTimerRef.current) return;
    
    throttleTimerRef.current = setTimeout(() => {
      throttleTimerRef.current = null;
    }, throttleDelay);

    if (direction === 'next' && currentPageIndex < pages.length - 1) {
      const nextIndex = currentPageIndex + 1;
      // 预加载下一个页面的图片
      loadedPagesRef.current.add(nextIndex);
      setCurrentPageIndex(nextIndex);
    } else if (direction === 'prev' && currentPageIndex > 0) {
      const prevIndex = currentPageIndex - 1;
      // 预加载上一个页面的图片
      loadedPagesRef.current.add(prevIndex);
      setCurrentPageIndex(prevIndex);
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

  // 处理页面点击
  const handlePageClick = (e: React.MouseEvent, page: PageItem) => {
    if (page.clickAction === 'next' && switchMode.includes('click')) {
      e.stopPropagation();
      throttleSwitch('next');
    }
  };

  // 页面范围类型
  interface PageRange {
    start: number;
    end: number;
  }

  // 渲染导航栏（用于全屏页面内部）
  const renderNavigation = () => {
    if (!navigation?.enabled || !navigation?.config) return null;

    const navConfig = navigation.config;
    const navProps = navConfig.props || {};
    const navItems = navProps.items || [];
    const logoImages = navProps.logoImages || [];
    const logoPosition = navProps.logoPosition || 'left';
    const navAlign = navProps.navAlign || 'center';
    const activeColor = navProps.activeColor || '#1890ff';
    const activeBackgroundColor = navProps.activeBackgroundColor || '#e6f7ff';
    const activeStyleType = navProps.activeStyleType || 'background';
    const activeUnderlineColor = navProps.activeUnderlineColor || '#1890ff';
    const activeUnderlineHeight = navProps.activeUnderlineHeight || '2px';
    const textColor = navProps.textColor || '#333333';
    const pageLinks = navigation.pageLinks || [];
    const pageRanges: PageRange[] = navProps.pageRanges || [];  // 页面范围数组
    const navPosition = navProps.position || 'fixed';
    const navBackgroundColor = navProps.backgroundColor || 'transparent';
    const navBackgroundOpacity = navProps.backgroundOpacity !== undefined ? navProps.backgroundOpacity : 1;
    const navZIndex = navProps.zIndex || 100;
    const navHeight = navProps.navHeight || 60;
    
    // 根据当前页面索引和页面范围确定活动菜单项索引
    const getActiveMenuIndex = (): number => {
      // 优先使用页面范围配置（新格式：一对多）
      // 注意：pageRanges 数组可能是稀疏的，需要检查所有菜单项位置
      if (Array.isArray(pageRanges)) {
        // 遍历所有菜单项，检查对应位置的 pageRange
        for (let i = 0; i < navItems.length; i++) {
          const range = pageRanges[i];
          if (range && currentPageIndex >= range.start && currentPageIndex <= range.end) {
            return i;
          }
        }
      }
      
      // 兼容旧格式：pageLinks（一对一）
      if (Array.isArray(pageLinks) && pageLinks.length > 0) {
        for (let i = 0; i < pageLinks.length; i++) {
          if (parseInt(String(pageLinks[i])) === currentPageIndex) {
            return i;
          }
        }
      }
      
      // 回退逻辑：如果当前页面索引在菜单项索引范围内，
      // 且该菜单项没有配置 pageRange（即 pageRanges[currentPageIndex] 未定义），
      // 尝试直接使用页面索引作为菜单项索引（1:1 映射）
      if (currentPageIndex >= 0 && currentPageIndex < navItems.length) {
        // 检查当前页面索引对应的菜单项是否没有配置 pageRange
        const currentRange = pageRanges[currentPageIndex];
        if (!currentRange) {
          // 没有配置，使用直接映射
          return currentPageIndex;
        }
      }
      
      return 0;
    };
    
    const activeMenuIndex = getActiveMenuIndex();
    
    // 获取菜单项对应的页面范围
    const getMenuItemPageRange = (menuIndex: number): PageRange | null => {
      if (Array.isArray(pageRanges) && pageRanges[menuIndex]) {
        return pageRanges[menuIndex];
      }
      if (Array.isArray(pageLinks) && pageLinks[menuIndex] !== undefined) {
        const pageIndex = parseInt(String(pageLinks[menuIndex]));
        return { start: pageIndex, end: pageIndex };
      }
      return null;
    };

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
      if (!navBackgroundColor || navBackgroundColor === 'transparent') {
        return 'transparent';
      }
      
      const opacity = typeof navBackgroundOpacity === 'number' ? navBackgroundOpacity : 1;
      
      if (navBackgroundColor.startsWith('rgba')) {
        const rgbaMatch = navBackgroundColor.match(/rgba?\(([^)]+)\)/);
        if (rgbaMatch) {
          const values = rgbaMatch[1].split(',').map((v: string) => v.trim());
          if (values.length >= 3) {
            return `rgba(${values[0]}, ${values[1]}, ${values[2]}, ${opacity})`;
          }
        }
      }
      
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

    // 根据logo位置和导航对齐方式确定布局
    const getLayoutOrder = () => {
      if (logoPosition === 'left') {
        return { logoOrder: 0, navOrder: 1 };
      } else if (logoPosition === 'right') {
        return { logoOrder: 1, navOrder: 0 };
      } else {
        return { logoOrder: 0, navOrder: 0 };
      }
    };

    const { logoOrder, navOrder } = getLayoutOrder();
    const isVerticalLayout = logoPosition === 'center' && logoImages.length > 0;

    // Logo点击处理
    const handleLogoClick = () => {
      if (pageLinks.length > 0) {
        const firstPageIndex = parseInt(String(pageLinks[0]));
        if (!isNaN(firstPageIndex) && firstPageIndex >= 0 && firstPageIndex < pages.length) {
          setCurrentPageIndex(firstPageIndex);
        }
      }
    };

    // 移动端菜单状态管理
    const handleMobileMenuToggle = () => {
      const willOpen = !isMobileMenuOpen;
      setIsMobileMenuOpen(willOpen);
      // 菜单打开时禁止背景滚动
      if (willOpen) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    };
    
    const handleMobileMenuClose = () => {
      setIsMobileMenuOpen(false);
      document.body.style.overflow = '';
    };

    // 导航栏容器样式 - 移动端适配
    const navContainerStyle: React.CSSProperties = {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      width: '100%',
      zIndex: navZIndex,
      backgroundColor: getNavBackgroundColorWithOpacity(),
      ...(isFloating ? {
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
      } : {}),
    };

    // 导航栏内部容器样式 - 移动端适配
    const navInnerStyle: React.CSSProperties = {
      display: 'flex',
      flexDirection: isVerticalLayout ? 'column' : 'row',
      alignItems: isVerticalLayout ? 'center' : 'center',
      justifyContent: logoPosition === 'center' ? 'center' : 'space-between',
      width: '100%',
      maxWidth: isFloating ? (isMobile ? '100%' : '1200px') : '100%',
      margin: isFloating ? '0 auto' : '0',
      padding: isFloating ? (isMobile ? '0 16px' : '0 24px') : (isMobile ? '12px 16px' : '16px'),
      gap: isVerticalLayout ? '16px' : (isMobile ? '12px' : '0'),
      height: `${navHeight}px`,
      minHeight: isMobile ? '48px' : 'auto',
    };

    // 获取活动项样式 - 移动端适配
    const getActiveStyle = (isActive: boolean): React.CSSProperties => {
      const styles: React.CSSProperties = {
        textDecoration: 'none',
        fontSize: isMobile ? '14px' : '16px',
        padding: isMobile ? '8px 12px' : '8px 16px',
        borderRadius: isFloating ? '999px' : '4px',
        transition: 'all 0.3s',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        display: 'inline-block',
        position: 'relative',
        color: isActive ? activeColor : textColor,
      };

      if (activeStyleType === 'background' || activeStyleType === 'both') {
        styles.backgroundColor = isActive ? activeBackgroundColor : 'transparent';
      }

      return styles;
    };

    return (
      <nav style={navContainerStyle} className="relative">
        <div style={navInnerStyle}>
          {/* Logo 区域 - 移动端适配 */}
          {logoImages.length > 0 && (
            <div
              onClick={handleLogoClick}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: isMobile ? '0.5rem' : '1rem',
                cursor: 'pointer',
                padding: isFloating ? (isMobile ? '8px 0' : '12px 0') : '0.5rem 0',
                flexShrink: 0,
                order: logoOrder,
                justifyContent: logoPosition === 'center' ? 'center' : 'flex-start',
              }}
            >
              {logoImages.map((logo: string, index: number) => {
                const logoUrl = getImageUrl(String(logo));
                if (!logoUrl) return null;
                return (
                  <img
                    key={index}
                    src={logoUrl}
                    alt={`Logo ${index + 1}`}
                    style={{
                      height: isMobile 
                        ? (isFloating ? (index === 0 ? '36px' : '28px') : (index === 0 ? '48px' : '36px'))
                        : (isFloating ? (index === 0 ? '50px' : '40px') : (index === 0 ? '60px' : '45px')),
                      width: 'auto',
                      maxWidth: isMobile 
                        ? (index === 0 ? '150px' : '120px')
                        : (index === 0 ? '200px' : '150px'),
                      objectFit: 'contain',
                    }}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                );
              })}
            </div>
          )}

          {/* PC端导航菜单 - 使用 Tailwind 类控制显示 */}
          <nav 
            className="hidden lg:flex items-center justify-center flex-1"
            style={{ 
              gap: '24px',
              justifyContent: navJustifyContent,
              flex: logoImages.length > 0 ? 1 : 0,
              flexWrap: 'nowrap',
              order: navOrder,
              display: isMobile ? 'none' : undefined, // 强制在移动端隐藏
            }}
          >
            {navItems.map((item: string, index: number) => {
              const isActive = index === activeMenuIndex;
              const menuPageRange = getMenuItemPageRange(index);
              
              const handleClick = (e: React.MouseEvent) => {
                e.preventDefault();
                e.stopPropagation();
                
                // 优先使用页面范围（跳转到范围的第一个页面）
                if (menuPageRange) {
                  if (menuPageRange.start >= 0 && menuPageRange.start < pages.length) {
                    setCurrentPageIndex(menuPageRange.start);
                  }
                  return;
                }
                
                // 兼容旧格式
                const linkedPageIndex = pageLinks[index] !== undefined ? parseInt(String(pageLinks[index])) : -1;
                if (!isNaN(linkedPageIndex) && linkedPageIndex >= 0 && linkedPageIndex < pages.length) {
                  setCurrentPageIndex(linkedPageIndex);
                }
              };
              
              return (
                <a
                  key={index}
                  href="#"
                  onClick={handleClick}
                  className="no-underline hover:opacity-80"
                  style={getActiveStyle(isActive)}
                >
                  {item || ''}
                  {/* 下划线样式 */}
                  {(activeStyleType === 'underline' || activeStyleType === 'both') && isActive && (
                    <span
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: activeUnderlineHeight,
                        backgroundColor: activeUnderlineColor,
                      }}
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* 移动端汉堡菜单按钮容器 - 参考 Navigation.tsx 的实现 */}
          <div 
            className="flex items-center gap-3" 
            style={{ 
              order: navOrder,
              display: isMobile ? 'flex' : 'none', // 强制在移动端显示
            }}
          >
            <button
              onClick={handleMobileMenuToggle}
              className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
              style={{
                color: textColor,
                display: isMobile ? 'flex' : 'none', // 双重保险
              }}
              aria-label="Toggle navigation"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* 移动端下拉菜单 - 放在导航栏容器内，确保定位正确 */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden absolute top-full left-0 right-0 mt-2 bg-white/95 backdrop-blur-xl border border-gray-200/50 shadow-xl rounded-2xl overflow-hidden"
              style={{
                zIndex: navZIndex + 1,
                marginLeft: isFloating ? (isMobile ? '12px' : 'auto') : '12px',
                marginRight: isFloating ? (isMobile ? '12px' : 'auto') : '12px',
                maxWidth: isFloating ? (isMobile ? 'calc(100% - 24px)' : '1200px') : 'calc(100% - 24px)',
              }}
            >
              <div className="p-3 space-y-1">
                {navItems.map((item: string, index: number) => {
                  const isActive = index === activeMenuIndex;
                  const menuPageRange = getMenuItemPageRange(index);
                  
                  const handleClick = (e: React.MouseEvent) => {
                    e.preventDefault();
                    
                    // 优先使用页面范围（跳转到范围的第一个页面）
                    if (menuPageRange) {
                      if (menuPageRange.start >= 0 && menuPageRange.start < pages.length) {
                        setCurrentPageIndex(menuPageRange.start);
                      }
                    } else {
                      // 兼容旧格式
                      const linkedPageIndex = pageLinks[index] !== undefined ? parseInt(String(pageLinks[index])) : -1;
                      if (!isNaN(linkedPageIndex) && linkedPageIndex >= 0 && linkedPageIndex < pages.length) {
                        setCurrentPageIndex(linkedPageIndex);
                      }
                    }
                    
                    handleMobileMenuClose();
                  };
                  
                  return (
                    <button
                      key={index}
                      onClick={handleClick}
                      className={`w-full text-left px-3 py-2 rounded-xl transition-colors text-sm ${
                        isActive 
                          ? 'bg-gray-100 text-black font-semibold' 
                          : 'text-black hover:bg-gray-50'
                      }`}
                      style={{
                        color: isActive ? '#000000' : '#000000', // 强制使用黑色
                        backgroundColor: isActive ? '#f3f4f6' : 'transparent',
                      }}
                    >
                      {item || ''}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    );
  };

  // 渲染背景 - 只渲染当前页面和相邻页面
  const renderBackground = (page: PageItem, pageIndex: number) => {
    const bgType = getBackgroundType(page);
    if (!page.background) return null;

    // 只渲染当前页面、前一页和后一页
    const pageDistance = Math.abs(pageIndex - currentPageIndex);
    const shouldRender = pageDistance <= 1; // 只渲染当前页和相邻页
    
    if (!shouldRender) {
      // 不渲染，但返回一个占位div保持布局
      return (
        <div style={{ 
          position: 'absolute', 
          top: 0, 
          left: 0, 
          width: '100%', 
          height: '100%',
          backgroundColor: page.background.color || 'transparent',
        }} />
      );
    }

    const carousel = page.background.carousel;
    const effect = carousel?.effect || 'fade';
    const isCurrentPage = pageIndex === currentPageIndex;
    // 当前页面立即加载，相邻页面延迟加载
    const shouldLoad = isCurrentPage || pageDistance === 1;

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
              <OptimizedVideo
                key={idx}
                src={videoUrlItem}
                autoPlay={carousel?.autoplay !== false && isActive}
                loop={carousel?.loop !== false}
                muted={carousel?.muted !== false}
                playsInline
                preload={carousel?.preload || 'none'}
                isActive={isActive}
                shouldPreload={idx === mediaIndex || idx === (mediaIndex + 1) % validVideos.length}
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
                onError={(e) => {
                  const target = e.target as HTMLVideoElement;
                  target.style.display = 'none';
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
              <OptimizedImage
                key={idx}
                src={imageUrl}
                alt={image.alt || '背景图片'}
                loading={idx === mediaIndex || idx === (mediaIndex + 1) % validImages.length ? 'eager' : 'lazy'}
                placeholder={idx === mediaIndex}
                priority={idx === mediaIndex ? ImagePriority.HIGH : idx === (mediaIndex + 1) % validImages.length ? ImagePriority.MEDIUM : ImagePriority.LOW}
                isHero={true}
                isAboveFold={idx === mediaIndex}
                pageIndex={pageIndex}
                currentPageIndex={currentPageIndex}
                shouldLoad={shouldLoad}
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
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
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

  // 渲染文本内容（支持数字高亮和固定定位）
  const renderTextItem = (item: ContentItem, index: number, isFixedPosition: boolean = false) => {
    if (item.type !== 'text') return null;

    const text = item.text || '';
    const numberHighlight = item.numberHighlight;
    const hasPositionX = item.positionX !== undefined && item.positionX !== '';
    const hasPositionY = item.positionY !== undefined && item.positionY !== '';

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

    // 如果是固定定位，使用绝对定位相对于页面容器
    if (isFixedPosition && (hasPositionX || hasPositionY)) {
      const fixedStyle: React.CSSProperties = {
        ...baseStyle,
        position: 'absolute',
        zIndex: 15,
        // 移动端字体大小适配
        fontSize: isMobile 
          ? (item.style?.fontSize ? `clamp(12px, 3vw, ${item.style.fontSize})` : 'clamp(12px, 3vw, 1rem)')
          : item.style?.fontSize || '1rem',
      };

      // 计算 transform 值（仅在需要居中时使用）
      let transformX = '';
      let transformY = '';
      
      // 设置X轴位置（相对于屏幕宽度）
      if (hasPositionX) {
        fixedStyle.left = item.positionX;
        // 如果是50%，需要居中，添加translateX(-50%)
        if (item.positionX === '50%') {
          transformX = 'translateX(-50%)';
        }
      } else {
        // 如果没有设置X轴，默认居中
        fixedStyle.left = '50%';
        transformX = 'translateX(-50%)';
      }

      // 设置Y轴位置（相对于屏幕高度）
      if (hasPositionY) {
        fixedStyle.top = item.positionY;
        // 如果是50%，需要居中，添加translateY(-50%)
        if (item.positionY === '50%') {
          transformY = 'translateY(-50%)';
        }
      } else {
        // 如果没有设置Y轴，默认居中
        fixedStyle.top = '50%';
        transformY = 'translateY(-50%)';
      }

      // 合并 transform（仅在需要时设置）
      if (transformX && transformY) {
        fixedStyle.transform = 'translate(-50%, -50%)';
      } else if (transformX) {
        fixedStyle.transform = transformX;
      } else if (transformY) {
        fixedStyle.transform = transformY;
      }
      // 如果都不需要transform，则不设置transform属性

      return (
        <div
          key={index}
          style={fixedStyle}
          dangerouslySetInnerHTML={{ __html: processedText }}
        />
      );
    }

    // 普通定位（在内容容器内）
    return (
      <div
        key={index}
        style={{
          ...baseStyle,
          marginTop: item.style?.marginTop || '0',
          marginBottom: item.style?.marginBottom || '1rem',
          // 移动端字体大小适配
          fontSize: isMobile 
            ? (item.style?.fontSize ? `clamp(12px, 3vw, ${item.style.fontSize})` : 'clamp(12px, 3vw, 1rem)')
            : item.style?.fontSize || '1rem',
        }}
        dangerouslySetInnerHTML={{ __html: processedText }}
      />
    );
  };

  // 渲染图片内容
  const renderImageItem = (item: ContentItem, index: number, pageIndex?: number) => {
    if (item.type !== 'image' || !item.imageSrc) return null;

    const imageUrl = getImageUrl(item.imageSrc);
    const imageStyle = item.imageStyle || {};
    const isCurrentPage = pageIndex === currentPageIndex;
    const pageDistance = pageIndex !== undefined ? Math.abs(pageIndex - currentPageIndex) : 0;
    const shouldLoad = isCurrentPage || pageDistance === 1;

    // 使用配置的 objectFit，如果没有则默认使用 contain 确保文字不被裁剪
    const finalObjectFit = imageStyle.objectFit || 'contain';
    
    // PC端：优先使用JSON配置的maxWidth，如果没有则使用默认值
    // 移动端：使用100%确保响应式
    const maxWidth = isMobile 
      ? '100%'
      : (imageStyle.maxWidth !== undefined ? imageStyle.maxWidth : '90%');
    
    // PC端：优先使用JSON配置的maxHeight，如果没有则使用默认值
    // 移动端：使用100vh确保响应式
    const maxHeight = isMobile 
      ? '100vh' 
      : (imageStyle.maxHeight !== undefined ? imageStyle.maxHeight : '85vh');

    // PC端：优先使用JSON配置的width，如果没有则使用auto
    // 移动端：强制使用auto，让maxWidth控制实际宽度
    const imageWidth = isMobile 
      ? 'auto'  // 移动端强制使用 auto，让 maxWidth 控制实际宽度
      : (imageStyle.width !== undefined ? imageStyle.width : 'auto');

    // PC端：优先使用JSON配置的height，如果没有则使用auto
    // 移动端：强制使用auto
    const imageHeight = isMobile 
      ? 'auto' 
      : (imageStyle.height !== undefined ? imageStyle.height : 'auto');

    return (
      <div
        key={index}
        style={{
          marginTop: imageStyle.marginTop || item.style?.marginTop || '0',
          marginBottom: imageStyle.marginBottom || item.style?.marginBottom || '1rem',
          marginLeft: 'auto',
          marginRight: 'auto',
          textAlign: 'center',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          padding: isMobile ? '0' : '0', // 移动端移除内边距，给图片更多空间
          boxSizing: 'border-box',
          // PC端确保图片容器能够正确居中
          ...(isMobile ? {
            minWidth: 0,
            overflow: 'visible',
          } : {
            // PC端确保容器不会限制图片的居中显示
            overflow: 'visible',
          }),
        }}
      >
        <OptimizedImage
          src={imageUrl}
          alt={item.imageAlt || '内容图片'}
          loading="lazy"
          placeholder={true}
          priority={ImagePriority.MEDIUM}
          pageIndex={pageIndex}
          currentPageIndex={currentPageIndex}
          shouldLoad={shouldLoad}
          style={{
            width: imageWidth,
            height: imageHeight,
            maxWidth: maxWidth,
            maxHeight: maxHeight,
            minWidth: '0', // 确保可以缩小
            minHeight: '0', // 确保可以缩小
            objectFit: finalObjectFit,
            objectPosition: 'center center',
            borderRadius: imageStyle.borderRadius || '0',
            display: 'block',
            margin: '0 auto', // 确保图片在容器中水平居中
            // 确保图片不会超出容器
            boxSizing: 'border-box',
            // PC端和移动端都确保图片能够正确居中
            ...(isMobile ? {
              flexShrink: 1,
              flexGrow: 0,
            } : {
              // PC端确保图片能够正确居中，不受flex布局影响
              flexShrink: 0,
              flexGrow: 0,
            }),
          }}
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
          }}
        />
      </div>
    );
  };

  // 渲染容器类型
  const renderContainerItem = (item: ContentItem, index: number) => {
    if (item.type !== 'container' || !item.items) return null;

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
        {item.items?.map((subItem, subIndex: number) => {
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
  const renderContent = (page: PageItem, pageIndex?: number) => {
    if (!page.content || !page.content.items) return { normalContent: null, fixedTextItems: [] };

    // 分离固定位置的文本项和普通内容项
    const fixedTextItems: Array<{ item: ContentItem; index: number }> = [];
    const normalItems: ContentItem[] = [];

    page.content.items.forEach((item, index) => {
      if (item.type === 'text' && ((item.positionX !== undefined && item.positionX !== '') || (item.positionY !== undefined && item.positionY !== ''))) {
        fixedTextItems.push({ item, index });
      } else {
        normalItems.push(item);
      }
    });

    const positionStyle: React.CSSProperties = {
      position: 'absolute',
      zIndex: 10,
      padding: page.content.padding || (isMobile ? '0.5rem' : '2rem'),  // 移动端减少 padding 到 0.5rem，给图片更多空间
      maxWidth: page.content.maxWidth || (isMobile ? '98%' : '1200px'),  // 移动端增加到 98%，PC端增加到 1200px，给图片更多空间
      width: '100%',
      textAlign: page.content.align || 'center',
      // 确保内容区域可以完整显示，不被裁剪
      maxHeight: '90vh',
      overflow: 'visible', // 不使用滚动条，让内容自然显示
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
    };

    switch (page.content.position) {
      case 'top':
        positionStyle.top = 0;
        positionStyle.left = '50%';
        positionStyle.transform = 'translateX(-50%)';
        positionStyle.justifyContent = 'flex-start';
        break;
      case 'bottom':
        positionStyle.bottom = 0;
        positionStyle.left = '50%';
        positionStyle.transform = 'translateX(-50%)';
        positionStyle.justifyContent = 'flex-end';
        break;
      case 'left':
        positionStyle.left = 0;
        positionStyle.top = '50%';
        positionStyle.transform = 'translateY(-50%)';
        positionStyle.justifyContent = 'center';
        break;
      case 'right':
        positionStyle.right = 0;
        positionStyle.top = '50%';
        positionStyle.transform = 'translateY(-50%)';
        positionStyle.justifyContent = 'center';
        break;
      case 'center':
      default:
        positionStyle.top = '50%';
        positionStyle.left = '50%';
        positionStyle.transform = 'translate(-50%, -50%)';
        positionStyle.justifyContent = 'center';
    }

    const animationStyle: React.CSSProperties = {};
    if (page.content.animation === 'fadeIn') {
      animationStyle.opacity = 0;
      animationStyle.animation = 'fadeIn 1s ease-in-out forwards';
    } else if (page.content.animation === 'slideIn') {
      // 如果已经有 transform，需要合并
      const existingTransform = positionStyle.transform || '';
      animationStyle.transform = existingTransform ? `${existingTransform} translateY(20px)` : 'translateY(20px)';
      animationStyle.opacity = 0;
      animationStyle.animation = 'slideIn 1s ease-in-out forwards';
    }

    const normalContent = normalItems.length > 0 ? (
      <div style={{ ...positionStyle, ...animationStyle }}>
        {normalItems.map((item, index) => {
          if (item.type === 'text') {
            return renderTextItem(item, index, false);
          } else if (item.type === 'container') {
            return renderContainerItem(item, index);
          } else if (item.type === 'image') {
            return renderImageItem(item, index, pageIndex);
          }
          return null;
        })}
      </div>
    ) : null;

    return { normalContent, fixedTextItems };
  };

  // 渲染按钮
  const renderButton = (page: PageItem, pageIndex?: number) => {
    if (!page.button || !page.button.show) return null;
    const isCurrentPage = pageIndex === currentPageIndex;
    const pageDistance = pageIndex !== undefined ? Math.abs(pageIndex - currentPageIndex) : 0;
    const shouldLoad = isCurrentPage || pageDistance === 1;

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
      e.preventDefault();
      
      // 1. 处理链接跳转
      if (page.button?.action?.type === 'link' && page.button.action.link) {
        window.open(page.button.action.link, '_blank');
        return;
      }
      
      // 2. 处理页面跳转（goToPage）
      if (page.button?.action?.type === 'goToPage' && page.button.action.targetPageId) {
        const targetPageId = page.button.action.targetPageId;
        
        // 判断是跳转到独立页面还是组件内页面
        // 如果 targetPageId 是以 'page-' 开头的字符串，说明是独立页面ID，调用 switchPage
        if (targetPageId.startsWith('page-') && switchPage) {
          switchPage(targetPageId);
          return;
        }
        
        // 尝试将 targetPageId 解析为组件内页面索引
        const targetIndex = parseInt(targetPageId, 10);
        if (!isNaN(targetIndex) && targetIndex >= 0 && targetIndex < pages.length) {
          setCurrentPageIndex(targetIndex); // 保留：这是组件内页面切换（下一页功能）
        } else {
          // 如果不是数字索引，尝试在组件内 pages 中查找匹配的页面
          const pageIndex = pages.findIndex((p: any) => p.id === targetPageId);
          if (pageIndex !== -1) {
            setCurrentPageIndex(pageIndex); // 保留：这是组件内页面切换（下一页功能）
          } else {
            // 最后尝试调用 switchPage 跳转到独立页面
            if (switchPage) {
              switchPage(targetPageId);
            }
          }
        }
        return;
      }
      
      // 3. 处理返回上一级（goBack）
      if (page.button?.action?.type === 'goBack') {
        // 优先使用传入的 goBack 回调
        if (goBack) {
          goBack();
        } else {
          // 否则使用浏览器历史返回
          window.history.back();
        }
        return;
      }
      
      // 4. 处理自定义处理函数
      if (page.button?.action?.type === 'custom' && page.button.action.handler) {
        try {
          // eslint-disable-next-line no-eval
          eval(page.button.action.handler);
        } catch (error) {
          // 执行自定义处理函数失败
        }
        return;
      }
      
      // 5. 处理 click 类型（默认跳转到报名表单页面）
      if (page.button?.action?.type === 'click' || !page.button?.action?.type) {
        // 优先使用传入的 enterpriseId prop
        let finalEnterpriseId: number | null = enterpriseId || null;
        
        // 如果 prop 中没有，尝试从其他来源获取
        if (!finalEnterpriseId) {
          const urlParams = new URLSearchParams(window.location.search);
          const enterpriseIdFromUrl = urlParams.get('enterpriseId');
          if (enterpriseIdFromUrl) {
            finalEnterpriseId = parseInt(enterpriseIdFromUrl, 10);
          }
        }
        
        if (!finalEnterpriseId) {
          const windowEnterpriseId = (window as any).__ENTERPRISE_ID__;
          if (windowEnterpriseId) {
            finalEnterpriseId = windowEnterpriseId;
          }
        }
        
        if (!finalEnterpriseId) {
          const storedEnterpriseId = localStorage.getItem('currentEnterpriseId');
          if (storedEnterpriseId) {
            finalEnterpriseId = parseInt(storedEnterpriseId, 10);
          }
        }
        
        if (finalEnterpriseId) {
          storeRegistrationParams(finalEnterpriseId, 'system');
          const targetUrl = '/registration-form';
          window.location.href = targetUrl;
        } else {
          const targetUrl = `/registration-form?configType=system`;
          window.location.href = targetUrl;
        }
      }
    };

    // 保存基础 transform（用于动画）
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
        <OptimizedImage
          src={getImageUrl(page.button.imageSrc!)}
          alt={page.button.text || '按钮'}
          loading="eager"
          placeholder={false}
          priority={ImagePriority.HIGH}
          pageIndex={pageIndex}
          currentPageIndex={currentPageIndex}
          shouldLoad={shouldLoad}
          onClick={handleButtonClick}
          onMouseEnter={(e) => {
            const target = e.currentTarget;
            if (page.button?.hover?.opacity !== undefined) {
              target.style.opacity = String(page.button.hover.opacity);
            }
            if (page.button?.animation === 'scale' || page.button?.hover?.transform) {
              const hoverTransform = page.button?.hover?.transform || 'scale(1.05)';
              if (baseTransform.includes('translate')) {
                target.style.transform = baseTransform + ' ' + hoverTransform;
              } else {
                target.style.transform = hoverTransform;
              }
            }
          }}
          onMouseLeave={(e) => {
            const target = e.currentTarget;
            target.style.opacity = '1';
            target.style.transform = baseTransform;
          }}
          style={{ ...imageStyle, ...animationStyle, cursor: 'pointer' }}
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

  if (pages.length === 0) {
    return (
      <div className="text-center text-gray-500 py-10 mb-4">
        暂无全屏页面内容
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      style={{
        position: 'relative',
        width: '100%',
        height: '100vh',
        overflow: 'hidden',
        marginBottom: '1rem',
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
      
      {/* 导航栏渲染 */}
      {renderNavigation()}
      
      {/* 页面容器 */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          paddingTop: navigation?.enabled ? (navigation.config?.props?.navHeight || 60) : 0,
          transform: switchAnimation === 'slide'
            ? `translateX(-${currentPageIndex * 100}%)`
            : undefined,
          display: 'flex',
          transition: switchAnimation === 'slide' ? 'transform 0.5s ease' : undefined,
        }}
      >
        {pages.map((page: any, index: number) => {
          const pageItem: PageItem = { ...page, index };
          return (
            <div
              key={index}
              onClick={(e) => handlePageClick(e, pageItem)}
              style={{
                position: 'absolute',
                top: 0,
                left: `${index * 100}%`,
                width: '100%',
                height: '100%',
                opacity: switchAnimation === 'fade' ? (index === currentPageIndex ? 1 : 0) : 1,
                transition: switchAnimation === 'fade' ? 'opacity 0.5s ease' : undefined,
              }}
            >
              {/* 背景 */}
              {renderBackground(pageItem, index)}
              
              {/* 遮罩 */}
              {pageItem.overlay?.show && (
                <div
                  style={{
                    position: pageItem.overlay.position || 'relative',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    backgroundColor: pageItem.overlay.color || 'rgba(0,0,0,0.5)',
                    opacity: pageItem.overlay.opacity || 0.5,
                    zIndex: 1,
                  }}
                />
              )}
              
              {/* 内容 - 只渲染当前页面和相邻页面 */}
              {(index === currentPageIndex || Math.abs(index - currentPageIndex) === 1) && (() => {
                const contentResult = renderContent(pageItem, index);
                return (
                  <>
                    {contentResult.normalContent}
                    {/* 固定位置的文本项 - 相对于页面容器定位 */}
                    {contentResult.fixedTextItems.map(({ item, index: itemIndex }) => 
                      renderTextItem(item, itemIndex, true)
                    )}
                    {renderButton(pageItem, index)}
                  </>
                );
              })()}
            </div>
          );
        })}
      </div>

      {/* 页面指示器 */}
      {pageIndicator?.show && (() => {
        const position = pageIndicator.position || 'right';
        const isVertical = position === 'left' || position === 'right';
        const isHorizontal = position === 'top' || position === 'bottom';
        
        const indicatorStyle: React.CSSProperties & Record<string, string | number> = {
          position: 'absolute',
          display: 'flex',
          gap: pageIndicator.spacing || '12px',
          zIndex: 20,
        };

        // 根据位置设置样式
        if (isVertical) {
          // 左侧或右侧：垂直排列，垂直居中
          indicatorStyle[position] = '20px';
          indicatorStyle.top = '50%';
          indicatorStyle.transform = 'translateY(-50%)';
          indicatorStyle.flexDirection = 'column';
        } else if (isHorizontal) {
          // 顶部或底部：水平排列，水平居中
          indicatorStyle[position] = '20px';
          indicatorStyle.left = '50%';
          indicatorStyle.transform = 'translateX(-50%)';
          indicatorStyle.flexDirection = 'row';
        }

        return (
          <div style={indicatorStyle}>
            {pages.map((_: any, index: number) => (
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

interface PageRendererProps {
  pageConfig: FullPageConfig;
  currentPageId?: string;
  previewBaseUrl?: string;
  filterByPageType?: 'official' | 'home' | 'both'; // 过滤页面类型：只渲染指定类型的页面
  enterpriseId?: number; // 企业ID，用于跳转到报名表单
}

/**
 * 页面渲染组件
 * 参考 previewRenderer.tsx 实现
 */
export function PageRenderer({ 
  pageConfig, 
  currentPageId,
  previewBaseUrl = 'https://doc.corporate-advisory.cn/',
  filterByPageType = 'official',
  enterpriseId
}: PageRendererProps) {
  // 过滤页面：只渲染指定类型的页面
  const filteredPages = pageConfig.pages.filter((page) => {
    if (!filterByPageType) return true;
    const pageTypes = page.pageTypes || [];
    if (filterByPageType === 'both') {
      return pageTypes.includes('official') || pageTypes.includes('home');
    }
    return pageTypes.includes(filterByPageType);
  });

  const [activePageId, setActivePageId] = useState<string>(
    currentPageId || filteredPages[0]?.id || ''
  );
  // 记录上一个页面ID，用于返回上一级功能
  const [previousActivePageId, setPreviousActivePageId] = useState<string | null>(null);
  // 导航栏选中状态：key 为导航栏组件 ID，value 为选中的索引
  const [navActiveIndices, setNavActiveIndices] = useState<Record<string, number>>({});
  // 移动端检测状态
  const [isMobile, setIsMobile] = useState(false);
  // 移动端菜单打开状态（每个导航栏组件独立管理）
  const [mobileMenuOpen, setMobileMenuOpen] = useState<Record<string, boolean>>({});

  // 移动端设备检测 - 与 Tailwind lg 断点（1024px）保持一致
  useEffect(() => {
    const checkDevice = () => {
      const userAgent = navigator.userAgent.toLowerCase();
      const isMobileDevice = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini|mobile/i.test(userAgent);
      // 使用 1024px 作为断点，与 Tailwind 的 lg 断点一致
      const isSmallScreen = window.innerWidth < 1024;
      const wasMobile = isMobile;
      setIsMobile(isMobileDevice || isSmallScreen);
      
      // 如果从移动端切换到PC端，关闭所有移动端菜单
      if (wasMobile && !(isMobileDevice || isSmallScreen)) {
        setMobileMenuOpen({});
        document.body.style.overflow = '';
      }
    };
    
    checkDevice();
    window.addEventListener('resize', checkDevice);
    return () => {
      window.removeEventListener('resize', checkDevice);
      // 组件卸载时恢复滚动
      document.body.style.overflow = '';
    };
  }, [isMobile]);
  
  // 监听移动端菜单打开状态，窗口大小变化时关闭菜单
  useEffect(() => {
    const hasOpenMenu = Object.values(mobileMenuOpen).some(open => open);
    if (!hasOpenMenu) {
      return;
    }
    
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen({});
        document.body.style.overflow = '';
      }
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [mobileMenuOpen]);

  // 当 currentPageId 变化时更新活动页面
  useEffect(() => {
    if (currentPageId) {
      setActivePageId(currentPageId);
    }
  }, [currentPageId]);

  // 当活动页面变化时，更新导航栏选中状态
  useEffect(() => {
    if (pageConfig.globalNavigation) {
      const navConfig = pageConfig.globalNavigation;
      const pageLinks = navConfig.props?.pageLinks || [];
      const pageRanges: Array<{ start: number; end: number }> = navConfig.props?.pageRanges || [];
      
      // 获取当前页面在过滤后页面列表中的索引
      const currentPageIndex = filteredPages.findIndex(p => p.id === activePageId);
      
      // 优先使用页面范围配置（新格式：一对多）
      if (Array.isArray(pageRanges) && pageRanges.length > 0) {
        for (let i = 0; i < pageRanges.length; i++) {
          const range = pageRanges[i];
          if (range && currentPageIndex >= range.start && currentPageIndex <= range.end) {
            setNavActiveIndices(prev => ({
              ...prev,
              [navConfig.id]: i
            }));
            return;
          }
        }
      }
      
      // 兼容旧格式：pageLinks（一对一）
      const activeIndex = pageLinks.findIndex((pageId: string) => pageId === activePageId);
      if (activeIndex !== -1) {
        setNavActiveIndices(prev => ({
          ...prev,
          [navConfig.id]: activeIndex
        }));
      }
    }
  }, [activePageId, pageConfig.globalNavigation, filteredPages]);

  // 查找当前页面（从过滤后的页面中查找）
  const currentPage = filteredPages.find((p) => p.id === activePageId) || filteredPages[0];

  // 页面切换函数
  const switchPage = (pageId: string) => {
    // 记录当前页面作为上一个页面（用于返回上一级功能）
    setPreviousActivePageId(activePageId);
    setActivePageId(pageId);
  };

  // 返回上一级页面
  const goBack = () => {
    if (previousActivePageId) {
      // 如果有上一个页面记录，返回到上一个页面
      setActivePageId(previousActivePageId);
      setPreviousActivePageId(null); // 清除记录，防止循环
    } else {
      // 否则使用浏览器历史返回
      window.history.back();
    }
  };

  // 构建图片URL（参考 CustomPageRenderer.tsx 的实现）
  const getImageUrl = (src: string): string => {
    if (!src) return '';
    if (src.startsWith('http://') || src.startsWith('https://')) {
      return src;
    }
    if (src.startsWith('data:')) {
      return src; // 允许 base64
    }
    const normalizedBaseUrl = previewBaseUrl.endsWith('/') 
      ? previewBaseUrl.slice(0, -1) 
      : previewBaseUrl;
    const normalizedPath = src.startsWith('/') ? src : `/${src}`;
    return `${normalizedBaseUrl}${normalizedPath}`;
  };

  // 渲染组件
  const renderComponent = (config: ComponentConfig): React.ReactNode => {
    const { type, props, id } = config;
    const definition = componentDefinitions.find((def) => def.type === type);
    const defaultProps = (definition?.defaultProps || {}) as Record<string, any>;
    const componentProps = props || {};

    switch (type) {
      case 'navigation': {
        const navItems = componentProps.items !== undefined ? componentProps.items : (defaultProps.items || []);
        const navAlign = componentProps.navAlign || defaultProps.navAlign || 'center';
        const activeColor = componentProps.activeColor || defaultProps.activeColor || '#1890ff';
        const activeBackgroundColor = componentProps.activeBackgroundColor || defaultProps.activeBackgroundColor || '#e6f7ff';
        const activeStyleType = componentProps.activeStyleType || defaultProps.activeStyleType || 'background';
        const activeUnderlineColor = componentProps.activeUnderlineColor || defaultProps.activeUnderlineColor || '#1890ff';
        const activeUnderlineHeight = componentProps.activeUnderlineHeight || defaultProps.activeUnderlineHeight || '2px';
        const textColor = componentProps.textColor || defaultProps.textColor || '#333333';
        const pageLinks = componentProps.pageLinks || [];
        const pageRanges: Array<{ start: number; end: number }> = componentProps.pageRanges || [];
        const logoImages = componentProps.logoImages || defaultProps.logoImages || [];
        const logoPosition = componentProps.logoPosition || defaultProps.logoPosition || 'left';
        const navPosition = componentProps.position || defaultProps.position || 'static';
        const navBackgroundColor = componentProps.backgroundColor || defaultProps.backgroundColor || 'transparent';
        const navBackgroundOpacity = componentProps.backgroundOpacity !== undefined ? componentProps.backgroundOpacity : (defaultProps.backgroundOpacity !== undefined ? defaultProps.backgroundOpacity : 1);
        const navZIndex = componentProps.zIndex || defaultProps.zIndex || 1000;

        // 获取当前页面在过滤后页面列表中的索引
        const currentPageIndex = filteredPages.findIndex(p => p.id === activePageId);
        
        // 根据当前页面索引和页面范围确定活动菜单项索引
        const getActiveMenuIndex = (): number => {
          // 优先使用页面范围配置（新格式：一对多）
          if (Array.isArray(pageRanges) && pageRanges.length > 0) {
            for (let i = 0; i < pageRanges.length; i++) {
              const range = pageRanges[i];
              if (range && currentPageIndex >= range.start && currentPageIndex <= range.end) {
                return i;
              }
            }
          }
          
          // 兼容旧格式：pageLinks（一对一，通过页面ID匹配）
          if (Array.isArray(pageLinks) && pageLinks.length > 0) {
            const index = pageLinks.findIndex((pageId: string) => pageId === activePageId);
            if (index >= 0) {
              return index;
            }
          }
          
          // 使用状态中存储的 activeIndex
          if (navActiveIndices[id] !== undefined) {
            return navActiveIndices[id];
          }
          
          // 使用 props 中的 activeIndex，最后默认为 0
          return componentProps.activeIndex !== undefined ? componentProps.activeIndex : 0;
        };
        
        const activeMenuIndex = getActiveMenuIndex();
        
        // 获取菜单项对应的页面范围
        const getMenuItemPageRange = (menuIndex: number): { start: number; end: number } | null => {
          if (Array.isArray(pageRanges) && pageRanges[menuIndex]) {
            return pageRanges[menuIndex];
          }
          return null;
        };
        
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
          if (!navBackgroundColor || navBackgroundColor === 'transparent') {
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
        const isVerticalLayout = logoPosition === 'center' && logoImages.length > 0;

        // Logo点击处理
        const handleLogoClick = () => {
          // 可以添加logo点击后的行为，比如跳转到首页
          if (pageLinks.length > 0 && pageLinks[0]) {
            switchPage(pageLinks[0]);
          }
        };

        // 移动端菜单状态管理
        const isMobileMenuOpenForThisNav = mobileMenuOpen[id] || false;
        const handleMobileMenuToggle = () => {
          const willOpen = !mobileMenuOpen[id];
          setMobileMenuOpen(prev => ({
            ...prev,
            [id]: willOpen
          }));
          // 菜单打开时禁止背景滚动
          if (willOpen) {
            document.body.style.overflow = 'hidden';
          } else {
            document.body.style.overflow = '';
          }
        };
        const handleMobileMenuClose = () => {
          setMobileMenuOpen(prev => ({
            ...prev,
            [id]: false
          }));
          // 恢复背景滚动
          document.body.style.overflow = '';
        };

        // 导航栏容器样式 - 移动端适配
        const navContainerStyle: React.CSSProperties = {
          position: navPosition as any,
          ...(isFloating ? {
            top: 0,
            left: 0,
            right: 0,
            width: '100%',
            zIndex: navZIndex,
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          } : {
            padding: isMobile ? '12px 16px' : '16px',
          }),
          backgroundColor: getNavBackgroundColorWithOpacity(),
        };

        // 导航栏内部容器样式 - 移动端适配
        const navInnerStyle: React.CSSProperties = {
          display: 'flex',
          flexDirection: isVerticalLayout ? 'column' : 'row',
          alignItems: isVerticalLayout ? 'center' : 'center',
          justifyContent: logoPosition === 'center' ? 'center' : 'space-between',
          width: '100%',
          maxWidth: isFloating ? (isMobile ? '100%' : '1200px') : '100%',
          margin: isFloating ? '0 auto' : '0',
          padding: isFloating ? (isMobile ? '0 16px' : '0 24px') : '0',
          gap: isVerticalLayout ? '16px' : (isMobile ? '12px' : '0'),
          minHeight: isMobile ? '48px' : 'auto',
        };

        // 获取活动项样式 - 移动端适配
        const getActiveStyle = (isActive: boolean): React.CSSProperties => {
          const styles: React.CSSProperties = {
            textDecoration: 'none',
            fontSize: isMobile ? '14px' : '16px',
            padding: isMobile ? '8px 12px' : '8px 16px',
            borderRadius: isFloating ? '999px' : '4px',
            transition: 'all 0.3s',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            display: 'inline-block',
            position: 'relative',
            color: isActive ? activeColor : textColor,
          };

          // 背景样式
          if (activeStyleType === 'background' || activeStyleType === 'both') {
            styles.backgroundColor = isActive ? activeBackgroundColor : 'transparent';
          }

          return styles;
        };

        return (
          <>
          <nav style={navContainerStyle} className="relative">
            <div style={navInnerStyle}>
              {/* Logo 区域 - 移动端适配 */}
              {logoImages.length > 0 && (
                <div
                  onClick={handleLogoClick}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: isMobile ? '0.5rem' : '1rem',
                    cursor: 'pointer',
                    padding: isFloating ? (isMobile ? '8px 0' : '12px 0') : '0.5rem 0',
                    flexShrink: 0,
                    order: logoOrder,
                    justifyContent: logoPosition === 'center' ? 'center' : 'flex-start',
                  }}
                >
                  {logoImages.map((logo: string, index: number) => {
                    const logoUrl = getImageUrl(String(logo));
                    if (!logoUrl) return null;
                    return (
                      <img
                        key={index}
                        src={logoUrl}
                        alt={`Logo ${index + 1}`}
                        style={{
                          height: isMobile 
                            ? (isFloating ? (index === 0 ? '36px' : '28px') : (index === 0 ? '48px' : '36px'))
                            : (isFloating ? (index === 0 ? '50px' : '40px') : (index === 0 ? '60px' : '45px')),
                          width: 'auto',
                          maxWidth: isMobile 
                            ? (index === 0 ? '150px' : '120px')
                            : (index === 0 ? '200px' : '150px'),
                          objectFit: 'contain',
                        }}
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                        }}
                      />
                    );
                  })}
                </div>
              )}

              {/* PC端导航菜单 - 使用 Tailwind 类控制显示 */}
              <nav 
                className="hidden lg:flex items-center justify-center flex-1"
                style={{ 
                  gap: '24px',
                  justifyContent: navJustifyContent,
                  flex: logoImages.length > 0 ? 1 : 0,
                  flexWrap: 'nowrap',
                  order: navOrder,
                  display: isMobile ? 'none' : undefined, // 强制在移动端隐藏
                }}
              >
                {navItems.map((item: string, index: number) => {
                  const isActive = index === activeMenuIndex;
                  const menuPageRange = getMenuItemPageRange(index);
                  const linkedPageId = pageLinks[index] || '';
                  
                  const handleClick = (e: React.MouseEvent) => {
                    e.preventDefault();
                    // 更新导航栏选中状态
                    setNavActiveIndices(prev => ({
                      ...prev,
                      [id]: index
                    }));
                    
                    // 优先使用页面范围（跳转到范围的第一个页面）
                    if (menuPageRange) {
                      const targetPageIndex = menuPageRange.start;
                      if (targetPageIndex >= 0 && targetPageIndex < filteredPages.length) {
                        const targetPage = filteredPages[targetPageIndex];
                        switchPage(targetPage.id);
                      }
                      return;
                    }
                    
                    // 兼容旧格式：如果有关联页面，切换页面
                    if (linkedPageId) {
                      switchPage(linkedPageId);
                    }
                  };
                  
                  return (
                    <a
                      key={index}
                      href="#"
                      onClick={handleClick}
                      className="no-underline hover:opacity-80"
                      style={getActiveStyle(isActive)}
                    >
                      {item || ''}
                      {/* 下划线样式 */}
                      {(activeStyleType === 'underline' || activeStyleType === 'both') && isActive && (
                        <span
                          style={{
                            position: 'absolute',
                            bottom: 0,
                            left: 0,
                            right: 0,
                            height: activeUnderlineHeight,
                            backgroundColor: activeUnderlineColor,
                          }}
                        />
                      )}
                    </a>
                  );
                })}
              </nav>

              {/* 移动端汉堡菜单按钮容器 - 参考 Navigation.tsx 的实现 */}
              <div 
                className="flex items-center gap-3" 
                style={{ 
                  order: navOrder,
                  display: isMobile ? 'flex' : 'none', // 强制在移动端显示
                }}
              >
                <button
                  onClick={handleMobileMenuToggle}
                  className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                  style={{
                    color: textColor,
                    display: isMobile ? 'flex' : 'none', // 双重保险
                  }}
                  aria-label="Toggle navigation"
                >
                  {isMobileMenuOpenForThisNav ? (
                    <X className="w-6 h-6" />
                  ) : (
                    <Menu className="w-6 h-6" />
                  )}
                </button>
              </div>
            </div>
          </nav>

          {/* 移动端下拉菜单 - 参考 Navigation.tsx 的实现 */}
          <AnimatePresence>
            {isMobileMenuOpenForThisNav && (
              <motion.div
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="lg:hidden mt-2 w-full bg-white/95 backdrop-blur-xl border border-gray-200/50 shadow-xl rounded-2xl overflow-hidden"
                style={{
                  zIndex: navZIndex + 1,
                  position: 'relative',
                }}
              >
                <div className="p-3 space-y-1">
                  {navItems.map((item: string, index: number) => {
                    const isActive = index === activeMenuIndex;
                    const menuPageRange = getMenuItemPageRange(index);
                    const linkedPageId = pageLinks[index] || '';
                    
                    const handleClick = (e: React.MouseEvent) => {
                      e.preventDefault();
                      setNavActiveIndices(prev => ({
                        ...prev,
                        [id]: index
                      }));
                      
                      if (menuPageRange) {
                        const targetPageIndex = menuPageRange.start;
                        if (targetPageIndex >= 0 && targetPageIndex < filteredPages.length) {
                          const targetPage = filteredPages[targetPageIndex];
                          switchPage(targetPage.id);
                        }
                      } else if (linkedPageId) {
                        switchPage(linkedPageId);
                      }
                      
                      handleMobileMenuClose();
                    };
                    
                    return (
                      <button
                        key={index}
                        onClick={handleClick}
                        className={`w-full text-left px-3 py-2 rounded-xl transition-colors text-sm ${
                          isActive 
                            ? 'bg-gray-100 text-black font-semibold' 
                            : 'text-black hover:bg-gray-50'
                        }`}
                        style={{
                          color: '#000000', // 强制使用黑色
                          backgroundColor: isActive ? '#f3f4f6' : 'transparent',
                        }}
                      >
                        {item || ''}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          </>
        );
      }

      case 'slideshow': {
        const slideshowImages = componentProps.images || defaultProps.images || [];
        const slideshowMediaTypes = componentProps.mediaTypes || [];
        const slideshowAutoplay = componentProps.autoplay !== undefined ? componentProps.autoplay : (defaultProps.autoplay || 0);
        const slideshowLinkToPageId = componentProps.linkToPageId || '';
        const slideshowOverlayText = componentProps.overlayText || '';
        const slideshowOverlayTextColor = componentProps.overlayTextColor || '#ffffff';
        const slideshowOverlayTextSize = componentProps.overlayTextSize || '24px';
        const slideshowOverlayTextPosition = componentProps.overlayTextPosition || 'center';

        // 幻灯片组件状态
        const SlideshowComponent: React.FC = () => {
          const [currentIndex, setCurrentIndex] = useState(0);
          const [isHovered, setIsHovered] = useState(false);

          // 当图片数组变化时，确保索引有效
          useEffect(() => {
            if (slideshowImages.length > 0 && currentIndex >= slideshowImages.length) {
              setCurrentIndex(0);
            }
          }, [slideshowImages.length, currentIndex]);

          // 自动播放功能
          useEffect(() => {
            if (slideshowImages.length <= 1) return;
            
            // 支持数字类型（秒数）或布尔值 false
            const autoplayValue = typeof slideshowAutoplay === 'number' ? slideshowAutoplay : slideshowAutoplay === true ? 3 : 0;
            const autoplayInterval = autoplayValue > 0 ? autoplayValue * 1000 : null;
            
            // 只有在有自动播放间隔且未悬停时才启动
            if (autoplayInterval && !isHovered) {
              const timer = setInterval(() => {
                setCurrentIndex((prev) => {
                  const next = (prev + 1) % slideshowImages.length;
                  return next;
                });
              }, autoplayInterval);
              
              return () => {
                clearInterval(timer);
              };
            }
            
            return undefined;
          }, [slideshowAutoplay, slideshowImages.length, isHovered]);

          // 确保 currentIndex 不超出数组范围
          const safeIndex = slideshowImages.length > 0 ? Math.min(currentIndex, slideshowImages.length - 1) : 0;
          const currentMedia = slideshowImages.length > 0 ? slideshowImages[safeIndex] : null;
          const currentMediaUrl = currentMedia && typeof currentMedia === 'string' ? getImageUrl(currentMedia) : '';
          const currentMediaType = Array.isArray(slideshowMediaTypes) && slideshowMediaTypes[safeIndex] 
            ? slideshowMediaTypes[safeIndex] 
            : (currentMedia && typeof currentMedia === 'string' && currentMedia.startsWith('data:video') ? 'video' : 'image');
          const isVideo = currentMediaType === 'video' || (currentMedia && typeof currentMedia === 'string' && currentMedia.startsWith('data:video'));
          const hasMedia = !!currentMediaUrl;

          const handlePrevious = (e: React.MouseEvent) => {
            e.stopPropagation();
            if (slideshowImages.length > 0) {
              setCurrentIndex((prev) => (prev - 1 + slideshowImages.length) % slideshowImages.length);
            }
          };

          const handleNext = (e: React.MouseEvent) => {
            e.stopPropagation();
            if (slideshowImages.length > 0) {
              setCurrentIndex((prev) => (prev + 1) % slideshowImages.length);
            }
          };

          const handleMouseEnter = () => {
            setIsHovered(true);
          };

          const handleMouseLeave = () => {
            setIsHovered(false);
          };

          // 文字覆盖位置样式 - 移动端适配
          const getOverlayTextStyle = (): React.CSSProperties => {
            const baseFontSize = parseInt(slideshowOverlayTextSize) || 24;
            const responsiveFontSize = isMobile 
              ? `clamp(16px, 4vw, ${baseFontSize}px)`
              : slideshowOverlayTextSize;
            
            const baseStyle: React.CSSProperties = {
              position: 'absolute',
              left: 0,
              right: 0,
              color: slideshowOverlayTextColor,
              fontSize: responsiveFontSize,
              fontWeight: 'bold',
              textAlign: 'center',
              padding: isMobile ? '12px' : '16px',
              textShadow: '2px 2px 4px rgba(0, 0, 0, 0.5)',
              zIndex: 20,
              pointerEvents: 'none',
              whiteSpace: 'pre-wrap',
              wordWrap: 'break-word',
              overflowWrap: 'break-word',
            };

            switch (slideshowOverlayTextPosition) {
              case 'top':
                return { ...baseStyle, top: 0, bottom: 'auto' };
              case 'bottom':
                return { ...baseStyle, top: 'auto', bottom: 0 };
              case 'center':
              default:
                return { ...baseStyle, top: '50%', transform: 'translateY(-50%)' };
            }
          };

          const handleContainerClick = () => {
            if (slideshowLinkToPageId) {
              switchPage(slideshowLinkToPageId);
            }
          };

          if (!hasMedia && !currentMedia) {
            return (
              <div className="bg-gray-100 flex items-center justify-center rounded p-4 mb-4">
                点击添加图片或视频
              </div>
            );
          }

          if (!hasMedia && currentMedia) {
            return (
              <div className="bg-gray-100 flex items-center justify-center rounded p-4 mb-4">
                {currentMedia}
              </div>
            );
          }

          return (
            <div
              onClick={handleContainerClick}
              style={{
                position: 'relative',
                borderRadius: '4px',
                overflow: 'hidden',
                backgroundColor: '#f0f0f0',
                cursor: slideshowLinkToPageId ? 'pointer' : 'default',
                marginBottom: '1rem',
              }}
            >
              <div
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '18px',
                  color: '#999',
                  overflow: 'hidden',
                  position: 'relative',
                }}
              >
                {isVideo ? (
                  <OptimizedVideo
                    src={currentMediaUrl}
                    style={{ width: '100%', height: 'auto', display: 'block' }}
                    autoPlay={false}
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    isActive={true}
                    shouldPreload={true}
                    onError={(e) => {
                      const target = e.target as HTMLVideoElement;
                      target.style.display = 'none';
                    }}
                  />
                ) : (
                  <OptimizedImage
                    src={currentMediaUrl}
                    alt={`幻灯片 ${safeIndex + 1}`}
                    style={{ width: '100%', height: 'auto', display: 'block' }}
                    loading="eager"
                    placeholder={true}
                    priority={ImagePriority.HIGH}
                    isHero={true}
                    isAboveFold={true}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                )}
                {slideshowOverlayText && (
                  <div style={getOverlayTextStyle()}>
                    {slideshowOverlayText.split('\n').map((line: string, index: number, array: string[]) => (
                      <React.Fragment key={index}>
                        {line}
                        {index < array.length - 1 && <br />}
                      </React.Fragment>
                    ))}
                  </div>
                )}
                
                {/* 左右切换箭头 - 移动端隐藏 */}
                {slideshowImages.length > 1 && isHovered && !isMobile && (
                  <>
                    <button
                      onClick={handlePrevious}
                      style={{
                        position: 'absolute',
                        left: '16px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        backgroundColor: 'rgba(0, 0, 0, 0.5)',
                        color: '#fff',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '20px',
                        transition: 'background-color 0.3s',
                        zIndex: 10,
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
                      }}
                    >
                      ‹
                    </button>
                    <button
                      onClick={handleNext}
                      style={{
                        position: 'absolute',
                        right: '16px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        backgroundColor: 'rgba(0, 0, 0, 0.5)',
                        color: '#fff',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '20px',
                        transition: 'background-color 0.3s',
                        zIndex: 10,
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
                      }}
                    >
                      ›
                    </button>
                  </>
                )}
              </div>
              {slideshowImages.length > 1 && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: isMobile ? '12px' : '16px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    display: 'flex',
                    gap: isMobile ? '6px' : '8px',
                    zIndex: 10,
                  }}
                >
                  {slideshowImages.map((_: any, index: number) => (
                    <button
                      key={index}
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentIndex(index);
                      }}
                      style={{
                        width: isMobile ? '10px' : '8px',
                        height: isMobile ? '10px' : '8px',
                        borderRadius: '50%',
                        border: 'none',
                        backgroundColor: safeIndex === index ? '#1890ff' : '#fff',
                        cursor: 'pointer',
                        transition: 'background-color 0.3s',
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        };

        return <SlideshowComponent />;
      }

      case 'image': {
        const imageSrc = componentProps.src || defaultProps.src || '';
        const imageAlt = componentProps.alt || defaultProps.alt || '图片';
        const imageUrl = imageSrc ? getImageUrl(imageSrc) : '';
        const imageLinkToPageId = componentProps.linkToPageId || '';

        if (!imageUrl) {
          return (
            <div className="h-48 bg-gray-100 flex items-center justify-center text-gray-500 mb-4">
              图片占位符
            </div>
          );
        }

        const content = (
          <OptimizedImage
            src={imageUrl}
            alt={imageAlt}
            className="block w-full h-auto mb-4"
            loading="lazy"
            placeholder={true}
            priority={ImagePriority.MEDIUM}
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
            }}
          />
        );

        if (imageLinkToPageId) {
          return (
            <div 
              className="relative inline-block w-full mb-4"
              onClick={() => switchPage(imageLinkToPageId)}
            >
              {content}
            </div>
          );
        }

        return content;
      }

      case 'text': {
        const textContent = componentProps.content !== undefined ? componentProps.content : (defaultProps.content || '');
        const textFontSize = componentProps.fontSize || defaultProps.fontSize || '16px';
        const textColor = componentProps.color || defaultProps.color || '#333';
        const textAlign = componentProps.textAlign || defaultProps.textAlign || 'left';
        const textFontWeight = componentProps.fontWeight || defaultProps.fontWeight || 'normal';
        const textFontFamily = componentProps.fontFamily || defaultProps.fontFamily || 'inherit';
        const textLinkToPageId = componentProps.linkToPageId || '';

        // 移动端字体大小适配
        const getResponsiveFontSize = () => {
          if (isMobile) {
            const baseSize = parseInt(textFontSize) || 16;
            return `clamp(14px, 4vw, ${baseSize}px)`;
          }
          return textFontSize;
        };

        const content = (
          <div
            className="mb-4 whitespace-pre-wrap break-words"
            style={{
              fontSize: getResponsiveFontSize(),
              color: textColor,
              textAlign: textAlign as any,
              fontWeight: textFontWeight,
              fontFamily: textFontFamily,
              padding: isMobile ? '0 8px' : '0',
              lineHeight: isMobile ? 1.6 : 1.5,
            }}
          >
            {String(textContent).split('\n').map((line, i) => (
              <span key={i}>
                {line}
                {i < String(textContent).split('\n').length - 1 && <br />}
              </span>
            ))}
          </div>
        );

        if (textLinkToPageId) {
          return (
            <div 
              className="relative inline-block w-full mb-4"
              onClick={() => switchPage(textLinkToPageId)}
            >
              {content}
            </div>
          );
        }

        return content;
      }

      case 'imageText': {
        const imageTextPosition = componentProps.imagePosition || defaultProps.imagePosition || 'left';
        const imageTextAlign = componentProps.imageTextAlign || defaultProps.imageTextAlign || 'left';
        const isVertical = imageTextPosition === 'top' || imageTextPosition === 'bottom';
        const isTop = imageTextPosition === 'top';
        const isLeft = imageTextPosition === 'left';
        const imageTextTitle = componentProps.title !== undefined ? componentProps.title : (defaultProps.title || '');
        const imageTextContent = componentProps.content !== undefined ? componentProps.content : (defaultProps.content || '');
        const titleFontSize = componentProps.titleFontSize || defaultProps.titleFontSize || '18px';
        const titleFontWeight = componentProps.titleFontWeight || defaultProps.titleFontWeight || 'bold';
        const titleColor = componentProps.titleColor || defaultProps.titleColor || '#333';
        const titleFontFamily = componentProps.titleFontFamily || defaultProps.titleFontFamily || 'inherit';
        const contentColor = componentProps.contentColor || defaultProps.contentColor || '#666';
        const contentFontSize = componentProps.contentFontSize || defaultProps.contentFontSize || '16px';
        const contentFontWeight = componentProps.contentFontWeight || defaultProps.contentFontWeight || 'normal';
        const contentFontFamily = componentProps.contentFontFamily || defaultProps.contentFontFamily || 'inherit';
        const imageTextSrc = componentProps.imageSrc || defaultProps.imageSrc || '';
        const imageTextLinkToPageId = componentProps.linkToPageId || '';

        // 移动端强制垂直布局
        const shouldUseVertical = isMobile || isVertical;

        // 移动端字体大小适配
        const getResponsiveTitleFontSize = () => {
          if (isMobile) {
            const baseSize = parseInt(titleFontSize) || 18;
            return `clamp(16px, 4vw, ${baseSize}px)`;
          }
          return titleFontSize;
        };

        const getResponsiveContentFontSize = () => {
          if (isMobile) {
            const baseSize = parseInt(contentFontSize) || 16;
            return `clamp(14px, 3.5vw, ${baseSize}px)`;
          }
          return contentFontSize;
        };

        const imageUrl = imageTextSrc ? getImageUrl(imageTextSrc) : '';
        
        const imageElement = imageUrl ? (
          <OptimizedImage
            src={imageUrl}
            alt=""
            className="w-full h-auto block"
            loading="lazy"
            placeholder={true}
            priority={ImagePriority.MEDIUM}
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
            }}
          />
        ) : (
          <div className="w-full bg-gray-100 flex-shrink-0 rounded flex items-center justify-center text-gray-500 p-4">
            <span className="text-sm">图片</span>
          </div>
        );

        const imageDiv = shouldUseVertical ? (
          <div className="w-full flex-shrink-0">{imageElement}</div>
        ) : (
          <div className={isMobile ? "w-full flex-shrink-0" : "w-48 flex-shrink-0"}>{imageElement}</div>
        );

        const textDiv = (
          <div className="flex-1" style={{ textAlign: imageTextAlign as any }}>
            <h3
              className="m-0 mb-2 break-words"
              style={{
                fontSize: getResponsiveTitleFontSize(),
                fontWeight: titleFontWeight,
                color: titleColor,
                fontFamily: titleFontFamily,
              }}
            >
              {imageTextTitle}
            </h3>
            <p
              className="m-0 break-words whitespace-pre-wrap"
              style={{
                color: contentColor,
                fontSize: getResponsiveContentFontSize(),
                fontWeight: contentFontWeight,
                fontFamily: contentFontFamily,
                lineHeight: isMobile ? 1.6 : 1.5,
              }}
            >
              {String(imageTextContent).split('\n').map((line, i) => (
                <span key={i}>
                  {line}
                  {i < String(imageTextContent).split('\n').length - 1 && <br />}
                </span>
              ))}
            </p>
          </div>
        );

        const content = shouldUseVertical ? (
          <div className={`flex flex-col gap-4 ${isTop ? '' : 'flex-col-reverse'}`}>
            {isTop ? (
              <>
                {imageDiv}
                {textDiv}
              </>
            ) : (
              <>
                {textDiv}
                {imageDiv}
              </>
            )}
          </div>
        ) : (
          <div 
            className={`flex gap-4 ${isLeft ? '' : 'flex-row-reverse'}`}
            style={{
              flexDirection: isMobile ? 'column' : undefined,
            }}
          >
            {imageDiv}
            {textDiv}
          </div>
        );

        if (imageTextLinkToPageId) {
          return (
            <div 
              className="relative inline-block w-full mb-4"
              onClick={() => switchPage(imageTextLinkToPageId)}
            >
              {content}
            </div>
          );
        }

        return <div className="mb-4">{content}</div>;
      }

      case 'album': {
        // 移动端单列显示
        const albumColumns = isMobile ? 1 : (componentProps.columns || defaultProps.columns || 2);
        const albumImages = componentProps.images || defaultProps.images || [];
        const albumLinkToPageId = componentProps.linkToPageId || '';

        const content = (
          <div 
            className="grid gap-4 mb-4"
            style={{ 
              gridTemplateColumns: `repeat(${albumColumns}, 1fr)`,
              gap: isMobile ? '12px' : '16px',
            }}
          >
            {albumImages.map((img: string, index: number) => {
              const imageUrl = img ? getImageUrl(String(img)) : '';
              if (imageUrl) {
                return (
                  <OptimizedImage
                    key={index}
                    src={imageUrl}
                    alt="相册图片"
                    className="w-full h-auto block rounded"
                    loading="lazy"
                    placeholder={true}
                    priority={ImagePriority.LOW}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                );
              }
              return (
                <div
                  key={index}
                  className="bg-gray-100 rounded flex items-center justify-center text-gray-500 p-4"
                >
                  {img || `图片 ${index + 1}`}
                </div>
              );
            })}
          </div>
        );

        if (albumLinkToPageId) {
          return (
            <div 
              className="relative inline-block w-full mb-4"
              onClick={() => switchPage(albumLinkToPageId)}
            >
              {content}
            </div>
          );
        }

        return content;
      }

      case 'fullscreenPage': {
        // 全屏页面组件渲染逻辑
        return <FullscreenPageComponent 
          config={config} 
          getImageUrl={getImageUrl}
          enterpriseId={enterpriseId}
          switchPage={switchPage}
          goBack={goBack}
        />;
      }

      case 'gridLayout': {
        // 移动端单列显示
        const gridColumns = isMobile ? 1 : (componentProps.columns || defaultProps.columns || 2);
        const gridRows = isMobile 
          ? Math.ceil((componentProps.columns || defaultProps.columns || 2) * (componentProps.rows || defaultProps.rows || 2))
          : (componentProps.rows || defaultProps.rows || 2);
        const gridGap = componentProps.gap || defaultProps.gap || '16px';
        const gridCells = componentProps.cells || [];
        const totalCells = gridColumns * gridRows;
        const gridAutoScroll = props.autoScroll || false;
        const gridCellWidth = props.cellWidth || '';
        const gridCellHeight = props.cellHeight || '';
        const gridRef = useRef<HTMLDivElement>(null);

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

        // 自动滚动逻辑
        useEffect(() => {
          if (!gridAutoScroll || !gridRef.current) return;

          const grid = gridRef.current;
          let scrollInterval: NodeJS.Timeout | null = null;

          const startAutoScroll = () => {
            if (scrollInterval) clearInterval(scrollInterval);

            setTimeout(() => {
              if (!grid) return;

              const originalWidth = grid.scrollWidth / 2;
              grid.scrollLeft = 0;

              const firstCell = grid.children[0];
              if (firstCell) {
                const cellWidth = firstCell.clientWidth;
                const gapValue = parseInt(gridGap) || 16;
                const scrollAmount = cellWidth + gapValue;

                scrollInterval = setInterval(() => {
                  if (!grid) return;

                  const currentScroll = grid.scrollLeft;
                  const nextScroll = currentScroll + scrollAmount;

                  if (nextScroll >= originalWidth) {
                    const overflow = nextScroll - originalWidth;
                    grid.scrollLeft = overflow;
                  } else {
                    grid.scrollLeft = nextScroll;
                  }
                }, 3000);
              }
            }, 100);
          };

          setTimeout(startAutoScroll, 100);

          const resizeObserver = new ResizeObserver(() => {
            setTimeout(startAutoScroll, 50);
          });

          resizeObserver.observe(grid);
          if (grid.parentElement) {
            resizeObserver.observe(grid.parentElement);
          }

          window.addEventListener('resize', () => {
            setTimeout(startAutoScroll, 50);
          });

          return () => {
            if (scrollInterval) clearInterval(scrollInterval);
            resizeObserver.disconnect();
          };
        }, [gridAutoScroll, gridGap]);

        const gridColumnTemplate = gridCellWidth 
          ? `repeat(${gridAutoScroll ? gridColumns * 2 : gridColumns}, ${gridCellWidth})`
          : (gridAutoScroll 
            ? `repeat(${gridColumns * 2}, minmax(200px, 1fr))`
            : `repeat(${gridColumns}, 1fr)`);
        const gridRowTemplate = gridCellHeight 
          ? `repeat(${gridRows}, ${gridCellHeight})`
          : `repeat(${gridRows}, 1fr)`;

        const gridStyle: React.CSSProperties = {
          display: 'grid',
          gridTemplateColumns: gridColumnTemplate,
          gridTemplateRows: gridRowTemplate,
          gap: isMobile ? '12px' : gridGap,
          minHeight: isMobile ? '150px' : '200px',
          ...(gridAutoScroll ? {
            overflowX: 'auto',
            overflowY: 'visible',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            scrollBehavior: 'smooth',
          } : {}),
        };

        return (
          <div className="mb-4" style={gridAutoScroll ? { overflow: 'hidden', position: 'relative' } : {}}>
            <div ref={gridRef} style={gridStyle} className={gridAutoScroll ? '[&::-webkit-scrollbar]:hidden' : ''}>
              {processedCells.map((cell: any, i: number) => {
                const isImage = cell.type === 'image' && cell.src && cell.src.trim() !== '';
                const imageUrl = isImage ? getImageUrl(cell.src) : '';
                const displayContent = cell.content !== undefined && cell.content !== null ? String(cell.content) : '';
                const hasContent = displayContent.trim() !== '';

                return imageUrl ? (
                  <OptimizedImage
                    key={i}
                    src={imageUrl}
                    alt={cell.alt || `栅格 ${i + 1}`}
                    className="w-full h-auto block rounded"
                    loading="lazy"
                    placeholder={true}
                    priority={ImagePriority.LOW}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                ) : (
                  <div
                    key={i}
                    className="flex items-center justify-center text-gray-500 rounded p-2 min-h-[60px]"
                  >
                    <div
                      className="w-full h-full flex items-center justify-center break-words overflow-wrap-anywhere text-center whitespace-pre-wrap p-1"
                      style={{
                        fontSize: isMobile 
                          ? `clamp(12px, 3vw, ${cell.fontSize || '14px'})` 
                          : (cell.fontSize || '14px'),
                        fontFamily: cell.fontFamily || 'inherit',
                        fontWeight: cell.fontWeight || 'normal',
                        color: cell.color || (hasContent ? '#333' : '#999'),
                      }}
                    >
                      {hasContent ? displayContent : `栅格 ${i + 1}`}
                    </div>
                  </div>
                );
              })}
              {gridAutoScroll && processedCells.map((cell: any, i: number) => {
                const isImage = cell.type === 'image' && cell.src && cell.src.trim() !== '';
                const imageUrl = isImage ? getImageUrl(cell.src) : '';
                const displayContent = cell.content !== undefined && cell.content !== null ? String(cell.content) : '';
                const hasContent = displayContent.trim() !== '';

                return imageUrl ? (
                  <OptimizedImage
                    key={`dup-${i}`}
                    src={imageUrl}
                    alt={cell.alt || `栅格 ${i + 1}`}
                    className="w-full h-auto block rounded"
                    loading="lazy"
                    placeholder={true}
                    priority={ImagePriority.LOW}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                ) : (
                  <div
                    key={`dup-${i}`}
                    className="flex items-center justify-center text-gray-500 rounded p-2 min-h-[60px]"
                  >
                    <div
                      className="w-full h-full flex items-center justify-center break-words overflow-wrap-anywhere text-center whitespace-pre-wrap p-1"
                      style={{
                        fontSize: isMobile 
                          ? `clamp(12px, 3vw, ${cell.fontSize || '14px'})` 
                          : (cell.fontSize || '14px'),
                        fontFamily: cell.fontFamily || 'inherit',
                        fontWeight: cell.fontWeight || 'normal',
                        color: cell.color || (hasContent ? '#333' : '#999'),
                      }}
                    >
                      {hasContent ? displayContent : `栅格 ${i + 1}`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }

      default:
        return <div className="mb-4 text-red-500">未知组件类型: {type}</div>;
    }
  };

  return (
    <>
      {/* 全局导航栏 - 根据配置渲染 */}
      {pageConfig.globalNavigation && (
        <div>
          {renderComponent(pageConfig.globalNavigation)}
        </div>
      )}

      <div className="w-full max-w-full mx-auto">
        {/* 页面内容 - 不留空白，导航栏悬浮在内容上方 */}
        <div>
          {filteredPages.map((page) => (
            <div
              key={page.id}
              className={page.id === activePageId ? 'block' : 'hidden'}
            >
              {page.components.length > 0 ? (
                page.components.map((component) => (
                  <div key={component.id} className="mb-4">
                    {renderComponent(component)}
                  </div>
                ))
              ) : (
                <div className="text-center text-gray-500 py-10">
                  暂无内容
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

