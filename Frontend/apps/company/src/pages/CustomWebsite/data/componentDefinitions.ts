import { ComponentType } from '../types';
import type { ComponentDefinition } from '../types';

export const componentDefinitions: ComponentDefinition[] = [
  {
    type: ComponentType.NAVIGATION,
    name: '导航栏',
    icon: '🧭',
    defaultProps: {
      items: ['首页', '关于', '产品', '联系我们'],
      logoImages: [],
      logoPosition: 'left', // Logo位置：'left' | 'center' | 'right'
      navAlign: 'center',
      activeColor: '#1890ff',
      activeBackgroundColor: '#e6f7ff',
      activeStyleType: 'underline', // 选中样式类型：'background' | 'underline' | 'both'（默认下划线）
      activeUnderlineColor: '#1890ff', // 选中项下划线颜色
      activeUnderlineHeight: '2px', // 选中项下划线高度
      textColor: '#333333', // 菜单项默认文字颜色
      pageLinks: [],
      position: 'static', // 'static' | 'fixed' | 'sticky'
      backgroundColor: 'transparent',
      backgroundOpacity: 1, // 背景透明度 0-1
      zIndex: 1000,
    },
  },
  {
    type: ComponentType.SLIDESHOW,
    name: '幻灯片',
    icon: '🎬',
    defaultProps: {
      images: [],
      autoplay: 0,
      linkToPageId: '',
      mediaTypes: [], // 数组，对应每个媒体项的类型：'image' | 'video'
      overlayText: '',
      overlayTextColor: '#ffffff',
      overlayTextSize: '24px',
      overlayTextPosition: 'center', // 'top' | 'center' | 'bottom'
    },
  },
  {
    type: ComponentType.IMAGE,
    name: '图片',
    icon: '🖼️',
    defaultProps: {
      src: '',
      alt: '图片',
      width: '100%',
      height: 'auto',
      linkToPageId: '',
      mediaType: 'image', // 'image' | 'video'
      overlayText: '',
      overlayTextColor: '#ffffff',
      overlayTextSize: '24px',
      overlayTextPosition: 'center', // 'top' | 'center' | 'bottom'
    },
  },
  {
    type: ComponentType.TEXT,
    name: '文本',
    icon: '📝',
    defaultProps: {
      content: '这是一段文本内容',
      fontSize: '16px',
      color: '#333',
      textAlign: 'left',
      fontWeight: 'normal',
      fontFamily: 'inherit',
    },
  },
  {
    type: ComponentType.IMAGE_TEXT,
    name: '图文',
    icon: '📄',
    defaultProps: {
      imagePosition: 'left',
      imageSrc: '',
      title: '标题',
      content: '这是一段图文内容描述',
      titleColor: '#333',
      titleFontSize: '18px',
      titleFontWeight: 'bold',
      titleFontFamily: 'inherit',
      contentColor: '#666',
      contentFontSize: '16px',
      contentFontWeight: 'normal',
      contentFontFamily: 'inherit',
      imageTextAlign: 'left',
      linkToPageId: '',
      mediaType: 'image', // 'image' | 'video'
      overlayText: '',
      overlayTextColor: '#ffffff',
      overlayTextSize: '24px',
      overlayTextPosition: 'center', // 'top' | 'center' | 'bottom'
    },
  },
  {
    type: ComponentType.ALBUM,
    name: '相册',
    icon: '🖼️',
    defaultProps: {
      images: [],
      columns: 2,
    },
  },
  {
    type: ComponentType.GRID_LAYOUT,
    name: '网格布局',
    icon: '⊞',
    defaultProps: {
      columns: 2,
      rows: 2,
      gap: '16px',
      cells: [],
    },
  },
  {
    type: ComponentType.BUTTON,
    name: '按钮',
    icon: '🔘',
    defaultProps: {
      text: '点击按钮',
      buttonType: 'primary', // 'primary' | 'secondary' | 'outline' | 'text'
      backgroundColor: '#1890ff',
      textColor: '#ffffff',
      fontSize: '16px',
      padding: '12px 24px',
      borderRadius: '4px',
      borderWidth: '0px',
      borderColor: '#1890ff',
      onClickAction: 'none', // 'none' | 'click'
      textAlign: 'center', // 'left' | 'center' | 'right'
    },
    defaultStyle: {
      display: 'inline-block',
      cursor: 'pointer',
      textAlign: 'center',
      transition: 'all 0.3s',
    },
  },
  {
    type: ComponentType.FULLSCREEN_PAGE,
    name: '全屏页面',
    icon: '📄',
    defaultProps: {
      pages: [
        {
          index: 0,
          background: {
            type: 'color',
            color: '#0a2463',
          },
          overlay: {
            show: true,
            color: 'rgba(0,0,0,0.5)',
            opacity: 0.5,
          },
          content: {
            items: [
              {
                type: 'text',
                text: '欢迎使用全屏页面组件',
                style: {
                  type: 'title',
                  color: '#ffffff',
                  fontSize: '2rem',
                  fontWeight: 'bold',
                  textAlign: 'center',
                },
              },
            ],
            position: 'center',
            align: 'center',
          },
          button: {
            show: false,
          },
          clickAction: 'next',
          showIndicator: true,
        },
      ],
      switchMode: ['scroll', 'click', 'keyboard'],
      switchAnimation: 'slide',
      throttleDelay: 800,
      pageIndicator: {
        show: true,
        position: 'right',
        style: 'dots',
        size: '8px',
        activeColor: '#00c1d4',
        inactiveColor: 'rgba(255,255,255,0.5)',
        spacing: '12px',
        clickable: true,
      },
      navigationButtons: {
        show: true,
        prevIcon: '‹',
        nextIcon: '›',
        position: 'sides',
        hideOnFirst: true,
        hideOnLast: true,
        style: {
          size: '48px',
          color: '#ffffff',
          background: 'rgba(255,255,255,0.1)',
          hoverBackground: 'rgba(255,255,255,0.2)',
          borderRadius: '50%',
        },
      },
      navigation: {
        enabled: false,  // 默认不启用
        config: null,
        pageLinks: [],
      },
    },
  },
];
