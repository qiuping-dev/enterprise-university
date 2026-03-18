import React from 'react';
import type { ComponentConfig } from '../../types';
import { getImageUrl } from '../../utils/imageUrl';

interface AlbumProps {
  config: ComponentConfig;
  isSelected?: boolean;
  onClick?: () => void;
}

export const Album: React.FC<AlbumProps> = ({ config, isSelected, onClick }) => {
  const {
    images = [],
    columns = 2,
  } = config.props;

  const handleClick = () => {
    // 编辑模式下不执行跳转，只选中组件
    // 跳转功能只在预览模式下生效
    if (onClick) {
      onClick();
    }
  };

  return (
    <div
      onClick={handleClick}
      style={{
        padding: '16px',
        border: isSelected ? '2px solid #1890ff' : '1px solid #e8e8e8',
        borderRadius: '4px',
        backgroundColor: 'transparent',
        cursor: 'pointer',
        ...config.style,
      }}
    >
      {images.length > 0 ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${columns}, 1fr)`,
            gap: '16px',
          }}
        >
          {images.map((image: any, index: number) => {
            const imageUrl = typeof image === 'string' ? getImageUrl(image) : null;
            const isImageUrl = !!imageUrl;
            return (
              <div
                key={index}
                style={{
                  backgroundColor: '#f0f0f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#999',
                  borderRadius: '4px',
                  overflow: 'visible',
                }}
              >
                {isImageUrl && imageUrl ? (
                  <img src={imageUrl} alt={`相册图片 ${index + 1}`} style={{ width: '100%', height: 'auto', display: 'block' }} />
                ) : (
                  <span style={{ fontSize: '14px' }}>{image || `图片 ${index + 1}`}</span>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div
          style={{
            padding: '40px',
            textAlign: 'center',
            color: '#999',
            fontSize: '14px',
            backgroundColor: '#f9f9f9',
            borderRadius: '4px',
          }}
        >
          点击添加图片
        </div>
      )}
    </div>
  );
};

