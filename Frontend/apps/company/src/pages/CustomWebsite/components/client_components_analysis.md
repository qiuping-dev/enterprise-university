# Guide 页面组件分析文档

## 概述
本文档分析了 `Guide.vue` 页面（引导页）中的所有布局内容，提取出可自定义配置的组件模块，用于页面装修系统。组件设计采用**强整合**策略，将相关功能归类为功能强大的组件，而非碎片化的小组件。

---

## 一、基础布局组件

### 1. **导航栏组件 (Navigation)** ✅ 已存在
**位置**: Guide.vue (top-navbar)  
**功能**: 网站顶部导航栏，支持移动端菜单  
**可配置项**:
- Logo 图片列表（支持多个 Logo）
- Logo 点击行为（跳转到首页）
- 导航菜单项列表（文本、跳转页面索引）
- 移动端汉堡菜单按钮
- 移动端菜单遮罩层
- 菜单项激活状态（根据当前页面）
- 背景色/透明度
- 粘性定位（sticky）
- 响应式显示/隐藏

---

## 二、核心功能组件

### 2. **全屏页面组件 (Fullscreen Page)**
**位置**: Guide.vue (guide-slider, guide-page)  
**功能**: 全屏滚动页面容器，整合了页面管理、导航、背景媒体、内容展示等所有功能  
**可配置项**:

#### 2.1 容器级别配置
- **页面列表**（多个页面项，每个页面可独立配置）
- **页面切换方式**（滚动/点击/滑动/键盘方向键）
- **切换动画效果**（滑动/淡入淡出）
- **切换节流时间**（防止频繁切换）
- **当前页面索引**
- **页面切换回调**
- **背景色**
- **容器样式**

#### 2.2 页面指示器配置
- **是否显示页面指示器**
- **指示器样式**（点/数字/进度条）
- **指示器位置**（左侧/右侧/底部/顶部）
- **指示器大小**
- **激活状态颜色**
- **未激活状态颜色**
- **点击跳转功能**
- **间距**

#### 2.3 导航按钮配置
- **是否显示导航按钮**
- **按钮文本/图标**（上一页/下一页）
- **显示条件**（第一页隐藏上一页，最后一页隐藏下一页）
- **按钮位置**（左侧/右侧）
- **按钮样式**（大小、颜色、背景、圆角）
- **悬停效果**
- **点击行为**

#### 2.4 单个页面项配置（每个页面可独立配置）

**背景媒体配置**:
- **背景类型**（视频/图片/纯色/渐变）
- **视频轮播配置**（当背景类型为视频时）:
  - 视频列表（URL、类型）
  - 轮播间隔时间（秒）
  - 切换效果（淡入淡出/3D旋转）
  - 自动播放
  - 循环播放
  - 静音
  - 预加载策略（auto/metadata/none）
  - 视频滤镜效果（亮度、饱和度）
  - 视频尺寸（cover/contain）
  - 设备适配策略（PC/移动端/微信端显示不同内容）
- **图片轮播配置**（当背景类型为图片时）:
  - 图片列表（URL、alt 文本）
  - 轮播间隔时间（秒）
  - 切换效果（淡入淡出/滑动）
  - 自动播放
  - 图片尺寸（cover/contain）
  - 设备适配策略
  - 懒加载策略（仅在当前页面显示时加载）

**背景遮罩配置**:
- **是否显示遮罩**
- **遮罩颜色**
- **遮罩透明度**（0-1）
- **遮罩渐变效果**
- **位置**（固定/相对）
- **层级**（z-index）
- **动画效果**

**内容展示配置**:
- **内容列表**（支持多个内容块）:
  - **文本内容**:
    - 文本内容（支持多行、HTML）
    - 文本类型（标题/正文/高亮）
    - 文字颜色（白色/黄色/自定义）
    - 文字大小
    - 文字样式（粗体、斜体、字间距、行高）
    - 文字对齐方式（左/中/右）
  - **数字高亮**:
    - 数字文本
    - 数字颜色（高亮色）
    - 数字大小
    - 前后文本
    - 布局方式（行内/块级）
    - 字体粗细
    - 字间距
  - **文本容器**（分组容器）:
    - 容器样式类名
    - 文本内容列表
    - 文字颜色、大小、行高、字间距
    - 对齐方式
    - 内边距、外边距
