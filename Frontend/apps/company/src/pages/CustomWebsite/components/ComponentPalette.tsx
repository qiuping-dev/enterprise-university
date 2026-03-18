import React from 'react';
import { useDrag } from 'react-dnd';
import { 
  Compass, 
  Slideshow, 
  Image as ImageIcon, 
  FileText, 
  Article, 
  Images, 
  GridFour,
  CursorClick,
  SquaresFour
} from '@phosphor-icons/react';
import { ComponentType } from '../types';
import type { ComponentDefinition } from '../types';
import { componentDefinitions } from '../data/componentDefinitions';

interface ComponentPaletteProps {
  onComponentAdd?: (type: ComponentType) => void;
}

export const ComponentPalette: React.FC<ComponentPaletteProps> = () => {
  return (
    <div style={{ width: '180px', backgroundColor: '#fff', padding: '16px', overflowY: 'auto', height: '100%' }}>
      <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 'bold', color: '#333' }}>添加模块</h3>
      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '14px', color: '#666', marginBottom: '12px' }}>基础组件</div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '12px',
          }}
        >
          {componentDefinitions.map((def) => (
            <ComponentItem key={def.type} definition={def} />
          ))}
        </div>
      </div>
    </div>
  );
};

interface ComponentItemProps {
  definition: ComponentDefinition;
}

const ComponentItem: React.FC<ComponentItemProps> = ({ definition }) => {
  const [{ isDragging }, drag] = useDrag({
    type: 'component',
    item: { type: definition.type },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  // 根据组件类型选择对应的图标
  const getIcon = () => {
    switch (definition.type) {
      case ComponentType.NAVIGATION:
        return <Compass size={24} weight="regular" color="#1890ff" />;
      case ComponentType.SLIDESHOW:
        return <Slideshow size={24} weight="regular" color="#1890ff" />;
      case ComponentType.IMAGE:
        return <ImageIcon size={24} weight="regular" color="#1890ff" />;
      case ComponentType.TEXT:
        return <FileText size={24} weight="regular" color="#1890ff" />;
      case ComponentType.IMAGE_TEXT:
        return <Article size={24} weight="regular" color="#1890ff" />;
      case ComponentType.ALBUM:
        return <Images size={24} weight="regular" color="#1890ff" />;
      case ComponentType.GRID_LAYOUT:
        return <GridFour size={24} weight="regular" color="#1890ff" />;
      case ComponentType.BUTTON:
        return <CursorClick size={24} weight="regular" color="#1890ff" />;
      case ComponentType.FULLSCREEN_PAGE:
        return <SquaresFour size={24} weight="regular" color="#1890ff" />;
      default:
        return <div style={{ fontSize: '24px' }}>{definition.icon}</div>;
    }
  };

  return (
    <div
      ref={drag as any}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '12px',
        backgroundColor: isDragging ? '#e6f7ff' : '#f9f9f9',
        borderRadius: '4px',
        cursor: 'grab',
        opacity: isDragging ? 0.5 : 1,
        transition: 'all 0.2s',
        border: '1px solid #e8e8e8',
      }}
      onMouseEnter={(e) => {
        if (!isDragging) {
          e.currentTarget.style.backgroundColor = '#f0f0f0';
        }
      }}
      onMouseLeave={(e) => {
        if (!isDragging) {
          e.currentTarget.style.backgroundColor = '#f9f9f9';
        }
      }}
    >
      <div style={{ marginBottom: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {getIcon()}
      </div>
      <div style={{ fontSize: '12px', color: '#333', textAlign: 'center' }}>{definition.name}</div>
    </div>
  );
};


