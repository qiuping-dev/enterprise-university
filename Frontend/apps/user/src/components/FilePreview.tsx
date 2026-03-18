import { Box } from '@mantine/core';
import { useState, useRef, useEffect } from 'react';

interface FilePreviewProps {
  /** 文件路径（后端返回的filePath） */
  filePath: string;
  /** 文件名（可选，用于显示alt） */
  fileName?: string;
  /** 预览域名前缀 */
  previewBaseUrl?: string;
  /** 图片宽度 */
  width?: string | number;
  /** 图片高度 */
  height?: string | number;
  /** 图片适应方式 */
  fit?: 'contain' | 'cover' | 'fill';
  /** 是否显示为背景图 */
  asBackground?: boolean;
  /** 自定义样式 */
  style?: React.CSSProperties;
  /** 自定义类名 */
  className?: string;
  /** 是否显示播放按钮（仅视频） */
  showPlayButton?: boolean;
  /** 点击事件（用于视频播放） */
  onClick?: () => void;
}

/**
 * 文件预览组件（非弹框版本）
 * 支持预览PDF、图片、视频等文件格式，直接在页面中渲染
 */
export function FilePreview({
  filePath,
  fileName,
  previewBaseUrl = 'https://doc.corporate-advisory.cn/',
  width = '100%',
  height = '100%',
  fit = 'cover',
  asBackground = false,
  style,
  className,
  showPlayButton = false,
  onClick,
}: FilePreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  // 构建完整的预览URL
  const getPreviewUrl = (): string => {
    if (!filePath) return '';
    
    // 如果filePath已经是完整URL，直接返回
    if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
      return filePath;
    }
    
    // 规范化baseUrl：确保以/结尾
    const normalizedBaseUrl = previewBaseUrl.endsWith('/') 
      ? previewBaseUrl.slice(0, -1) 
      : previewBaseUrl;
    
    // 规范化filePath：确保以/开头
    const normalizedPath = filePath.startsWith('/') ? filePath : `/${filePath}`;
    
    // 拼接完整URL
    return `${normalizedBaseUrl}${normalizedPath}`;
  };

  const previewUrl = getPreviewUrl();
  
  // 判断是否为图片文件
  const isImage = /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(filePath) || 
                  /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(fileName || '');
  
  // 判断是否为PDF文件
  const isPdf = /\.pdf$/i.test(filePath) || /\.pdf$/i.test(fileName || '');
  
  // 判断是否为视频文件
  const isVideo = /\.(mp4|avi|mov|wmv|flv|webm|mkv|m4v)$/i.test(filePath) || 
                  /\.(mp4|avi|mov|wmv|flv|webm|mkv|m4v)$/i.test(fileName || '');

  if (!previewUrl) {
    return (
      <Box
        w={width}
        h={height}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#f8f9fa',
          ...style,
        }}
        className={className}
      >
        <span style={{ color: '#868e96', fontSize: '14px' }}>暂无图片</span>
      </Box>
    );
  }

  // 如果作为背景图使用
  if (asBackground) {
    // 使用 cover，宽度和高度都占满容器，不留空白
    return (
      <Box
        w="100%"
        h={height}
        style={{
          backgroundImage: `url(${previewUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          ...style,
        }}
        className={className}
      />
    );
  }

  // 图片预览
  if (isImage) {
    // 使用 cover，宽度和高度都占满容器，不留空白
    return (
      <Box
        w="100%"
        h={height}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          ...style,
        }}
        className={className}
      >
        <img
          src={previewUrl}
          alt={fileName || '预览图片'}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      </Box>
    );
  }

  // PDF预览
  if (isPdf) {
    return (
      <Box
        w={width}
        h={height}
        style={{
          overflow: 'hidden',
          ...style,
        }}
        className={className}
      >
        <iframe
          src={previewUrl}
          style={{ width: '100%', height: '100%', border: 'none' }}
          title={fileName || '文件预览'}
          allow="fullscreen"
        />
      </Box>
    );
  }

  // 视频预览（显示第一帧作为缩略图）
  if (isVideo) {
    const [isHovered, setIsHovered] = useState(false);
    const [thumbnailReady, setThumbnailReady] = useState(false);
    
    // 处理视频加载，设置第一帧
    useEffect(() => {
      if (!previewUrl || !videoRef.current) return;
      
      const video = videoRef.current;
      
      const handleLoadedMetadata = () => {
        // 当元数据加载完成后，设置到第一帧
        if (video.readyState >= 1) {
          video.currentTime = 0.1;
        }
      };
      
      const handleSeeked = () => {
        // 当跳转完成后，显示视频
        setThumbnailReady(true);
      };
      
      const handleLoadedData = () => {
        // 如果数据已加载，确保显示
        if (video.readyState >= 2) {
          setThumbnailReady(true);
        }
      };
      
      // 如果视频已经加载了元数据，直接设置
      if (video.readyState >= 1) {
        video.currentTime = 0.1;
      }
      
      video.addEventListener('loadedmetadata', handleLoadedMetadata);
      video.addEventListener('seeked', handleSeeked);
      video.addEventListener('loadeddata', handleLoadedData);
      
      return () => {
        video.removeEventListener('loadedmetadata', handleLoadedMetadata);
        video.removeEventListener('seeked', handleSeeked);
        video.removeEventListener('loadeddata', handleLoadedData);
      };
    }, [previewUrl]);
    
    return (
      <Box
        w={width}
        h={height}
        style={{
          position: 'relative',
          overflow: 'hidden',
          cursor: onClick ? 'pointer' : 'default',
          backgroundColor: '#000',
          ...style,
        }}
        className={className}
        onClick={onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* 视频元素用于显示第一帧 */}
        <video
          ref={videoRef}
          src={previewUrl}
          preload="metadata"
          muted
          playsInline
          style={{
            width: '100%',
            height: '100%',
            objectFit: fit || 'cover',
            display: thumbnailReady ? 'block' : 'none',
          }}
        />
        {!thumbnailReady && (
          <Box
            w="100%"
            h="100%"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#1a1a1a',
            }}
          >
            <span style={{ color: '#868e96', fontSize: '12px' }}>加载中...</span>
          </Box>
        )}
        {/* 播放按钮覆盖层 - 白色，低透明度 */}
        {showPlayButton && (
          <Box
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'transparent',
              transition: 'background-color 0.2s',
              pointerEvents: 'none', // 让点击事件穿透到外层 Box
            }}
          >
            {/* 白色半透明播放按钮 */}
            <Box
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: 'rgba(255, 255, 255, 0.7)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s',
                transform: isHovered ? 'scale(1.1)' : 'scale(1)',
                opacity: isHovered ? 0.9 : 0.7,
                pointerEvents: 'auto', // 恢复按钮的点击事件
              }}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                style={{
                  marginLeft: '2px', // 稍微右移，视觉居中
                }}
              >
                <path
                  d="M8 5V19L19 12L8 5Z"
                  fill="#1a1a1a"
                />
              </svg>
            </Box>
          </Box>
        )}
      </Box>
    );
  }

  // 其他文件类型，显示占位符
  return (
    <Box
      w={width}
      h={height}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f8f9fa',
        ...style,
      }}
      className={className}
    >
      <span style={{ color: '#868e96', fontSize: '14px' }}>不支持预览</span>
    </Box>
  );
}


