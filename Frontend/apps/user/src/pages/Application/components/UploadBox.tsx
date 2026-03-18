import { useState } from 'react';
import { Box, Text, Group, Stack, Loader, FileButton, UnstyledButton } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { UploadSimple, Trash } from '@phosphor-icons/react';
import { uploadFile } from '../../../services/api';
import { FilePreviewModal } from './FilePreviewModal';

interface UploadBoxProps {
  label?: string;
  description?: string;
  withAsterisk?: boolean;
  value: string | null;
  onChange: (url: string | null) => void;
  accept?: string;
  error?: boolean;
  acceptTip?: string;
  maxSize?: number; // 最大文件大小（字节），默认10MB
}

export function UploadBox({
  label,
  description,
  withAsterisk,
  value,
  onChange,
  accept,
  error,
  acceptTip,
  maxSize = 10 * 1024 * 1024, // 默认10MB
}: UploadBoxProps) {
  const [uploading, setUploading] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewName, setPreviewName] = useState<string>('');
  const [previewOpened, setPreviewOpened] = useState(false);
  const [fileName, setFileName] = useState<string>('');

  const hasValue = !!value;

  const handleFileChange = async (file: File | null) => {
    if (!file) {
      onChange(null);
      setPendingFile(null);
      setFileName('');
      return;
    }

    // 检查文件大小
    if (file.size > maxSize) {
      const maxSizeMB = (maxSize / 1024 / 1024).toFixed(0);
      notifications.show({
        title: '文件大小超出限制',
        message: `文件大小不能超过${maxSizeMB}MB`,
        color: 'red',
      });
      return;
    }

    setPendingFile(file);
    setUploading(true);

    try {
      const url = await uploadFile(file);
      setFileName(file.name);
      onChange(url);
      
      notifications.show({
        title: '上传成功',
        message: `文件 "${file.name}" 上传成功`,
        color: 'green',
        withCloseButton: true,
        autoClose: 3000,
      });
    } catch (error: any) {
      notifications.show({
        title: '上传失败',
        message: error.message || '文件上传失败，请稍后重试',
        color: 'red',
        withCloseButton: true,
        autoClose: 5000,
      });
      onChange(null);
      setFileName('');
    } finally {
      setUploading(false);
      setPendingFile(null);
    }
  };

  const getFileName = (url: string) => {
    if (!url) return '';
    if (fileName) {
      return fileName;
    }
    try {
      // 尝试从URL获取文件名
      const name = url.substring(url.lastIndexOf('/') + 1);
      return decodeURIComponent(name);
    } catch (e) {
      return '已上传文件';
    }
  };

  const handlePreview = (url: string) => {
    const name = getFileName(url);
    setPreviewUrl(url);
    setPreviewName(name);
    setPreviewOpened(true);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
    setFileName('');
  };

  return (
    <Box mb="md">
      <FilePreviewModal 
        opened={previewOpened} 
        onClose={() => setPreviewOpened(false)} 
        url={previewUrl || ''} 
        fileName={previewName} 
      />
      {label && (
        <Group gap={4} mb={4}>
          <Text component="label" size="sm" fw={500}>
            {label}
          </Text>
          {withAsterisk && <Text span c="red">*</Text>}
        </Group>
      )}
      {description && (
        <Text size="xs" c="dimmed" mb={8}>
          {description}
        </Text>
      )}
      <FileButton onChange={handleFileChange} accept={accept}>
        {(props) => (
          <Box
            {...props}
            style={{
              border: `1px dashed ${error ? 'var(--mantine-color-red-6)' : 'var(--mantine-color-gray-4)'}`,
              borderRadius: 'var(--mantine-radius-md)',
              padding: 'var(--mantine-spacing-xl)',
              textAlign: 'center',
              cursor: uploading ? 'not-allowed' : 'pointer',
              backgroundColor: 'var(--mantine-color-gray-0)',
              transition: 'all 0.2s ease',
              opacity: uploading ? 0.7 : 1,
            }}
            onMouseEnter={(e) => {
              if (!uploading) {
                e.currentTarget.style.backgroundColor = 'var(--mantine-color-gray-1)';
                e.currentTarget.style.borderColor = error ? 'var(--mantine-color-red-6)' : 'var(--mantine-color-blue-4)';
              }
            }}
            onMouseLeave={(e) => {
              if (!uploading) {
                e.currentTarget.style.backgroundColor = 'var(--mantine-color-gray-0)';
                e.currentTarget.style.borderColor = error ? 'var(--mantine-color-red-6)' : 'var(--mantine-color-gray-4)';
              }
            }}
          >
            <Stack align="center" gap="xs">
              {uploading ? (
                <>
                  <Loader size="md" color="blue" />
                  <Text size="sm" c="dimmed">文件上传中...</Text>
                  {pendingFile && (
                    <Text size="xs" c="dimmed" style={{ maxWidth: 200 }} truncate="end">
                      {pendingFile.name}
                    </Text>
                  )}
                </>
              ) : (
                <>
                  <UploadSimple size={32} color="var(--mantine-color-dimmed)" />
                  <Text size="sm" fw={500} c="dimmed">点击上传文件</Text>
                  <Text size="xs" c="dimmed">{acceptTip || '支持格式: PDF, JPG, JPEG, PNG'}</Text>
                </>
              )}
              
              {hasValue && !uploading && (
                <Box mt="xs" p="xs" bg="white" style={{ borderRadius: 'var(--mantine-radius-sm)', width: '100%', border: '1px solid var(--mantine-color-gray-2)' }}>
                  <Group justify="space-between" gap="xs" wrap="nowrap">
                    <Text 
                      size="sm" 
                      c="blue" 
                      style={{ cursor: 'pointer', textDecoration: 'underline', flex: 1, minWidth: 0 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePreview(value);
                      }}
                      truncate="end"
                    >
                      {getFileName(value)}
                    </Text>
                    <UnstyledButton
                      onClick={(e) => handleDelete(e)}
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        color: 'var(--mantine-color-red-6)',
                        padding: '4px',
                        borderRadius: 'var(--mantine-radius-sm)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--mantine-color-red-0)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <Trash size={16} />
                    </UnstyledButton>
                  </Group>
                </Box>
              )}
            </Stack>
          </Box>
        )}
      </FileButton>
    </Box>
  );
}

