import React from 'react';
import type { ComponentConfig } from '../../types';

interface TextProps {
  config: ComponentConfig;
  isSelected?: boolean;
  onClick?: () => void;
}

export const Text: React.FC<TextProps> = ({ config, isSelected, onClick }) => {
  const {
    content = '',
    fontSize = '16px',
    color = '#333',
    textAlign = 'left',
    fontWeight = 'normal',
    fontFamily = 'inherit',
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
        fontSize,
        color,
        textAlign,
        fontWeight,
        fontFamily,
        whiteSpace: 'pre-wrap',
        wordWrap: 'break-word',
        overflowWrap: 'break-word',
        padding: '12px',
        border: isSelected ? '2px solid #1890ff' : '2px solid transparent',
        borderRadius: '4px',
        backgroundColor: isSelected ? '#e6f7ff' : 'transparent',
        cursor: 'pointer',
        minHeight: '40px',
      }}
    >
      {content || <span style={{ color: '#999' }}>文本内容</span>}
    </div>
  );
};
