import type { CSSProperties } from 'react';

// 组件类型常量对象
const ComponentTypeValues = {
  NAVIGATION: 'navigation',
  SLIDESHOW: 'slideshow',
  IMAGE: 'image',
  TEXT: 'text',
  IMAGE_TEXT: 'imageText',
  ALBUM: 'album',
  GRID_LAYOUT: 'gridLayout',
  BUTTON: 'button',
  FULLSCREEN_PAGE: 'fullscreenPage',
} as const;

export const ComponentType = ComponentTypeValues;
export type ComponentType = typeof ComponentTypeValues[keyof typeof ComponentTypeValues];

// 组件配置接口
export interface ComponentConfig {
  id: string;
  type: ComponentType;
  props: Record<string, any>;
  style?: CSSProperties;
}

// 组件定义接口
export interface ComponentDefinition {
  type: ComponentType;
  name: string;
  icon: string;
  defaultProps: Record<string, any>;
  defaultStyle?: CSSProperties;
}

// 历史记录项
export interface HistoryItem {
  components: ComponentConfig[];
  timestamp: number;
}

// 页面配置接口
export interface PageConfig {
  id: string;
  name: string;
  components: ComponentConfig[];
  pageTypes?: ('official' | 'home')[]; // 页面类型：官网、首页，可以多选
}

