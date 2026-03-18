import { Modal, Box, Image, Text } from '@mantine/core';
import { useEffect } from 'react';

interface FilePreviewModalProps {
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
 * 文件预览弹框组件
 * 支持预览PDF、图片等文件格式
 */
export function FilePreviewModal({
  opened,
  onClose,
  filePath,
  fileName,
  previewBaseUrl = 'https://doc.corporate-advisory.cn/',
}: FilePreviewModalProps) {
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
  
  // 当弹窗打开且文件不是PDF和图片时，自动触发下载
  useEffect(() => {
    if (opened && previewUrl && !isPdf && !isImage) {
      const link = document.createElement('a');
      link.href = previewUrl;
      link.download = fileName || 'download';
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }, [opened, previewUrl, isPdf, isImage, fileName]);

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={fileName || '文件预览'}
      size="70%"
      centered
      zIndex={2000}
    >
      <Box
        h="80vh"
        w="100%"
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          overflow: 'hidden',
          backgroundColor: '#f8f9fa',
        }}
      >
        {previewUrl ? (
          isImage ? (
            <Image
              src={previewUrl}
              fit="contain"
              h="100%"
              w="auto"
              style={{ maxHeight: '100%', maxWidth: '100%' }}
              alt={fileName || '预览图片'}
            />
          ) : isPdf ? (
            <iframe
              src={previewUrl}
              style={{ width: '100%', height: '100%', border: 'none' }}
              title="文件预览"
              allow="fullscreen"
            />
          ) : (
            <Box style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
              <Text c="dimmed" size="lg" ta="center">
                该预览只支持PDF格式预览，请下载查看文件
              </Text>
              
            </Box>
          )
        ) : (
          <Text c="dimmed">无法预览：文件路径为空</Text>
        )}
      </Box>
    </Modal>
  );
}



