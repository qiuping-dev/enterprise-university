import React from 'react';
import { useDrop } from 'react-dnd';
import { Trash } from '@phosphor-icons/react';
import type { ComponentConfig } from '../types';
import { ComponentType } from '../types';
import { BaseComponent } from './base';
import { componentDefinitions } from '../data/componentDefinitions';
import { UnstyledButton } from '@mantine/core';

interface CanvasProps {
  components: ComponentConfig[];
  selectedId: string | null;
  onComponentAdd: (config: ComponentConfig) => void;
  onComponentSelect: (id: string | null) => void;
  onComponentDelete?: (id: string) => void;
  onConfigChange?: (config: ComponentConfig) => void;
  globalNavigation?: ComponentConfig | null;
}

export const Canvas: React.FC<CanvasProps> = ({
  components,
  selectedId,
  onComponentAdd,
  onComponentSelect,
  onComponentDelete,
  onConfigChange,
  globalNavigation,
}) => {
  const [{ isOver }, drop] = useDrop({
    accept: 'component',
    drop: (item: { type: ComponentType }) => {
      const definition = componentDefinitions.find((def) => def.type === item.type);
      if (definition) {
        const newConfig: ComponentConfig = {
          id: `${item.type}-${Date.now()}`,
          type: item.type,
          props: { ...definition.defaultProps },
          style: definition.defaultStyle,
        };
        onComponentAdd(newConfig);
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  });

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onComponentSelect(null);
    }
  };

  // 判断导航栏是否为fixed定位
  const isFixedNav = globalNavigation?.props?.position === 'fixed';
  const isStickyNav = globalNavigation?.props?.position === 'sticky';

  return (
    <div
      ref={drop as any}
      onClick={handleCanvasClick}
      style={{
        flex: 1,
        backgroundColor: isOver ? '#e6f7ff' : '#fafafa',
        padding: '24px 24px 0 24px',
        overflowY: 'auto',
          overflowX: 'hidden',
        marginBottom: '10px',
        minHeight: 0,
        transition: 'background-color 0.2s',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '1200px', margin: '0 auto', width: '100%', minHeight: '100%', paddingBottom: 0, position: 'relative' }}>
        {/* fixed定位的导航栏：使用sticky定位但不占位（通过负margin实现） */}
        {globalNavigation && isFixedNav && (
          <div
            style={{ 
              position: 'sticky', // 编辑模式下使用sticky代替fixed，以便滚动时能看到效果
              top: 0,
              width: '100%',
              zIndex: globalNavigation.props?.zIndex || 1000,
              marginBottom: '-16px', // 负margin抵消gap，使导航栏不占位
            }}
            onClick={(e) => {
              e.stopPropagation();
              onComponentSelect(globalNavigation.id);
            }}
          >
            <BaseComponent
              config={{
                ...globalNavigation,
                props: {
                  ...globalNavigation.props,
                  position: 'sticky', // 在编辑模式下使用sticky代替fixed
                },
              }}
              isSelected={selectedId === globalNavigation.id}
              onClick={() => onComponentSelect(globalNavigation.id)}
              onConfigChange={onConfigChange}
            />
            {selectedId === globalNavigation.id && onComponentDelete && (
              <UnstyledButton
                onClick={(e) => {
                  e.stopPropagation();
                  onComponentDelete(globalNavigation.id);
                }}
                style={{
                  position: 'absolute',
                  top: '6px',
                  right: '8px',
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  border: 'none',
                  color: '#ff4d4f',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  lineHeight: '1',
                  zIndex: (globalNavigation.props?.zIndex || 1000) + 1,
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                }}
              >
                <Trash size={14} weight="bold" />
              </UnstyledButton>
            )}
          </div>
        )}
        {/* static或sticky定位的导航栏：正常占位 */}
        {globalNavigation && !isFixedNav && (
          <div
            style={{ 
              position: isStickyNav ? 'sticky' : 'relative', 
              width: '100%',
              top: isStickyNav ? 0 : undefined,
              zIndex: isStickyNav ? (globalNavigation.props?.zIndex || 1000) : undefined,
              marginBottom: isStickyNav ? 0 : undefined,
            }}
            onClick={(e) => {
              e.stopPropagation();
              onComponentSelect(globalNavigation.id);
            }}
          >
            <BaseComponent
              config={{
                ...globalNavigation,
                props: {
                  ...globalNavigation.props,
                  position: globalNavigation.props?.position,
                },
              }}
              isSelected={selectedId === globalNavigation.id}
              onClick={() => onComponentSelect(globalNavigation.id)}
              onConfigChange={onConfigChange}
            />
            {selectedId === globalNavigation.id && onComponentDelete && (
              <UnstyledButton
                onClick={(e) => {
                  e.stopPropagation();
                  onComponentDelete(globalNavigation.id);
                }}
                style={{
                  position: 'absolute',
                  top: '6px',
                  right: '8px',
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  border: 'none',
                  color: '#ff4d4f',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  lineHeight: '1',
                  zIndex: (globalNavigation.props?.zIndex || 1000) + 1,
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                }}
              >
                <Trash size={14} weight="bold" />
              </UnstyledButton>
            )}
          </div>
        )}
        {/* 当前页面的组件 */}
        {components.length > 0 ? (
          components.map((config) => (
            <div
              key={config.id}
              style={{ position: 'relative', width: '100%' }}
              onClick={(e) => {
                e.stopPropagation();
                // 编辑模式下，点击组件始终是选中
                onComponentSelect(config.id);
              }}
            >
              <BaseComponent
                config={config}
                isSelected={selectedId === config.id}
                onClick={() => onComponentSelect(config.id)}
                onConfigChange={onConfigChange}
              />
              {selectedId === config.id && onComponentDelete && (
                <UnstyledButton
                  onClick={(e) => {
                    e.stopPropagation();
                    onComponentDelete(config.id);
                  }}
                  style={{
                    position: 'absolute',
                    top: '6px',
                    right: '8px',
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    border: 'none',
                    color: '#ff4d4f',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '14px',
                    lineHeight: '1',
                    zIndex: 10,
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                  }}
                >
                  <Trash size={14} weight="bold" />
                </UnstyledButton>
              )}
            </div>
          ))
        ) : (
          !globalNavigation && (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                flex: 1,
                minHeight: '400px',
                color: '#999',
              }}
            >
              <div
                style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '50%',
                  backgroundColor: '#e8e8e8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '32px',
                  marginBottom: '16px',
                }}
              >
                +
              </div>
              <div style={{ fontSize: '14px' }}>从左侧拖拽组件到此处开始搭建</div>
            </div>
          )
        )}
      </div>
    </div>
  );
};

