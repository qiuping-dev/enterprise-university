import React from 'react';
import type { ComponentConfig } from '../../types';

interface ButtonProps {
  config: ComponentConfig;
  isSelected?: boolean;
  onClick?: () => void;
}

export const Button: React.FC<ButtonProps> = ({ config, isSelected, onClick }) => {
  const {
    text = '点击按钮',
    buttonType = 'primary',
    backgroundColor = '#1890ff',
    textColor = '#ffffff',
    fontSize = '16px',
    padding = '12px 24px',
    borderRadius = '4px',
    borderWidth = '0px',
    borderColor = '#1890ff',
    onClickAction = 'none',
    textAlign = 'center', // 'left' | 'center' | 'right'
  } = config.props;

  const handleButtonClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // 编辑模式下，点击按钮选中组件
    if (onClick) {
      onClick();
    }
    
    // 预览模式下执行按钮点击操作
    // 当前 click 动作不附带默认行为，仅保留事件结构用于后续扩展
    if (onClickAction === 'click') {
      return;
    }
  };

  // 根据按钮类型设置样式
  const getButtonStyle = (): React.CSSProperties => {
    const baseStyle: React.CSSProperties = {
      fontSize,
      padding,
      borderRadius,
      border: `${borderWidth} solid ${borderColor}`,
      cursor: 'pointer',
      textAlign: textAlign as 'left' | 'center' | 'right',
      transition: 'all 0.3s',
      fontWeight: '500',
      display: 'inline-block',
      userSelect: 'none',
      ...config.style,
    };

    switch (buttonType) {
      case 'primary':
        return {
          ...baseStyle,
          backgroundColor: (backgroundColor === 'none' || backgroundColor === 'transparent') ? 'transparent' : backgroundColor,
          color: textColor,
          border: borderWidth === '0px' ? 'none' : `${borderWidth} solid ${borderColor || backgroundColor}`,
        };
      case 'secondary':
        return {
          ...baseStyle,
          backgroundColor: (backgroundColor === 'none' || backgroundColor === 'transparent') ? 'transparent' : (backgroundColor || '#f0f0f0'),
          color: textColor || '#333',
          border: borderWidth === '0px' ? 'none' : `${borderWidth} solid ${borderColor || '#d9d9d9'}`,
        };
      case 'outline':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
          color: textColor || backgroundColor || '#1890ff',
          border: `${borderWidth || '1px'} solid ${borderColor || backgroundColor || '#1890ff'}`,
        };
      case 'text':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
          color: textColor || backgroundColor || '#1890ff',
          border: 'none',
          padding: '8px 16px',
        };
      default:
        return {
          ...baseStyle,
          backgroundColor: (backgroundColor === 'none' || backgroundColor === 'transparent') ? 'transparent' : backgroundColor,
          color: textColor,
        };
    }
  };

  const buttonStyle = getButtonStyle();

  // 根据位置设置容器样式
  const containerStyle: React.CSSProperties = {
    padding: '8px',
    border: isSelected ? '2px solid #1890ff' : '2px solid transparent',
    borderRadius: '4px',
    backgroundColor: isSelected ? '#e6f7ff' : 'transparent',
    display: 'inline-block',
    width: '100%',
    textAlign: textAlign as 'left' | 'center' | 'right',
  };

  return (
    <div
      style={containerStyle}
      onClick={onClick}
    >
      <button
        onClick={handleButtonClick}
        style={buttonStyle}
        onMouseEnter={(e) => {
          if (!isSelected) {
            e.currentTarget.style.opacity = '0.8';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.opacity = '1';
          e.currentTarget.style.transform = 'translateY(0)';
        }}
        onMouseDown={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
        }}
        onMouseUp={(e) => {
          e.currentTarget.style.transform = 'translateY(-1px)';
        }}
      >
        {text || '点击按钮'}
      </button>
    </div>
  );
};

