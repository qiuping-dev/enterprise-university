import { useState, useEffect, useRef } from 'react';

// 组件类型定义
export type ComponentType = 
  | 'navigation' 
  | 'slideshow' 
  | 'image' 
  | 'text' 
  | 'imageText' 
  | 'album' 
  | 'gridLayout'
  | 'button'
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
  pageTypes?: ('official' | 'home')[]; // 页面类型：官网、首页，可以多选
}

export interface FullPageConfig {
  pages: PageConfig[];
  globalNavigation: ComponentConfig | null;
  timestamp: number;
  version?: string;
}

// 构建图片URL
const getImageUrl = (src: string, previewBaseUrl: string = 'https://doc.corporate-advisory.cn/'): string => {
  if (!src) return '';
  if (src.startsWith('http://') || src.startsWith('https://')) {
    return src;
  }
  if (src.startsWith('data:')) {
    return src;
  }
  const normalizedBaseUrl = previewBaseUrl.endsWith('/') 
    ? previewBaseUrl.slice(0, -1) 
    : previewBaseUrl;
  const normalizedPath = src.startsWith('/') ? src : `/${src}`;
  return `${normalizedBaseUrl}${normalizedPath}`;
};

interface CustomPageRendererProps {
  pageConfig: FullPageConfig;
  currentPageId?: string;
  previewBaseUrl?: string;
  pageType?: 'home' | 'official' | 'both'; // 页面类型过滤：只渲染匹配的页面
}

/**
 * 自定义页面渲染器
 * 参考 previewRenderer.tsx 实现
 */