- **内容位置**（上/中/下/左/右）
- **内容对齐方式**（左/中/右）
- **内容容器内边距**
- **内容容器最大宽度**
- **响应式字体大小**
- **动画效果**（淡入/滑动）

**按钮配置**（可选）:
- **是否显示按钮**
- **按钮文本**
- **按钮样式**（大小、颜色、背景、圆角、阴影）
- **按钮图标**（可选）
- **点击行为**（打开弹窗/跳转页面/自定义函数）
- **按钮位置**
- **悬停效果**
- **动画效果**（脉冲/缩放）
- **响应式样式**

**页面行为配置**:
- **点击行为**（跳转下一页/自定义/无）
- **页面样式类名**
- **响应式适配**
- **是否在当前页面显示指示器**

#### 2.5 设备适配配置
- **设备类型检测**（移动端/PC端）
- **微信浏览器检测**
- **屏幕尺寸检测**
- **根据设备类型显示不同内容**（如：PC端显示视频，微信端显示图片）
- **响应式样式切换**

---

## 组件分类总结

### 基础组件（已存在）
1. ✅ **导航栏** (Navigation)

### 需要新增的组件（1个）

#### 核心功能组件（1个）
1. ⭐ **全屏页面** (Fullscreen Page)
   - 整合了页面容器、页面项、页面指示器、导航按钮
   - 整合了背景媒体（视频轮播、图片轮播）
   - 整合了背景遮罩
   - 整合了内容展示（文本叠加、数字高亮、文本容器）
   - 整合了按钮（进入按钮）
   - 整合了设备检测和适配
   - 一个组件实现完整的全屏页面功能

---

## 组件优先级建议

### 高优先级（核心功能，必须实现）
1. **全屏页面组件** - 页面核心组件，整合所有功能

---

## 组件设计理念

### 1. 强整合策略
- **一个组件解决一个完整场景**：全屏页面组件整合了所有页面相关的功能
- **减少组件数量**：从原来的10+个组件整合为1个核心组件
- **提高可配置性**：通过丰富的配置项实现各种效果，而不是通过组合多个组件

### 2. 配置驱动
- **所有功能通过配置项控制**：是否显示、样式、行为等都可以配置
- **页面项独立配置**：每个页面可以有不同的背景、内容、按钮等
- **设备适配配置**：通过配置实现不同设备显示不同内容

### 3. 功能模块化
虽然整合为一个组件，但内部功能模块清晰：
- **页面管理模块**：页面列表、切换、指示器、导航按钮
- **背景媒体模块**：视频/图片轮播、遮罩
- **内容展示模块**：文本、数字高亮、文本容器
- **交互模块**：按钮、点击行为
- **适配模块**：设备检测、响应式

---

## 特殊功能说明

### 1. 设备适配策略
- **PC端**: 显示视频轮播、3D视频效果
- **移动端非微信**: 显示图片轮播或视频轮播
- **移动端微信**: 仅显示图片轮播（微信视频限制）
- **配置方式**: 在背景媒体配置中设置 `deviceAdapt` 策略

### 2. 性能优化
- **懒加载策略**: 图片/视频仅在当前页面显示时加载
- **预加载策略**: 视频预加载策略可配置（auto/metadata/none）
- **节流控制**: 页面切换支持节流，避免频繁切换

### 3. 交互方式
- **PC端**: 鼠标滚轮、点击、键盘方向键
- **移动端**: 触摸滑动、点击
- **统一配置**: 通过 `switchMode` 配置支持的交互方式

