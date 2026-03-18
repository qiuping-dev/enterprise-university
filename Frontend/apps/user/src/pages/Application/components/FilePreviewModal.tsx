import { Modal, Box, Text, Image } from '@mantine/core';

interface FilePreviewModalProps {
  opened: boolean;
  onClose: () => void;
  url: string;
  fileName?: string;
}

export function FilePreviewModal({ opened, onClose, url, fileName }: FilePreviewModalProps) {
  const isImage = /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(url) || /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(fileName || '');

  // 处理预览URL：确保使用正确的域名
  const getPreviewUrl = (rawUrl: string): string => {
    if (!rawUrl) return '';
    
    let processedUrl = rawUrl.trim();
    
    // 如果URL是相对路径（以/开头），拼接正确的域名
    if (processedUrl.startsWith('/')) {
      return `https://doc.corporate-advisory.cn${processedUrl}`;
    }
    
    // 如果URL不是以http://或https://开头，添加协议和域名
    if (!processedUrl.startsWith('http://') && !processedUrl.startsWith('https://')) {
      if (!processedUrl.startsWith('/')) {
        processedUrl = '/' + processedUrl;
      }
      return `https://doc.corporate-advisory.cn${processedUrl}`;
    }
    
    return processedUrl;
  };

  const previewUrl = getPreviewUrl(url);

  return (
    <Modal opened={opened} onClose={onClose} title={fileName || '文件预览'} size="xl" zIndex={2000} centered>
      <Box h="80vh" w="100%" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', backgroundColor: '#f8f9fa' }}>
        {previewUrl ? (
          isImage ? (
            <Image src={previewUrl} fit="contain" h="100%" w="auto" style={{ maxHeight: '100%', maxWidth: '100%' }} />
          ) : (
            <iframe 
              src={previewUrl} 
              style={{ width: '100%', height: '100%', border: 'none' }} 
              title="preview"
              allow="fullscreen"
            />
          )
        ) : (
          <Text c="dimmed">无法预览：文件路径为空</Text>
        )}
      </Box>
    </Modal>
  );
}

