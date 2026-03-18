import React from 'react';
import type { ComponentConfig } from '../../types';
import { getImageUrl } from '../../utils/imageUrl';

interface ImageProps {
  config: ComponentConfig;
  isSelected?: boolean;
  onClick?: () => void;
}

export const Image: React.FC<ImageProps> = ({ config, isSelected, onClick }) => {
  const { 
    src, 
    alt = '图片', 
    width, 
    height,
    mediaType = 'image',
    overlayText = '',
    overlayTextColor = '#ffffff',
    overlayTextSize = '24px',
    overlayTextPosition = 'center',
  } = config.props;
  
  // 使用工具函数处理媒体URL
  const mediaUrl = src ? getImageUrl(src) : '';
  const isVideo = mediaType === 'video' || (typeof src === 'string' && src.startsWith('data:video'));

  const handleClick = () => {
    // 编辑模式下不执行跳转，只选中组件
    // 跳转功能只在预览模式下生效
    if (onClick) {
      onClick();
    }
  };

  // 媒体样式：宽度100%，高度自适应
  const mediaStyle: React.CSSProperties = {
    display: 'block',
    width: '100%',
    height: 'auto',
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

  return (
    <div
      onClick={handleClick}
      style={{
        border: isSelected ? '2px solid #1890ff' : '1px solid #e8e8e8',
        borderRadius: '4px',
        overflow: 'hidden',
        cursor: 'pointer',
        position: 'relative',
        backgroundColor: 'transparent',
        display: 'block',
        width: '100%',
        ...config.style,
      }}
    >
      {mediaUrl ? (
        <>
          {isVideo ? (
            <video
              src={mediaUrl}
              style={mediaStyle}
              controls={false}
              autoPlay={false}
              loop
              muted
              playsInline
            />
          ) : (
            <img
              src={mediaUrl}
              alt={alt}
              style={mediaStyle}
              onError={(e) => {
                console.error('图片加载失败:', mediaUrl);
                // 如果图片加载失败，显示占位符
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
              }}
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
      ) : (
        <div
          style={{
            width: width || '200px',
            height: height === 'auto' ? '200px' : (height || '200px'),
            backgroundColor: '#f0f0f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#999',
            fontSize: '14px',
          }}
        >
          点击上传{mediaType === 'video' ? '视频' : '图片'}
        </div>
      )}
    </div>
  );
};