### 4. 动画效果
- **页面切换**: 滑动动画
- **媒体切换**: 淡入淡出、3D旋转
- **文本动画**: 淡入、滑动
- **按钮动画**: 脉冲、缩放
- **统一配置**: 通过 `switchAnimation` 和各个模块的动画配置项控制

---

## 注意事项

1. **响应式设计**: 组件必须支持移动端适配
2. **设备检测**: 需要根据设备类型（PC/移动端/微信端）显示不同内容
3. **性能优化**: 图片/视频懒加载，避免一次性加载所有资源
4. **动画性能**: 注意动画性能优化，使用 CSS3 硬件加速
5. **触摸交互**: 移动端需要支持触摸滑动，设置合适的滑动阈值
6. **键盘支持**: PC端需要支持键盘导航（方向键）
7. **无障碍访问**: 考虑屏幕阅读器支持，添加适当的 ARIA 标签
8. **浏览器兼容**: 注意视频格式兼容性（MP4）
9. **微信限制**: 微信浏览器对视频播放有特殊限制，需要特殊处理
10. **字体加载**: 使用 Google Fonts，注意加载性能

---

## 数据配置示例

### 全屏页面完整配置示例
```json
{
  "type": "fullscreenPage",
  "props": {
    "pages": [
      {
        "index": 0,
        "background": {
          "type": "video",
          "videos": [
            { "src": "/p1-1.mp4", "type": "video/mp4" }
          ],
          "carousel": {
            "interval": 5000,
            "effect": "fade",
            "autoplay": true,
            "loop": true,
            "muted": true,
            "preload": "auto",
            "filter": {
              "brightness": 0.65,
              "saturate": 1.1
            },
            "objectFit": "cover",
            "deviceAdapt": {
              "pc": "video",
              "mobile": "video",
              "wechat": "image"
            }
          }
        },
        "overlay": {
          "show": true,
          "color": "rgba(0,0,0,0.5)",
          "opacity": 0.5,
          "gradient": false,
          "position": "relative"
        },
        "content": {
          "items": [
            {
              "type": "text",
              "text": "青年大学生就业",
              "style": {
                "type": "title",
                "color": "#ffffff",
                "fontSize": "2rem",
                "fontWeight": "bold",
                "letterSpacing": "0.1em",
                "textAlign": "center"
              }
            },
            {
              "type": "text",
              "text": "是全球共同关注的议题",
              "style": {
                "color": "#ffffff",
                "fontSize": "1rem",
                "textAlign": "center"
              }
            },
            {
              "type": "text",
              "text": "全球每年新增高校毕业生超",
              "style": {
                "color": "#ffffff",
                "textAlign": "center"
              },
              "numberHighlight": {
                "text": "8000万人",
                "color": "#ffd700",
                "fontSize": "1.5rem",
                "fontWeight": "bold"
              }
            }
          ],
          "position": "center",
          "align": "center",
          "maxWidth": "800px",
          "padding": "2rem",
          "animation": "fadeIn"
        },
        "button": {
          "show": false
        },
        "clickAction": "next",
        "showIndicator": true
      },
      {
        "index": 1,
        "background": {
          "type": "image",
          "images": [
            { "src": "/page2-1.png", "alt": "背景图片1" },
            { "src": "/page2-2.png", "alt": "背景图片2" },
            { "src": "/page2-3.png", "alt": "背景图片3" }
          ],
          "carousel": {
            "interval": 4000,
            "effect": "fade",
            "autoplay": true,
            "objectFit": "cover",
            "lazyLoad": true
          }
        },
        "overlay": {
          "show": true,
          "color": "rgba(0,0,0,0.4)",
          "opacity": 0.4
        },
        "content": {
          "items": [
            {
              "type": "container",
              "items": [
                { "type": "text", "text": "当下", "style": { "color": "#ffffff" } },
                { "type": "text", "text": "全球经济增长新动能方向已明确", "style": { "color": "#ffffff" } },
                { "type": "text", "text": "就是撬动地方经济", "style": { "color": "#ffffff" } }
              ],
              "style": {
                "textAlign": "center",
                "marginBottom": "2rem"
              }
            },
            {
              "type": "text",
              "text": "发展地方经济全球化<br>成为未来主轴",
              "style": {
                "type": "title",
                "color": "#ffd700",
                "fontSize": "2.5rem",
                "fontWeight": "bold",
                "textAlign": "center"
              }
            }
          ],
          "position": "center",
          "align": "center"
        },
        "button": {
          "show": false
        },
        "clickAction": "next",
        "showIndicator": true
      },
      {
        "index": 6,
        "background": {
          "type": "video",
          "videos": [
            { "src": "/p6-1.mp4" },
            { "src": "/p6-2.mp4" },
            { "src": "/p6-3.mp4" }
          ],
          "carousel": {
            "interval": 9000,
            "effect": "3d",
            "autoplay": true,
            "loop": true,
            "muted": true,
            "deviceAdapt": {
              "pc": "video",
              "mobile": "image",
              "wechat": "image"
            }
          }
        },
        "overlay": {
          "show": true,
          "color": "rgba(0,0,0,0.5)"
        },
        "content": {
          "items": [
            {
              "type": "text",
              "text": "精准匹配\"智库+AI\"赋能地方经济<br>全球化的复合型能力人才需求",
              "style": {
                "type": "title",
                "color": "#ffd700",
                "fontSize": "2rem",
                "fontWeight": "bold",
                "textAlign": "center",
                "letterSpacing": "0.28em"
              }
            },
            {
              "type": "text",
              "text": "为资源对接、产品出海、业务全球战略布局等关键任务培养直接人才支撑",
              "style": {
                "color": "#ffffff",
                "textAlign": "center",
                "marginTop": "1rem"
              }
            }
          ],
          "position": "center",
          "align": "center"
        },
        "button": {
          "show": true,
          "text": "如何报名",
          "style": {
            "size": "large",
            "color": "#ffffff",
            "background": "rgba(255,255,255,0.1)",
            "border": "1px solid rgba(255,255,255,0.3)",
            "borderRadius": "8px",
            "padding": "1rem 2rem",
            "fontSize": "1.1rem"
          },
          "hover": {
            "background": "rgba(255,255,255,0.2)"
          },
          "animation": "pulse",
          "action": {
            "type": "custom",
            "handler": "openRegistrationPages"
          }
        },
        "clickAction": "next",
        "showIndicator": true
      }
    ],
    "switchMode": ["scroll", "click", "keyboard"],
    "switchAnimation": "slide",
    "throttleDelay": 800,
    "pageIndicator": {
      "show": true,
      "position": "right",
      "style": "dots",
      "size": "8px",
      "activeColor": "#00c1d4",
      "inactiveColor": "rgba(255,255,255,0.5)",
      "spacing": "12px",
      "clickable": true
    },
    "navigationButtons": {
      "show": true,
      "prevIcon": "‹",
      "nextIcon": "›",
      "position": "sides",
      "hideOnFirst": true,
      "hideOnLast": true,
      "style": {
        "size": "48px",
        "color": "#ffffff",
        "background": "rgba(255,255,255,0.1)",
        "hoverBackground": "rgba(255,255,255,0.2)",
        "borderRadius": "50%"
      }
    },
    "deviceDetection": {
      "enabled": true,
      "detectMobile": true,
      "detectWeChat": true,
      "detectScreenSize": true
    }
  }
}
```

---

## 组件优势

### 1. 功能完整
- 一个组件实现完整的全屏页面功能
- 无需组合多个组件
- 配置简单直观

### 2. 高度可配置
- 每个页面可独立配置
- 所有功能通过配置项控制
- 支持设备适配配置

### 3. 易于维护
- 组件数量少，维护成本低
- 功能模块清晰
- 配置结构清晰

### 4. 性能优化
- 内置懒加载策略
- 内置节流控制
- 内置设备适配优化
