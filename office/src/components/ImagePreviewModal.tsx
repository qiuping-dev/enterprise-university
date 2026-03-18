import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

interface ImagePreviewModalProps {
  /** 是否打开 */
  opened: boolean;
  /** 关闭回调 */
  onClose: () => void;
  /** 文件路径（后端返回的filePath） */
  filePath: string;
  /** 文件名（可选，用于显示标题） */
  fileName?: string;
  /** 预览域名前缀 */
  previewBaseUrl?: string;
}

/**
 * 图片预览弹框组件
 * 支持预览图片，参考 FilePreviewModal.tsx 封装
 */
export function ImagePreviewModal({
  opened,
  onClose,
  filePath,
  fileName,
  previewBaseUrl = 'https://doc.corporate-advisory.cn/',
}: ImagePreviewModalProps) {
  // 构建完整的预览URL
  const getPreviewUrl = (): string => {
    if (!filePath) return '';
    
    // 如果filePath已经是完整URL，直接返回
    if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
      return filePath;
    }
    
    // 规范化baseUrl：确保不以/结尾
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
  
  // 判断是否为视频文件
  const isVideo = /\.(mp4|webm|ogg|mov|avi|wmv|flv|mkv)$/i.test(filePath) ||
                  /\.(mp4|webm|ogg|mov|avi|wmv|flv|mkv)$/i.test(fileName || '') ||
                  filePath.includes('video') ||
                  (fileName && fileName.includes('video'));
  
  // 当弹窗打开且文件既不是图片也不是视频时，自动触发下载
  useEffect(() => {
    if (opened && previewUrl && !isImage && !isVideo) {
      const link = document.createElement('a');
      link.href = previewUrl;
      link.download = fileName || 'download';
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      onClose();
    }
  }, [opened, previewUrl, isImage, isVideo, fileName, onClose]);

  // 阻止背景滚动
  useEffect(() => {
    if (opened) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [opened]);

  // ESC 键关闭
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && opened) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [opened, onClose]);

  if (!opened || (!isImage && !isVideo)) return null;

  return (
    <AnimatePresence>
      {opened && (
        <>
          {/* 背景遮罩 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm"
          />
          
          {/* 模态框 */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative max-h-[90vh] max-w-[90vw] bg-white rounded-lg shadow-2xl overflow-hidden"
            >
              {/* 头部 */}
              <div className="flex items-center justify-between p-4 border-b bg-white">
                <h3 className="text-lg font-semibold text-gray-900">
                  {fileName || '图片预览'}
                </h3>
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  aria-label="关闭"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>
              
              {/* 内容区域 */}
              <div className="flex items-center justify-center bg-gray-50 p-4" style={{ minHeight: '60vh', maxHeight: '80vh' }}>
                {previewUrl ? (
                  isVideo ? (
                    <video
                      src={previewUrl}
                      controls
                      className="max-h-full max-w-full object-contain"
                      style={{ maxHeight: '80vh' }}
                      onError={(e) => {
                        const target = e.target as HTMLVideoElement;
                        target.style.display = 'none';
                      }}
                    />
                  ) : (
                    <img
                      src={previewUrl}
                      alt={fileName || '预览图片'}
                      className="max-h-full max-w-full object-contain"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                    />
                  )
                ) : (
                  <div className="flex flex-col items-center justify-center gap-4 text-gray-500">
                    <p>无法预览：文件路径为空</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

