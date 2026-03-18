import React, { useEffect, useRef, useState } from 'react';
import { Trash, Plus, X } from '@phosphor-icons/react';
import type { ComponentConfig, PageConfig } from '../types';
import { ComponentType } from '../types';
import { componentDefinitions } from '../data/componentDefinitions';
import { usePageContextOptional } from './PageBuilder';
import { getImageUrl } from '../utils/imageUrl';
import { toHexColor } from '../utils/colorUtils';

interface PropertyPanelProps {
  selectedConfig: ComponentConfig | null;
  onConfigChange: (config: ComponentConfig) => void;
  currentPage?: PageConfig | null;
  onPageChange?: (pageId: string, updater: (page: PageConfig) => PageConfig) => void;
}

interface SliderInputProps {
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
}

const SliderInput: React.FC<SliderInputProps> = ({ min, max, value, onChange }) => {
  const sliderRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (sliderRef.current) {
      const percentage = ((value - min) / (max - min)) * 100;
      sliderRef.current.style.background = `linear-gradient(to right, #1890ff ${percentage}%, #e8e8e8 ${percentage}%)`;
    }
  }, [value, min, max]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseInt(e.target.value, 10);
    onChange(newValue);
  };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const target = e.target;
    const newValue = parseInt(target.value, 10);
    const percentage = ((newValue - min) / (max - min)) * 100;
    target.style.background = `linear-gradient(to right, #1890ff ${percentage}%, #e8e8e8 ${percentage}%)`;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLInputElement>) => {
    const target = e.currentTarget;
    const newValue = parseInt(target.value, 10);
    const percentage = ((newValue - min) / (max - min)) * 100;
    target.style.background = `linear-gradient(to right, #1890ff ${percentage}%, #e8e8e8 ${percentage}%)`;
  };

  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div style={{ position: 'relative' }}>
      <input
        ref={sliderRef}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={handleChange}
        onInput={handleInput}
        style={{
          width: '100%',
          height: '6px',
          borderRadius: '3px',
          outline: 'none',
          WebkitAppearance: 'none',
          appearance: 'none',
          cursor: 'pointer',
          background: `linear-gradient(to right, #1890ff ${percentage}%, #e8e8e8 ${percentage}%)`,
        }}
        onMouseMove={handleMouseMove}
      />
      <style>{`
        input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #1890ff;
          cursor: pointer;
          border: 2px solid #fff;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        input[type="range"]::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #1890ff;
          cursor: pointer;
          border: 2px solid #fff;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
      `}</style>
    </div>
  );
};

// 字体大小滑块+输入框组件
interface FontSizeSliderInputProps {
  value: string; // 如 "1rem", "24px", "16px"
  onChange: (value: string) => void;
  min?: number;
  max?: number;
}

const FontSizeSliderInput: React.FC<FontSizeSliderInputProps> = ({ 
  value, 
  onChange, 
  min = 8, 
  max = 72
}) => {
  // 解析字体大小值（支持 px, rem, em 等单位）
  const parseFontSize = (val: string): number => {
    if (!val) return 16;
    const match = val.match(/(\d+(?:\.\d+)?)/);
    if (match) {
      const num = parseFloat(match[1]);
      // 如果是 rem 或 em，转换为 px（假设基础字体大小为 16px）
      if (val.includes('rem') || val.includes('em')) {
        return num * 16;
      }
      return num;
    }
    return 16;
  };

  // 格式化字体大小值
  const formatFontSize = (num: number, originalUnit: string): string => {
    if (originalUnit.includes('rem') || originalUnit.includes('em')) {
      return `${(num / 16).toFixed(1)}rem`;
    }
    return `${Math.round(num)}px`;
  };

  const numericValue = parseFontSize(value);
  const unit = value.includes('rem') ? 'rem' : value.includes('em') ? 'em' : 'px';
  const [inputValue, setInputValue] = useState<string>(numericValue.toString());

  // 当外部值变化时，同步输入框值
  useEffect(() => {
    setInputValue(numericValue.toString());
  }, [numericValue]);

  const handleSliderChange = (newValue: number) => {
    const formatted = formatFontSize(newValue, unit);
    onChange(formatted);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    
    if (val === '') {
      // 允许清空
      return;
    }
    
    const num = parseFloat(val);
    if (!isNaN(num) && num >= min && num <= max) {
      const formatted = formatFontSize(num, unit);
      onChange(formatted);
    }
  };

  const handleInputBlur = () => {
    // 失焦时，如果输入为空或无效，恢复为当前值
    const num = parseFloat(inputValue);
    if (isNaN(num) || inputValue === '' || num < min || num > max) {
      setInputValue(numericValue.toString());
    }
  };

  return (
    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
      <div style={{ flex: 1 }}>
        <SliderInput
          min={min}
          max={max}
          value={numericValue}
          onChange={handleSliderChange}
        />
      </div>
      <input
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        onBlur={handleInputBlur}
        style={{
          width: '70px',
          padding: '4px',
          border: '1px solid #d9d9d9',
          borderRadius: '4px',
          fontSize: '12px',
          textAlign: 'center',
        }}
        placeholder="16"
      />
      <span style={{ fontSize: '12px', color: '#666', minWidth: '30px' }}>
        {unit}
      </span>
    </div>
  );
};

// 毫秒输入框组件（支持删除清空再输入）
interface MillisecondsInputProps {
  value: number;
  onChange: (value: number) => void;
  defaultValue?: number;
  placeholder?: string;
  style?: React.CSSProperties;
}

