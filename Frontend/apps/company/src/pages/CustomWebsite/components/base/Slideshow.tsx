import React, { useState, useEffect } from 'react';
import type { ComponentConfig } from '../../types';
import { getImageUrl } from '../../utils/imageUrl';

interface SlideshowProps {
  config: ComponentConfig;
  isSelected?: boolean;
  onClick?: () => void;
}

export const Slideshow: React.FC<SlideshowProps> = ({ config, isSelected, onClick }) => {
  const { 
    images = [], 
    autoplay = 0, 
    mediaTypes = [],
    overlayText = '',
    overlayTextColor = '#ffffff',
    overlayTextSize = '24px',
    overlayTextPosition = 'center',
  } = config.props;

  const handleClick = () => {
    // 编辑模式下不执行跳转，只选中组件
    // 跳转功能只在预览模式下生效
    if (onClick) {
      onClick();
    }
  };
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // 当图片数组变化时，确保索引有效
  useEffect(() => {
    if (images.length > 0 && currentIndex >= images.length) {
      setCurrentIndex(0);
    }
  }, [images.length, currentIndex]);

  // 自动播放功能
  useEffect(() => {
    if (images.length <= 1) return;
    
    // 支持数字类型（秒数）或布尔值 false
    const autoplayValue = typeof autoplay === 'number' ? autoplay : autoplay === true ? 3 : 0;
    const autoplayInterval = autoplayValue > 0 ? autoplayValue * 1000 : null;
    
    // 只有在有自动播放间隔且未悬停时才启动
    if (autoplayInterval && !isHovered) {
      const timer = setInterval(() => {
        setCurrentIndex((prev) => {
          const next = (prev + 1) % images.length;
          return next;
        });
      }, autoplayInterval);
      
      return () => {
        clearInterval(timer);
      };
    }
    
    // 如果没有自动播放，返回清理函数（即使为空）
    return undefined;
  }, [autoplay, images.length, isHovered]);

  // 确保 currentIndex 不超出数组范围
  const safeIndex = images.length > 0 ? Math.min(currentIndex, images.length - 1) : 0;
  const currentMedia = images.length > 0 ? images[safeIndex] : null;
  const currentMediaUrl = currentMedia && typeof currentMedia === 'string' ? getImageUrl(currentMedia) : null;
  const currentMediaType = Array.isArray(mediaTypes) && mediaTypes[safeIndex] 
    ? mediaTypes[safeIndex] 
    : (currentMedia && typeof currentMedia === 'string' && currentMedia.startsWith('data:video') ? 'video' : 'image');
  const isVideo = currentMediaType === 'video' || (currentMedia && typeof currentMedia === 'string' && currentMedia.startsWith('data:video'));
  const hasMedia = !!currentMediaUrl;

  const handlePrevious = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (images.length > 0) {
      setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    }
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (images.length > 0) {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  // 文字覆盖位置样式
  const getOverlayTextStyle = (): React.CSSProperties => {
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
      zIndex: 20,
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

  return (
    <div
      onClick={handleClick}
      style={{
        position: 'relative',
        border: isSelected ? '2px solid #1890ff' : '1px solid #e8e8e8',
        borderRadius: '4px',
        overflow: 'hidden',
        backgroundColor: 'transparent',
        cursor: 'pointer',
        ...config.style,
      }}
    >
      <div
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          backgroundColor: '#f0f0f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '18px',
          color: '#999',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {hasMedia && currentMediaUrl ? (
          <>
            {isVideo ? (
              <video
                src={currentMediaUrl}
                style={{ width: '100%', height: 'auto', display: 'block' }}
                controls={false}
                autoPlay={false}
                loop
                muted
                playsInline
              />
            ) : (
              <img
                src={currentMediaUrl}
                alt={`幻灯片 ${safeIndex + 1}`}
                style={{ width: '100%', height: 'auto', display: 'block' }}
              />
            )}
            {overlayText && (
              <div style={getOverlayTextStyle()}>
                {overlayText.split('\n').map((line: string, index: number, array: string[]) => (
                  <React.Fragment key={index}>
                    {line}
                    {index < array.length - 1 && <br />}
                  </React.Fragment>
                ))}
              </div>
            )}
          </>
        ) : currentMedia ? (
          <span>{currentMedia}</span>
        ) : (
          <span>点击添加图片或视频</span>
        )}
        
        {/* 左右切换箭头 */}
        {images.length > 1 && isHovered && (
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
      {images.length > 1 && (
        <div
          style={{
            position: 'absolute',
            bottom: '16px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: '8px',
            zIndex: 10,
          }}
        >
          {images.map((_: any, index: number) => (
            <button
              key={index}
              onClick={(e) => {
                e.stopPropagation();
                setCurrentIndex(index);
              }}
              style={{
                width: '8px',
                height: '8px',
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