export function CustomPageRenderer({ 
  pageConfig, 
  currentPageId,
  previewBaseUrl = 'https://doc.corporate-advisory.cn/',
  pageType
}: CustomPageRendererProps) {
  // 根据 pageType 过滤页面
  const filteredPages = pageType 
    ? pageConfig.pages.filter((page) => {
        // 如果 pageType 是 'both' 或 'home'，只渲染 pageTypes 包含 'home' 的页面
        if (pageType === 'both' || pageType === 'home') {
          return page.pageTypes?.includes('home') ?? false;
        }
        // 如果 pageType 是 'official'，只渲染 pageTypes 包含 'official' 的页面
        if (pageType === 'official') {
          return page.pageTypes?.includes('official') ?? false;
        }
        return true;
      })
    : pageConfig.pages;

  const [activePageId, setActivePageId] = useState<string>(
    currentPageId || filteredPages[0]?.id || ''
  );
  const [previewImage, setPreviewImage] = useState<{ src: string; alt: string } | null>(null);
  const [navActiveIndices, setNavActiveIndices] = useState<Record<string, number>>({});

  // 当过滤后的页面列表变化时，更新 activePageId
  useEffect(() => {
    if (filteredPages.length > 0) {
      // 如果当前 activePageId 不在过滤后的页面列表中，切换到第一个页面
      const isCurrentPageInFiltered = filteredPages.some((p) => p.id === activePageId);
      if (!isCurrentPageInFiltered) {
        setActivePageId(filteredPages[0].id);
      }
    }
  }, [filteredPages, activePageId]);

  useEffect(() => {
    if (currentPageId) {
      // 检查 currentPageId 是否在过滤后的页面列表中
      const isPageInFiltered = filteredPages.some((p) => p.id === currentPageId);
      if (isPageInFiltered) {
        setActivePageId(currentPageId);
      } else if (filteredPages.length > 0) {
        // 如果不在，切换到第一个过滤后的页面
        setActivePageId(filteredPages[0].id);
      }
    }
  }, [currentPageId, filteredPages]);

  useEffect(() => {
    if (pageConfig.globalNavigation) {
      const navConfig = pageConfig.globalNavigation;
      const pageLinks = navConfig.props?.pageLinks || [];
      const activeIndex = pageLinks.findIndex((pageId: string) => pageId === activePageId);
      if (activeIndex !== -1) {
        setNavActiveIndices(prev => ({
          ...prev,
          [navConfig.id]: activeIndex
        }));
      }
    }
  }, [activePageId, pageConfig.globalNavigation]);

  const switchPage = (pageId: string) => {
    setActivePageId(pageId);
  };

  const handleImageClick = (src: string, alt: string = '') => {
    setPreviewImage({ src, alt });
  };

  // 渲染组件
  const renderComponent = (config: ComponentConfig): React.ReactNode => {
    const { type, props, id } = config;

    switch (type) {
      case 'navigation': {
        const navItems = props.items !== undefined ? props.items : [];
        const navAlign = props.navAlign || 'center';
        const storedActiveIndex = navActiveIndices[id] !== undefined ? navActiveIndices[id] : (props.activeIndex !== undefined ? props.activeIndex : 0);
        const activeColor = props.activeColor || '#1890ff';
        const activeBackgroundColor = props.activeBackgroundColor || '#e6f7ff';
        const pageLinks = props.pageLinks || [];
        const navJustifyContentMap: Record<string, string> = {
          left: 'flex-start',
          center: 'center',
          right: 'flex-end',
        };
        const navJustifyContent = navJustifyContentMap[navAlign] || 'center';

        return (
          <nav 
            className="flex gap-6"
            style={{ justifyContent: navJustifyContent }}
          >
            {navItems.map((item: string, index: number) => {
              const isActive = index === storedActiveIndex;
              const linkedPageId = pageLinks[index] || '';
              
              const handleClick = (e: React.MouseEvent) => {
                e.preventDefault();
                setNavActiveIndices(prev => ({
                  ...prev,
                  [id]: index
                }));
                if (linkedPageId) {
                  switchPage(linkedPageId);
                }
              };
              
              return (
                <a
                  key={index}
                  href="#"
                  onClick={handleClick}
                  className="px-4 py-2 rounded-full transition-colors no-underline hover:bg-gray-100/50"
                  style={{
                    color: isActive ? activeColor : '#333',
                    backgroundColor: isActive ? activeBackgroundColor : 'transparent',
                  }}
                >
                  {item || ''}
                </a>
              );
            })}
          </nav>
        );
      }

      case 'slideshow': {
        const slideshowImages = props.images || [];
        const slideshowMediaTypes = props.mediaTypes || [];
        const firstSlideMedia = slideshowImages[0];
        const firstSlideMediaUrl = firstSlideMedia ? getImageUrl(String(firstSlideMedia), previewBaseUrl) : '';
        const firstSlideMediaType = slideshowMediaTypes[0] || (firstSlideMedia && typeof firstSlideMedia === 'string' && firstSlideMedia.startsWith('data:video') ? 'video' : 'image');
        const isVideo = firstSlideMediaType === 'video' || (firstSlideMedia && typeof firstSlideMedia === 'string' && firstSlideMedia.startsWith('data:video'));
        const slideshowLinkToPageId = props.linkToPageId || '';
        const slideshowOverlayText = props.overlayText || '';
        const slideshowOverlayTextColor = props.overlayTextColor || '#ffffff';
        const slideshowOverlayTextSize = props.overlayTextSize || '24px';
        const slideshowOverlayTextPosition = props.overlayTextPosition || 'center';

        if (!firstSlideMediaUrl) {
          return (
            <div className="bg-gray-100 flex items-center justify-center rounded p-4 mb-4">
              幻灯片媒体
            </div>
          );
        }

        const getOverlayStyle = () => {
          const baseStyle: React.CSSProperties = {
            position: 'absolute',
            left: 0,
            right: 0,
            color: slideshowOverlayTextColor,
            fontSize: slideshowOverlayTextSize,
            fontWeight: 'bold',
            textAlign: 'center',
            padding: '16px',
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

        const content = (
          <div className="relative w-full">
            {isVideo ? (
              <video 
                src={firstSlideMediaUrl} 
                className="w-full h-auto block" 
                controls 
                autoPlay 
                loop 
                muted 
                playsInline
              />
            ) : (
              <img
                src={firstSlideMediaUrl}
                alt="幻灯片"
                className="w-full h-auto block cursor-pointer"
                onClick={() => handleImageClick(firstSlideMediaUrl, '幻灯片')}
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = `https://via.placeholder.com/800x400/CCCCCC/666666?text=${encodeURIComponent('图片加载失败')}`;
                }}
              />
            )}
            {slideshowOverlayText && (
              <div style={getOverlayStyle()}>
                {slideshowOverlayText.split('\n').map((line: string, i: number) => (
                  <span key={i}>
                    {line}
                    {i < slideshowOverlayText.split('\n').length - 1 && <br />}
                  </span>
                ))}
              </div>
            )}
          </div>
        );

        if (slideshowLinkToPageId) {
          return (
            <div 
              className="relative inline-block w-full mb-4"
              onClick={() => switchPage(slideshowLinkToPageId)}
            >
              {content}
            </div>
          );
        }

        return <div className="mb-4">{content}</div>;
      }

      case 'image': {
        const imageSrc = props.src || '';
        const imageAlt = props.alt || '图片';
        const imageUrl = imageSrc ? getImageUrl(imageSrc, previewBaseUrl) : '';
        const imageLinkToPageId = props.linkToPageId || '';
        const imageMediaType = props.mediaType || 'image';
        const isImageVideo = imageMediaType === 'video' || (typeof imageSrc === 'string' && imageSrc.startsWith('data:video'));
        const overlayText = props.overlayText || '';
        const overlayTextColor = props.overlayTextColor || '#ffffff';
        const overlayTextSize = props.overlayTextSize || '24px';
        const overlayTextPosition = props.overlayTextPosition || 'center';

        if (!imageUrl) {
          return (
            <div className="h-48 bg-gray-100 flex items-center justify-center text-gray-500 mb-4">
              {isImageVideo ? '视频' : '图片'}占位符
            </div>
          );
        }

        const getOverlayStyle = () => {
          const baseStyle: React.CSSProperties = {
            position: 'absolute',
            left: 0,
            right: 0,
            color: overlayTextColor,
            fontSize: overlayTextSize,
            fontWeight: 'bold',
            textAlign: 'center',
            padding: '16px',
            textShadow: '2px 2px 4px rgba(0, 0, 0, 0.5)',
            zIndex: 10,
            pointerEvents: 'none',
            whiteSpace: 'pre-wrap',
            wordWrap: 'break-word',
            overflowWrap: 'break-word',
          };
          switch (overlayTextPosition) {
            case 'top':
              return { ...baseStyle, top: 0, bottom: 'auto' };
            case 'bottom':
              return { ...baseStyle, top: 'auto', bottom: 0 };
            case 'center':
            default:
              return { ...baseStyle, top: '50%', transform: 'translateY(-50%)' };
          }
        };

        const content = (
          <div className="relative w-full">
            {isImageVideo ? (
              <video 
                src={imageUrl} 
                className="block w-full h-auto" 
                controls 
                autoPlay 
                loop 
                muted 
                playsInline
              />
            ) : (
              <img
                src={imageUrl}
                alt={imageAlt}
                className="block w-full h-auto cursor-pointer"
                onClick={() => handleImageClick(imageUrl, imageAlt)}
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = `https://via.placeholder.com/800x600/CCCCCC/666666?text=${encodeURIComponent('图片加载失败')}`;
                }}
              />
            )}
            {overlayText && (
              <div style={getOverlayStyle()}>
                {overlayText.split('\n').map((line: string, i: number) => (
                  <span key={i}>
                    {line}
                    {i < overlayText.split('\n').length - 1 && <br />}
                  </span>
                ))}
              </div>
            )}
          </div>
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

        return <div className="mb-4">{content}</div>;
      }

      case 'text': {
        const textContent = props.content !== undefined ? props.content : '';
        const textFontSize = props.fontSize || '16px';
        const textColor = props.color || '#333';
        const textAlign = props.textAlign || 'left';
        const textFontWeight = props.fontWeight || 'normal';
        const textFontFamily = props.fontFamily || 'inherit';
        const textLinkToPageId = props.linkToPageId || '';

        const content = (
          <div
            className="mb-4 whitespace-pre-wrap break-words"
            style={{
              fontSize: textFontSize,
              color: textColor,
              textAlign: textAlign as any,
              fontWeight: textFontWeight,
              fontFamily: textFontFamily,
            }}
          >
            {String(textContent).split('\n').map((line: string, i: number) => (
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
        const imageTextPosition = props.imagePosition || 'left';
        const imageTextAlign = props.imageTextAlign || 'left';
        const isVertical = imageTextPosition === 'top' || imageTextPosition === 'bottom';
        const isTop = imageTextPosition === 'top';
        const isLeft = imageTextPosition === 'left';
        const imageTextTitle = props.title !== undefined ? props.title : '';
        const imageTextContent = props.content !== undefined ? props.content : '';
        const titleFontSize = props.titleFontSize || '18px';
        const titleFontWeight = props.titleFontWeight || 'bold';
        const titleColor = props.titleColor || '#333';
        const titleFontFamily = props.titleFontFamily || 'inherit';
        const contentColor = props.contentColor || '#666';
        const contentFontSize = props.contentFontSize || '16px';
        const contentFontWeight = props.contentFontWeight || 'normal';
        const contentFontFamily = props.contentFontFamily || 'inherit';
        const imageTextSrc = props.imageSrc || '';
        const imageTextUrl = imageTextSrc ? getImageUrl(imageTextSrc, previewBaseUrl) : '';
        const imageTextMediaType = props.mediaType || 'image';
        const isImageTextVideo = imageTextMediaType === 'video' || (typeof imageTextSrc === 'string' && imageTextSrc.startsWith('data:video'));
        const imageTextOverlayText = props.overlayText || '';
        const imageTextOverlayTextColor = props.overlayTextColor || '#ffffff';
        const imageTextOverlayTextSize = props.overlayTextSize || '24px';
        const imageTextOverlayTextPosition = props.overlayTextPosition || 'center';
        const imageTextLinkToPageId = props.linkToPageId || '';

        const getOverlayStyle = () => {
          const baseStyle: React.CSSProperties = {
            position: 'absolute',
            left: 0,
            right: 0,
            color: imageTextOverlayTextColor,
            fontSize: imageTextOverlayTextSize,
            fontWeight: 'bold',
            textAlign: 'center',
            padding: '16px',
            textShadow: '2px 2px 4px rgba(0, 0, 0, 0.5)',
            zIndex: 10,
            pointerEvents: 'none',
            whiteSpace: 'pre-wrap',
            wordWrap: 'break-word',
            overflowWrap: 'break-word',
          };
          switch (imageTextOverlayTextPosition) {
            case 'top':
              return { ...baseStyle, top: 0, bottom: 'auto' };
            case 'bottom':
              return { ...baseStyle, top: 'auto', bottom: 0 };
            case 'center':
            default:
              return { ...baseStyle, top: '50%', transform: 'translateY(-50%)' };
          }
        };

        const imageElement = imageTextUrl ? (
          <div className="relative w-full">
            {isImageTextVideo ? (
              <video 
                src={imageTextUrl} 
                className="w-full h-auto block" 
                controls 
                autoPlay 
                loop 
                muted 
                playsInline
              />
            ) : (
              <img
                src={imageTextUrl}
                alt=""
                className="w-full h-auto block cursor-pointer"
                onClick={() => handleImageClick(imageTextUrl, imageTextTitle)}
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = `https://via.placeholder.com/400x300/CCCCCC/666666?text=${encodeURIComponent('图片加载失败')}`;
                }}
              />
            )}
            {imageTextOverlayText && (
              <div style={getOverlayStyle()}>
                {imageTextOverlayText.split('\n').map((line: string, i: number) => (
                  <span key={i}>
                    {line}
                    {i < imageTextOverlayText.split('\n').length - 1 && <br />}
                  </span>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="w-full bg-gray-100 flex-shrink-0 rounded flex items-center justify-center text-gray-500 p-4">
            <span className="text-sm">{isImageTextVideo ? '视频' : '图片'}</span>
          </div>
        );

        const imageDiv = isVertical ? (
          <div className="w-full flex-shrink-0">{imageElement}</div>
        ) : (
          <div className="w-48 flex-shrink-0">{imageElement}</div>
        );

        const textDiv = (
          <div className="flex-1" style={{ textAlign: imageTextAlign as any }}>
            <h3
              className="m-0 mb-2 break-words"
              style={{
                fontSize: titleFontSize,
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
                fontSize: contentFontSize,
                fontWeight: contentFontWeight,
                fontFamily: contentFontFamily,
              }}
            >
              {String(imageTextContent).split('\n').map((line: string, i: number) => (
                <span key={i}>
                  {line}
                  {i < String(imageTextContent).split('\n').length - 1 && <br />}
                </span>
              ))}
            </p>
          </div>
        );

        const content = isVertical ? (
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
          <div className={`flex gap-4 ${isLeft ? '' : 'flex-row-reverse'}`}>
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
        const albumColumns = props.columns || 2;
        const albumImages = props.images || [];
        const albumLinkToPageId = props.linkToPageId || '';

        const content = (
          <div 
            className="grid gap-4 mb-4"
            style={{ gridTemplateColumns: `repeat(${albumColumns}, 1fr)` }}
          >
            {albumImages.map((img: string, index: number) => {
              const imageUrl = img ? getImageUrl(String(img), previewBaseUrl) : '';
              if (imageUrl) {
                return (
                  <img
                    key={index}
                    src={imageUrl}
                    alt="相册图片"
                    className="w-full h-auto block cursor-pointer rounded"
                    onClick={() => handleImageClick(imageUrl, `相册图片 ${index + 1}`)}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = `https://via.placeholder.com/400x300/CCCCCC/666666?text=${encodeURIComponent('图片加载失败')}`;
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

      case 'gridLayout': {
        const gridColumns = props.columns || 2;
        const gridRows = props.rows || 2;
        const gridGap = props.gap || '16px';
        const gridCells = props.cells || [];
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

        useEffect(() => {
          if (!gridAutoScroll || !gridRef.current) return;

          const grid = gridRef.current;
          let scrollInterval: ReturnType<typeof setInterval> | null = null;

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
          gap: gridGap,
          minHeight: '200px',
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
                const imageUrl = isImage ? getImageUrl(cell.src, previewBaseUrl) : '';
                const displayContent = cell.content !== undefined && cell.content !== null ? String(cell.content) : '';
                const hasContent = displayContent.trim() !== '';

                return imageUrl ? (
                  <img
                    key={i}
                    src={imageUrl}
                    alt={cell.alt || `栅格 ${i + 1}`}
                    className="w-full h-auto block rounded cursor-pointer"
                    onClick={() => handleImageClick(imageUrl, cell.alt || `栅格 ${i + 1}`)}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = `https://via.placeholder.com/200x200/CCCCCC/666666?text=${encodeURIComponent('图片加载失败')}`;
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
                        fontSize: cell.fontSize || '14px',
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
                const imageUrl = isImage ? getImageUrl(cell.src, previewBaseUrl) : '';
                const displayContent = cell.content !== undefined && cell.content !== null ? String(cell.content) : '';
                const hasContent = displayContent.trim() !== '';

                return imageUrl ? (
                  <img
                    key={`dup-${i}`}
                    src={imageUrl}
                    alt={cell.alt || `栅格 ${i + 1}`}
                    className="w-full h-auto block rounded cursor-pointer"
                    onClick={() => handleImageClick(imageUrl, cell.alt || `栅格 ${i + 1}`)}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = `https://via.placeholder.com/200x200/CCCCCC/666666?text=${encodeURIComponent('图片加载失败')}`;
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
                        fontSize: cell.fontSize || '14px',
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

      case 'button': {
        const buttonText = props.text || '点击按钮';
        const buttonType = props.buttonType || 'primary';
        const buttonBackgroundColor = props.backgroundColor || '#1890ff';
        const buttonTextColor = props.textColor || '#ffffff';
        const buttonFontSize = props.fontSize || '16px';
        const buttonPadding = props.padding || '12px 24px';
        const buttonBorderRadius = props.borderRadius || '4px';
        const buttonBorderWidth = props.borderWidth || '0px';
        const buttonBorderColor = props.borderColor || '#1890ff';
        const onClickAction = props.onClickAction || 'none';
        const buttonTextAlign = props.textAlign || 'center';

        let buttonStyle: React.CSSProperties = {};
        const borderStyle = buttonBorderWidth === '0px' ? 'none' : `${buttonBorderWidth} solid ${buttonBorderColor || buttonBackgroundColor || '#1890ff'}`;
        
        switch (buttonType) {
          case 'primary':
            buttonStyle = { backgroundColor: buttonBackgroundColor, color: buttonTextColor, border: borderStyle };
            break;
          case 'secondary':
            const secondaryBorderColor = buttonBorderColor || '#d9d9d9';
            const secondaryBorderStyle = buttonBorderWidth === '0px' ? 'none' : `${buttonBorderWidth} solid ${secondaryBorderColor}`;
            buttonStyle = { backgroundColor: buttonBackgroundColor || '#f0f0f0', color: buttonTextColor || '#333', border: secondaryBorderStyle };
            break;
          case 'outline':
            const outlineBorderColor = buttonBorderColor || buttonBackgroundColor || '#1890ff';
            const outlineBorderWidth = buttonBorderWidth || '1px';
            buttonStyle = { backgroundColor: 'transparent', color: buttonTextColor || buttonBackgroundColor || '#1890ff', border: `${outlineBorderWidth} solid ${outlineBorderColor}` };
            break;
          case 'text':
            buttonStyle = { backgroundColor: 'transparent', color: buttonTextColor || buttonBackgroundColor || '#1890ff', border: 'none', padding: '8px 16px' };
            break;
          default:
            buttonStyle = { backgroundColor: buttonBackgroundColor, color: buttonTextColor };
        }

        const fullButtonStyle: React.CSSProperties = {
          ...buttonStyle,
          fontSize: buttonFontSize,
          padding: buttonType === 'text' ? '8px 16px' : buttonPadding,
          borderRadius: buttonBorderRadius,
          cursor: 'pointer',
          textAlign: buttonTextAlign as any,
          transition: 'all 0.3s',
          fontWeight: 500,
          display: 'inline-block',
          userSelect: 'none',
        };

        const handleButtonClick = (e: React.MouseEvent) => {
          if (onClickAction === 'click') {
            e.preventDefault();
            e.stopPropagation();
          }
        };

        const containerStyle: React.CSSProperties = {
          width: '100%',
          textAlign: buttonTextAlign as any,
        };

        return (
          <div style={containerStyle} className="mb-4">
            <button
              style={fullButtonStyle}
              onMouseOver={(e) => {
                e.currentTarget.style.opacity = '0.8';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.opacity = '1';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
              onMouseDown={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
              }}
              onMouseUp={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onClick={handleButtonClick}
            >
              {buttonText}
            </button>
          </div>
        );
      }

      case 'fullscreenPage': {
        return renderFullscreenPageComponent(config, previewBaseUrl);
      }

      default:
        return <div className="mb-4 text-red-500">未知组件类型: {type}</div>;
    }
  };

  return (
    <>
      {/* 全局导航栏 */}
      {pageConfig.globalNavigation && (
        <div className="mb-8">
          {renderComponent(pageConfig.globalNavigation)}
        </div>
      )}

      <div className="w-full max-w-full mx-auto">
        {/* 页面内容 */}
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

      {/* 图片预览模态框 - 使用 FilePreview 的预览功能 */}
      {previewImage && (
        <div 
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setPreviewImage(null)}
        >
          <div className="max-w-4xl max-h-full">
            <img
              src={previewImage.src}
              alt={previewImage.alt}
              className="max-w-full max-h-full object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </>
  );
}

// 渲染全屏页面组件
const renderFullscreenPageComponent = (config: ComponentConfig, previewBaseUrl: string): React.ReactNode => {
  return <FullscreenPageComponent config={config} previewBaseUrl={previewBaseUrl} />;
};

// 全屏页面组件
const FullscreenPageComponent: React.FC<{ config: ComponentConfig; previewBaseUrl: string }> = ({ config, previewBaseUrl }) => {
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

  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [pageMediaIndices, setPageMediaIndices] = useState<Record<number, number>>({});
  const containerRef = useRef<HTMLDivElement>(null);
  const pagesContainerRef = useRef<HTMLDivElement>(null);
  const throttleTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const mediaIntervalsRef = useRef<Record<number, ReturnType<typeof setInterval>>>({});

  if (pages.length === 0) {
    return <div className="text-center text-gray-500 py-10">暂无页面内容</div>;
  }

  // 设备检测
  const [isMobile, setIsMobile] = useState(false);
  const [isWeChat, setIsWeChat] = useState(false);

  useEffect(() => {
    const userAgent = navigator.userAgent.toLowerCase();
    setIsMobile(/android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini|mobile/i.test(userAgent) || window.innerWidth <= 768);
    setIsWeChat(/micromessenger/i.test(userAgent));
  }, []);

  // 获取设备适配的背景类型
  const getBackgroundType = (page: any): string => {
    if (!page.background) return 'color';
    const bgType = page.background.type;
    if (bgType === 'video' || bgType === 'image') {
      const carousel = page.background.carousel;
      const deviceAdapt = carousel?.deviceAdapt;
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
  const startMediaCarousel = (pageIndex: number) => {
    // 清理之前的定时器
    if (mediaIntervalsRef.current[pageIndex]) {
      clearInterval(mediaIntervalsRef.current[pageIndex]);
      delete mediaIntervalsRef.current[pageIndex];
    }

    const page = pages[pageIndex];
    if (!page || !page.background) return;

    const bgType = getBackgroundType(page);
    const carousel = page.background.carousel || {};

    if (!carousel.autoplay || !carousel.interval || carousel.interval <= 0) return;

    if (bgType === 'video' && page.background.videos && page.background.videos.length > 1) {
      const validVideos = page.background.videos
        .map((v: any) => {
          if (typeof v === 'string') return { src: v };
          return v && v.src ? v : null;
        })
        .filter((v: any) => v !== null);

      if (validVideos.length > 1) {
        mediaIntervalsRef.current[pageIndex] = setInterval(() => {
          setPageMediaIndices(prev => {
            const currentIndex = prev[pageIndex] || 0;
            return { ...prev, [pageIndex]: (currentIndex + 1) % validVideos.length };
          });
        }, carousel.interval);
      }
    } else if (bgType === 'image' && page.background.images && page.background.images.length > 1) {
      const validImages = page.background.images
        .map((img: any) => {
          if (typeof img === 'string') return { src: img };
          return img && img.src ? img : null;
        })
        .filter((img: any) => img !== null);

      if (validImages.length > 1) {
        mediaIntervalsRef.current[pageIndex] = setInterval(() => {
          setPageMediaIndices(prev => {
            const currentIndex = prev[pageIndex] || 0;
            return { ...prev, [pageIndex]: (currentIndex + 1) % validImages.length };
          });
        }, carousel.interval);
      }
    }
  };

  // 清理所有媒体轮播定时器
  const clearAllMediaIntervals = () => {
    Object.values(mediaIntervalsRef.current).forEach(timer => {
      if (timer) clearInterval(timer);
    });
    mediaIntervalsRef.current = {};
  };

  // 切换页面
  const switchPage = (index: number) => {
    if (index < 0 || index >= pages.length) return;

    clearAllMediaIntervals();
    setCurrentPageIndex(index);

    // 更新容器位置（slide模式）
    if (switchAnimation === 'slide' && pagesContainerRef.current) {
      const pageWidthPercent = 100 / pages.length;
      pagesContainerRef.current.style.transform = `translateX(-${index * pageWidthPercent}%)`;
    }

    // 启动当前页面的媒体轮播
    setTimeout(() => {
      startMediaCarousel(index);
    }, 100);
  };

  // 节流切换
  const throttleSwitch = (direction: 'next' | 'prev') => {
    if (throttleTimerRef.current) return;
    throttleTimerRef.current = setTimeout(() => {
      throttleTimerRef.current = null;
    }, throttleDelay);

    if (direction === 'next' && currentPageIndex < pages.length - 1) {
      switchPage(currentPageIndex + 1);
    } else if (direction === 'prev' && currentPageIndex > 0) {
      switchPage(currentPageIndex - 1);
    }
  };

  // 滚轮切换
  useEffect(() => {
    if (!switchMode.includes('scroll') || !containerRef.current) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.deltaY > 0) {
        throttleSwitch('next');
      } else {
        throttleSwitch('prev');
      }
    };

    containerRef.current.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      containerRef.current?.removeEventListener('wheel', handleWheel);
    };
  }, [switchMode, currentPageIndex, pages.length]);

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
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [switchMode, currentPageIndex, pages.length]);

  // 触摸滑动
  useEffect(() => {
    if (!switchMode.includes('swipe') || !containerRef.current) return;

    let touchStart: { x: number; y: number } | null = null;

    const handleTouchStart = (e: TouchEvent) => {
      touchStart = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!touchStart) return;
      const touchEnd = {
        x: e.changedTouches[0].clientX,
        y: e.changedTouches[0].clientY,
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
    };

    containerRef.current.addEventListener('touchstart', handleTouchStart);
    containerRef.current.addEventListener('touchend', handleTouchEnd);
    return () => {
      containerRef.current?.removeEventListener('touchstart', handleTouchStart);
      containerRef.current?.removeEventListener('touchend', handleTouchEnd);
    };
  }, [switchMode, currentPageIndex, pages.length]);

  // 初始化：启动第一个页面的媒体轮播
  useEffect(() => {
    setTimeout(() => {
      startMediaCarousel(0);
    }, 500);

    return () => {
      clearAllMediaIntervals();
    };
  }, []);

  // 渲染页面背景
  const renderPageBackground = (page: any, pageIndex: number) => {
    if (!page.background) return null;

    const bgType = getBackgroundType(page);
    const carousel = page.background.carousel || {};
    const effect = carousel.effect || 'fade';
    const currentMediaIndex = pageMediaIndices[pageIndex] || 0;

    if (bgType === 'video' && page.background.videos && page.background.videos.length > 0) {
      const validVideos = page.background.videos
        .map((v: any) => {
          if (typeof v === 'string') return { src: v };
          return v && v.src ? v : null;
        })
        .filter((v: any) => v !== null);

      if (validVideos.length === 0) return null;

      return (
        <div className="absolute inset-0 overflow-hidden min-w-full min-h-full">
          {validVideos.map((video: any, idx: number) => {
            if (!video || !video.src) return null;
            const videoUrl = getImageUrl(video.src, previewBaseUrl);
            if (!videoUrl) return null;
            const isActive = idx === currentMediaIndex;
            return (
              <video
                key={idx}
                src={videoUrl}
                autoPlay
                loop
                muted
                playsInline
                preload={carousel.preload || 'auto'}
                className="absolute inset-0 w-full h-full min-w-full min-h-full max-w-full max-h-full object-cover object-center"
                style={{
                  objectFit: carousel.objectFit || 'cover',
                  filter: carousel.filter
                    ? `brightness(${carousel.filter.brightness || 1}) saturate(${carousel.filter.saturate || 1})`
                    : 'none',
                  opacity: effect === 'fade' ? (isActive ? 1 : 0) : isActive ? 1 : 0,
                  transform:
                    effect === '3d' && !isActive
                      ? 'rotateY(90deg) scale(0.8)'
                      : effect === '3d' && isActive
                      ? 'rotateY(0deg) scale(1)'
                      : 'none',
                  transition:
                    effect === 'fade'
                      ? 'opacity 1s ease-in-out'
                      : effect === '3d'
                      ? 'transform 1s ease-in-out, opacity 1s ease-in-out'
                      : 'none',
                  zIndex: isActive ? 1 : 0,
                }}
              />
            );
          })}
        </div>
      );
    }

    if (bgType === 'image' && page.background.images && page.background.images.length > 0) {
      const validImages = page.background.images
        .map((img: any) => {
          if (typeof img === 'string') return { src: img };
          return img && img.src ? img : null;
        })
        .filter((img: any) => img !== null);

      if (validImages.length === 0) return null;

      return (
        <div className="absolute inset-0 overflow-hidden min-w-full min-h-full">
          {validImages.map((image: any, idx: number) => {
            if (!image || !image.src) return null;
            const imageUrl = getImageUrl(image.src, previewBaseUrl);
            if (!imageUrl) return null;
            const isActive = idx === currentMediaIndex;
            return (
              <img
                key={idx}
                src={imageUrl}
                alt={image.alt || '背景图片'}
                className="absolute inset-0 w-full h-full min-w-full min-h-full max-w-full max-h-full object-cover object-center"
                style={{
                  objectFit: carousel.objectFit || 'cover',
                  opacity: effect === 'fade' ? (isActive ? 1 : 0) : isActive ? 1 : 0,
                  transform:
                    effect === 'slide' && !isActive
                      ? `translateX(${idx < currentMediaIndex ? '-100%' : '100%'})`
                      : effect === 'slide' && isActive
                      ? 'translateX(0)'
                      : 'none',
                  transition:
                    effect === 'fade'
                      ? 'opacity 1s ease-in-out'
                      : effect === 'slide'
                      ? 'transform 1s ease-in-out, opacity 1s ease-in-out'
                      : 'none',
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
          className="absolute inset-0 w-full h-full"
          style={{ backgroundColor: page.background.color }}
        />
      );
    }

    if (bgType === 'gradient' && page.background.gradient) {
      return (
        <div
          className="absolute inset-0 w-full h-full"
          style={{ background: page.background.gradient }}
        />
      );
    }

    return null;
  };

  // 渲染页面内容
  const renderPageContent = (page: any, pageIndex: number) => {
    if (!page.content || !page.content.items) return null;

    const position = page.content.position || 'center';
    const align = page.content.align || 'center';
    const maxWidth = page.content.maxWidth || '800px';
    const padding = page.content.padding || '2rem';
    const animation = page.content.animation;

    let positionStyle: React.CSSProperties = {};
    switch (position) {
      case 'top':
        positionStyle = { top: 0 };
        break;
      case 'bottom':
        positionStyle = { bottom: 0 };
        break;
      case 'left':
        positionStyle = { left: 0, top: '50%', transform: 'translateY(-50%)' };
        break;
      case 'right':
        positionStyle = { right: 0, top: '50%', transform: 'translateY(-50%)' };
        break;
      case 'center':
      default:
        positionStyle = { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
    }

    const animationStyle: React.CSSProperties =
      animation === 'fadeIn'
        ? { opacity: 0, animation: 'fadeIn 1s ease-in-out forwards' }
        : animation === 'slideIn'
        ? { transform: 'translateY(20px)', opacity: 0, animation: 'slideIn 1s ease-in-out forwards' }
        : {};

    // 分离有独立定位的项和普通内容项
    const itemsWithPosition: Array<{ item: any; index: number }> = [];
    const itemsWithoutPosition: Array<{ item: any; index: number }> = [];

    page.content.items.forEach((item: any, index: number) => {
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

    const contentItems = itemsWithoutPosition.map(({ item, index }) => {
      if (item.type === 'text') {
        let text = item.text || '';
        if (item.numberHighlight) {
          const highlight = item.numberHighlight;
          const regex = new RegExp(highlight.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
          text = text.replace(regex, (match: string) => {
            return `<span style="color: ${highlight.color || '#ffd700'}; font-size: ${highlight.fontSize || '1.5em'}; font-weight: ${highlight.fontWeight || 'bold'}; letter-spacing: ${highlight.letterSpacing || 'normal'};">${match}</span>`;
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
            dangerouslySetInnerHTML={{ __html: text }}
          />
        );
      } else if (item.type === 'image' && item.imageSrc) {
        const imageUrl = getImageUrl(item.imageSrc, previewBaseUrl);
        if (!imageUrl) return null;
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
                marginTop: imageStyle.marginTop || item.style?.marginTop || '0',
                marginBottom: imageStyle.marginBottom || item.style?.marginBottom || '1rem',
                marginLeft: imageStyle.marginLeft || 'auto',
                marginRight: imageStyle.marginRight || 'auto',
              }}
            />
          </div>
        );
      } else if (item.type === 'container' && item.items) {
        const containerItems = item.items.map((subItem: any, subIndex: number) => {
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
              >
                {subItem.text || ''}
              </div>
            );
          }
          return null;
        });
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
            {containerItems}
          </div>
        );
      }
      return null;
    });

    // 渲染有独立定位的文字和图片项
    const positionedItems = itemsWithPosition.map(({ item, index }) => {
      if (item.type === 'text') {
        let text = item.text || '';
        if (item.numberHighlight) {
          const highlight = item.numberHighlight;
          const regex = new RegExp(highlight.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
          text = text.replace(regex, (match: string) => {
            return `<span style="color: ${highlight.color || '#ffd700'}; font-size: ${highlight.fontSize || '1.5em'}; font-weight: ${highlight.fontWeight || 'bold'}; letter-spacing: ${highlight.letterSpacing || 'normal'};">${match}</span>`;
          });
        }
        
        const hasPositionX = item.positionX !== undefined && item.positionX !== '';
        const hasPositionY = item.positionY !== undefined && item.positionY !== '';
        
        const baseStyle: React.CSSProperties = {
          color: item.style?.color || '#ffffff',
          fontSize: item.style?.fontSize || '1rem',
          fontWeight: item.style?.fontWeight || 'normal',
          letterSpacing: item.style?.letterSpacing || 'normal',
          textAlign: item.style?.textAlign || 'center',
          lineHeight: item.style?.lineHeight || '1.5',
          position: 'absolute',
          zIndex: 11,
        };
        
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

        return (
          <div
            key={index}
            style={baseStyle}
            dangerouslySetInnerHTML={{ __html: text }}
          />
        );
      } else if (item.type === 'image' && item.imageSrc) {
        const imageUrl = getImageUrl(item.imageSrc, previewBaseUrl);
        if (!imageUrl) return null;
        const imageStyle = item.imageStyle || {};
        
        const hasPositionX = item.positionX !== undefined && item.positionX !== '';
        const hasPositionY = item.positionY !== undefined && item.positionY !== '';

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
      return null;
    });

    return (
      <>
        {/* 普通内容项在内容容器中渲染 */}
        <div
          className="absolute z-10"
          style={{
            padding,
            maxWidth,
            width: '100%',
            textAlign: align,
            ...positionStyle,
            ...animationStyle,
            display: currentPageIndex === pageIndex ? 'block' : 'none',
          }}
        >
          {contentItems}
        </div>
        {/* 有独立定位的文字和图片项在页面级别单独渲染（相对于页面容器） */}
        {currentPageIndex === pageIndex && positionedItems}
      </>
    );
  };

  // 渲染页面按钮
  const renderPageButton = (page: any, pageIndex: number) => {
    if (!page.button || !page.button.show) return null;

    const baseTransform =
      page.button.positionX !== undefined || page.button.positionY !== undefined
        ? page.button.positionX !== undefined && page.button.positionY !== undefined
          ? 'translate(-50%, -50%)'
          : page.button.positionX !== undefined
          ? 'translateX(-50%)'
          : 'translateY(-50%)'
        : 'translateX(-50%)';

    let positionStyle: React.CSSProperties = {};
    if (page.button.positionX !== undefined || page.button.positionY !== undefined) {
      const hasX = page.button.positionX !== undefined && page.button.positionX !== '';
      const hasY = page.button.positionY !== undefined && page.button.positionY !== '';
      positionStyle = {
        left: hasX ? page.button.positionX : '50%',
        top: hasY ? page.button.positionY : '50%',
        transform:
          hasX && hasY
            ? 'translate(-50%, -50%)'
            : hasX
            ? 'translateX(-50%)'
            : hasY
            ? 'translateY(-50%)'
            : 'translate(-50%, -50%)',
      };
    } else {
      positionStyle = {
        left: '50%',
        transform: 'translateX(-50%)',
        top: 'auto',
        bottom: '20%',
      };
    }

    const animationStyle: React.CSSProperties =
      page.button.animation === 'pulse'
        ? { animation: 'pulse 2s ease-in-out infinite' }
        : page.button.animation === 'scale'
        ? { transition: 'transform 0.3s, background 0.3s' }
        : {};

    // 获取按钮文本，确保有值
    const buttonText = page.button?.text || page.button?.label || '按钮';
    const currentPageIndex = page.index !== undefined ? page.index : pageIndex;
    
    const handleClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
      
      // 无论 action.type 是什么，都触发自定义事件，供外部监听
      // 这样所有按钮点击都会跳转到报名表单页面
      const eventDetail = {
        buttonText: buttonText,
        pageIndex: currentPageIndex,
        buttonConfig: page.button,
        actionType: page.button.action?.type,
        actionLink: page.button.action?.link,
      };
      
      const clickEvent = new CustomEvent('fullscreenButtonClick', {
        detail: eventDetail,
        bubbles: true,
        cancelable: true,
      });
      
      // 直接在 window 上触发事件，确保事件监听器能捕获到
      window.dispatchEvent(clickEvent);
      
      // 注意：不再执行 window.open，统一由事件监听器处理跳转
    };

    return (
      <button
        className="absolute z-15 cursor-pointer transition-all duration-300"
        style={{
          color: page.button.style?.color || '#ffffff',
          background: page.button.style?.background || 'rgba(255,255,255,0.1)',
          border: page.button.style?.border || '1px solid rgba(255,255,255,0.3)',
          borderRadius: page.button.style?.borderRadius || '8px',
          padding: page.button.style?.padding || '1rem 2rem',
          fontSize: page.button.style?.fontSize || '1.1rem',
          ...positionStyle,
          ...animationStyle,
          display: currentPageIndex === pageIndex ? 'block' : 'none',
        }}
        onClick={handleClick}
        onMouseEnter={(e) => {
          if (page.button.animation === 'scale') {
            e.currentTarget.style.transform = `${baseTransform} scale(1.05)`;
          }
          if (page.button.hover?.background) {
            e.currentTarget.style.background = page.button.hover.background;
          }
        }}
        onMouseLeave={(e) => {
          if (page.button.animation === 'scale') {
            e.currentTarget.style.transform = baseTransform;
          }
          e.currentTarget.style.background = page.button.style?.background || 'rgba(255,255,255,0.1)';
        }}
      >
        {buttonText}
      </button>
    );
  };

  // 渲染页面遮罩
  const renderPageOverlay = (page: any) => {
    if (!page.overlay || !page.overlay.show) return null;

    return (
      <div
        className="absolute inset-0 z-1"
        style={{
          position: page.overlay.position || 'relative',
          backgroundColor: page.overlay.color || 'rgba(0,0,0,0.5)',
          opacity: page.overlay.opacity || 0.5,
        }}
      />
    );
  };

  // 渲染单个页面
  const renderPage = (page: any, index: number) => {
    const pageStyle: React.CSSProperties =
      switchAnimation === 'slide'
        ? {
            position: 'relative',
            width: `${100 / pages.length}%`,
            height: '100%',
            flexShrink: 0,
            opacity: 1,
          }
        : {
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            opacity: index === currentPageIndex ? 1 : 0,
            transition: 'opacity 0.5s ease',
          };

    return (
      <div key={index} data-page-index={index} style={pageStyle}>
        {renderPageBackground(page, index)}
        {renderPageOverlay(page)}
        {renderPageContent(page, index)}
        {renderPageButton(page, index)}
      </div>
    );
  };

  // 渲染页面指示器
  const renderPageIndicator = () => {
    if (!pageIndicator.show) return null;

    const position = pageIndicator.position || 'right';
    const isVertical = position === 'left' || position === 'right';

    const indicatorStyle: React.CSSProperties = isVertical
      ? {
          position: 'absolute',
          [position]: '20px',
          top: '50%',
          transform: 'translateY(-50%)',
          display: 'flex',
          flexDirection: 'column',
          gap: pageIndicator.spacing || '12px',
          zIndex: 20,
        }
      : {
          position: 'absolute',
          [position]: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'row',
          gap: pageIndicator.spacing || '12px',
          zIndex: 20,
        };

    return (
      <div style={indicatorStyle}>
        {pages.map((_: any, index: number) => (
          <div
            key={index}
            className={pageIndicator.clickable ? 'cursor-pointer' : ''}
            style={{
              width: pageIndicator.size || '8px',
              height: pageIndicator.size || '8px',
              borderRadius: '50%',
              backgroundColor:
                index === currentPageIndex
                  ? pageIndicator.activeColor || '#00c1d4'
                  : pageIndicator.inactiveColor || 'rgba(255,255,255,0.5)',
              transition: 'background-color 0.3s',
            }}
            onClick={() => {
              if (pageIndicator.clickable) {
                switchPage(index);
              }
            }}
          />
        ))}
      </div>
    );
  };

  // 渲染导航按钮
  const renderNavigationButtons = () => {
    if (!navigationButtons.show) return null;

    const showPrev = !navigationButtons.hideOnFirst || currentPageIndex > 0;
    const showNext = !navigationButtons.hideOnLast || currentPageIndex < pages.length - 1;

    return (
      <>
        {showPrev && (
          <button
            className="absolute z-20 cursor-pointer flex items-center justify-center text-white border-none transition-all duration-300"
            style={{
              left: navigationButtons.position === 'sides' ? '20px' : 'auto',
              top: '50%',
              transform: 'translateY(-50%)',
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255,255,255,0.1)',
              fontSize: '24px',
            }}
            onClick={(e) => {
              e.stopPropagation();
              throttleSwitch('prev');
            }}
          >
            {navigationButtons.prevIcon || '‹'}
          </button>
        )}
        {showNext && (
          <button
            className="absolute z-20 cursor-pointer flex items-center justify-center text-white border-none transition-all duration-300"
            style={{
              right: navigationButtons.position === 'sides' ? '20px' : 'auto',
              top: '50%',
              transform: 'translateY(-50%)',
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255,255,255,0.1)',
              fontSize: '24px',
            }}
            onClick={(e) => {
              e.stopPropagation();
              throttleSwitch('next');
            }}
          >
            {navigationButtons.nextIcon || '›'}
          </button>
        )}
      </>
    );
  };

  // 点击切换
  useEffect(() => {
    if (!switchMode.includes('click')) return;

    const handlePageClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const pageElement = target.closest('[data-page-index]');
      if (pageElement) {
        const pageIndex = parseInt(pageElement.getAttribute('data-page-index') || '0');
        const page = pages[pageIndex];
        if (page?.clickAction === 'next') {
          e.stopPropagation();
          throttleSwitch('next');
        }
      }
    };

    document.addEventListener('click', handlePageClick);
    return () => {
      document.removeEventListener('click', handlePageClick);
    };
  }, [switchMode, currentPageIndex, pages]);

  const pagesContainerStyle: React.CSSProperties =
    switchAnimation === 'slide'
      ? {
          position: 'relative',
          width: `${pages.length * 100}%`,
          height: '100%',
          maxHeight: '100vh',
          overflow: 'hidden',
          transform: `translateX(-${currentPageIndex * (100 / pages.length)}%)`,
          display: 'flex',
          transition: 'transform 0.5s ease',
        }
      : {
          position: 'relative',
          width: '100%',
          height: '100%',
          maxHeight: '100vh',
          overflow: 'hidden',
        };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen max-h-screen overflow-hidden m-0 p-0"
      style={{
        position: 'relative',
        width: '100%',
        height: '100vh',
        maxHeight: '100vh',
        overflow: 'hidden',
        margin: 0,
        padding: 0,
      }}
    >
      <style>
        {`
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
        `}
      </style>
      <div ref={pagesContainerRef} style={pagesContainerStyle}>
        {pages.map((page: any, index: number) => renderPage(page, index))}
      </div>
      {renderPageIndicator()}
      {renderNavigationButtons()}
    </div>
  );
};

