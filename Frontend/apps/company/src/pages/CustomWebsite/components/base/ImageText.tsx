import React from 'react';
import type { ComponentConfig } from '../../types';
import { getImageUrl } from '../../utils/imageUrl';

interface ImageTextProps {
  config: ComponentConfig;
  isSelected?: boolean;
  onClick?: () => void;
}

export const ImageText: React.FC<ImageTextProps> = ({ config, isSelected, onClick }) => {
  const {
    imagePosition = 'left',
    imageSrc = '',
    title = '',
    content = '',
    imageTextAlign = 'top',
    textAlign = 'left',
    titleColor = '#333',
    titleFontSize = '18px',
    titleFontWeight = 'bold',
    titleFontFamily = 'inherit',
    contentColor = '#666',
    contentFontSize = '16px',
    contentFontWeight = 'normal',
    contentFontFamily = 'inherit',
    mediaType = 'image',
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

  const isVertical = imagePosition === 'top' || imagePosition === 'bottom';
  const isTop = imagePosition === 'top';
  const isLeft = imagePosition === 'left';

  const alignItemsMap: Record<string, string> = {
    top: 'flex-start',
    center: 'center',
    bottom: 'flex-end',
  };

  const alignItems = alignItemsMap[imageTextAlign] || 'flex-start';
  
  // 使用工具函数处理媒体URL
  const mediaUrl = getImageUrl(imageSrc);
  const isVideo = mediaType === 'video' || (typeof imageSrc === 'string' && imageSrc.startsWith('data:video'));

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
        display: 'flex',
        flexDirection: isVertical ? 'column' : (isLeft ? 'row' : 'row-reverse'),
        alignItems: alignItems,
        gap: '16px',
        padding: '16px',
        border: isSelected ? '2px solid #1890ff' : '1px solid #e8e8e8',
        borderRadius: '4px',
        backgroundColor: 'transparent',
        cursor: 'pointer',
        ...config.style,
      }}
    >
      {isVertical && isTop && (
        <div
          style={{
            width: '100%',
            backgroundColor: '#f0f0f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#999',
            flexShrink: 0,
            borderRadius: '4px',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          {mediaUrl ? (
            <>
              {isVideo ? (
                <video src={mediaUrl} style={{ width: '100%', height: 'auto', display: 'block' }} controls={false} autoPlay={false} loop muted playsInline />
              ) : (
                <img src={mediaUrl} alt="" style={{ width: '100%', height: 'auto', display: 'block' }} />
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
            <span style={{ fontSize: '14px' }}>{mediaType === 'video' ? '视频' : '图片'}</span>
          )}
        </div>
      )}
      {!isVertical && (
        <div
          style={{
            width: '200px',
            backgroundColor: '#f0f0f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#999',
            flexShrink: 0,
            borderRadius: '4px',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          {mediaUrl ? (
            <>
              {isVideo ? (
                <video src={mediaUrl} style={{ width: '100%', height: 'auto', display: 'block' }} controls={false} autoPlay={false} loop muted playsInline />
              ) : (
                <img src={mediaUrl} alt="" style={{ width: '100%', height: 'auto', display: 'block' }} />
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
            <span style={{ fontSize: '14px' }}>{mediaType === 'video' ? '视频' : '图片'}</span>
          )}
        </div>
      )}
      <div style={{ flex: 1, textAlign: textAlign }}>
        <h3
          style={{
            margin: '0 0 8px 0',
            fontSize: titleFontSize,
            fontWeight: titleFontWeight,
            color: titleColor,
            fontFamily: titleFontFamily,
            wordWrap: 'break-word',
            overflowWrap: 'break-word',
            wordBreak: 'break-word',
          }}
        >
          {title}
        </h3>
        <p
          style={{
            margin: 0,
            color: contentColor,
            lineHeight: '1.6',
            fontSize: contentFontSize,
            fontFamily: contentFontFamily,
            fontWeight: contentFontWeight,
            wordWrap: 'break-word',
            overflowWrap: 'break-word',
            wordBreak: 'break-word',
            whiteSpace: 'pre-wrap',
          }}
        >
          {content}
        </p>
      </div>
      {isVertical && !isTop && (
        <div
          style={{
            width: '100%',
            backgroundColor: '#f0f0f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#999',
            flexShrink: 0,
            borderRadius: '4px',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          {mediaUrl ? (
            <>
              {isVideo ? (
                <video src={mediaUrl} style={{ width: '100%', height: 'auto', display: 'block' }} controls={false} autoPlay={false} loop muted playsInline />
              ) : (
                <img src={mediaUrl} alt="" style={{ width: '100%', height: 'auto', display: 'block' }} />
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
            <span style={{ fontSize: '14px' }}>{mediaType === 'video' ? '视频' : '图片'}</span>
          )}
        </div>
      )}
    </div>
  );
};