const MillisecondsInput: React.FC<MillisecondsInputProps> = ({ 
  value, 
  onChange, 
  defaultValue = 0,
  placeholder = '0',
  style 
}) => {
  const [inputValue, setInputValue] = useState<string>(value.toString());

  // 当外部值变化时，同步输入框值
  useEffect(() => {
    setInputValue(value.toString());
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    
    if (val === '') {
      // 允许清空，但不更新值
      return;
    }
    
    const num = parseInt(val, 10);
    if (!isNaN(num) && num >= 0) {
      onChange(num);
    }
  };

  const handleBlur = () => {
    // 失焦时，如果输入为空或无效，恢复为默认值
    const num = parseInt(inputValue, 10);
    if (isNaN(num) || inputValue === '') {
      setInputValue(defaultValue.toString());
      onChange(defaultValue);
    }
  };

  return (
    <input
      type="text"
      value={inputValue}
      onChange={handleChange}
      onBlur={handleBlur}
      placeholder={placeholder}
      style={style}
    />
  );
};

// 页面编辑器组件
interface PageEditorProps {
  page: any;
  pageIndex: number;
  onPageChange: (page: any) => void;
  onDeletePage: () => void;
  canDelete: boolean;
}

const PageEditor: React.FC<PageEditorProps> = ({ page, pageIndex, onPageChange, onDeletePage, canDelete }) => {
  const pageContext = usePageContextOptional();
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    background: true,
    content: true,
    button: false,
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const updatePage = (updater: (page: any) => any) => {
    onPageChange(updater(page));
  };

  // 背景类型切换
  const handleBackgroundTypeChange = (type: 'video' | 'image' | 'color' | 'gradient') => {
    updatePage((p) => ({
      ...p,
      background: {
        ...p.background,
        type,
        ...(type === 'color' && !p.background?.color ? { color: '#0a2463' } : {}),
        ...(type === 'gradient' && !p.background?.gradient ? { gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' } : {}),
      },
    }));
  };

  // 添加视频
  const handleAddVideo = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (result) {
        updatePage((p) => ({
          ...p,
          background: {
            ...p.background,
            type: 'video',
            videos: [...(p.background?.videos || []), { src: result, type: file.type }],
            carousel: {
              ...p.background?.carousel,
              autoplay: true,
              loop: true,
              muted: true,
              interval: 5000,
              effect: 'fade',
            },
          },
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  // 添加图片
  const handleAddImage = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (result) {
        updatePage((p) => ({
          ...p,
          background: {
            ...p.background,
            type: 'image',
            images: [...(p.background?.images || []), { src: result, alt: file.name }],
            carousel: {
              ...p.background?.carousel,
              autoplay: true,
              interval: 4000,
              effect: 'fade',
            },
          },
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  // 删除媒体
  const handleDeleteMedia = (type: 'video' | 'image', index: number) => {
    updatePage((p) => {
      const bg = { ...p.background };
      if (type === 'video' && bg.videos) {
        bg.videos = bg.videos.filter((_: any, i: number) => i !== index);
        // 如果删除后没有视频了，切换为纯色背景
        if (bg.videos.length === 0) {
          return {
            ...p,
            background: {
              type: 'color',
              color: '#0a2463',
            },
          };
        }
      } else if (type === 'image' && bg.images) {
        bg.images = bg.images.filter((_: any, i: number) => i !== index);
        // 如果删除后没有图片了，切换为纯色背景
        if (bg.images.length === 0) {
          return {
            ...p,
            background: {
              type: 'color',
              color: '#0a2463',
            },
          };
        }
      }
      return { ...p, background: bg };
    });
  };

  // 添加文本内容
  const handleAddTextItem = () => {
    updatePage((p) => ({
      ...p,
      content: {
        ...p.content,
        items: [
          ...(p.content?.items || []),
          {
            type: 'text',
            text: '新文本',
            style: {
              type: 'text',
              color: '#ffffff',
              fontSize: '1rem',
              fontWeight: 'normal',
              textAlign: 'center',
            },
          },
        ],
      },
    }));
  };

  // 添加图片内容
  const handleAddImageItem = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (result) {
        updatePage((p) => ({
          ...p,
          content: {
            ...p.content,
            items: [
              ...(p.content?.items || []),
              {
                type: 'image',
                imageSrc: result,
                imageAlt: file.name,
                imageStyle: {
                  width: 'auto',
                  height: 'auto',
                  maxWidth: '100%',
                  objectFit: 'contain',
                  borderRadius: '0',
                },
              },
            ],
          },
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  // 更新文本内容
  const handleUpdateTextItem = (index: number, field: string, value: any) => {
    updatePage((p) => {
      const items = [...(p.content?.items || [])];
      if (items[index]) {
        if (field.includes('.')) {
          const [parent, child] = field.split('.');
          const parentObj = items[index][parent] || {};
          if (value === undefined) {
            // 删除属性
            const { [child]: _, ...rest } = parentObj;
            items[index] = {
              ...items[index],
              [parent]: Object.keys(rest).length > 0 ? rest : undefined,
            };
          } else {
            items[index] = {
              ...items[index],
              [parent]: {
                ...parentObj,
                [child]: value,
              },
            };
          }
        } else {
          if (value === undefined) {
            // 删除属性
            const { [field]: _, ...rest } = items[index];
            items[index] = rest;
          } else {
            items[index] = { ...items[index], [field]: value };
          }
        }
      }
      return {
        ...p,
        content: { ...p.content, items },
      };
    });
  };

  // 删除文本内容
  const handleDeleteTextItem = (index: number) => {
    updatePage((p) => {
      const items = [...(p.content?.items || [])];
      items.splice(index, 1);
      return {
        ...p,
        content: { ...p.content, items },
      };
    });
  };

  return (
    <div style={{ border: '1px solid #e8e8e8', borderRadius: '4px', padding: '12px', marginTop: '12px' }}>
      {/* 页面标题和删除按钮 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div style={{ fontSize: '14px', fontWeight: '500', color: '#333' }}>
          页面 {pageIndex + 1} 配置
        </div>
        {canDelete && (
          <button
            onClick={onDeletePage}
            style={{
              padding: '4px 8px',
              backgroundColor: '#ff4d4f',
              color: '#ffffff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Trash size={14} />
            删除
          </button>
        )}
      </div>

      {/* 背景配置 */}
      <div style={{ marginBottom: '12px' }}>
        <div
          onClick={() => toggleSection('background')}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '8px',
            backgroundColor: '#f5f5f5',
            borderRadius: '4px',
            cursor: 'pointer',
            marginBottom: expandedSections.background ? '8px' : '0',
          }}
        >
          <div style={{ fontSize: '13px', fontWeight: '500', color: '#333' }}>背景配置</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{expandedSections.background ? '▼' : '▶'}</div>
        </div>

        {expandedSections.background && (
          <div style={{ padding: '8px', backgroundColor: '#fafafa', borderRadius: '4px' }}>
            {/* 背景类型选择 */}
            <div style={{ marginBottom: '8px' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                背景类型
              </label>
              <select
                value={page.background?.type || 'color'}
                onChange={(e) => handleBackgroundTypeChange(e.target.value as any)}
                style={{
                  width: '100%',
                  padding: '6px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '4px',
                  fontSize: '12px',
                }}
              >
                <option value="color">纯色</option>
                <option value="gradient">渐变</option>
                <option value="image">图片</option>
                <option value="video">视频</option>
              </select>
            </div>

            {/* 纯色背景 */}
            {page.background?.type === 'color' && (
              <div style={{ marginBottom: '8px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                  背景颜色
                </label>
                <input
                  type="color"
                  value={page.background?.color || '#0a2463'}
                  onChange={(e) => updatePage((p) => ({ ...p, background: { ...p.background, color: e.target.value } }))}
                  style={{
                    width: '100%',
                    height: '32px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '4px',
                    cursor: 'pointer',
                  }}
                />
              </div>
            )}

            {/* 渐变背景 */}
            {page.background?.type === 'gradient' && (() => {
              // 解析当前渐变值
              const gradientValue = page.background?.gradient || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
              
              // 解析渐变类型
              const isRadial = gradientValue.startsWith('radial-gradient');
              const gradientType = isRadial ? 'radial' : 'linear';
              
              // 解析角度（仅线性渐变）
              let angle = 135;
              if (!isRadial) {
                const angleMatch = gradientValue.match(/linear-gradient\((\d+)deg/);
                if (angleMatch) {
                  angle = parseInt(angleMatch[1], 10);
                }
              }
              
              // 解析颜色
              const colorMatches = gradientValue.match(/#[a-fA-F0-9]{3,6}/g) || ['#667eea', '#764ba2'];
              const color1 = colorMatches[0] || '#667eea';
              const color2 = colorMatches[1] || '#764ba2';
              
              // 生成渐变值
              const generateGradient = (type: string, deg: number, c1: string, c2: string) => {
                if (type === 'radial') {
                  return `radial-gradient(circle, ${c1} 0%, ${c2} 100%)`;
                }
                return `linear-gradient(${deg}deg, ${c1} 0%, ${c2} 100%)`;
              };
              
              return (
                <div style={{ marginBottom: '8px' }}>
                  {/* 渐变预览 */}
                  <div
                    style={{
                      width: '100%',
                      height: '40px',
                      borderRadius: '4px',
                      border: '1px solid #d9d9d9',
                      marginBottom: '8px',
                      background: gradientValue,
                    }}
                  />
                  
                  {/* 渐变类型 */}
                  <div style={{ marginBottom: '8px' }}>
                    <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                      渐变类型
                    </label>
                    <select
                      value={gradientType}
                      onChange={(e) => {
                        const newGradient = generateGradient(e.target.value, angle, color1, color2);
                        updatePage((p) => ({ ...p, background: { ...p.background, gradient: newGradient } }));
                      }}
                      style={{
                        width: '100%',
                        padding: '6px',
                        border: '1px solid #d9d9d9',
                        borderRadius: '4px',
                        fontSize: '12px',
                      }}
                    >
                      <option value="linear">线性渐变</option>
                      <option value="radial">径向渐变</option>
                    </select>
                  </div>
                  
                  {/* 渐变角度（仅线性渐变） */}
                  {gradientType === 'linear' && (
                    <div style={{ marginBottom: '8px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                        渐变角度: {angle}°
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="360"
                        value={angle}
                        onChange={(e) => {
                          const newAngle = parseInt(e.target.value, 10);
                          const newGradient = generateGradient('linear', newAngle, color1, color2);
                          updatePage((p) => ({ ...p, background: { ...p.background, gradient: newGradient } }));
                        }}
                        style={{
                          width: '100%',
                          height: '6px',
                          borderRadius: '3px',
                          cursor: 'pointer',
                        }}
                      />
                    </div>
                  )}
                  
                  {/* 起始颜色 */}
                  <div style={{ marginBottom: '8px' }}>
                    <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                      起始颜色
                    </label>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <input
                        type="color"
                        value={color1}
                        onChange={(e) => {
                          const newGradient = generateGradient(gradientType, angle, e.target.value, color2);
                          updatePage((p) => ({ ...p, background: { ...p.background, gradient: newGradient } }));
                        }}
                        style={{
                          width: '40px',
                          height: '32px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          padding: '2px',
                        }}
                      />
                      <input
                        type="text"
                        value={color1}
                        onChange={(e) => {
                          const newColor = e.target.value;
                          if (/^#[a-fA-F0-9]{3,6}$/.test(newColor)) {
                            const newGradient = generateGradient(gradientType, angle, newColor, color2);
                            updatePage((p) => ({ ...p, background: { ...p.background, gradient: newGradient } }));
                          }
                        }}
                        style={{
                          flex: 1,
                          padding: '6px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontFamily: 'monospace',
                        }}
                      />
                    </div>
                  </div>
                  
                  {/* 结束颜色 */}
                  <div style={{ marginBottom: '8px' }}>
                    <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                      结束颜色
                    </label>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <input
                        type="color"
                        value={color2}
                        onChange={(e) => {
                          const newGradient = generateGradient(gradientType, angle, color1, e.target.value);
                          updatePage((p) => ({ ...p, background: { ...p.background, gradient: newGradient } }));
                        }}
                        style={{
                          width: '40px',
                          height: '32px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          padding: '2px',
                        }}
                      />
                      <input
                        type="text"
                        value={color2}
                        onChange={(e) => {
                          const newColor = e.target.value;
                          if (/^#[a-fA-F0-9]{3,6}$/.test(newColor)) {
                            const newGradient = generateGradient(gradientType, angle, color1, newColor);
                            updatePage((p) => ({ ...p, background: { ...p.background, gradient: newGradient } }));
                          }
                        }}
                        style={{
                          flex: 1,
                          padding: '6px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontFamily: 'monospace',
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* 视频背景 */}
            {page.background?.type === 'video' && (
              <div>
                <div style={{ marginBottom: '8px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                    视频列表
                  </label>
                  <input
                    type="file"
                    accept="video/*"
                    multiple
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      files.forEach((file) => {
                        if (file.type.startsWith('video/')) {
                          handleAddVideo(file);
                        }
                      });
                      e.target.value = '';
                    }}
                    style={{ display: 'none' }}
                    id={`video-upload-${pageIndex}`}
                  />
                  <label
                    htmlFor={`video-upload-${pageIndex}`}
                    style={{
                      display: 'block',
                      padding: '6px 12px',
                      backgroundColor: '#1890ff',
                      color: '#fff',
                      borderRadius: '4px',
                      textAlign: 'center',
                      cursor: 'pointer',
                      fontSize: '12px',
                      marginBottom: '8px',
                    }}
                  >
                    + 添加视频（可多选）
                  </label>
                </div>

                {page.background?.videos && page.background.videos.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {page.background.videos.map((_video: any, index: number) => (
                      <div
                        key={index}
                        style={{
                          padding: '8px',
                          backgroundColor: '#fff',
                          border: '1px solid #e8e8e8',
                          borderRadius: '4px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <div style={{ fontSize: '11px', color: '#666', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          视频 {index + 1}
                        </div>
                        <button
                          onClick={() => handleDeleteMedia('video', index)}
                          style={{
                            padding: '4px',
                            backgroundColor: '#ff4d4f',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                          }}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* 视频轮播设置 */}
                {page.background?.videos && page.background.videos.length > 1 && (
                  <div style={{ marginTop: '8px', padding: '8px', backgroundColor: '#fff', borderRadius: '4px' }}>
                    <div style={{ marginBottom: '6px' }}>
                      <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                        轮播间隔（毫秒）
                      </label>
                      <MillisecondsInput
                        value={page.background?.carousel?.interval || 5000}
                        onChange={(val) =>
                          updatePage((p) => ({
                            ...p,
                            background: {
                              ...p.background,
                              carousel: { ...p.background?.carousel, interval: val },
                            },
                          }))
                        }
                        defaultValue={5000}
                        placeholder="5000"
                        style={{
                          width: '100%',
                          padding: '4px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          fontSize: '12px',
                        }}
                      />
                    </div>
                    <div style={{ marginBottom: '6px' }}>
                      <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                        切换效果
                      </label>
                      <select
                        value={page.background?.carousel?.effect || 'fade'}
                        onChange={(e) =>
                          updatePage((p) => ({
                            ...p,
                            background: {
                              ...p.background,
                              carousel: { ...p.background?.carousel, effect: e.target.value },
                            },
                          }))
                        }
                        style={{
                          width: '100%',
                          padding: '4px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          fontSize: '12px',
                        }}
                      >
                        <option value="fade">淡入淡出</option>
                        <option value="3d">3D旋转</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 图片背景 */}
            {page.background?.type === 'image' && (
              <div>
                <div style={{ marginBottom: '8px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                    图片列表
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      files.forEach((file) => {
                        if (file.type.startsWith('image/')) {
                          handleAddImage(file);
                        }
                      });
                      e.target.value = '';
                    }}
                    style={{ display: 'none' }}
                    id={`image-upload-${pageIndex}`}
                  />
                  <label
                    htmlFor={`image-upload-${pageIndex}`}
                    style={{
                      display: 'block',
                      padding: '6px 12px',
                      backgroundColor: '#1890ff',
                      color: '#fff',
                      borderRadius: '4px',
                      textAlign: 'center',
                      cursor: 'pointer',
                      fontSize: '12px',
                      marginBottom: '8px',
                    }}
                  >
                    + 添加图片（可多选）
                  </label>
                </div>

                {page.background?.images && page.background.images.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {page.background.images.map((_image: any, index: number) => (
                      <div
                        key={index}
                        style={{
                          padding: '8px',
                          backgroundColor: '#fff',
                          border: '1px solid #e8e8e8',
                          borderRadius: '4px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <div style={{ fontSize: '11px', color: '#666', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          图片 {index + 1}
                        </div>
                        <button
                          onClick={() => handleDeleteMedia('image', index)}
                          style={{
                            padding: '4px',
                            backgroundColor: '#ff4d4f',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                          }}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* 图片轮播设置 */}
                {page.background?.images && page.background.images.length > 1 && (
                  <div style={{ marginTop: '8px', padding: '8px', backgroundColor: '#fff', borderRadius: '4px' }}>
                    <div style={{ marginBottom: '6px' }}>
                      <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                        轮播间隔（毫秒）
                      </label>
                      <MillisecondsInput
                        value={page.background?.carousel?.interval || 4000}
                        onChange={(val) =>
                          updatePage((p) => ({
                            ...p,
                            background: {
                              ...p.background,
                              carousel: { ...p.background?.carousel, interval: val },
                            },
                          }))
                        }
                        defaultValue={4000}
                        placeholder="4000"
                        style={{
                          width: '100%',
                          padding: '4px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          fontSize: '12px',
                        }}
                      />
                    </div>
                    <div style={{ marginBottom: '6px' }}>
                      <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                        切换效果
                      </label>
                      <select
                        value={page.background?.carousel?.effect || 'fade'}
                        onChange={(e) =>
                          updatePage((p) => ({
                            ...p,
                            background: {
                              ...p.background,
                              carousel: { ...p.background?.carousel, effect: e.target.value },
                            },
                          }))
                        }
                        style={{
                          width: '100%',
                          padding: '4px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          fontSize: '12px',
                        }}
                      >
                        <option value="fade">淡入淡出</option>
                        <option value="slide">滑动</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 遮罩配置 */}
            <div style={{ marginTop: '8px', padding: '8px', backgroundColor: '#fff', borderRadius: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <input
                  type="checkbox"
                  checked={page.overlay?.show !== false}
                  onChange={(e) =>
                    updatePage((p) => ({
                      ...p,
                      overlay: { ...p.overlay, show: e.target.checked },
                    }))
                  }
                  style={{ cursor: 'pointer' }}
                />
                <label style={{ fontSize: '12px', color: '#666', cursor: 'pointer' }}>显示遮罩</label>
              </div>
              {page.overlay?.show !== false && (
                <>
                  <div style={{ marginBottom: '6px' }}>
                    <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                      遮罩颜色
                    </label>
                    <input
                      type="color"
                      value={toHexColor(page.overlay?.color, '#000000')}
                      onChange={(e) =>
                        updatePage((p) => ({
                          ...p,
                          overlay: { ...p.overlay, color: e.target.value },
                        }))
                      }
                      style={{
                        width: '100%',
                        height: '32px',
                        border: '1px solid #d9d9d9',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                      透明度 (0-1)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="1"
                      step="0.1"
                      value={page.overlay?.opacity || 0.5}
                      onChange={(e) =>
                        updatePage((p) => ({
                          ...p,
                          overlay: { ...p.overlay, opacity: parseFloat(e.target.value) || 0.5 },
                        }))
                      }
                      style={{
                        width: '100%',
                        padding: '4px',
                        border: '1px solid #d9d9d9',
                        borderRadius: '4px',
                        fontSize: '12px',
                      }}
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 内容配置 */}
      <div style={{ marginBottom: '12px' }}>
        <div
          onClick={() => toggleSection('content')}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '8px',
            backgroundColor: '#f5f5f5',
            borderRadius: '4px',
            cursor: 'pointer',
            marginBottom: expandedSections.content ? '8px' : '0',
          }}
        >
          <div style={{ fontSize: '13px', fontWeight: '500', color: '#333' }}>文字内容</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{expandedSections.content ? '▼' : '▶'}</div>
        </div>

        {expandedSections.content && (
          <div style={{ padding: '8px', backgroundColor: '#fafafa', borderRadius: '4px' }}>
            {/* 内容位置 */}
            <div style={{ marginBottom: '8px' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                内容位置
              </label>
              <select
                value={page.content?.position || 'center'}
                onChange={(e) =>
                  updatePage((p) => ({
                    ...p,
                    content: { ...p.content, position: e.target.value },
                  }))
                }
                style={{
                  width: '100%',
                  padding: '6px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '4px',
                  fontSize: '12px',
                }}
              >
                <option value="top">顶部</option>
                <option value="center">居中</option>
                <option value="bottom">底部</option>
                <option value="left">左侧</option>
                <option value="right">右侧</option>
              </select>
            </div>

            {/* 文本内容列表 */}
            <div style={{ marginBottom: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px', gap: '4px' }}>
                <label style={{ fontSize: '12px', color: '#666' }}>内容项</label>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button
                    onClick={handleAddTextItem}
                    style={{
                      padding: '4px 8px',
                      backgroundColor: '#1890ff',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '11px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <Plus size={12} />
                    文本
                  </button>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleAddImageItem(file);
                        e.target.value = '';
                      }
                    }}
                    style={{ display: 'none' }}
                    id={`content-image-upload-${pageIndex}`}
                  />
                  <label
                    htmlFor={`content-image-upload-${pageIndex}`}
                    style={{
                      padding: '4px 8px',
                      backgroundColor: '#52c41a',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '11px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <Plus size={12} />
                    图片
                  </label>
                </div>
              </div>

              {page.content?.items && page.content.items.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {page.content.items.map((item: any, index: number) => (
                    <div
                      key={index}
                      style={{
                        padding: '8px',
                        backgroundColor: '#fff',
                        border: '1px solid #e8e8e8',
                        borderRadius: '4px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <div style={{ fontSize: '11px', color: '#666', fontWeight: '500' }}>
                          {item.type === 'image' ? '图片' : '文本'} {index + 1}
                        </div>
                        <button
                          onClick={() => handleDeleteTextItem(index)}
                          style={{
                            padding: '2px 4px',
                            backgroundColor: '#ff4d4f',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                          }}
                        >
                          <X size={12} />
                        </button>
                      </div>

                      {/* 图片内容 */}
                      {item.type === 'image' && (
                        <>
                          <div style={{ marginBottom: '6px' }}>
                            <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                              图片
                            </label>
                            {item.imageSrc && (
                              <div style={{ marginBottom: '4px' }}>
                                <img
                                  src={item.imageSrc}
                                  alt={item.imageAlt || '内容图片'}
                                  style={{
                                    maxWidth: '100%',
                                    maxHeight: '100px',
                                    borderRadius: '4px',
                                    border: '1px solid #e8e8e8',
                                  }}
                                />
                              </div>
                            )}
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onload = (event) => {
                                    const result = event.target?.result as string;
                                    if (result) {
                                      handleUpdateTextItem(index, 'imageSrc', result);
                                      handleUpdateTextItem(index, 'imageAlt', file.name);
                                    }
                                  };
                                  reader.readAsDataURL(file);
                                  e.target.value = '';
                                }
                              }}
                              style={{ display: 'none' }}
                              id={`content-image-replace-${pageIndex}-${index}`}
                            />
                            <label
                              htmlFor={`content-image-replace-${pageIndex}-${index}`}
                              style={{
                                display: 'block',
                                padding: '4px 8px',
                                backgroundColor: '#1890ff',
                                color: '#fff',
                                borderRadius: '4px',
                                textAlign: 'center',
                                cursor: 'pointer',
                                fontSize: '11px',
                              }}
                            >
                              {item.imageSrc ? '更换图片' : '上传图片'}
                            </label>
                          </div>
                          <div style={{ marginBottom: '6px' }}>
                            <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                              图片描述
                            </label>
                            <input
                              type="text"
                              value={item.imageAlt || ''}
                              onChange={(e) => handleUpdateTextItem(index, 'imageAlt', e.target.value)}
                              placeholder="图片描述（alt文本）"
                              style={{
                                width: '100%',
                                padding: '4px',
                                border: '1px solid #d9d9d9',
                                borderRadius: '4px',
                                fontSize: '12px',
                              }}
                            />
                          </div>
                          <div style={{ marginBottom: '6px' }}>
                            <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                              最大宽度
                            </label>
                            <input
                              type="text"
                              value={item.imageStyle?.maxWidth || '100%'}
                              onChange={(e) => handleUpdateTextItem(index, 'imageStyle.maxWidth', e.target.value)}
                              placeholder="100%, 500px, auto"
                              style={{
                                width: '100%',
                                padding: '4px',
                                border: '1px solid #d9d9d9',
                                borderRadius: '4px',
                                fontSize: '12px',
                              }}
                            />
                          </div>
                          <div style={{ marginBottom: '6px' }}>
                            <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                              适应方式
                            </label>
                            <select
                              value={item.imageStyle?.objectFit || 'contain'}
                              onChange={(e) => handleUpdateTextItem(index, 'imageStyle.objectFit', e.target.value)}
                              style={{
                                width: '100%',
                                padding: '4px',
                                border: '1px solid #d9d9d9',
                                borderRadius: '4px',
                                fontSize: '12px',
                              }}
                            >
                              <option value="contain">包含（保持比例）</option>
                              <option value="cover">覆盖（填充）</option>
                              <option value="fill">填充（拉伸）</option>
                              <option value="none">原始大小</option>
                              <option value="scale-down">缩小适应</option>
                            </select>
                          </div>

                          {/* 位置配置 */}
                          <div style={{ marginTop: '8px', padding: '6px', backgroundColor: '#f0f0f0', borderRadius: '4px' }}>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#333', marginBottom: '6px' }}>
                              位置设置（百分比）
                            </label>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '4px' }}>
                              <div>
                                <label style={{ display: 'block', fontSize: '10px', color: '#666', marginBottom: '2px' }}>
                                  X轴位置
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  step="0.1"
                                  value={(() => {
                                    const posX = item.positionX || '';
                                    // 提取数值部分（移除 % 符号）
                                    const match = posX.toString().match(/^(\d+(?:\.\d+)?)/);
                                    return match ? match[1] : '';
                                  })()}
                                  onChange={(e) => {
                                    const value = e.target.value.trim();
                                    if (value === '') {
                                      handleUpdateTextItem(index, 'positionX', undefined);
                                    } else {
                                      const numValue = parseFloat(value);
                                      if (!isNaN(numValue) && numValue >= 0 && numValue <= 100) {
                                        handleUpdateTextItem(index, 'positionX', `${numValue}%`);
                                      }
                                    }
                                  }}
                                  placeholder="50"
                                  style={{
                                    width: '100%',
                                    padding: '4px',
                                    border: '1px solid #d9d9d9',
                                    borderRadius: '4px',
                                    fontSize: '11px',
                                  }}
                                />
                              </div>
                              <div>
                                <label style={{ display: 'block', fontSize: '10px', color: '#666', marginBottom: '2px' }}>
                                  Y轴位置
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  step="0.1"
                                  value={(() => {
                                    const posY = item.positionY || '';
                                    // 提取数值部分（移除 % 符号）
                                    const match = posY.toString().match(/^(\d+(?:\.\d+)?)/);
                                    return match ? match[1] : '';
                                  })()}
                                  onChange={(e) => {
                                    const value = e.target.value.trim();
                                    if (value === '') {
                                      handleUpdateTextItem(index, 'positionY', undefined);
                                    } else {
                                      const numValue = parseFloat(value);
                                      if (!isNaN(numValue) && numValue >= 0 && numValue <= 100) {
                                        handleUpdateTextItem(index, 'positionY', `${numValue}%`);
                                      }
                                    }
                                  }}
                                  placeholder="50"
                                  style={{
                                    width: '100%',
                                    padding: '4px',
                                    border: '1px solid #d9d9d9',
                                    borderRadius: '4px',
                                    fontSize: '11px',
                                  }}
                                />
                              </div>
                            </div>
                            <div style={{ fontSize: '10px', color: '#999', marginTop: '4px' }}>
                              留空则使用默认布局，设置后图片将绝对定位到指定位置（相对于页面）
                            </div>
                          </div>
                        </>
                      )}

                      {/* 文本内容 */}
                      {item.type === 'text' && (
                        <>
                          <div style={{ marginBottom: '6px' }}>
                            <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                              文本内容
                            </label>
                            <textarea
                              value={item.text || ''}
                              onChange={(e) => handleUpdateTextItem(index, 'text', e.target.value)}
                              rows={2}
                              style={{
                                width: '100%',
                                padding: '4px',
                                border: '1px solid #d9d9d9',
                                borderRadius: '4px',
                                fontSize: '12px',
                                resize: 'vertical',
                              }}
                              placeholder="输入文本内容（支持HTML）"
                            />
                          </div>
                        </>
                      )}

                      {/* 文本样式配置（仅文本类型） */}
                      {item.type === 'text' && (
                        <>
                          <div style={{ marginBottom: '6px' }}>
                            <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                              文字颜色
                            </label>
                            <input
                              type="color"
                              value={item.style?.color || '#ffffff'}
                              onChange={(e) => handleUpdateTextItem(index, 'style.color', e.target.value)}
                              style={{
                                width: '100%',
                                height: '32px',
                                border: '1px solid #d9d9d9',
                                borderRadius: '4px',
                                cursor: 'pointer',
                              }}
                            />
                          </div>

                          <div style={{ marginBottom: '6px' }}>
                            <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                              字体大小
                            </label>
                            <FontSizeSliderInput
                              value={item.style?.fontSize || '1rem'}
                              onChange={(val) => handleUpdateTextItem(index, 'style.fontSize', val)}
                              min={8}
                              max={72}
                            />
                          </div>

                          <div style={{ marginBottom: '6px' }}>
                            <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                              对齐方式
                            </label>
                            <select
                              value={item.style?.textAlign || 'center'}
                              onChange={(e) => handleUpdateTextItem(index, 'style.textAlign', e.target.value)}
                              style={{
                                width: '100%',
                                padding: '4px',
                                border: '1px solid #d9d9d9',
                                borderRadius: '4px',
                                fontSize: '12px',
                              }}
                            >
                              <option value="left">左对齐</option>
                              <option value="center">居中</option>
                              <option value="right">右对齐</option>
                            </select>
                          </div>

                          {/* 位置配置 */}
                          <div style={{ marginTop: '8px', padding: '6px', backgroundColor: '#f0f0f0', borderRadius: '4px' }}>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '500', color: '#333', marginBottom: '6px' }}>
                              位置设置（百分比）
                            </label>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '4px' }}>
                              <div>
                                <label style={{ display: 'block', fontSize: '10px', color: '#666', marginBottom: '2px' }}>
                                  X轴位置
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  step="0.1"
                                  value={(() => {
                                    const posX = item.positionX || '';
                                    // 提取数值部分（移除 % 符号）
                                    const match = posX.toString().match(/^(\d+(?:\.\d+)?)/);
                                    return match ? match[1] : '';
                                  })()}
                                  onChange={(e) => {
                                    const value = e.target.value.trim();
                                    if (value === '') {
                                      handleUpdateTextItem(index, 'positionX', undefined);
                                    } else {
                                      const numValue = parseFloat(value);
                                      if (!isNaN(numValue) && numValue >= 0 && numValue <= 100) {
                                        handleUpdateTextItem(index, 'positionX', `${numValue}%`);
                                      }
                                    }
                                  }}
                                  placeholder="50"
                                  style={{
                                    width: '100%',
                                    padding: '4px',
                                    border: '1px solid #d9d9d9',
                                    borderRadius: '4px',
                                    fontSize: '11px',
                                  }}
                                />
                              </div>
                              <div>
                                <label style={{ display: 'block', fontSize: '10px', color: '#666', marginBottom: '2px' }}>
                                  Y轴位置
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  step="0.1"
                                  value={(() => {
                                    const posY = item.positionY || '';
                                    // 提取数值部分（移除 % 符号）
                                    const match = posY.toString().match(/^(\d+(?:\.\d+)?)/);
                                    return match ? match[1] : '';
                                  })()}
                                  onChange={(e) => {
                                    const value = e.target.value.trim();
                                    if (value === '') {
                                      handleUpdateTextItem(index, 'positionY', undefined);
                                    } else {
                                      const numValue = parseFloat(value);
                                      if (!isNaN(numValue) && numValue >= 0 && numValue <= 100) {
                                        handleUpdateTextItem(index, 'positionY', `${numValue}%`);
                                      }
                                    }
                                  }}
                                  placeholder="50"
                                  style={{
                                    width: '100%',
                                    padding: '4px',
                                    border: '1px solid #d9d9d9',
                                    borderRadius: '4px',
                                    fontSize: '11px',
                                  }}
                                />
                              </div>
                            </div>
                            <div style={{ fontSize: '10px', color: '#999', marginTop: '4px' }}>
                              留空则使用默认布局，设置后文字将绝对定位到指定位置
                            </div>
                          </div>

                          {/* 数字高亮配置 */}
                          <div style={{ marginTop: '8px', padding: '6px', backgroundColor: '#f0f0f0', borderRadius: '4px' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                              <input
                                type="checkbox"
                                checked={!!item.numberHighlight}
                                onChange={(e) =>
                                  handleUpdateTextItem(
                                    index,
                                    'numberHighlight',
                                    e.target.checked
                                      ? { text: '', color: '#ffd700', fontSize: '1.5rem', fontWeight: 'bold' }
                                      : undefined
                                  )
                                }
                                style={{ cursor: 'pointer' }}
                              />
                              启用数字高亮
                            </label>
                            {item.numberHighlight && (
                              <>
                                <div style={{ marginBottom: '4px' }}>
                                  <label style={{ display: 'block', fontSize: '10px', color: '#666', marginBottom: '2px' }}>
                                    高亮文本
                                  </label>
                                  <input
                                    type="text"
                                    value={item.numberHighlight.text || ''}
                                    onChange={(e) =>
                                      handleUpdateTextItem(index, 'numberHighlight.text', e.target.value)
                                    }
                                    placeholder="要高亮的数字或文本"
                                    style={{
                                      width: '100%',
                                      padding: '4px',
                                      border: '1px solid #d9d9d9',
                                      borderRadius: '4px',
                                      fontSize: '11px',
                                    }}
                                  />
                                </div>
                                <div style={{ marginBottom: '4px' }}>
                                  <label style={{ display: 'block', fontSize: '10px', color: '#666', marginBottom: '2px' }}>
                                    高亮颜色
                                  </label>
                                  <input
                                    type="color"
                                    value={item.numberHighlight.color || '#ffd700'}
                                    onChange={(e) =>
                                      handleUpdateTextItem(index, 'numberHighlight.color', e.target.value)
                                    }
                                    style={{
                                      width: '100%',
                                      height: '28px',
                                      border: '1px solid #d9d9d9',
                                      borderRadius: '4px',
                                      cursor: 'pointer',
                                    }}
                                  />
                                </div>
                              </>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 按钮配置 */}
      <div>
        <div
          onClick={() => toggleSection('button')}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '8px',
            backgroundColor: '#f5f5f5',
            borderRadius: '4px',
            cursor: 'pointer',
            marginBottom: expandedSections.button ? '8px' : '0',
          }}
        >
          <div style={{ fontSize: '13px', fontWeight: '500', color: '#333' }}>按钮配置</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{expandedSections.button ? '▼' : '▶'}</div>
        </div>

        {expandedSections.button && (
          <div style={{ padding: '8px', backgroundColor: '#fafafa', borderRadius: '4px' }}>
            <div style={{ marginBottom: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={page.button?.show === true}
                  onChange={(e) =>
                    updatePage((p) => ({
                      ...p,
                      button: { ...p.button, show: e.target.checked },
                    }))
                  }
                  style={{ cursor: 'pointer' }}
                />
                <span>显示按钮</span>
              </label>
            </div>

            {page.button?.show && (
              <>
                {/* 按钮类型选择 */}
                <div style={{ marginBottom: '8px' }}>
                  <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                    按钮类型
                  </label>
                  <select
                    value={page.button?.buttonType || 'text'}
                    onChange={(e) =>
                      updatePage((p) => ({
                        ...p,
                        button: { ...p.button, buttonType: e.target.value as 'text' | 'image' },
                      }))
                    }
                    style={{
                      width: '100%',
                      padding: '4px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '4px',
                      fontSize: '12px',
                    }}
                  >
                    <option value="text">文本按钮</option>
                    <option value="image">图片按钮</option>
                  </select>
                </div>

                {/* 文本按钮配置 */}
                {(page.button?.buttonType || 'text') === 'text' && (
                  <>
                    <div style={{ marginBottom: '6px' }}>
                      <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                        按钮文本
                      </label>
                      <input
                        type="text"
                        value={page.button?.text || '按钮'}
                        onChange={(e) =>
                          updatePage((p) => ({
                            ...p,
                            button: { ...p.button, text: e.target.value },
                          }))
                        }
                        style={{
                          width: '100%',
                          padding: '4px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          fontSize: '12px',
                        }}
                      />
                    </div>

                    <div style={{ marginBottom: '6px' }}>
                      <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                        文字颜色
                      </label>
                      <input
                        type="color"
                        value={page.button?.style?.color || '#ffffff'}
                        onChange={(e) =>
                          updatePage((p) => ({
                            ...p,
                            button: {
                              ...p.button,
                              style: { ...p.button?.style, color: e.target.value },
                            },
                          }))
                        }
                        style={{
                          width: '100%',
                          height: '32px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          cursor: 'pointer',
                        }}
                      />
                    </div>

                    <div style={{ marginBottom: '6px' }}>
                      <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                        背景颜色
                      </label>
                      <input
                        type="color"
                        value={toHexColor(page.button?.style?.background, '#1890ff')}
                        onChange={(e) =>
                          updatePage((p) => ({
                            ...p,
                            button: {
                              ...p.button,
                              style: { ...p.button?.style, background: e.target.value },
                            },
                          }))
                        }
                        style={{
                          width: '100%',
                          height: '32px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          cursor: 'pointer',
                        }}
                      />
                    </div>
                  </>
                )}

                {/* 图片按钮配置 */}
                {page.button?.buttonType === 'image' && (
                  <div style={{ marginBottom: '8px', padding: '8px', backgroundColor: '#fff', borderRadius: '4px', border: '1px solid #e8e8e8' }}>
                    <div style={{ fontSize: '11px', fontWeight: '500', color: '#333', marginBottom: '8px' }}>
                      按钮图片
                    </div>
                    
                    {/* 图片预览和上传 */}
                    <div style={{ marginBottom: '8px' }}>
                      {page.button?.imageSrc ? (
                        <div style={{ position: 'relative', marginBottom: '8px' }}>
                          <img
                            src={getImageUrl(page.button.imageSrc)}
                            alt="按钮图片"
                            style={{
                              width: '100%',
                              maxHeight: '100px',
                              objectFit: 'contain',
                              borderRadius: '4px',
                              border: '1px solid #e8e8e8',
                            }}
                          />
                          <button
                            onClick={() =>
                              updatePage((p) => ({
                                ...p,
                                button: { ...p.button, imageSrc: undefined },
                              }))
                            }
                            style={{
                              position: 'absolute',
                              top: '4px',
                              right: '4px',
                              width: '20px',
                              height: '20px',
                              borderRadius: '50%',
                              backgroundColor: 'rgba(0,0,0,0.5)',
                              border: 'none',
                              color: '#fff',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '12px',
                            }}
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ) : null}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (ev) => {
                              updatePage((p) => ({
                                ...p,
                                button: { ...p.button, imageSrc: ev.target?.result as string },
                              }));
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        style={{
                          width: '100%',
                          padding: '4px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          fontSize: '11px',
                        }}
                      />
                      <div style={{ fontSize: '9px', color: '#999', marginTop: '4px' }}>
                        支持 PNG、JPG、GIF 等格式
                      </div>
                    </div>

                    {/* 图片尺寸配置 */}
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '6px' }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', fontSize: '10px', color: '#666', marginBottom: '2px' }}>
                          宽度
                        </label>
                        <input
                          type="text"
                          placeholder="auto"
                          value={page.button?.imageStyle?.width || ''}
                          onChange={(e) =>
                            updatePage((p) => ({
                              ...p,
                              button: {
                                ...p.button,
                                imageStyle: { ...p.button?.imageStyle, width: e.target.value },
                              },
                            }))
                          }
                          style={{
                            width: '100%',
                            padding: '4px',
                            border: '1px solid #d9d9d9',
                            borderRadius: '4px',
                            fontSize: '11px',
                          }}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', fontSize: '10px', color: '#666', marginBottom: '2px' }}>
                          高度
                        </label>
                        <input
                          type="text"
                          placeholder="auto"
                          value={page.button?.imageStyle?.height || ''}
                          onChange={(e) =>
                            updatePage((p) => ({
                              ...p,
                              button: {
                                ...p.button,
                                imageStyle: { ...p.button?.imageStyle, height: e.target.value },
                              },
                            }))
                          }
                          style={{
                            width: '100%',
                            padding: '4px',
                            border: '1px solid #d9d9d9',
                            borderRadius: '4px',
                            fontSize: '11px',
                          }}
                        />
                      </div>
                    </div>
                    <div style={{ fontSize: '9px', color: '#999' }}>
                      可使用 px、%、rem 等单位，如：200px、50%
                    </div>

                    {/* 悬停效果 */}
                    <div style={{ marginTop: '8px' }}>
                      <label style={{ display: 'block', fontSize: '10px', color: '#666', marginBottom: '4px' }}>
                        悬停透明度
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={page.button?.hover?.opacity ?? 0.8}
                        onChange={(e) =>
                          updatePage((p) => ({
                            ...p,
                            button: {
                              ...p.button,
                              hover: { ...p.button?.hover, opacity: parseFloat(e.target.value) },
                            },
                          }))
                        }
                        style={{ width: '100%' }}
                      />
                      <div style={{ fontSize: '9px', color: '#999', textAlign: 'center' }}>
                        {page.button?.hover?.opacity ?? 0.8}
                      </div>
                    </div>
                  </div>
                )}

                {/* 按钮定位配置 */}
                <div style={{ marginTop: '12px', padding: '8px', backgroundColor: '#fff', borderRadius: '4px', border: '1px solid #e8e8e8' }}>
                  <div style={{ fontSize: '11px', fontWeight: '500', color: '#333', marginBottom: '8px' }}>
                    按钮位置（百分比）
                  </div>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '6px' }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: 'block', fontSize: '10px', color: '#666', marginBottom: '4px' }}>
                        X轴（水平）
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="1"
                        value={(() => {
                          const posX = page.button?.positionX || '';
                          // 提取数值部分（移除 % 符号）
                          const match = posX.toString().match(/^(\d+(?:\.\d+)?)/);
                          return match ? match[1] : '';
                        })()}
                        onChange={(e) => {
                          const value = e.target.value.trim();
                          if (value === '') {
                            updatePage((p) => ({
                              ...p,
                              button: {
                                ...p.button,
                                positionX: undefined,
                              },
                            }));
                          } else {
                            const numValue = parseFloat(value);
                            if (!isNaN(numValue) && numValue >= 0 && numValue <= 100) {
                              updatePage((p) => ({
                                ...p,
                                button: {
                                  ...p.button,
                                  positionX: `${numValue}%`,
                                },
                              }));
                            }
                          }
                        }}
                        placeholder="50"
                        style={{
                          width: '100%',
                          padding: '4px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          fontSize: '12px',
                        }}
                      />
                      <div style={{ fontSize: '9px', color: '#999', marginTop: '2px' }}>
                        如：50（居中），范围 0-100
                      </div>
                    </div>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: 'block', fontSize: '10px', color: '#666', marginBottom: '4px' }}>
                        Y轴（垂直）
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="1"
                        value={(() => {
                          const posY = page.button?.positionY || '';
                          // 提取数值部分（移除 % 符号）
                          const match = posY.toString().match(/^(\d+(?:\.\d+)?)/);
                          return match ? match[1] : '';
                        })()}
                        onChange={(e) => {
                          const value = e.target.value.trim();
                          if (value === '') {
                            updatePage((p) => ({
                              ...p,
                              button: {
                                ...p.button,
                                positionY: undefined,
                              },
                            }));
                          } else {
                            const numValue = parseFloat(value);
                            if (!isNaN(numValue) && numValue >= 0 && numValue <= 100) {
                              updatePage((p) => ({
                                ...p,
                                button: {
                                  ...p.button,
                                  positionY: `${numValue}%`,
                                },
                              }));
                            }
                          }
                        }}
                        placeholder="80"
                        style={{
                          width: '100%',
                          padding: '4px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          fontSize: '12px',
                        }}
                      />
                      <div style={{ fontSize: '9px', color: '#999', marginTop: '2px' }}>
                        如：80（底部），范围 0-100
                      </div>
                    </div>
                  </div>
                  <div style={{ fontSize: '10px', color: '#666', marginTop: '4px' }}>
                    留空则使用默认位置（基于内容位置）
                  </div>
                </div>

                {/* 按钮点击行为配置 */}
                <div style={{ marginTop: '12px', padding: '8px', backgroundColor: '#fff', borderRadius: '4px', border: '1px solid #e8e8e8' }}>
                  <div style={{ fontSize: '11px', fontWeight: '500', color: '#333', marginBottom: '8px' }}>
                    点击行为
                  </div>
                  <div style={{ marginBottom: '8px' }}>
                    <select
                      value={page.button?.action?.type || 'none'}
                      onChange={(e) =>
                        updatePage((p) => ({
                          ...p,
                          button: {
                            ...p.button,
                            action: {
                              ...p.button?.action,
                              type: e.target.value as 'link' | 'click' | 'none' | 'goToPage' | 'goBack',
                              // 如果切换到非link类型，清除link字段
                              ...(e.target.value !== 'link' ? { link: undefined } : {}),
                              // 如果切换到非goToPage类型，清除targetPageId字段
                              ...(e.target.value !== 'goToPage' ? { targetPageId: undefined } : {}),
                            },
                          },
                        }))
                      }
                      style={{
                        width: '100%',
                        padding: '4px',
                        border: '1px solid #d9d9d9',
                        borderRadius: '4px',
                        fontSize: '12px',
                      }}
                    >
                      <option value="none">无操作</option>
                      <option value="link">跳转链接</option>
                      <option value="goToPage">跳转页面</option>
                      <option value="goBack">返回上一级</option>
                      <option value="click">监听点击</option>
                    </select>
                  </div>

                  {/* 如果选择"跳转链接"，显示链接输入框 */}
                  {page.button?.action?.type === 'link' && (
                    <div>
                      <label style={{ display: 'block', fontSize: '10px', color: '#666', marginBottom: '4px' }}>
                        链接地址
                      </label>
                      <input
                        type="text"
                        placeholder="https://example.com"
                        value={page.button?.action?.link || ''}
                        onChange={(e) =>
                          updatePage((p) => ({
                            ...p,
                            button: {
                              ...p.button,
                              action: {
                                ...p.button?.action,
                                link: e.target.value,
                                type: 'link',
                              },
                            },
                          }))
                        }
                        style={{
                          width: '100%',
                          padding: '4px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          fontSize: '12px',
                        }}
                      />
                      <div style={{ fontSize: '9px', color: '#999', marginTop: '2px' }}>
                        输入完整的URL地址，如：https://example.com
                      </div>
                    </div>
                  )}

                  {/* 如果选择"跳转页面"，显示页面选择下拉框 */}
                  {page.button?.action?.type === 'goToPage' && pageContext && (
                    <div>
                      <label style={{ display: 'block', fontSize: '10px', color: '#666', marginBottom: '4px' }}>
                        选择目标页面
                      </label>
                      <select
                        value={page.button?.action?.targetPageId || ''}
                        onChange={(e) =>
                          updatePage((p) => ({
                            ...p,
                            button: {
                              ...p.button,
                              action: {
                                ...p.button?.action,
                                targetPageId: e.target.value,
                                type: 'goToPage',
                              },
                            },
                          }))
                        }
                        style={{
                          width: '100%',
                          padding: '4px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          fontSize: '12px',
                        }}
                      >
                        <option value="">请选择页面</option>
                        {pageContext.pages.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                      <div style={{ fontSize: '9px', color: '#999', marginTop: '2px' }}>
                        点击按钮后将跳转到选中的页面
                      </div>
                    </div>
                  )}

                  {/* 如果选择"返回上一级"，显示说明 */}
                  {page.button?.action?.type === 'goBack' && (
                    <div style={{ fontSize: '9px', color: '#999', marginTop: '4px' }}>
                      点击按钮后将返回到跳转到该页面的上一级页面
                    </div>
                  )}

                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const PropertyPanel: React.FC<PropertyPanelProps> = ({ 
  selectedConfig, 
  onConfigChange,
  currentPage,
  onPageChange,
}) => {
  const pageContext = usePageContextOptional();

  // 初始化全屏页面的编辑索引
  useEffect(() => {
    if (selectedConfig?.type === ComponentType.FULLSCREEN_PAGE) {
      const pages = Array.isArray(selectedConfig.props.pages) ? selectedConfig.props.pages : [];
      if (pages.length > 0) {
        const currentEditingIndex = selectedConfig.props._editingPageIndex;
        // 如果 _editingPageIndex 未设置或超出范围，设置为 0
        if (currentEditingIndex === undefined || currentEditingIndex < 0 || currentEditingIndex >= pages.length) {
          const updatedProps = {
            ...selectedConfig.props,
            _editingPageIndex: 0,
          };
          onConfigChange({
            ...selectedConfig,
            props: updatedProps,
          });
        }
      }
    }
  }, [selectedConfig?.id, selectedConfig?.props.pages?.length, selectedConfig, onConfigChange]);

  // 如果当前页面的 pageTypes 为空，自动初始化默认值
  useEffect(() => {
    if (!selectedConfig && currentPage && onPageChange) {
      if (!currentPage.pageTypes || currentPage.pageTypes.length === 0) {
        onPageChange(currentPage.id, (page) => ({
          ...page,
          pageTypes: ['official'],
        }));
      }
    }
  }, [selectedConfig, currentPage?.id, currentPage?.pageTypes, onPageChange]);

  // 如果没有选中组件，显示页面属性配置
  if (!selectedConfig) {
    if (!currentPage || !onPageChange) {
      return (
        <div style={{ width: '300px', backgroundColor: '#fff', padding: '16px', overflowY: 'auto', height: '100%' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 'bold', color: '#333' }}>属性配置</h3>
          <div style={{ color: '#999', fontSize: '14px', textAlign: 'center', padding: '40px 0' }}>
            请选择一个组件
          </div>
        </div>
      );
    }

    // 页面属性配置
    // 如果 pageTypes 为空或未定义，默认选中"官网"（第一个选项）
    const pageTypes = currentPage.pageTypes && currentPage.pageTypes.length > 0 
      ? currentPage.pageTypes 
      : ['official'];
    const isOfficial = pageTypes.includes('official');
    const isHome = pageTypes.includes('home');

    const handlePageTypeChange = (type: 'official' | 'home', checked: boolean) => {
      const currentTypes = [...pageTypes];
      if (checked) {
        // 添加类型
        if (!currentTypes.includes(type)) {
          currentTypes.push(type);
        }
      } else {
        // 移除类型
        const index = currentTypes.indexOf(type);
        if (index > -1) {
          currentTypes.splice(index, 1);
        }
      }
      onPageChange(currentPage.id, (page) => ({
        ...page,
        pageTypes: currentTypes as ('official' | 'home')[],
      }));
    };

    return (
      <div style={{ width: '300px', backgroundColor: '#fff', padding: '16px', overflowY: 'auto', height: '100%' }}>
        <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 'bold', color: '#333' }}>页面属性</h3>
        
        <div style={{ marginBottom: '24px' }}>
          <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>页面名称</div>
          <div style={{ fontSize: '14px', color: '#666' }}>{currentPage.name}</div>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '12px', color: '#333' }}>页面类型</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '14px',
                color: '#333',
                cursor: 'pointer',
                padding: '8px',
                borderRadius: '4px',
                transition: 'background-color 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#f5f5f5';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <input
                type="checkbox"
                checked={isOfficial}
                onChange={(e) => handlePageTypeChange('official', e.target.checked)}
                style={{
                  width: '16px',
                  height: '16px',
                  cursor: 'pointer',
                }}
              />
              <span>官网</span>
            </label>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '14px',
                color: '#333',
                cursor: 'pointer',
                padding: '8px',
                borderRadius: '4px',
                transition: 'background-color 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#f5f5f5';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <input
                type="checkbox"
                checked={isHome}
                onChange={(e) => handlePageTypeChange('home', e.target.checked)}
                style={{
                  width: '16px',
                  height: '16px',
                  cursor: 'pointer',
                }}
              />
              <span>首页</span>
            </label>
          </div>
          <div style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>
            可以选择一个或多个页面类型
          </div>
        </div>
      </div>
    );
  }

  const definition = componentDefinitions.find((def) => def.type === selectedConfig.type);

  const handlePropChange = (key: string, value: any) => {
    const newProps = {
      ...selectedConfig.props,
      [key]: value,
    };

    // 当栅格布局的列数或行数改变时，自动调整 cells 数组
    if (selectedConfig.type === ComponentType.GRID_LAYOUT && (key === 'columns' || key === 'rows')) {
      const columns = key === 'columns' ? value : (newProps.columns || 2);
      const rows = key === 'rows' ? value : (newProps.rows || 2);
      const totalCells = columns * rows;
      const currentCells = selectedConfig.props.cells || [];
      
      if (currentCells.length !== totalCells) {
        newProps.cells = Array.from({ length: totalCells }).map((_, index) => {
          return currentCells[index] || { content: `栅格 ${index + 1}`, type: 'text' };
        });
      }
    }

    onConfigChange({
      ...selectedConfig,
      props: newProps,
    });
  };

  const handleStyleChange = (key: string, value: any) => {
    onConfigChange({
      ...selectedConfig,
      style: {
        ...selectedConfig.style,
        [key]: value,
      },
    });
  };


  // const parsePaddingMargin = (value: string | number | undefined): number => {
  //   if (typeof value === 'number') return value;
  //   if (typeof value === 'string') {
  //     const match = value.match(/(\d+)/);
  //     return match ? parseInt(match[1], 10) : 0;
  //   }
  //   return 0;
  // };

  // const formatPaddingMargin = (value: number): string => {
  //   return `${value}px`;
  // };

  const parseFontSize = (value: string | number | undefined, defaultValue: number = 16): number => {
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
      if (value === 'inherit') return defaultValue;
      const match = value.match(/(\d+)/);
      return match ? parseInt(match[1], 10) : defaultValue;
    }
    return defaultValue;
  };

  const formatFontSize = (value: number): string => {
    return `${value}px`;
  };

  // 解析 padding 值（如 "12px 24px"）为数字数组 [12, 24]
  const parsePadding = (value: string | undefined, defaultValue: [number, number] = [12, 24]): [number, number] => {
    if (!value || typeof value !== 'string') return defaultValue;
    const parts = value.split(' ').map(part => {
      const match = part.match(/(\d+)/);
      return match ? parseInt(match[1], 10) : 0;
    });
    if (parts.length >= 2) {
      return [parts[0], parts[1]];
    } else if (parts.length === 1) {
      return [parts[0], parts[0]];
    }
    return defaultValue;
  };

  // 格式化 padding 数字数组为字符串（如 [12, 24] => "12px 24px"）
  const formatPadding = (value: [number, number]): string => {
    return `${value[0]}px ${value[1]}px`;
  };

  // 解析 borderRadius 值（如 "4px"）为数字
  const parseBorderRadius = (value: string | number | undefined, defaultValue: number = 4): number => {
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
      const match = value.match(/(\d+)/);
      return match ? parseInt(match[1], 10) : defaultValue;
    }
    return defaultValue;
  };

  // 格式化 borderRadius 数字为字符串（如 4 => "4px"）
  const formatBorderRadius = (value: number): string => {
    return `${value}px`;
  };

  const renderPropertyInput = (key: string, value: any, type: string = 'text', defaultValue: any = undefined) => {
    const defaultVal = defaultValue !== undefined ? defaultValue : (definition?.defaultProps?.[key] ?? '');
    // 允许空值，如果value存在（包括空字符串），使用value，否则使用默认值
    const hasValue = value !== undefined && value !== null;
    
    if (type === 'textarea') {
      const textareaValue = hasValue ? value : defaultVal;
      return (
        <textarea
          value={textareaValue}
          onChange={(e) => handlePropChange(key, e.target.value)}
          style={{
            width: '100%',
            padding: '8px',
            border: '1px solid #d9d9d9',
            borderRadius: '4px',
            fontSize: '14px',
            fontFamily: 'inherit',
            resize: 'vertical',
          }}
          rows={3}
        />
      );
    }

    if (type === 'color') {
      const colorValue = hasValue ? value : (defaultVal || '#333');
      return (
        <input
          type="color"
          value={colorValue}
          onChange={(e) => handlePropChange(key, e.target.value)}
          style={{
            width: '100%',
            padding: '4px',
            border: '1px solid #d9d9d9',
            borderRadius: '4px',
            height: '40px',
            cursor: 'pointer',
          }}
        />
      );
    }

    if (type === 'number') {
      const numDefaultValue = defaultVal !== undefined && defaultVal !== null ? defaultVal : (key === 'autoplay' ? 0 : '');
      const numValue = value !== undefined && value !== null && value !== '' ? value : numDefaultValue;
      return (
        <input
          type="number"
          min={key === 'autoplay' ? 0 : undefined}
          value={numValue === '' ? '' : numValue}
          onChange={(e) => {
            const numValue = e.target.value === '' ? (key === 'autoplay' ? 0 : 0) : Number(e.target.value);
            handlePropChange(key, numValue);
          }}
          placeholder={key === 'autoplay' ? '0表示关闭' : ''}
          style={{
            width: '100%',
            padding: '8px',
            border: '1px solid #d9d9d9',
            borderRadius: '4px',
            fontSize: '14px',
          }}
        />
      );
    }

    if (type === 'select') {
      // 根据不同的 key 提供不同的选项
      const options: Record<string, string[]> = {
        textAlign: ['left', 'center', 'right'],
        fontWeight: ['normal', 'bold'],
        titleFontWeight: ['normal', 'bold'],
        contentFontWeight: ['normal', 'bold'],
        imagePosition: ['left', 'right', 'top', 'bottom'],
        imageTextAlign: ['top', 'center', 'bottom'],
        navAlign: ['left', 'center', 'right'],
        fontFamily: [
          'inherit',
          'Arial',
          'Helvetica',
          'Times New Roman',
          'Georgia',
          'Verdana',
          'Courier New',
          'Microsoft YaHei',
          'SimSun',
          'SimHei',
          'KaiTi',
          'FangSong',
          'PingFang SC',
          'Hiragino Sans GB',
          'STHeiti',
          'WenQuanYi Micro Hei',
          'sans-serif',
          'serif',
          'monospace',
        ],
        titleFontFamily: [
          'inherit',
          'Arial',
          'Helvetica',
          'Times New Roman',
          'Georgia',
          'Verdana',
          'Courier New',
          'Microsoft YaHei',
          'SimSun',
          'SimHei',
          'KaiTi',
          'FangSong',
          'PingFang SC',
          'Hiragino Sans GB',
          'STHeiti',
          'WenQuanYi Micro Hei',
          'sans-serif',
          'serif',
          'monospace',
        ],
        contentFontFamily: [
          'inherit',
          'Arial',
          'Helvetica',
          'Times New Roman',
          'Georgia',
          'Verdana',
          'Courier New',
          'Microsoft YaHei',
          'SimSun',
          'SimHei',
          'KaiTi',
          'FangSong',
          'PingFang SC',
          'Hiragino Sans GB',
          'STHeiti',
          'WenQuanYi Micro Hei',
          'sans-serif',
          'serif',
          'monospace',
        ],
      };

      const optionLabels: Record<string, Record<string, string>> = {
        textAlign: {
          left: '左对齐',
          center: '居中',
          right: '右对齐',
        },
        fontWeight: {
          normal: '正常',
          bold: '粗体',
        },
        imagePosition: {
          left: '左侧',
          right: '右侧',
          top: '上方',
          bottom: '下方',
        },
        imageTextAlign: {
          top: '顶部对齐',
          center: '居中对齐',
          bottom: '底部对齐',
        },
        navAlign: {
          left: '左对齐',
          center: '居中',
          right: '右对齐',
        },
        fontFamily: {
          inherit: '继承',
          'Arial': 'Arial',
          'Helvetica': 'Helvetica',
          'Times New Roman': 'Times New Roman',
          'Georgia': 'Georgia',
          'Verdana': 'Verdana',
          'Courier New': 'Courier New',
          'Microsoft YaHei': '微软雅黑',
          'SimSun': '宋体',
          'SimHei': '黑体',
          'KaiTi': '楷体',
          'FangSong': '仿宋',
          'PingFang SC': '苹方',
          'Hiragino Sans GB': '冬青黑体',
          'STHeiti': '华文黑体',
          'WenQuanYi Micro Hei': '文泉驿微米黑',
          'sans-serif': '无衬线',
          'serif': '衬线',
          'monospace': '等宽',
        },
        titleFontWeight: {
          normal: '正常',
          bold: '粗体',
        },
        contentFontWeight: {
          normal: '正常',
          bold: '粗体',
        },
        titleFontFamily: {
          inherit: '继承',
          'Arial': 'Arial',
          'Helvetica': 'Helvetica',
          'Times New Roman': 'Times New Roman',
          'Georgia': 'Georgia',
          'Verdana': 'Verdana',
          'Courier New': 'Courier New',
          'Microsoft YaHei': '微软雅黑',
          'SimSun': '宋体',
          'SimHei': '黑体',
          'KaiTi': '楷体',
          'FangSong': '仿宋',
          'PingFang SC': '苹方',
          'Hiragino Sans GB': '冬青黑体',
          'STHeiti': '华文黑体',
          'WenQuanYi Micro Hei': '文泉驿微米黑',
          'sans-serif': '无衬线',
          'serif': '衬线',
          'monospace': '等宽',
        },
        contentFontFamily: {
          inherit: '继承',
          'Arial': 'Arial',
          'Helvetica': 'Helvetica',
          'Times New Roman': 'Times New Roman',
          'Georgia': 'Georgia',
          'Verdana': 'Verdana',
          'Courier New': 'Courier New',
          'Microsoft YaHei': '微软雅黑',
          'SimSun': '宋体',
          'SimHei': '黑体',
          'KaiTi': '楷体',
          'FangSong': '仿宋',
          'PingFang SC': '苹方',
          'Hiragino Sans GB': '冬青黑体',
          'STHeiti': '华文黑体',
          'WenQuanYi Micro Hei': '文泉驿微米黑',
          'sans-serif': '无衬线',
          'serif': '衬线',
          'monospace': '等宽',
        },
      };

      const selectValue = hasValue ? value : defaultVal;
      return (
        <select
          value={selectValue || ''}
          onChange={(e) => handlePropChange(key, e.target.value)}
          style={{
            width: '100%',
            padding: '8px',
            border: '1px solid #d9d9d9',
            borderRadius: '4px',
            fontSize: '14px',
          }}
        >
          {options[key]?.map((opt) => (
            <option key={opt} value={opt}>
              {optionLabels[key]?.[opt] || opt}
            </option>
          ))}
        </select>
      );
    }

    // 允许空值，如果value存在（包括空字符串），使用value，否则使用默认值
    const textValue = value !== undefined ? value : (defaultVal !== undefined ? defaultVal : '');
    return (
      <input
        type="text"
        value={textValue}
        onChange={(e) => handlePropChange(key, e.target.value)}
        style={{
          width: '100%',
          padding: '8px',
          border: '1px solid #d9d9d9',
          borderRadius: '4px',
          fontSize: '14px',
        }}
      />
    );
  };

  return (
    <div style={{ width: '300px', backgroundColor: '#fff', padding: '16px', overflowY: 'auto', height: '100%' }}>
      <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 'bold', color: '#333' }}>属性配置</h3>

      <div style={{ marginBottom: '24px' }}>
        <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>组件类型</div>
        <div style={{ fontSize: '14px', color: '#666' }}>{definition?.name || selectedConfig.type}</div>
      </div>

      <div style={{ marginBottom: '24px' }}>
        <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '12px', color: '#333' }}>组件属性</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* 图片/视频上传功能 */}
          {(selectedConfig.type === ComponentType.IMAGE ||
            selectedConfig.type === ComponentType.IMAGE_TEXT ||
            selectedConfig.type === ComponentType.SLIDESHOW ||
            selectedConfig.type === ComponentType.ALBUM) && (
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                {selectedConfig.type === ComponentType.SLIDESHOW || selectedConfig.type === ComponentType.ALBUM ? '媒体管理' : '媒体上传'}
              </label>
              
              {/* 单个媒体类型选择（仅对 IMAGE 和 IMAGE_TEXT） */}
              {(selectedConfig.type === ComponentType.IMAGE || selectedConfig.type === ComponentType.IMAGE_TEXT) && (
                <div style={{ marginBottom: '8px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                    媒体类型
                  </label>
                  <select
                    value={selectedConfig.props.mediaType || 'image'}
                    onChange={(e) => handlePropChange('mediaType', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '6px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '4px',
                      fontSize: '12px',
                    }}
                  >
                    <option value="image">图片</option>
                    <option value="video">视频</option>
                  </select>
                </div>
              )}
              
              <input
                type="file"
                accept={selectedConfig.type === ComponentType.SLIDESHOW || selectedConfig.type === ComponentType.ALBUM 
                  ? "image/*,video/*" 
                  : (selectedConfig.props.mediaType === 'video' ? "video/*" : "image/*")}
                multiple={selectedConfig.type === ComponentType.SLIDESHOW || selectedConfig.type === ComponentType.ALBUM}
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  // 重置文件输入，以便可以再次选择同一文件
                  e.target.value = '';
                  
                  if (files.length === 0) return;

                  const mediaFiles = files.filter((file) => 
                    file.type.startsWith('image/') || file.type.startsWith('video/')
                  );
                  if (mediaFiles.length === 0) {
                    alert('请选择图片或视频文件');
                    return;
                  }

                  // 处理单个媒体上传
                  if (selectedConfig.type === ComponentType.IMAGE || selectedConfig.type === ComponentType.IMAGE_TEXT) {
                    const file = mediaFiles[0];
                    const reader = new FileReader();
                    reader.onerror = () => {
                      alert('文件读取失败，请重试');
                    };
                    reader.onload = (event) => {
                      const result = event.target?.result as string;
                      if (!result) {
                        alert('文件读取失败，请重试');
                        return;
                      }
                      const mediaType = file.type.startsWith('video/') ? 'video' : 'image';
                      const propKey = selectedConfig.type === ComponentType.IMAGE ? 'src' : 'imageSrc';
                      
                      // 同时更新 src 和 mediaType，确保状态同步
                      const newProps = {
                        ...selectedConfig.props,
                        [propKey]: result,
                        mediaType: mediaType,
                      };
                      
                      const updatedConfig = {
                        ...selectedConfig,
                        props: newProps,
                      };
                      
                      onConfigChange(updatedConfig);
                    };
                    reader.readAsDataURL(file);
                  }
                  // 处理多个媒体上传（幻灯片、相册）
                  else if (selectedConfig.type === ComponentType.SLIDESHOW || selectedConfig.type === ComponentType.ALBUM) {
                    const propKey = 'images';
                    const mediaTypesKey = 'mediaTypes';
                    const currentImages = Array.isArray(selectedConfig.props[propKey])
                      ? [...selectedConfig.props[propKey]]
                      : [];
                    const currentMediaTypes = Array.isArray(selectedConfig.props[mediaTypesKey])
                      ? [...selectedConfig.props[mediaTypesKey]]
                      : [];

                    let loadedCount = 0;
                    const newImages: string[] = [];
                    const newMediaTypes: string[] = [];
                    let hasError = false;

                    mediaFiles.forEach((file) => {
                      const reader = new FileReader();
                      reader.onerror = () => {
                        if (!hasError) {
                          hasError = true;
                          alert(`文件 ${file.name} 读取失败`);
                        }
                      };
                      reader.onload = (event) => {
                        if (hasError) return;
                        
                        const result = event.target?.result as string;
                        if (!result) {
                          if (!hasError) {
                            hasError = true;
                            alert(`文件 ${file.name} 读取失败`);
                          }
                          return;
                        }
                        const mediaType = file.type.startsWith('video/') ? 'video' : 'image';
                        newImages.push(result);
                        newMediaTypes.push(mediaType);
                        loadedCount++;

                        if (loadedCount === mediaFiles.length && !hasError) {
                          // 同时更新 images 和 mediaTypes
                          const newProps = {
                            ...selectedConfig.props,
                            [propKey]: [...currentImages, ...newImages],
                            [mediaTypesKey]: [...currentMediaTypes, ...newMediaTypes],
                          };
                          onConfigChange({
                            ...selectedConfig,
                            props: newProps,
                          });
                        }
                      };
                      reader.readAsDataURL(file);
                    });
                  }
                }}
                style={{ display: 'none' }}
                id={`media-upload-${selectedConfig.id}`}
              />
              <label
                htmlFor={`media-upload-${selectedConfig.id}`}
                style={{
                  display: 'block',
                  padding: '8px 16px',
                  backgroundColor: '#1890ff',
                  color: '#fff',
                  borderRadius: '4px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  fontSize: '14px',
                  transition: 'background-color 0.3s',
                  marginBottom: '8px',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#40a9ff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#1890ff';
                }}
              >
                {selectedConfig.type === ComponentType.SLIDESHOW || selectedConfig.type === ComponentType.ALBUM
                  ? '添加图片/视频'
                  : selectedConfig.type === ComponentType.IMAGE
                  ? selectedConfig.props.src
                    ? '更换' + (selectedConfig.props.mediaType === 'video' ? '视频' : '图片')
                    : '上传' + (selectedConfig.props.mediaType === 'video' ? '视频' : '图片')
                  : selectedConfig.props.imageSrc
                  ? '更换' + (selectedConfig.props.mediaType === 'video' ? '视频' : '图片')
                  : '上传' + (selectedConfig.props.mediaType === 'video' ? '视频' : '图片')}
              </label>

              {/* 单个图片删除 */}
              {((selectedConfig.type === ComponentType.IMAGE && selectedConfig.props.src) ||
                (selectedConfig.type === ComponentType.IMAGE_TEXT && selectedConfig.props.imageSrc)) && (
                <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div
                    onClick={() => {
                      if (selectedConfig.type === ComponentType.IMAGE) {
                        handlePropChange('src', '');
                      } else if (selectedConfig.type === ComponentType.IMAGE_TEXT) {
                        handlePropChange('imageSrc', '');
                      }
                    }}
                    style={{
                      cursor: 'pointer',
                      color: '#ff4d4f',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                    title="删除图片"
                  >
                    <Trash size={18} weight="bold" />
                  </div>
                </div>
              )}

              {/* 多个媒体列表（幻灯片、相册） */}
              {(selectedConfig.type === ComponentType.SLIDESHOW || selectedConfig.type === ComponentType.ALBUM) && (
                <div style={{ marginTop: '12px' }}>
                  {Array.isArray(selectedConfig.props.images) && selectedConfig.props.images.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {selectedConfig.props.images.map((media: string, index: number) => {
                        const mediaTypes = Array.isArray(selectedConfig.props.mediaTypes) ? selectedConfig.props.mediaTypes : [];
                        const mediaType = mediaTypes[index] || (media.startsWith('data:video') ? 'video' : 'image');
                        const isVideo = mediaType === 'video' || (typeof media === 'string' && media.startsWith('data:video'));
                        const isMediaUrl = typeof media === 'string' && (media.startsWith('http') || media.startsWith('data:'));
                        return (
                          <div
                            key={index}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              padding: '8px',
                              backgroundColor: '#f9f9f9',
                              borderRadius: '4px',
                              border: '1px solid #e8e8e8',
                            }}
                          >
                            {isMediaUrl ? (
                              isVideo ? (
                                <video
                                  src={media}
                                  style={{
                                    width: '40px',
                                    height: '40px',
                                    objectFit: 'cover',
                                    borderRadius: '4px',
                                  }}
                                  muted
                                />
                              ) : (
                                <img
                                  src={media}
                                  alt={`预览 ${index + 1}`}
                                  style={{
                                    width: '40px',
                                    height: '40px',
                                    objectFit: 'cover',
                                    borderRadius: '4px',
                                  }}
                                />
                              )
                            ) : (
                              <div
                                style={{
                                  width: '40px',
                                  height: '40px',
                                  backgroundColor: '#e8e8e8',
                                  borderRadius: '4px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: '12px',
                                  color: '#999',
                                }}
                              >
                                {index + 1}
                              </div>
                            )}
                            <div style={{ flex: 1, fontSize: '12px', color: '#666' }}>
                              {isVideo ? '视频' : '图片'} {index + 1}
                            </div>
                            <div
                              onClick={() => {
                                const currentImages = [...selectedConfig.props.images];
                                const currentMediaTypes = Array.isArray(selectedConfig.props.mediaTypes) 
                                  ? [...selectedConfig.props.mediaTypes] 
                                  : [];
                                currentImages.splice(index, 1);
                                if (currentMediaTypes.length > index) {
                                  currentMediaTypes.splice(index, 1);
                                }
                                handlePropChange('images', currentImages);
                                handlePropChange('mediaTypes', currentMediaTypes);
                              }}
                              style={{
                                cursor: 'pointer',
                                color: '#ff4d4f',
                                display: 'flex',
                                alignItems: 'center',
                                padding: '4px',
                              }}
                              title="删除"
                            >
                              <Trash size={18} weight="bold" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {(!Array.isArray(selectedConfig.props.images) || selectedConfig.props.images.length === 0) && (
                    <div style={{ fontSize: '12px', color: '#999', textAlign: 'center', padding: '16px' }}>
                      暂无媒体，点击上方按钮添加
                    </div>
                  )}
                </div>
              )}
              
              {/* 文字覆盖配置（IMAGE、IMAGE_TEXT 和 SLIDESHOW） */}
              {(selectedConfig.type === ComponentType.IMAGE || selectedConfig.type === ComponentType.IMAGE_TEXT || selectedConfig.type === ComponentType.SLIDESHOW) && (
                <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #e8e8e8' }}>
                  <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '12px', color: '#333' }}>
                    文字覆盖设置
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                        覆盖文字
                      </label>
                      <textarea
                        value={selectedConfig.props.overlayText || ''}
                        onChange={(e) => handlePropChange('overlayText', e.target.value)}
                        placeholder="输入要显示的文字（支持换行）"
                        rows={3}
                        style={{
                          width: '100%',
                          padding: '6px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          fontSize: '12px',
                          resize: 'vertical',
                          fontFamily: 'inherit',
                        }}
                      />
                    </div>
                    {selectedConfig.props.overlayText && (
                      <>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                            文字颜色
                          </label>
                          <input
                            type="color"
                            value={selectedConfig.props.overlayTextColor || '#ffffff'}
                            onChange={(e) => handlePropChange('overlayTextColor', e.target.value)}
                            style={{
                              width: '100%',
                              height: '32px',
                              border: '1px solid #d9d9d9',
                              borderRadius: '4px',
                              cursor: 'pointer',
                            }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                            文字大小
                          </label>
                          <input
                            type="text"
                            value={selectedConfig.props.overlayTextSize || '24px'}
                            onChange={(e) => handlePropChange('overlayTextSize', e.target.value)}
                            placeholder="例如: 24px, 2em"
                            style={{
                              width: '100%',
                              padding: '6px',
                              border: '1px solid #d9d9d9',
                              borderRadius: '4px',
                              fontSize: '12px',
                            }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                            文字位置
                          </label>
                          <select
                            value={selectedConfig.props.overlayTextPosition || 'center'}
                            onChange={(e) => handlePropChange('overlayTextPosition', e.target.value)}
                            style={{
                              width: '100%',
                              padding: '6px',
                              border: '1px solid #d9d9d9',
                              borderRadius: '4px',
                              fontSize: '12px',
                            }}
                          >
                            <option value="top">顶部</option>
                            <option value="center">居中</option>
                            <option value="bottom">底部</option>
                          </select>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 导航组件配置 */}
          {selectedConfig.type === ComponentType.NAVIGATION && (
            <div>
              {/* Logo配置 */}
              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>
                  Logo设置
                </div>
                
                {/* Logo位置配置 */}
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                    Logo位置
                  </label>
                  <select
                    value={selectedConfig.props.logoPosition || 'left'}
                    onChange={(e) => handlePropChange('logoPosition', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '4px',
                      fontSize: '14px',
                    }}
                  >
                    <option value="left">左侧</option>
                    <option value="center">居中</option>
                    <option value="right">右侧</option>
                  </select>
                  <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                    设置Logo在导航栏中的位置。居中时，Logo和导航菜单将垂直排列
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
                  {(() => {
                    const logoImages = Array.isArray(selectedConfig.props.logoImages) ? [...selectedConfig.props.logoImages] : [];
                    if (logoImages.length === 0) {
                      return (
                        <div style={{ 
                          padding: '16px', 
                          textAlign: 'center', 
                          color: '#999', 
                          fontSize: '12px',
                          border: '1px dashed #d9d9d9',
                          borderRadius: '4px',
                        }}>
                          暂无Logo，点击下方按钮添加
                        </div>
                      );
                    }
                    return logoImages.map((logo: string, index: number) => (
                      <div
                        key={index}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '8px',
                          backgroundColor: '#f9f9f9',
                          borderRadius: '4px',
                          border: '1px solid #e8e8e8',
                        }}
                      >
                        <div style={{
                          width: '40px',
                          height: '40px',
                          backgroundColor: '#fff',
                          border: '1px solid #e8e8e8',
                          borderRadius: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          overflow: 'hidden',
                        }}>
                          {logo ? (
                            <img
                              src={getImageUrl(logo)}
                              alt={`Logo ${index + 1}`}
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'contain',
                              }}
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                const parent = e.currentTarget.parentElement;
                                if (parent) {
                                  parent.innerHTML = '<span style="fontSize: 12px; color: #999;">无图</span>';
                                }
                              }}
                            />
                          ) : (
                            <span style={{ fontSize: '10px', color: '#999' }}>未上传</span>
                          )}
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              // 验证文件类型
                              if (!file.type.startsWith('image/')) {
                                alert('请选择图片文件');
                                e.target.value = '';
                                return;
                              }
                              // 验证文件大小（限制为5MB）
                              if (file.size > 5 * 1024 * 1024) {
                                alert('图片大小不能超过5MB');
                                e.target.value = '';
                                return;
                              }
                              const reader = new FileReader();
                              reader.onload = (event) => {
                                const result = event.target?.result as string;
                                if (result) {
                                  const newLogoImages = [...logoImages];
                                  newLogoImages[index] = result;
                                  handlePropChange('logoImages', newLogoImages);
                                }
                              };
                              reader.onerror = () => {
                                alert('图片读取失败，请重试');
                                e.target.value = '';
                              };
                              reader.readAsDataURL(file);
                            }
                            e.target.value = '';
                          }}
                          style={{ display: 'none' }}
                          id={`logo-upload-${index}`}
                        />
                        <label
                          htmlFor={`logo-upload-${index}`}
                          style={{
                            flex: 1,
                            padding: '6px 12px',
                            backgroundColor: logo ? '#1890ff' : '#52c41a',
                            color: '#fff',
                            borderRadius: '4px',
                            textAlign: 'center',
                            cursor: 'pointer',
                            fontSize: '12px',
                          }}
                        >
                          {logo ? '更换Logo' : '上传Logo'}
                        </label>
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            const newLogoImages = logoImages.filter((_: string, i: number) => i !== index);
                            handlePropChange('logoImages', newLogoImages);
                          }}
                          style={{
                            cursor: 'pointer',
                            color: '#ff4d4f',
                            display: 'flex',
                            alignItems: 'center',
                            padding: '4px',
                            flexShrink: 0,
                          }}
                          title="删除"
                        >
                          <Trash size={18} weight="bold" />
                        </div>
                      </div>
                    ));
                  })()}
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    const currentLogoImages = Array.isArray(selectedConfig.props.logoImages) ? [...selectedConfig.props.logoImages] : [];
                    handlePropChange('logoImages', [...currentLogoImages, '']);
                  }}
                  style={{
                    width: '100%',
                    marginTop: '8px',
                    padding: '8px',
                    backgroundColor: '#52c41a',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '14px',
                  }}
                >
                  + 添加Logo
                </button>
              </div>

              {/* 浮动选项 */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                  浮动方式
                </label>
                <select
                  value={selectedConfig.props.position || 'static'}
                  onChange={(e) => handlePropChange('position', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '4px',
                    fontSize: '14px',
                  }}
                >
                  <option value="static">静态（不浮动）</option>
                  <option value="sticky">粘性定位（滚动时固定在顶部）</option>
                  <option value="fixed">固定定位（始终固定在顶部）</option>
                </select>
                <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                  {selectedConfig.props.position === 'fixed' 
                    ? '导航栏将始终固定在页面顶部，滚动页面时导航栏不会移动' 
                    : selectedConfig.props.position === 'sticky'
                    ? '导航栏在滚动时会自动固定在页面顶部，适合长页面使用'
                    : '导航栏将跟随页面内容一起滚动，不会固定在顶部'}
                </div>
              </div>

              {/* 背景色配置 */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                  背景颜色
                </label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '4px' }}>
                  <input
                    type="color"
                    value={selectedConfig.props.backgroundColor && selectedConfig.props.backgroundColor !== 'transparent' && selectedConfig.props.backgroundColor !== 'none'
                      ? (selectedConfig.props.backgroundColor.startsWith('#') 
                          ? selectedConfig.props.backgroundColor 
                          : '#ffffff')
                      : '#ffffff'}
                    onChange={(e) => handlePropChange('backgroundColor', e.target.value)}
                    disabled={selectedConfig.props.backgroundColor === 'transparent' || selectedConfig.props.backgroundColor === 'none'}
                    style={{
                      flex: 1,
                      height: '40px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '4px',
                      cursor: selectedConfig.props.backgroundColor === 'transparent' || selectedConfig.props.backgroundColor === 'none' ? 'not-allowed' : 'pointer',
                      opacity: selectedConfig.props.backgroundColor === 'transparent' || selectedConfig.props.backgroundColor === 'none' ? 0.5 : 1,
                    }}
                  />
                  <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                    <input
                      type="checkbox"
                      checked={selectedConfig.props.backgroundColor === 'transparent' || selectedConfig.props.backgroundColor === 'none'}
                      onChange={(e) => {
                        if (e.target.checked) {
                          handlePropChange('backgroundColor', 'transparent');
                        } else {
                          handlePropChange('backgroundColor', '#ffffff');
                        }
                      }}
                      style={{ cursor: 'pointer' }}
                    />
                    无背景
                  </label>
                </div>
                <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                  {selectedConfig.props.position === 'fixed' || selectedConfig.props.position === 'sticky'
                    ? '设置浮动导航栏的背景颜色，建议使用半透明颜色以获得更好的视觉效果'
                    : '设置导航栏的背景颜色，可以选择任意颜色'}
                </div>
              </div>

              {/* 背景透明度配置 */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                  背景透明度: {Math.round((selectedConfig.props.backgroundOpacity || 1) * 100)}%
                </label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <SliderInput
                    min={0}
                    max={100}
                    value={Math.round((selectedConfig.props.backgroundOpacity || 1) * 100)}
                    onChange={(val) => handlePropChange('backgroundOpacity', val / 100)}
                  />
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={Math.round((selectedConfig.props.backgroundOpacity || 1) * 100)}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (!isNaN(val) && val >= 0 && val <= 100) {
                        handlePropChange('backgroundOpacity', val / 100);
                      }
                    }}
                    style={{
                      width: '60px',
                      padding: '4px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '4px',
                      fontSize: '12px',
                      textAlign: 'center',
                    }}
                  />
                </div>
                <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                  调整导航栏背景的透明度（0-100%）
                </div>
              </div>

              {/* Z-index配置（仅在浮动时显示） */}
              {(selectedConfig.props.position === 'fixed' || selectedConfig.props.position === 'sticky') && (
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                    显示层级（Z-index）: {selectedConfig.props.zIndex || 1000}
                  </label>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <SliderInput
                      min={1}
                      max={9999}
                      value={selectedConfig.props.zIndex || 1000}
                      onChange={(val) => handlePropChange('zIndex', val)}
                    />
                    <input
                      type="number"
                      min={1}
                      max={9999}
                      value={selectedConfig.props.zIndex || 1000}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        if (!isNaN(val) && val >= 1 && val <= 9999) {
                          handlePropChange('zIndex', val);
                        }
                      }}
                      style={{
                        width: '80px',
                        padding: '4px',
                        border: '1px solid #d9d9d9',
                        borderRadius: '4px',
                        fontSize: '12px',
                        textAlign: 'center',
                      }}
                    />
                  </div>
                  <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                    控制导航栏在其他组件上方的显示层级，数值越大越靠上。建议设置为1000以上以确保导航栏始终显示在页面内容上方。
                  </div>
                </div>
              )}

              {/* 导航样式配置 */}
              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>
                  导航样式设置
                </div>
                
                {/* 菜单对齐方式 */}
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                    菜单对齐方式
                  </label>
                  <select
                    value={selectedConfig.props.navAlign || 'center'}
                    onChange={(e) => handlePropChange('navAlign', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '4px',
                      fontSize: '14px',
                    }}
                  >
                    <option value="left">左对齐</option>
                    <option value="center">居中</option>
                    <option value="right">右对齐</option>
                  </select>
                  <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                    设置导航菜单项的对齐方式
                  </div>
                </div>

                {/* 选中项文字颜色 */}
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                    选中项文字颜色
                  </label>
                  <input
                    type="color"
                    value={selectedConfig.props.activeColor || '#1890ff'}
                    onChange={(e) => handlePropChange('activeColor', e.target.value)}
                    style={{
                      width: '100%',
                      height: '40px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                  />
                  <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                    设置当前选中菜单项的文字颜色
                  </div>
                </div>

                {/* 选中样式类型 */}
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                    选中样式类型
                  </label>
                  <select
                    value={selectedConfig.props.activeStyleType || 'background'}
                    onChange={(e) => handlePropChange('activeStyleType', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '4px',
                      fontSize: '14px',
                    }}
                  >
                    <option value="background">背景色</option>
                    <option value="underline">下划线</option>
                    <option value="both">背景色+下划线</option>
                  </select>
                  <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                    选择选中菜单项的样式类型
                  </div>
                </div>

                {/* 选中项背景颜色 */}
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                    选中项背景颜色
                  </label>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '4px' }}>
                    <input
                      type="color"
                      value={selectedConfig.props.activeBackgroundColor && selectedConfig.props.activeBackgroundColor !== 'transparent' && selectedConfig.props.activeBackgroundColor !== 'none'
                        ? selectedConfig.props.activeBackgroundColor
                        : '#e6f7ff'}
                      onChange={(e) => handlePropChange('activeBackgroundColor', e.target.value)}
                      disabled={selectedConfig.props.activeBackgroundColor === 'transparent' || selectedConfig.props.activeBackgroundColor === 'none'}
                      style={{
                        flex: 1,
                        height: '40px',
                        border: '1px solid #d9d9d9',
                        borderRadius: '4px',
                        cursor: selectedConfig.props.activeBackgroundColor === 'transparent' || selectedConfig.props.activeBackgroundColor === 'none' ? 'not-allowed' : 'pointer',
                        opacity: selectedConfig.props.activeBackgroundColor === 'transparent' || selectedConfig.props.activeBackgroundColor === 'none' ? 0.5 : 1,
                      }}
                    />
                    <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                      <input
                        type="checkbox"
                        checked={selectedConfig.props.activeBackgroundColor === 'transparent' || selectedConfig.props.activeBackgroundColor === 'none'}
                        onChange={(e) => {
                          if (e.target.checked) {
                            handlePropChange('activeBackgroundColor', 'transparent');
                          } else {
                            handlePropChange('activeBackgroundColor', '#e6f7ff');
                          }
                        }}
                        style={{ cursor: 'pointer' }}
                      />
                      无背景
                    </label>
                  </div>
                  <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                    设置当前选中菜单项的背景颜色（仅在选中样式类型为"背景色"或"背景色+下划线"时生效）
                  </div>
                </div>

                {/* 选中项下划线颜色 */}
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                    选中项下划线颜色
                  </label>
                  <input
                    type="color"
                    value={selectedConfig.props.activeUnderlineColor || '#1890ff'}
                    onChange={(e) => handlePropChange('activeUnderlineColor', e.target.value)}
                    style={{
                      width: '100%',
                      height: '40px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                  />
                  <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                    设置当前选中菜单项的下划线颜色（仅在选中样式类型为"下划线"或"背景色+下划线"时生效）
                  </div>
                </div>

                {/* 选中项下划线高度 */}
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                    选中项下划线高度
                  </label>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input
                      type="text"
                      value={selectedConfig.props.activeUnderlineHeight || '2px'}
                      onChange={(e) => handlePropChange('activeUnderlineHeight', e.target.value)}
                      placeholder="2px"
                      style={{
                        flex: 1,
                        padding: '8px',
                        border: '1px solid #d9d9d9',
                        borderRadius: '4px',
                        fontSize: '14px',
                      }}
                    />
                  </div>
                  <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                    设置下划线的高度，支持px、rem等单位（例如：2px、0.2rem）
                  </div>
                </div>
              </div>

              {/* 菜单项编辑 */}
              <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '12px', color: '#333' }}>
                菜单项编辑
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '300px', overflowY: 'auto' }}>
                {(() => {
                  const navItems = Array.isArray(selectedConfig.props.items) ? [...selectedConfig.props.items] : (definition?.defaultProps?.items || []);
                  const pageLinks = Array.isArray(selectedConfig.props.pageLinks) ? [...selectedConfig.props.pageLinks] : [];
                  return navItems.map((item: string, index: number) => (
                    <div
                      key={index}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                        padding: '8px',
                        backgroundColor: '#f9f9f9',
                        borderRadius: '4px',
                        border: '1px solid #e8e8e8',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => {
                            const newItems = [...navItems];
                            newItems[index] = e.target.value;
                            // 确保 pageLinks 数组长度与 items 一致
                            const newPageLinks = [...pageLinks];
                            while (newPageLinks.length < newItems.length) {
                              newPageLinks.push('');
                            }
                            while (newPageLinks.length > newItems.length) {
                              newPageLinks.pop();
                            }
                            // 同时更新 items 和 pageLinks
                            const updatedProps = {
                              ...selectedConfig.props,
                              items: newItems,
                              pageLinks: newPageLinks,
                            };
                            onConfigChange({
                              ...selectedConfig,
                              props: updatedProps,
                            });
                          }}
                          placeholder={`菜单项 ${index + 1}`}
                          style={{
                            flex: 1,
                            padding: '6px',
                            border: '1px solid #d9d9d9',
                            borderRadius: '4px',
                            fontSize: '12px',
                          }}
                        />
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            const newItems = navItems.filter((_: string, i: number) => i !== index);
                            const newPageLinks = pageLinks.filter((_: string, i: number) => i !== index);
                            // 如果删除后 activeIndex 超出范围，需要调整
                            const currentActiveIndex = selectedConfig.props.activeIndex || 0;
                            const newActiveIndex = currentActiveIndex >= newItems.length 
                              ? Math.max(0, newItems.length - 1) 
                              : currentActiveIndex;
                            
                            // 更新 items 和 pageLinks
                            const updatedProps = {
                              ...selectedConfig.props,
                              items: newItems,
                              pageLinks: newPageLinks,
                              activeIndex: newActiveIndex,
                            };
                            
                            onConfigChange({
                              ...selectedConfig,
                              props: updatedProps,
                            });
                          }}
                          style={{
                            cursor: 'pointer',
                            color: '#ff4d4f',
                            display: 'flex',
                            alignItems: 'center',
                            padding: '4px',
                            flexShrink: 0,
                          }}
                          title="删除"
                        >
                          <Trash size={18} weight="bold" />
                        </div>
                      </div>
                      {/* 页面关联选择 */}
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                          关联页面
                        </label>
                        {pageContext && Array.isArray(pageContext.pages) && pageContext.pages.length > 0 ? (
                          <select
                            value={pageLinks[index] || ''}
                            onChange={(e) => {
                              const newPageLinks = [...pageLinks];
                              newPageLinks[index] = e.target.value;
                              // 确保数组长度与items一致
                              while (newPageLinks.length < navItems.length) {
                                newPageLinks.push('');
                              }
                              handlePropChange('pageLinks', newPageLinks);
                            }}
                            style={{
                              width: '100%',
                              padding: '6px',
                              border: '1px solid #d9d9d9',
                              borderRadius: '4px',
                              fontSize: '12px',
                            }}
                          >
                            <option value="">不关联页面</option>
                            {pageContext.pages.map((page) => (
                              <option key={page.id} value={page.id}>
                                {page.name}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <select
                            value={pageLinks[index] || ''}
                            disabled
                            style={{
                              width: '100%',
                              padding: '6px',
                              border: '1px solid #d9d9d9',
                              borderRadius: '4px',
                              fontSize: '12px',
                              backgroundColor: '#f5f5f5',
                              color: '#999',
                              cursor: 'not-allowed',
                            }}
                          >
                            <option value="">暂无可用页面</option>
                          </select>
                        )}
                      </div>
                    </div>
                  ));
                })()}
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  const currentItems = Array.isArray(selectedConfig.props.items) ? selectedConfig.props.items : (definition?.defaultProps?.items || []);
                  const currentPageLinks = Array.isArray(selectedConfig.props.pageLinks) ? selectedConfig.props.pageLinks : [];
                  
                  // 一次性更新所有相关属性
                  const updatedProps = {
                    ...selectedConfig.props,
                    items: [...currentItems, '新菜单项'],
                    pageLinks: [...currentPageLinks, ''],
                  };
                  
                  onConfigChange({
                    ...selectedConfig,
                    props: updatedProps,
                  });
                }}
                style={{
                  width: '100%',
                  marginTop: '12px',
                  padding: '8px',
                  backgroundColor: '#52c41a',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '14px',
                }}
              >
                添加菜单项
              </button>
            </div>
          )}

          {/* 栅格布局格子编辑 */}
          {selectedConfig.type === ComponentType.GRID_LAYOUT && (
            <div>
              <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '12px', color: '#333' }}>
                栅格布局
              </div>
              
              {/* 栅格大小设置 */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                  栅格大小（宽度）
                </label>
                <input
                  type="text"
                  value={selectedConfig.props.cellWidth || ''}
                  onChange={(e) => handlePropChange('cellWidth', e.target.value || undefined)}
                  placeholder="例如: 200px, 20%, auto"
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '4px',
                    fontSize: '14px',
                  }}
                />
                <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                  设置每个栅格的宽度，留空则使用默认布局（1fr）
                </div>
              </div>
              
              {/* 栅格高度设置 */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                  栅格大小（高度）
                </label>
                <input
                  type="text"
                  value={selectedConfig.props.cellHeight || ''}
                  onChange={(e) => handlePropChange('cellHeight', e.target.value || undefined)}
                  placeholder="例如: 100px, auto"
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '4px',
                    fontSize: '14px',
                  }}
                />
                <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                  设置每个栅格的高度，留空则使用默认布局（1fr）
                </div>
              </div>
              
              {/* 自动滚动开关 */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#666', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={selectedConfig.props.autoScroll || false}
                    onChange={(e) => handlePropChange('autoScroll', e.target.checked)}
                    style={{ cursor: 'pointer' }}
                  />
                  <span>开启自动滚动（溢出时每3秒循环滚动）</span>
                </label>
                {selectedConfig.props.autoScroll && (
                  <div style={{ fontSize: '11px', color: '#999', marginTop: '4px', marginLeft: '24px' }}>
                    当一行多列溢出屏幕宽度时，将自动循环滚动
                  </div>
                )}
              </div>
              
              <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '12px', color: '#333' }}>
                格子内容编辑
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '400px', overflowY: 'auto' }}>
                {(() => {
                  const columns = selectedConfig.props.columns || 2;
                  const rows = selectedConfig.props.rows || 2;
                  const totalCells = columns * rows;
                  const cells = selectedConfig.props.cells || [];
                  
                  return Array.from({ length: totalCells }).map((_, index) => {
                    const cell = cells[index] || { content: `栅格 ${index + 1}`, type: 'text' };
                    const cellIndex = index;
                    
                    return (
                      <div
                        key={index}
                        style={{
                          padding: '12px',
                          backgroundColor: '#f9f9f9',
                          borderRadius: '4px',
                          border: '1px solid #e8e8e8',
                        }}
                      >
                        <div style={{ fontSize: '12px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>
                          栅格 {index + 1}
                        </div>
                        
                        {/* 内容类型选择 */}
                        <div style={{ marginBottom: '8px' }}>
                          <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                            内容类型
                          </label>
                          <select
                            value={cell.type || 'text'}
                            onChange={(e) => {
                              // 确保 cells 数组长度正确
                              const newCells = Array.from({ length: totalCells }).map((_, idx) => {
                                if (idx === cellIndex) {
                                  const newType = e.target.value;
                                  return {
                                    type: newType,
                                    content: newType === 'image' ? '' : (cell.content || `栅格 ${index + 1}`),
                                    src: newType === 'image' ? (cell.src || '') : undefined,
                                  };
                                }
                                return cells[idx] || { content: `栅格 ${idx + 1}`, type: 'text' };
                              });
                              handlePropChange('cells', newCells);
                            }}
                            style={{
                              width: '100%',
                              padding: '6px',
                              border: '1px solid #d9d9d9',
                              borderRadius: '4px',
                              fontSize: '12px',
                            }}
                          >
                            <option value="text">文本</option>
                            <option value="image">图片</option>
                          </select>
                        </div>

                        {/* 文本内容编辑 */}
                        {cell.type !== 'image' && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <div>
                              <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                                文本内容
                              </label>
                              <textarea
                                value={cell.content || ''}
                                onChange={(e) => {
                                  // 确保 cells 数组长度正确
                                  const newCells = Array.from({ length: totalCells }).map((_, idx) => {
                                    if (idx === cellIndex) {
                                      return {
                                        ...cell,
                                        content: e.target.value,
                                        type: cell.type || 'text',
                                        fontSize: cell.fontSize || '14px',
                                        fontFamily: cell.fontFamily || 'inherit',
                                        fontWeight: cell.fontWeight || 'normal',
                                        color: cell.color || undefined,
                                      };
                                    }
                                    return cells[idx] || { content: `栅格 ${idx + 1}`, type: 'text' };
                                  });
                                  handlePropChange('cells', newCells);
                                }}
                                placeholder={`栅格 ${index + 1}`}
                                style={{
                                  width: '100%',
                                  padding: '6px',
                                  border: '1px solid #d9d9d9',
                                  borderRadius: '4px',
                                  fontSize: '12px',
                                  fontFamily: 'inherit',
                                  resize: 'vertical',
                                  minHeight: '60px',
                                  wordWrap: 'break-word',
                                  overflowWrap: 'break-word',
                                }}
                                rows={3}
                              />
                            </div>
                            
                            {/* 字体大小 */}
                            <div>
                              <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                                字体大小
                              </label>
                              <input
                                type="text"
                                value={cell.fontSize || '14px'}
                                onChange={(e) => {
                                  const newCells = Array.from({ length: totalCells }).map((_, idx) => {
                                    if (idx === cellIndex) {
                                      return {
                                        ...cell,
                                        fontSize: e.target.value,
                                      };
                                    }
                                    return cells[idx] || { content: `栅格 ${idx + 1}`, type: 'text' };
                                  });
                                  handlePropChange('cells', newCells);
                                }}
                                placeholder="14px"
                                style={{
                                  width: '100%',
                                  padding: '6px',
                                  border: '1px solid #d9d9d9',
                                  borderRadius: '4px',
                                  fontSize: '12px',
                                }}
                              />
                            </div>

                            {/* 字体选择 */}
                            <div>
                              <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                                字体
                              </label>
                              <select
                                value={cell.fontFamily || 'inherit'}
                                onChange={(e) => {
                                  const newCells = Array.from({ length: totalCells }).map((_, idx) => {
                                    if (idx === cellIndex) {
                                      return {
                                        ...cell,
                                        fontFamily: e.target.value,
                                      };
                                    }
                                    return cells[idx] || { content: `栅格 ${idx + 1}`, type: 'text' };
                                  });
                                  handlePropChange('cells', newCells);
                                }}
                                style={{
                                  width: '100%',
                                  padding: '6px',
                                  border: '1px solid #d9d9d9',
                                  borderRadius: '4px',
                                  fontSize: '12px',
                                }}
                              >
                                <option value="inherit">继承</option>
                                <option value="Arial">Arial</option>
                                <option value="Helvetica">Helvetica</option>
                                <option value="Times New Roman">Times New Roman</option>
                                <option value="Georgia">Georgia</option>
                                <option value="Verdana">Verdana</option>
                                <option value="Courier New">Courier New</option>
                                <option value="Microsoft YaHei">微软雅黑</option>
                                <option value="SimSun">宋体</option>
                                <option value="SimHei">黑体</option>
                                <option value="KaiTi">楷体</option>
                                <option value="FangSong">仿宋</option>
                                <option value="PingFang SC">苹方</option>
                                <option value="sans-serif">无衬线</option>
                                <option value="serif">衬线</option>
                                <option value="monospace">等宽</option>
                              </select>
                            </div>

                            {/* 字体粗细 */}
                            <div>
                              <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                                字体粗细
                              </label>
                              <select
                                value={cell.fontWeight || 'normal'}
                                onChange={(e) => {
                                  const newCells = Array.from({ length: totalCells }).map((_, idx) => {
                                    if (idx === cellIndex) {
                                      return {
                                        ...cell,
                                        fontWeight: e.target.value,
                                      };
                                    }
                                    return cells[idx] || { content: `栅格 ${idx + 1}`, type: 'text' };
                                  });
                                  handlePropChange('cells', newCells);
                                }}
                                style={{
                                  width: '100%',
                                  padding: '6px',
                                  border: '1px solid #d9d9d9',
                                  borderRadius: '4px',
                                  fontSize: '12px',
                                }}
                              >
                                <option value="normal">正常</option>
                                <option value="bold">粗体</option>
                              </select>
                            </div>

                            {/* 文字颜色 */}
                            <div>
                              <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                                文字颜色
                              </label>
                              <input
                                type="color"
                                value={cell.color || '#333'}
                                onChange={(e) => {
                                  const newCells = Array.from({ length: totalCells }).map((_, idx) => {
                                    if (idx === cellIndex) {
                                      return {
                                        ...cell,
                                        color: e.target.value,
                                      };
                                    }
                                    return cells[idx] || { content: `栅格 ${idx + 1}`, type: 'text' };
                                  });
                                  handlePropChange('cells', newCells);
                                }}
                                style={{
                                  width: '100%',
                                  padding: '4px',
                                  border: '1px solid #d9d9d9',
                                  borderRadius: '4px',
                                  height: '40px',
                                  cursor: 'pointer',
                                }}
                              />
                            </div>
                          </div>
                        )}

                        {/* 图片上传 */}
                        {cell.type === 'image' && (
                          <div>
                            <label style={{ display: 'block', fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                              图片上传
                            </label>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file && file.type.startsWith('image/')) {
                                  const reader = new FileReader();
                                  reader.onload = (event) => {
                                    const result = event.target?.result as string;
                                    // 确保 cells 数组长度正确
                                    const newCells = Array.from({ length: totalCells }).map((_, idx) => {
                                      if (idx === cellIndex) {
                                        return {
                                          ...cell,
                                          src: result,
                                          alt: cell.alt || `栅格 ${index + 1}`,
                                          type: 'image',
                                        };
                                      }
                                      return cells[idx] || { content: `栅格 ${idx + 1}`, type: 'text' };
                                    });
                                    handlePropChange('cells', newCells);
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                              style={{ display: 'none' }}
                              id={`grid-cell-image-${selectedConfig.id}-${index}`}
                            />
                            <label
                              htmlFor={`grid-cell-image-${selectedConfig.id}-${index}`}
                              style={{
                                display: 'block',
                                padding: '6px 12px',
                                backgroundColor: cell.src ? '#52c41a' : '#1890ff',
                                color: '#fff',
                                borderRadius: '4px',
                                textAlign: 'center',
                                cursor: 'pointer',
                                fontSize: '12px',
                                marginBottom: '8px',
                              }}
                            >
                              {cell.src ? '更换图片' : '上传图片'}
                            </label>
                            {cell.src && (
                              <div style={{ marginTop: '8px' }}>
                                <img
                                  src={cell.src}
                                  alt={cell.alt || `栅格 ${index + 1}`}
                                  style={{
                                    width: '100%',
                                    maxHeight: '100px',
                                    objectFit: 'cover',
                                    borderRadius: '4px',
                                    border: '1px solid #e8e8e8',
                                  }}
                                />
                                <div
                                  onClick={() => {
                                    // 确保 cells 数组长度正确
                                    const newCells = Array.from({ length: totalCells }).map((_, idx) => {
                                      if (idx === cellIndex) {
                                        return {
                                          ...cell,
                                          src: '',
                                          type: 'image',
                                        };
                                      }
                                      return cells[idx] || { content: `栅格 ${idx + 1}`, type: 'text' };
                                    });
                                    handlePropChange('cells', newCells);
                                  }}
                                  style={{
                                    marginTop: '8px',
                                    cursor: 'pointer',
                                    color: '#ff4d4f',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: '4px',
                                  }}
                                  title="删除图片"
                                >
                                  <Trash size={18} weight="bold" />
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          )}

          {/* 按钮组件配置 */}
          {selectedConfig.type === ComponentType.BUTTON && (
            <div>
              <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '12px', color: '#333' }}>
                按钮设置
              </div>
              
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                  按钮文字
                </label>
                <input
                  type="text"
                  value={selectedConfig.props.text || '点击按钮'}
                  onChange={(e) => handlePropChange('text', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '4px',
                    fontSize: '14px',
                  }}
                />
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                  按钮类型
                </label>
                <select
                  value={selectedConfig.props.buttonType || 'primary'}
                  onChange={(e) => handlePropChange('buttonType', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '4px',
                    fontSize: '14px',
                  }}
                >
                  <option value="primary">主要按钮</option>
                  <option value="secondary">次要按钮</option>
                  <option value="outline">轮廓按钮</option>
                  <option value="text">文本按钮</option>
                </select>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                  背景颜色
                </label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '4px' }}>
                  <input
                    type="color"
                    value={selectedConfig.props.backgroundColor && selectedConfig.props.backgroundColor !== 'transparent' && selectedConfig.props.backgroundColor !== 'none'
                      ? selectedConfig.props.backgroundColor
                      : '#1890ff'}
                    onChange={(e) => handlePropChange('backgroundColor', e.target.value)}
                    disabled={selectedConfig.props.backgroundColor === 'transparent' || selectedConfig.props.backgroundColor === 'none'}
                    style={{
                      flex: 1,
                      height: '40px',
                      border: '1px solid #d9d9d9',
                      borderRadius: '4px',
                      cursor: selectedConfig.props.backgroundColor === 'transparent' || selectedConfig.props.backgroundColor === 'none' ? 'not-allowed' : 'pointer',
                      opacity: selectedConfig.props.backgroundColor === 'transparent' || selectedConfig.props.backgroundColor === 'none' ? 0.5 : 1,
                    }}
                  />
                  <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                    <input
                      type="checkbox"
                      checked={selectedConfig.props.backgroundColor === 'transparent' || selectedConfig.props.backgroundColor === 'none'}
                      onChange={(e) => {
                        if (e.target.checked) {
                          handlePropChange('backgroundColor', 'transparent');
                        } else {
                          handlePropChange('backgroundColor', '#1890ff');
                        }
                      }}
                      style={{ cursor: 'pointer' }}
                    />
                    无背景
                  </label>
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                  文字颜色
                </label>
                <input
                  type="color"
                  value={selectedConfig.props.textColor || '#ffffff'}
                  onChange={(e) => handlePropChange('textColor', e.target.value)}
                  style={{
                    width: '100%',
                    height: '40px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '4px',
                    cursor: 'pointer',
                  }}
                />
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                  字体大小
                </label>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', color: '#666' }}></span>
                    <span style={{ fontSize: '12px', color: '#1890ff', fontWeight: '500' }}>
                      {formatFontSize(parseFontSize(selectedConfig.props.fontSize, 16))}
                    </span>
                  </div>
                  <SliderInput
                    min={12}
                    max={72}
                    value={parseFontSize(selectedConfig.props.fontSize, 16)}
                    onChange={(val) => handlePropChange('fontSize', formatFontSize(val))}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                  边距（上下 左右）
                </label>
                <div style={{ marginBottom: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '11px', color: '#999' }}>上下: {parsePadding(selectedConfig.props.padding, [12, 24])[0]}px</span>
                    <span style={{ fontSize: '11px', color: '#999' }}>左右: {parsePadding(selectedConfig.props.padding, [12, 24])[1]}px</span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '11px', color: '#666', marginBottom: '4px' }}>上下</div>
                      <SliderInput
                        min={4}
                        max={80}
                        value={parsePadding(selectedConfig.props.padding, [12, 24])[0]}
                        onChange={(val) => {
                          const current = parsePadding(selectedConfig.props.padding, [12, 24]);
                          handlePropChange('padding', formatPadding([val, current[1]]));
                        }}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '11px', color: '#666', marginBottom: '4px' }}>左右</div>
                      <SliderInput
                        min={4}
                        max={120}
                        value={parsePadding(selectedConfig.props.padding, [12, 24])[1]}
                        onChange={(val) => {
                          const current = parsePadding(selectedConfig.props.padding, [12, 24]);
                          handlePropChange('padding', formatPadding([current[0], val]));
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                  圆角
                </label>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', color: '#666' }}></span>
                    <span style={{ fontSize: '12px', color: '#1890ff', fontWeight: '500' }}>
                      {formatBorderRadius(parseBorderRadius(selectedConfig.props.borderRadius, 4))}
                    </span>
                  </div>
                  <SliderInput
                    min={0}
                    max={50}
                    value={parseBorderRadius(selectedConfig.props.borderRadius, 4)}
                    onChange={(val) => handlePropChange('borderRadius', formatBorderRadius(val))}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                  边框宽度
                </label>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', color: '#666' }}></span>
                    <span style={{ fontSize: '12px', color: '#1890ff', fontWeight: '500' }}>
                      {formatBorderRadius(parseBorderRadius(selectedConfig.props.borderWidth, 0))}
                    </span>
                  </div>
                  <SliderInput
                    min={0}
                    max={20}
                    value={parseBorderRadius(selectedConfig.props.borderWidth, 0)}
                    onChange={(val) => handlePropChange('borderWidth', formatBorderRadius(val))}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                  按钮位置
                </label>
                <select
                  value={selectedConfig.props.textAlign || 'center'}
                  onChange={(e) => handlePropChange('textAlign', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '4px',
                    fontSize: '14px',
                  }}
                >
                  <option value="left">左对齐</option>
                  <option value="center">居中</option>
                  <option value="right">右对齐</option>
                </select>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                  边框颜色
                </label>
                <input
                  type="color"
                  value={selectedConfig.props.borderColor || '#1890ff'}
                  onChange={(e) => handlePropChange('borderColor', e.target.value)}
                  style={{
                    width: '100%',
                    height: '40px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '4px',
                    cursor: 'pointer',
                  }}
                />
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                  点击操作
                </label>
                <select
                  value={selectedConfig.props.onClickAction || 'none'}
                  onChange={(e) => handlePropChange('onClickAction', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '4px',
                    fontSize: '14px',
                  }}
                >
                  <option value="none">无操作</option>
                  <option value="click">点击</option>
                </select>
              </div>
            </div>
          )}

          {/* 全屏页面配置 */}
          {selectedConfig.type === ComponentType.FULLSCREEN_PAGE && (
            <div>
              <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '12px', color: '#333' }}>
                全屏页面设置
              </div>
              
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                  切换方式
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {['scroll', 'click', 'keyboard', 'swipe'].map((mode) => (
                    <label key={mode} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={Array.isArray(selectedConfig.props.switchMode) && selectedConfig.props.switchMode.includes(mode)}
                        onChange={(e) => {
                          const currentModes = Array.isArray(selectedConfig.props.switchMode) ? [...selectedConfig.props.switchMode] : [];
                          if (e.target.checked) {
                            if (!currentModes.includes(mode)) {
                              currentModes.push(mode);
                            }
                          } else {
                            const index = currentModes.indexOf(mode);
                            if (index > -1) {
                              currentModes.splice(index, 1);
                            }
                          }
                          handlePropChange('switchMode', currentModes);
                        }}
                        style={{ cursor: 'pointer' }}
                      />
                      <span>{mode === 'scroll' ? '滚轮' : mode === 'click' ? '点击' : mode === 'keyboard' ? '键盘' : '滑动'}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                  切换动画
                </label>
                <select
                  value={selectedConfig.props.switchAnimation || 'slide'}
                  onChange={(e) => handlePropChange('switchAnimation', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '4px',
                    fontSize: '14px',
                  }}
                >
                  <option value="slide">滑动</option>
                  <option value="fade">淡入淡出</option>
                </select>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                  节流延迟（毫秒）
                </label>
                <MillisecondsInput
                  value={selectedConfig.props.throttleDelay || 800}
                  onChange={(val) => handlePropChange('throttleDelay', val)}
                  defaultValue={800}
                  placeholder="800"
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '4px',
                    fontSize: '14px',
                  }}
                />
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={selectedConfig.props.pageIndicator?.show !== false}
                    onChange={(e) => {
                      const currentIndicator = selectedConfig.props.pageIndicator || {};
                      handlePropChange('pageIndicator', {
                        ...currentIndicator,
                        show: e.target.checked,
                      });
                    }}
                    style={{ cursor: 'pointer' }}
                  />
                  <span>显示页面指示器</span>
                </label>
              </div>

              {selectedConfig.props.pageIndicator?.show !== false && (
                <div style={{ marginLeft: '20px', marginBottom: '12px', paddingLeft: '12px', borderLeft: '2px solid #e8e8e8' }}>
                  <div style={{ marginBottom: '8px' }}>
                    <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                      指示器位置
                    </label>
                    <select
                      value={selectedConfig.props.pageIndicator?.position || 'right'}
                      onChange={(e) => {
                        const currentIndicator = selectedConfig.props.pageIndicator || {};
                        handlePropChange('pageIndicator', {
                          ...currentIndicator,
                          position: e.target.value,
                        });
                      }}
                      style={{
                        width: '100%',
                        padding: '8px',
                        border: '1px solid #d9d9d9',
                        borderRadius: '4px',
                        fontSize: '14px',
                      }}
                    >
                      <option value="left">左侧</option>
                      <option value="right">右侧</option>
                      <option value="top">顶部</option>
                      <option value="bottom">底部</option>
                    </select>
                  </div>
                </div>
              )}

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={selectedConfig.props.navigationButtons?.show !== false}
                    onChange={(e) => {
                      const currentNav = selectedConfig.props.navigationButtons || {};
                      handlePropChange('navigationButtons', {
                        ...currentNav,
                        show: e.target.checked,
                      });
                    }}
                    style={{ cursor: 'pointer' }}
                  />
                  <span>显示导航按钮</span>
                </label>
              </div>

              {/* 新增：导航栏配置区域 */}
              <div style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid #e8e8e8' }}>
                <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '12px', color: '#333' }}>
                  导航栏设置
                </div>

                {/* 启用/禁用导航栏 */}
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={selectedConfig.props.navigation?.enabled === true}
                      onChange={(e) => {
                        const currentNavigation = selectedConfig.props.navigation || {};
                        handlePropChange('navigation', {
                          ...currentNavigation,
                          enabled: e.target.checked,
                          // 如果启用导航栏且还没有配置，使用默认配置
                          config: currentNavigation.config || {
                            type: ComponentType.NAVIGATION,
                            id: `nav-${Date.now()}`,
                            props: {
                              items: [],
                              logoImages: [],
                              logoPosition: 'left',
                              navAlign: 'center',
                              activeIndex: 0,
                              activeColor: '#1890ff',
                              activeBackgroundColor: 'rgba(255,255,255,0.1)',
                              activeStyleType: 'underline',  // 默认下划线
                              activeUnderlineColor: '#1890ff',  // 默认下划线颜色
                              activeUnderlineHeight: '2px',  // 默认下划线高度
                              textColor: '#333333',  // 默认字体颜色
                              navHeight: 60,  // 默认导航栏高度
                              position: 'absolute',  // 在全屏页面中，相对于组件容器定位
                              backgroundColor: 'transparent',  // 默认透明背景
                              backgroundOpacity: 0.95,
                              zIndex: 100,  // 固定值，用户不可配置
                              pageLinks: [],
                            },
                          },
                        });
                      }}
                      style={{ cursor: 'pointer' }}
                    />
                    <span>启用导航栏</span>
                  </label>
                </div>

                {/* 导航栏详细配置（仅在启用时显示） */}
                {selectedConfig.props.navigation?.enabled && (
                  <div style={{ marginLeft: '20px', paddingLeft: '12px', borderLeft: '2px solid #e8e8e8' }}>
                    {/* 导航菜单项配置 */}
                    <div style={{ marginBottom: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <label style={{ display: 'block', fontSize: '12px', color: '#666' }}>
                          菜单项（支持一对多页面映射）
                        </label>
                        <button
                          onClick={() => {
                            const currentNavigation = selectedConfig.props.navigation || {};
                            const currentNavConfig = currentNavigation.config || {};
                            const currentItems = currentNavConfig.props?.items || [];
                            const newItems = [...currentItems, `菜单项 ${currentItems.length + 1}`];
                            const pages = Array.isArray(selectedConfig.props.pages) ? selectedConfig.props.pages : [];
                            
                            // 自动生成 pageRanges（每个菜单项对应一个页面范围）
                            const currentPageRanges = currentNavConfig.props?.pageRanges || [];
                            const newPageRanges = [...currentPageRanges, { start: Math.min(currentItems.length, pages.length - 1), end: Math.min(currentItems.length, pages.length - 1) }];
                            
                            // 兼容旧格式：pageLinks
                            const pageLinks = newItems.map((_, index) => String(newPageRanges[index]?.start || index));
                            
                            handlePropChange('navigation', {
                              ...currentNavigation,
                              config: {
                                ...currentNavConfig,
                                props: {
                                  ...currentNavConfig.props,
                                  items: newItems,
                                  pageLinks,
                                  pageRanges: newPageRanges,
                                },
                              },
                              pageLinks,
                              pageRanges: newPageRanges,
                            });
                          }}
                          style={{
                            padding: '4px 8px',
                            backgroundColor: '#1890ff',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '11px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      {(selectedConfig.props.navigation?.config?.props?.items || []).map((item: string, index: number) => {
                        const pages = Array.isArray(selectedConfig.props.pages) ? selectedConfig.props.pages : [];
                        const currentPageRanges = selectedConfig.props.navigation?.config?.props?.pageRanges || [];
                        const pageRange = currentPageRanges[index] || { start: index, end: index };
                        const validStart = Math.max(0, Math.min(pageRange.start, pages.length - 1));
                        const validEnd = Math.max(validStart, Math.min(pageRange.end, pages.length - 1));
                        
                        return (
                          <div
                            key={index}
                            style={{
                              marginBottom: '12px',
                              padding: '10px',
                              border: '1px solid #e8e8e8',
                              borderRadius: '6px',
                              backgroundColor: '#fafafa',
                            }}
                          >
                            <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '8px' }}>
                              <input
                                type="text"
                                value={item}
                                onChange={(e) => {
                                  const currentNavigation = selectedConfig.props.navigation || {};
                                  const currentNavConfig = currentNavigation.config || {};
                                  const currentItems = currentNavConfig.props?.items || [];
                                  const newItems = [...currentItems];
                                  newItems[index] = e.target.value;
                                  
                                  handlePropChange('navigation', {
                                    ...currentNavigation,
                                    config: {
                                      ...currentNavConfig,
                                      props: {
                                        ...currentNavConfig.props,
                                        items: newItems,
                                      },
                                    },
                                  });
                                }}
                                placeholder={`菜单项 ${index + 1}`}
                                style={{
                                  flex: 1,
                                  minWidth: 0,
                                  padding: '6px 8px',
                                  border: '1px solid #d9d9d9',
                                  borderRadius: '4px',
                                  fontSize: '12px',
                                }}
                              />
                              <button
                                onClick={() => {
                                  const currentNavigation = selectedConfig.props.navigation || {};
                                  const currentNavConfig = currentNavigation.config || {};
                                  const currentItems = currentNavConfig.props?.items || [];
                                  const newItems = currentItems.filter((_: string, idx: number) => idx !== index);
                                  const currentPageRanges = currentNavConfig.props?.pageRanges || [];
                                  const newPageRanges = currentPageRanges.filter((_: any, idx: number) => idx !== index);
                                  const newPageLinks = newPageRanges.map((r: any) => String(r?.start || 0));
                                  
                                  handlePropChange('navigation', {
                                    ...currentNavigation,
                                    config: {
                                      ...currentNavConfig,
                                      props: {
                                        ...currentNavConfig.props,
                                        items: newItems,
                                        pageLinks: newPageLinks,
                                        pageRanges: newPageRanges,
                                      },
                                    },
                                    pageLinks: newPageLinks,
                                    pageRanges: newPageRanges,
                                  });
                                }}
                                style={{
                                  padding: '4px',
                                  backgroundColor: 'transparent',
                                  color: '#ff4d4f',
                                  border: '1px solid #ff4d4f',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  width: '28px',
                                  height: '28px',
                                  flexShrink: 0,
                                  transition: 'all 0.2s',
                                }}
                                title="删除菜单项"
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor = '#ff4d4f';
                                  e.currentTarget.style.color = '#fff';
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor = 'transparent';
                                  e.currentTarget.style.color = '#ff4d4f';
                                }}
                              >
                                <Trash size={14} weight="bold" />
                              </button>
                            </div>
                            
                            {/* 页面范围选择 */}
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '12px' }}>
                          
                              <select
                                value={validStart}
                                onChange={(e) => {
                                  const newStart = parseInt(e.target.value);
                                  const currentNavigation = selectedConfig.props.navigation || {};
                                  const currentNavConfig = currentNavigation.config || {};
                                  const currentPageRanges = currentNavConfig.props?.pageRanges || [];
                                  const newPageRanges = [...currentPageRanges];
                                  const currentRange = newPageRanges[index] || { start: 0, end: 0 };
                                  // 确保 end >= start
                                  newPageRanges[index] = { 
                                    start: newStart, 
                                    end: Math.max(newStart, currentRange.end) 
                                  };
                                  const newPageLinks = newPageRanges.map((r: any) => String(r?.start || 0));
                                  
                                  handlePropChange('navigation', {
                                    ...currentNavigation,
                                    config: {
                                      ...currentNavConfig,
                                      props: {
                                        ...currentNavConfig.props,
                                        pageLinks: newPageLinks,
                                        pageRanges: newPageRanges,
                                      },
                                    },
                                    pageLinks: newPageLinks,
                                    pageRanges: newPageRanges,
                                  });
                                }}
                                style={{
                                  padding: '4px 8px',
                                  border: '1px solid #d9d9d9',
                                  borderRadius: '4px',
                                  fontSize: '12px',
                                }}
                              >
                                {pages.map((_: any, pageIdx: number) => (
                                  <option key={pageIdx} value={pageIdx}>
                                    页面 {pageIdx + 1}
                                  </option>
                                ))}
                              </select>
                              <span style={{ color: '#999' }}>至</span>
                              <select
                                value={validEnd}
                                onChange={(e) => {
                                  const newEnd = parseInt(e.target.value);
                                  const currentNavigation = selectedConfig.props.navigation || {};
                                  const currentNavConfig = currentNavigation.config || {};
                                  const currentPageRanges = currentNavConfig.props?.pageRanges || [];
                                  const newPageRanges = [...currentPageRanges];
                                  const currentRange = newPageRanges[index] || { start: 0, end: 0 };
                                  // 确保 end >= start
                                  newPageRanges[index] = { 
                                    start: Math.min(currentRange.start, newEnd), 
                                    end: newEnd 
                                  };
                                  const newPageLinks = newPageRanges.map((r: any) => String(r?.start || 0));
                                  
                                  handlePropChange('navigation', {
                                    ...currentNavigation,
                                    config: {
                                      ...currentNavConfig,
                                      props: {
                                        ...currentNavConfig.props,
                                        pageLinks: newPageLinks,
                                        pageRanges: newPageRanges,
                                      },
                                    },
                                    pageLinks: newPageLinks,
                                    pageRanges: newPageRanges,
                                  });
                                }}
                                style={{
                                  padding: '4px 8px',
                                  border: '1px solid #d9d9d9',
                                  borderRadius: '4px',
                                  fontSize: '12px',
                                }}
                              >
                                {pages.map((_: any, pageIdx: number) => (
                                  <option key={pageIdx} value={pageIdx} disabled={pageIdx < validStart}>
                                    页面 {pageIdx + 1}
                                  </option>
                                ))}
                              </select>
                              
                            </div>
                          </div>
                        );
                      })}
                      {(selectedConfig.props.navigation?.config?.props?.items || []).length === 0 && (
                        <div style={{ fontSize: '11px', color: '#999', fontStyle: 'italic', padding: '8px', textAlign: 'center', border: '1px dashed #d9d9d9', borderRadius: '4px' }}>
                          暂无菜单项，点击上方按钮添加
                        </div>
                      )}
                      <div style={{ fontSize: '11px', color: '#999', marginTop: '8px', lineHeight: 1.5 }}>
                        提示：每个菜单项可对应一个页面范围。滑动页面时，菜单项会根据当前页面自动高亮。
                      </div>
                    </div>

                    {/* Logo 配置 */}
                    <div style={{ marginBottom: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <label style={{ display: 'block', fontSize: '12px', color: '#666' }}>
                          Logo 图片（可选）
                        </label>
                        <button
                          onClick={() => {
                            const currentNavigation = selectedConfig.props.navigation || {};
                            const currentNavConfig = currentNavigation.config || {};
                            const currentLogoImages = currentNavConfig.props?.logoImages || [];
                            const newLogoImages = [...currentLogoImages, ''];
                            
                            handlePropChange('navigation', {
                              ...currentNavigation,
                              config: {
                                ...currentNavConfig,
                                props: {
                                  ...currentNavConfig.props,
                                  logoImages: newLogoImages,
                                },
                              },
                            });
                          }}
                          style={{
                            padding: '4px 8px',
                            backgroundColor: '#1890ff',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '11px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                          >
                          <Plus size={12} />
                        </button>
                      </div>
                      {(selectedConfig.props.navigation?.config?.props?.logoImages || []).map((logo: string, index: number) => (
                        <div
                          key={index}
                          style={{
                            marginBottom: '8px',
                            padding: '8px',
                            border: '1px solid #d9d9d9',
                            borderRadius: '4px',
                          }}
                        >
                          {logo && (
                            <div style={{ marginBottom: '8px' }}>
                              <img
                                src={logo.startsWith('data:') || logo.startsWith('http') ? logo : getImageUrl(logo)}
                                alt={`Logo ${index + 1}`}
                                style={{
                                  maxWidth: '100%',
                                  maxHeight: '60px',
                                  objectFit: 'contain',
                                  display: 'block',
                                }}
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                            </div>
                          )}
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  // 验证文件类型
                                  if (!file.type.startsWith('image/')) {
                                    alert('请选择图片文件');
                                    e.target.value = '';
                                    return;
                                  }
                                  // 验证文件大小（限制为5MB）
                                  if (file.size > 5 * 1024 * 1024) {
                                    alert('图片大小不能超过5MB');
                                    e.target.value = '';
                                    return;
                                  }
                                  const reader = new FileReader();
                                  reader.onload = (event) => {
                                    const result = event.target?.result as string;
                                    if (result) {
                                      const currentNavigation = selectedConfig.props.navigation || {};
                                      const currentNavConfig = currentNavigation.config || {};
                                      const currentLogoImages = currentNavConfig.props?.logoImages || [];
                                      const newLogoImages = [...currentLogoImages];
                                      newLogoImages[index] = result;
                                      
                                      handlePropChange('navigation', {
                                        ...currentNavigation,
                                        config: {
                                          ...currentNavConfig,
                                          props: {
                                            ...currentNavConfig.props,
                                            logoImages: newLogoImages,
                                          },
                                        },
                                      });
                                    }
                                  };
                                  reader.onerror = () => {
                                    alert('图片读取失败，请重试');
                                    e.target.value = '';
                                  };
                                  reader.readAsDataURL(file);
                                }
                                e.target.value = '';
                              }}
                              style={{ display: 'none' }}
                              id={`nav-logo-upload-${index}`}
                            />
                            <label
                              htmlFor={`nav-logo-upload-${index}`}
                              style={{
                                flex: 1,
                                padding: '6px 8px',
                                backgroundColor: '#1890ff',
                                color: '#fff',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                textAlign: 'center',
                                fontSize: '11px',
                              }}
                            >
                              {logo ? '更换图片' : '上传图片'}
                            </label>
                            <button
                              onClick={() => {
                                const currentNavigation = selectedConfig.props.navigation || {};
                                const currentNavConfig = currentNavigation.config || {};
                                const currentLogoImages = currentNavConfig.props?.logoImages || [];
                                const newLogoImages = currentLogoImages.filter((_: string, idx: number) => idx !== index);
                                
                                handlePropChange('navigation', {
                                  ...currentNavigation,
                                  config: {
                                    ...currentNavConfig,
                                    props: {
                                      ...currentNavConfig.props,
                                      logoImages: newLogoImages,
                                    },
                                  },
                                });
                              }}
                            style={{
                              padding: '4px',
                              backgroundColor: '#ff4d4f',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: '24px',
                              height: '24px',
                            }}
                            title="删除"
                          >
                            <X size={14} weight="bold" />
                          </button>
                          </div>
                        </div>
                      ))}
                      {(selectedConfig.props.navigation?.config?.props?.logoImages || []).length === 0 && (
                        <div style={{ fontSize: '11px', color: '#999', fontStyle: 'italic', padding: '8px', textAlign: 'center', border: '1px dashed #d9d9d9', borderRadius: '4px' }}>
                          暂无 Logo，点击"添加 Logo"按钮添加
                        </div>
                      )}
                    </div>

                    {/* Logo 位置 */}
                    <div style={{ marginBottom: '12px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                        Logo 位置
                      </label>
                      <select
                        value={selectedConfig.props.navigation?.config?.props?.logoPosition || 'left'}
                        onChange={(e) => {
                          const currentNavigation = selectedConfig.props.navigation || {};
                          const currentNavConfig = currentNavigation.config || {};
                          handlePropChange('navigation', {
                            ...currentNavigation,
                            config: {
                              ...currentNavConfig,
                              props: {
                                ...currentNavConfig.props,
                                logoPosition: e.target.value,
                              },
                            },
                          });
                        }}
                        style={{
                          width: '100%',
                          padding: '8px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          fontSize: '14px',
                        }}
                      >
                        <option value="left">左侧</option>
                        <option value="center">居中</option>
                        <option value="right">右侧</option>
                      </select>
                    </div>

                    {/* 导航对齐方式 */}
                    <div style={{ marginBottom: '12px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                        导航菜单对齐方式
                      </label>
                      <select
                        value={selectedConfig.props.navigation?.config?.props?.navAlign || 'center'}
                        onChange={(e) => {
                          const currentNavigation = selectedConfig.props.navigation || {};
                          const currentNavConfig = currentNavigation.config || {};
                          handlePropChange('navigation', {
                            ...currentNavigation,
                            config: {
                              ...currentNavConfig,
                              props: {
                                ...currentNavConfig.props,
                                navAlign: e.target.value,
                              },
                            },
                          });
                        }}
                        style={{
                          width: '100%',
                          padding: '8px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          fontSize: '14px',
                        }}
                      >
                        <option value="left">左对齐</option>
                        <option value="center">居中</option>
                        <option value="right">右对齐</option>
                      </select>
                    </div>

                    {/* 背景色配置 */}
                    <div style={{ marginBottom: '12px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                        背景色
                      </label>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '4px' }}>
                        <input
                          type="color"
                        value={(() => {
                          const bgColor = selectedConfig.props.navigation?.config?.props?.backgroundColor || 'transparent';
                          // 检查是否为透明
                          if (bgColor === 'transparent' || bgColor === 'none') {
                              return '#ffffff';
                            }
                            // 如果 backgroundOpacity 小于 1，需要处理透明度
                            if (bgColor.startsWith('rgba')) {
                              // 提取 RGB 值用于 color input
                              const match = bgColor.match(/rgba?\(([^)]+)\)/);
                              if (match) {
                                const values = match[1].split(',').map((v: string) => v.trim());
                                if (values.length >= 3) {
                                  return `#${[values[0], values[1], values[2]].map(v => {
                                    const hex = parseInt(v).toString(16).padStart(2, '0');
                                    return hex;
                                  }).join('')}`;
                                }
                              }
                            } else if (bgColor.startsWith('#')) {
                              return bgColor.substring(0, 7);  // 只取前 7 个字符（去掉可能的透明度部分）
                            }
                            return '#ffffff';
                          })()}
                          onChange={(e) => {
                            const hexColor = e.target.value;
                            const opacity = selectedConfig.props.navigation?.config?.props?.backgroundOpacity || 0.95;
                            // 将 hex 转换为 rgba
                            const r = parseInt(hexColor.slice(1, 3), 16);
                            const g = parseInt(hexColor.slice(3, 5), 16);
                            const b = parseInt(hexColor.slice(5, 7), 16);
                            const rgbaColor = `rgba(${r}, ${g}, ${b}, ${opacity})`;
                            
                            const currentNavigation = selectedConfig.props.navigation || {};
                            const currentNavConfig = currentNavigation.config || {};
                            handlePropChange('navigation', {
                              ...currentNavigation,
                              config: {
                                ...currentNavConfig,
                                props: {
                                  ...currentNavConfig.props,
                                  backgroundColor: rgbaColor,
                                },
                              },
                            });
                          }}
                          disabled={selectedConfig.props.navigation?.config?.props?.backgroundColor === 'transparent' || selectedConfig.props.navigation?.config?.props?.backgroundColor === 'none'}
                          style={{
                            flex: 1,
                            height: '40px',
                            border: '1px solid #d9d9d9',
                            borderRadius: '4px',
                            cursor: selectedConfig.props.navigation?.config?.props?.backgroundColor === 'transparent' || selectedConfig.props.navigation?.config?.props?.backgroundColor === 'none' ? 'not-allowed' : 'pointer',
                            opacity: selectedConfig.props.navigation?.config?.props?.backgroundColor === 'transparent' || selectedConfig.props.navigation?.config?.props?.backgroundColor === 'none' ? 0.5 : 1,
                          }}
                        />
                        <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                          <input
                            type="checkbox"
                            checked={selectedConfig.props.navigation?.config?.props?.backgroundColor === 'transparent' || selectedConfig.props.navigation?.config?.props?.backgroundColor === 'none'}
                            onChange={(e) => {
                              const currentNavigation = selectedConfig.props.navigation || {};
                              const currentNavConfig = currentNavigation.config || {};
                              handlePropChange('navigation', {
                                ...currentNavigation,
                                config: {
                                  ...currentNavConfig,
                                  props: {
                                    ...currentNavConfig.props,
                                    backgroundColor: e.target.checked ? 'transparent' : 'rgba(255,255,255,0.95)',
                                  },
                                },
                              });
                            }}
                            style={{ cursor: 'pointer' }}
                          />
                          无背景
                        </label>
                      </div>
                    </div>

                    {/* 背景透明度 */}
                    <div style={{ marginBottom: '12px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                        背景透明度 (0-1): {selectedConfig.props.navigation?.config?.props?.backgroundOpacity ?? 0.95}
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={selectedConfig.props.navigation?.config?.props?.backgroundOpacity ?? 0.95}
                        onChange={(e) => {
                          const opacity = parseFloat(e.target.value);
                          const currentNavigation = selectedConfig.props.navigation || {};
                          const currentNavConfig = currentNavigation.config || {};
                          const currentBgColor = currentNavConfig.props?.backgroundColor || 'transparent';
                          
                          // 更新背景色中的透明度
                          let updatedBgColor = currentBgColor;
                          if (currentBgColor.startsWith('rgba')) {
                            const match = currentBgColor.match(/rgba?\(([^)]+)\)/);
                            if (match) {
                              const values = match[1].split(',').map((v: string) => v.trim());
                              if (values.length >= 3) {
                                updatedBgColor = `rgba(${values[0]}, ${values[1]}, ${values[2]}, ${opacity})`;
                              }
                            }
                          }
                          
                          handlePropChange('navigation', {
                            ...currentNavigation,
                            config: {
                              ...currentNavConfig,
                              props: {
                                ...currentNavConfig.props,
                                backgroundOpacity: opacity,
                                backgroundColor: updatedBgColor,
                              },
                            },
                          });
                        }}
                        style={{
                          width: '100%',
                        }}
                      />
                    </div>

                    {/* 字体颜色 */}
                    <div style={{ marginBottom: '12px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                        菜单项文字颜色
                      </label>
                      <input
                        type="color"
                        value={selectedConfig.props.navigation?.config?.props?.textColor || '#333333'}
                        onChange={(e) => {
                          const currentNavigation = selectedConfig.props.navigation || {};
                          const currentNavConfig = currentNavigation.config || {};
                          handlePropChange('navigation', {
                            ...currentNavigation,
                            config: {
                              ...currentNavConfig,
                              props: {
                                ...currentNavConfig.props,
                                textColor: e.target.value,
                              },
                            },
                          });
                        }}
                        style={{
                          width: '100%',
                          height: '40px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          cursor: 'pointer',
                        }}
                      />
                    </div>

                    {/* 选中项颜色 */}
                    <div style={{ marginBottom: '12px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                        选中项文字颜色
                      </label>
                      <input
                        type="color"
                        value={selectedConfig.props.navigation?.config?.props?.activeColor || '#1890ff'}
                        onChange={(e) => {
                          const currentNavigation = selectedConfig.props.navigation || {};
                          const currentNavConfig = currentNavigation.config || {};
                          handlePropChange('navigation', {
                            ...currentNavigation,
                            config: {
                              ...currentNavConfig,
                              props: {
                                ...currentNavConfig.props,
                                activeColor: e.target.value,
                              },
                            },
                          });
                        }}
                        style={{
                          width: '100%',
                          height: '40px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          cursor: 'pointer',
                        }}
                      />
                    </div>

                    {/* 下划线颜色 */}
                    <div style={{ marginBottom: '12px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                        下划线颜色
                      </label>
                      <input
                        type="color"
                        value={selectedConfig.props.navigation?.config?.props?.activeUnderlineColor || '#1890ff'}
                        onChange={(e) => {
                          const currentNavigation = selectedConfig.props.navigation || {};
                          const currentNavConfig = currentNavigation.config || {};
                          handlePropChange('navigation', {
                            ...currentNavigation,
                            config: {
                              ...currentNavConfig,
                              props: {
                                ...currentNavConfig.props,
                                activeUnderlineColor: e.target.value,
                              },
                            },
                          });
                        }}
                        style={{
                          width: '100%',
                          height: '40px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '4px',
                          cursor: 'pointer',
                        }}
                      />
                    </div>

                    {/* 导航栏高度 */}
                    <div style={{ marginBottom: '12px' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                        导航栏高度 (px): {selectedConfig.props.navigation?.config?.props?.navHeight ?? 60}
                      </label>
                      <input
                        type="range"
                        min="40"
                        max="120"
                        step="5"
                        value={selectedConfig.props.navigation?.config?.props?.navHeight ?? 60}
                        onChange={(e) => {
                          const height = parseInt(e.target.value) || 60;
                          const currentNavigation = selectedConfig.props.navigation || {};
                          const currentNavConfig = currentNavigation.config || {};
                          handlePropChange('navigation', {
                            ...currentNavigation,
                            config: {
                              ...currentNavConfig,
                              props: {
                                ...currentNavConfig.props,
                                navHeight: height,
                              },
                            },
                          });
                        }}
                        style={{
                          width: '100%',
                        }}
                      />
                    </div>

                  </div>
                )}
              </div>

              <div style={{ marginTop: '16px' }}>
                <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '12px', color: '#333' }}>
                  页面管理
                </div>
                
                {/* 页面选择器 */}
                {Array.isArray(selectedConfig.props.pages) && selectedConfig.props.pages.length > 0 && (
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                      选择要编辑的页面
                    </label>
                    <select
                      value={(() => {
                        const editingIndex = selectedConfig.props._editingPageIndex !== undefined 
                          ? selectedConfig.props._editingPageIndex 
                          : 0;
                        const maxIndex = selectedConfig.props.pages.length - 1;
                        return Math.min(editingIndex, maxIndex);
                      })()}
                      onChange={(e) => {
                        const newIndex = parseInt(e.target.value);
                        if (!isNaN(newIndex) && newIndex >= 0 && newIndex < selectedConfig.props.pages.length) {
                          handlePropChange('_editingPageIndex', newIndex);
                        }
                      }}
                      style={{
                        width: '100%',
                        padding: '8px',
                        border: '1px solid #d9d9d9',
                        borderRadius: '4px',
                        fontSize: '14px',
                      }}
                    >
                      {selectedConfig.props.pages.map((_: any, index: number) => (
                        <option key={index} value={index}>
                          页面 {index + 1}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* 添加页面按钮 */}
                <div style={{ marginBottom: '12px' }}>
                  <button
                    onClick={() => {
                      const currentPages = Array.isArray(selectedConfig.props.pages) ? [...selectedConfig.props.pages] : [];
                      const newPage = {
                        index: currentPages.length,
                        background: {
                          type: 'color' as const,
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
                              type: 'text' as const,
                              text: '新页面',
                              style: {
                                type: 'title' as const,
                                color: '#ffffff',
                                fontSize: '2rem',
                                fontWeight: 'bold',
                                textAlign: 'center' as const,
                              },
                            },
                          ],
                          position: 'center' as const,
                          align: 'center' as const,
                        },
                        button: {
                          show: false,
                        },
                        clickAction: 'next' as const,
                        showIndicator: true,
                      };
                      const newPages = [...currentPages, newPage];
                      const newEditingIndex = currentPages.length; // 新页面的索引
                      
                      // 同时更新 pages 和 _editingPageIndex
                      const updatedProps = {
                        ...selectedConfig.props,
                        pages: newPages,
                        _editingPageIndex: newEditingIndex,
                      };
                      onConfigChange({
                        ...selectedConfig,
                        props: updatedProps,
                      });
                    }}
                    style={{
                      width: '100%',
                      padding: '8px',
                      backgroundColor: '#1890ff',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '14px',
                    }}
                  >
                    + 添加页面
                  </button>
                </div>

                {/* 当前编辑页面的详细配置 */}
                {(() => {
                  const pages = Array.isArray(selectedConfig.props.pages) ? selectedConfig.props.pages : [];
                  if (pages.length === 0) {
                    return (
                      <div style={{ padding: '12px', textAlign: 'center', color: '#999', fontSize: '12px' }}>
                        请先添加页面
                      </div>
                    );
                  }
                  
                  // 确保编辑索引在有效范围内
                  const editingIndex = (() => {
                    const currentIndex = selectedConfig.props._editingPageIndex !== undefined 
                      ? selectedConfig.props._editingPageIndex 
                      : 0;
                    return Math.max(0, Math.min(currentIndex, pages.length - 1));
                  })();
                  
                  const currentPage = pages[editingIndex];
                  if (!currentPage) {
                    return (
                      <div style={{ padding: '12px', textAlign: 'center', color: '#ff4d4f', fontSize: '12px' }}>
                        页面数据错误
                      </div>
                    );
                  }
                  
                  return (
                    <PageEditor
                      page={currentPage}
                      pageIndex={editingIndex}
                      onPageChange={(updatedPage) => {
                        const currentPages = [...pages];
                        currentPages[editingIndex] = updatedPage;
                        handlePropChange('pages', currentPages);
                      }}
                      onDeletePage={() => {
                        const currentPages = [...pages];
                        if (currentPages.length <= 1) {
                          alert('至少需要保留一个页面');
                          return;
                        }
                        const newEditingIndex = Math.min(editingIndex, currentPages.length - 2);
                        currentPages.splice(editingIndex, 1);
                        const reindexedPages = currentPages.map((p: any, i: number) => ({
                          ...p,
                          index: i,
                        }));
                        
                        // 同时更新 pages 和 _editingPageIndex
                        const updatedProps = {
                          ...selectedConfig.props,
                          pages: reindexedPages,
                          _editingPageIndex: newEditingIndex,
                        };
                        onConfigChange({
                          ...selectedConfig,
                          props: updatedProps,
                        });
                      }}
                      canDelete={pages.length > 1}
                    />
                  );
                })()}
              </div>
            </div>
          )}

          {/* 页面跳转配置（除导航组件、栅格布局、按钮和全屏页面外） */}
          {selectedConfig.type !== ComponentType.NAVIGATION && 
           selectedConfig.type !== ComponentType.GRID_LAYOUT && 
           selectedConfig.type !== ComponentType.BUTTON &&
           selectedConfig.type !== ComponentType.FULLSCREEN_PAGE &&
           pageContext && pageContext.pages.length > 0 && (
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                点击跳转页面
              </label>
              <select
                value={selectedConfig.props.linkToPageId || ''}
                onChange={(e) => handlePropChange('linkToPageId', e.target.value || undefined)}
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '4px',
                  fontSize: '14px',
                }}
              >
                <option value="">不跳转</option>
                {pageContext.pages.map((page) => (
                  <option key={page.id} value={page.id}>
                    {page.name}
                  </option>
                ))}
              </select>
              {selectedConfig.props.linkToPageId && (
                <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                  配置后，点击此组件将跳转到指定页面
                </div>
              )}
            </div>
          )}

          {Object.keys(selectedConfig.props || {}).map((key) => {
            const value = selectedConfig.props[key];
            let inputType = 'text';
            if (key === 'content' || key === 'title' || key === 'alt') {
              inputType = 'textarea';
            } else if (key === 'columns' || key === 'rows' || key === 'autoplay') {
              inputType = 'number';
            } else if (key === 'textAlign' || key === 'fontWeight' || key === 'imagePosition' || key === 'fontFamily' || 
                       key === 'titleFontFamily' || key === 'contentFontFamily' || key === 'navAlign' ||
                       key === 'titleFontWeight' || key === 'contentFontWeight' || key === 'imageTextAlign') {
              inputType = 'select';
            } else if (key === 'color' || key === 'titleColor' || key === 'contentColor' || key === 'activeColor' || key === 'activeBackgroundColor') {
              inputType = 'color';
            }

            // 中文标签映射
            const labelMap: Record<string, string> = {
              autoplay: '自动播放间隔（秒）',
              columns: '列数',
              rows: '行数',
              fontSize: '字体大小',
              textAlign: '文本对齐',
              fontWeight: '字体粗细',
              fontFamily: '字体',
              imagePosition: '图片位置',
              content: '内容',
              title: '标题',
              alt: '图片描述',
              src: '图片地址',
              imageSrc: '图片地址',
              width: '宽度',
              height: '高度',
              color: '文字颜色',
              gap: '间距',
              titleColor: '标题颜色',
              titleFontSize: '标题字体大小',
              titleFontWeight: '标题字体粗细',
              titleFontFamily: '标题字体',
              contentColor: '内容颜色',
              contentFontSize: '内容字体大小',
              contentFontWeight: '内容字体粗细',
              contentFontFamily: '内容字体',
              navAlign: '导航位置',
              activeColor: '选中项文字颜色',
              activeBackgroundColor: '选中项背景颜色',
              imageTextAlign: '图文对齐',
              // 导航栏相关配置
              logoImages: 'Logo图片',
              pageLinks: '页面链接',
              position: '浮动方式',
              backgroundColor: '背景颜色',
              backgroundOpacity: '背景透明度',
              zIndex: '显示层级',
              activeIndex: '当前选中项',
            };

            // 跳过复杂对象（如 items, images）和 src（图片上传已单独处理）
            if (typeof value === 'object' && !Array.isArray(value) && value !== null) {
              return null;
            }
            // 跳过导航栏组件中已单独处理的配置项
            if (selectedConfig.type === ComponentType.NAVIGATION && (
              key === 'items' ||
              key === 'logoImages' ||
              key === 'logoPosition' ||
              key === 'pageLinks' ||
              key === 'position' ||
              key === 'backgroundColor' ||
              key === 'backgroundOpacity' ||
              key === 'zIndex' ||
              key === 'navAlign' ||
              key === 'activeColor' ||
              key === 'activeBackgroundColor' ||
              key === 'activeStyleType' ||
              key === 'activeUnderlineColor' ||
              key === 'activeUnderlineHeight' ||
              key === 'activeIndex'
            )) {
              return null;
            }
            if (
              (key === 'src' && selectedConfig.type === ComponentType.IMAGE) ||
              (key === 'imageSrc' && selectedConfig.type === ComponentType.IMAGE_TEXT) ||
              (key === 'images' && (selectedConfig.type === ComponentType.SLIDESHOW || selectedConfig.type === ComponentType.ALBUM)) ||
              (key === 'cells' && selectedConfig.type === ComponentType.GRID_LAYOUT) ||
              (key === 'linkToPageId' && selectedConfig.type !== ComponentType.NAVIGATION && selectedConfig.type !== ComponentType.GRID_LAYOUT && selectedConfig.type !== ComponentType.BUTTON && selectedConfig.type !== ComponentType.FULLSCREEN_PAGE) ||
              (key === 'text' && selectedConfig.type === ComponentType.BUTTON) ||
              (key === 'buttonType' && selectedConfig.type === ComponentType.BUTTON) ||
              (key === 'backgroundColor' && selectedConfig.type === ComponentType.BUTTON) ||
              (key === 'textColor' && selectedConfig.type === ComponentType.BUTTON) ||
              (key === 'fontSize' && selectedConfig.type === ComponentType.BUTTON) ||
              (key === 'padding' && selectedConfig.type === ComponentType.BUTTON) ||
              (key === 'borderRadius' && selectedConfig.type === ComponentType.BUTTON) ||
              (key === 'borderWidth' && selectedConfig.type === ComponentType.BUTTON) ||
              (key === 'borderColor' && selectedConfig.type === ComponentType.BUTTON) ||
              (key === 'textAlign' && selectedConfig.type === ComponentType.BUTTON) ||
              (key === 'onClickAction' && selectedConfig.type === ComponentType.BUTTON) ||
              (key === 'cellWidth' && selectedConfig.type === ComponentType.GRID_LAYOUT) ||
              (key === 'cellHeight' && selectedConfig.type === ComponentType.GRID_LAYOUT) ||
              (key === 'mediaType' && (selectedConfig.type === ComponentType.IMAGE || selectedConfig.type === ComponentType.IMAGE_TEXT)) ||
              (key === 'mediaTypes' && (selectedConfig.type === ComponentType.SLIDESHOW || selectedConfig.type === ComponentType.ALBUM)) ||
              (key === 'overlayText' && (selectedConfig.type === ComponentType.IMAGE || selectedConfig.type === ComponentType.IMAGE_TEXT || selectedConfig.type === ComponentType.SLIDESHOW)) ||
              (key === 'overlayTextColor' && (selectedConfig.type === ComponentType.IMAGE || selectedConfig.type === ComponentType.IMAGE_TEXT || selectedConfig.type === ComponentType.SLIDESHOW)) ||
              (key === 'overlayTextSize' && (selectedConfig.type === ComponentType.IMAGE || selectedConfig.type === ComponentType.IMAGE_TEXT || selectedConfig.type === ComponentType.SLIDESHOW)) ||
              (key === 'overlayTextPosition' && (selectedConfig.type === ComponentType.IMAGE || selectedConfig.type === ComponentType.IMAGE_TEXT || selectedConfig.type === ComponentType.SLIDESHOW)) ||
              (key === 'pages' && selectedConfig.type === ComponentType.FULLSCREEN_PAGE) ||
              (key === 'switchMode' && selectedConfig.type === ComponentType.FULLSCREEN_PAGE) ||
              (key === 'switchAnimation' && selectedConfig.type === ComponentType.FULLSCREEN_PAGE) ||
              (key === 'throttleDelay' && selectedConfig.type === ComponentType.FULLSCREEN_PAGE) ||
              (key === 'pageIndicator' && selectedConfig.type === ComponentType.FULLSCREEN_PAGE) ||
              (key === 'navigationButtons' && selectedConfig.type === ComponentType.FULLSCREEN_PAGE) ||
              (key === '_editingPageIndex' && selectedConfig.type === ComponentType.FULLSCREEN_PAGE) // 隐藏内部状态属性
            ) {
              return null; // 图片上传、格子编辑、导航菜单编辑、页面跳转配置、栅格大小、媒体类型、文字覆盖配置或全屏页面配置已单独处理
            }

            // 字体大小使用滑动器
            const isFontSize = key === 'fontSize' || key === 'titleFontSize' || key === 'contentFontSize';
            const fontSizeDefault = key === 'fontSize' ? 16 : (key === 'titleFontSize' ? 18 : 16);
            
            return (
              <div key={key}>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                  {labelMap[key] || key}
                </label>
                {isFontSize ? (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ fontSize: '12px', color: '#666' }}></span>
                      <span style={{ fontSize: '12px', color: '#1890ff', fontWeight: '500' }}>
                        {formatFontSize(parseFontSize(value, fontSizeDefault))}
                      </span>
                    </div>
                    <SliderInput
                      min={12}
                      max={48}
                      value={parseFontSize(value, fontSizeDefault)}
                      onChange={(val) => handlePropChange(key, formatFontSize(val))}
                    />
                  </div>
                ) : Array.isArray(value) && key !== 'images' ? (
                  <div style={{ fontSize: '12px', color: '#999' }}>数组类型（暂不支持编辑）</div>
                ) : (
                  renderPropertyInput(key, value, inputType)
                )}
                {key === 'autoplay' && (
                  <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                    设置为0或留空则关闭自动播放
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '12px', color: '#333' }}>样式设置</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '4px' }}>背景色</label>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '4px' }}>
              <input
                type="color"
                value={selectedConfig.style?.backgroundColor && selectedConfig.style?.backgroundColor !== 'transparent' && selectedConfig.style?.backgroundColor !== 'none'
                  ? selectedConfig.style?.backgroundColor
                  : '#ffffff'}
                onChange={(e) => handleStyleChange('backgroundColor', e.target.value)}
                disabled={selectedConfig.style?.backgroundColor === 'transparent' || selectedConfig.style?.backgroundColor === 'none'}
                style={{
                  flex: 1,
                  padding: '4px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '4px',
                  height: '40px',
                  cursor: selectedConfig.style?.backgroundColor === 'transparent' || selectedConfig.style?.backgroundColor === 'none' ? 'not-allowed' : 'pointer',
                  opacity: selectedConfig.style?.backgroundColor === 'transparent' || selectedConfig.style?.backgroundColor === 'none' ? 0.5 : 1,
                }}
              />
              <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                <input
                  type="checkbox"
                  checked={selectedConfig.style?.backgroundColor === 'transparent' || selectedConfig.style?.backgroundColor === 'none'}
                  onChange={(e) => {
                    if (e.target.checked) {
                      handleStyleChange('backgroundColor', 'transparent');
                    } else {
                      handleStyleChange('backgroundColor', '#ffffff');
                    }
                  }}
                  style={{ cursor: 'pointer' }}
                />
                无背景
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

