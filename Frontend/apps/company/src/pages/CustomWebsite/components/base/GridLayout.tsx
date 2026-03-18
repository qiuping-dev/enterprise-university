import React, { useEffect, useRef } from 'react';
import type { ComponentConfig } from '../../types';
import { getImageUrl } from '../../utils/imageUrl';

interface GridLayoutProps {
  config: ComponentConfig;
  isSelected?: boolean;
  onClick?: () => void;
}

export const GridLayout: React.FC<GridLayoutProps> = ({ config, isSelected, onClick }) => {
  const { columns = 2, rows = 2, gap = '16px', cells = [], autoScroll = false, cellWidth, cellHeight } = config.props;
  const containerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const scrollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleClick = () => {
    // 编辑模式下不执行跳转，只选中组件
    // 跳转功能只在预览模式下生效
    if (onClick) {
      onClick();
    }
  };
  const totalCells = columns * rows;

  // 实现无缝无限滚动
  useEffect(() => {
    const startInfiniteScroll = () => {
      if (!gridRef.current || !containerRef.current) return;
      
      // 清除之前的定时器
      if (scrollIntervalRef.current) {
        clearInterval(scrollIntervalRef.current);
        scrollIntervalRef.current = null;
      }
      
      // 如果开启自动滚动，启动无缝滚动
      if (autoScroll) {
        // 等待DOM更新完成
        setTimeout(() => {
          if (!gridRef.current || !containerRef.current) return;
          
          const grid = gridRef.current;
          const container = containerRef.current;
          
          // 检查内容是否溢出（需要滚动）
          const containerWidth = container.offsetWidth;
          const gridScrollWidth = grid.scrollWidth;
          
          // 只有当内容宽度大于容器宽度时才需要滚动
          if (gridScrollWidth <= containerWidth) {
            // 内容未溢出，不需要滚动
            grid.scrollLeft = 0;
            return;
          }
          
          // 计算原始内容的宽度（复制前的内容，即总宽度的一半）
          const originalWidth = gridScrollWidth / 2;
          
          // 重置滚动位置到开始
          grid.scrollLeft = 0;
          
          // 计算每次滚动的距离（一列的宽度）
          const firstCell = grid.children[0] as HTMLElement;
          if (firstCell && grid.children.length > 0) {
            const cellWidthValue = firstCell.offsetWidth;
            const gapValue = typeof gap === 'string' ? parseInt(gap) || 16 : gap || 16;
            const scrollAmount = cellWidthValue + gapValue;
            
            scrollIntervalRef.current = setInterval(() => {
              if (!gridRef.current) return;
              
              const grid = gridRef.current;
              const currentScroll = grid.scrollLeft;
              
              // 统一向左滚动（scrollLeft 增加）
              const nextScroll = currentScroll + scrollAmount;
              
              // 如果滚动到原始内容的末尾（复制内容的开始），无缝跳回原始内容的开始
              if (nextScroll >= originalWidth) {
                // 无缝跳回：计算超出部分，从0开始继续滚动，实现无限循环
                const overflow = nextScroll - originalWidth;
                grid.scrollLeft = overflow;
              } else {
                // 正常向左滚动
                grid.scrollLeft = nextScroll;
              }
            }, 3000);
          }
        }, 100);
      } else {
        // 关闭自动滚动时重置滚动位置
        if (gridRef.current) {
          gridRef.current.scrollLeft = 0;
        }
      }
    };
    
    // 初始启动（延迟以确保DOM渲染完成）
    const timeoutId = setTimeout(startInfiniteScroll, 100);
    
    // 监听窗口大小变化和容器大小变化
    const resizeObserver = new ResizeObserver(() => {
      setTimeout(startInfiniteScroll, 50);
    });
    
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    if (gridRef.current) {
      resizeObserver.observe(gridRef.current);
    }
    
    // 监听窗口resize事件
    window.addEventListener('resize', startInfiniteScroll);
    
    return () => {
      resizeObserver.disconnect();
      clearTimeout(timeoutId);
      window.removeEventListener('resize', startInfiniteScroll);
      if (scrollIntervalRef.current) {
        clearInterval(scrollIntervalRef.current);
        scrollIntervalRef.current = null;
      }
    };
  }, [autoScroll, columns, gap, cells, totalCells, cellWidth]);

  // 确保 cells 数组长度与格子数量匹配，并确保每个 cell 都有正确的结构
  const gridCells = Array.from({ length: totalCells }).map((_, index) => {
    const cell = cells[index];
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

  return (
    <div
      ref={containerRef}
      onClick={handleClick}
      style={{
        padding: '16px',
        border: isSelected ? '2px solid #1890ff' : '1px solid #e8e8e8',
        borderRadius: '4px',
        backgroundColor: 'transparent',
        cursor: 'pointer',
        overflow: 'hidden',
        ...config.style,
      }}
    >
      <div
        ref={gridRef}
        style={{
          display: 'grid',
          gridTemplateColumns: cellWidth 
            ? `repeat(${autoScroll ? columns * 2 : columns}, ${cellWidth})`
            : (autoScroll ? `repeat(${columns * 2}, minmax(200px, 1fr))` : `repeat(${columns}, 1fr)`),
          gridTemplateRows: cellHeight 
            ? `repeat(${rows}, ${cellHeight})`
            : `repeat(${rows}, 1fr)`,
          gap,
          minHeight: '200px',
          width: '100%',
          overflowX: autoScroll || (cellWidth && typeof cellWidth === 'string' && cellWidth.includes('%')) ? 'auto' : 'visible',
          overflowY: 'visible',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          WebkitOverflowScrolling: 'touch',
          ...(autoScroll || (cellWidth && typeof cellWidth === 'string' && cellWidth.includes('%')) ? {
            scrollBehavior: 'smooth',
          } : {}),
        }}
        className="grid-layout-scroll"
      >
        {/* 原始内容 */}
        {gridCells.map((cell: any, index: number) => {
          const isImage = cell.type === 'image' && cell.src && cell.src.trim() !== '';
          const cellImageUrl = isImage && typeof cell.src === 'string' ? getImageUrl(cell.src) : null;
          const isImageUrl = !!cellImageUrl;
          const displayContent = cell.content !== undefined && cell.content !== null ? String(cell.content) : '';
          const hasContent = displayContent.trim() !== '';
          
          return (
            <div
              key={index}
              onClick={(e) => {
                e.stopPropagation();
              }}
              style={{
                backgroundColor: '#f9f9f9',
                border: '1px dashed #d9d9d9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#999',
                borderRadius: '4px',
                padding: '8px',
                minHeight: '60px',
                overflow: 'visible',
              }}
            >
              {isImageUrl && cellImageUrl ? (
                <img
                  src={cellImageUrl}
                  alt={cell.alt || `栅格 ${index + 1}`}
                  style={{
                    width: '100%',
                    height: 'auto',
                    display: 'block',
                    borderRadius: '4px',
                  }}
                />
              ) : (
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: cell.fontSize || '14px',
                    fontFamily: cell.fontFamily || 'inherit',
                    fontWeight: cell.fontWeight || 'normal',
                    color: cell.color || (hasContent ? '#333' : '#999'),
                    wordBreak: 'break-word',
                    overflowWrap: 'break-word',
                    wordWrap: 'break-word',
                    textAlign: 'center',
                    whiteSpace: 'pre-wrap',
                    padding: '4px',
                  }}
                >
                  {hasContent ? displayContent : `栅格 ${index + 1}`}
                </div>
              )}
            </div>
          );
        })}
        {/* 复制内容以实现无缝循环 */}
        {autoScroll && gridCells.map((cell: any, index: number) => {
          const isImage = cell.type === 'image' && cell.src && cell.src.trim() !== '';
          const cellImageUrl = isImage && typeof cell.src === 'string' ? getImageUrl(cell.src) : null;
          const isImageUrl = !!cellImageUrl;
          const displayContent = cell.content !== undefined && cell.content !== null ? String(cell.content) : '';
          const hasContent = displayContent.trim() !== '';
          
          return (
            <div
              key={`duplicate-${index}`}
              onClick={(e) => {
                e.stopPropagation();
              }}
              style={{
                backgroundColor: '#f9f9f9',
                border: '1px dashed #d9d9d9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#999',
                borderRadius: '4px',
                padding: '8px',
                minHeight: '60px',
                overflow: 'visible',
              }}
            >
              {isImageUrl && cellImageUrl ? (
                <img
                  src={cellImageUrl}
                  alt={cell.alt || `栅格 ${index + 1}`}
                  style={{
                    width: '100%',
                    height: 'auto',
                    display: 'block',
                    borderRadius: '4px',
                  }}
                />
              ) : (
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: cell.fontSize || '14px',
                    fontFamily: cell.fontFamily || 'inherit',
                    fontWeight: cell.fontWeight || 'normal',
                    color: cell.color || (hasContent ? '#333' : '#999'),
                    wordBreak: 'break-word',
                    overflowWrap: 'break-word',
                    wordWrap: 'break-word',
                    textAlign: 'center',
                    whiteSpace: 'pre-wrap',
                    padding: '4px',
                  }}
                >
                  {hasContent ? displayContent : `栅格 ${index + 1}`}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

