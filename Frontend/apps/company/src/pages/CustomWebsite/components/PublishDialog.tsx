import React, { useState, useEffect, useRef } from 'react';
import { Modal, TextInput, Textarea, Button, Group, Stack, Image as MantineImage, Text, Box } from '@mantine/core';
import { uploadFile } from '../../../api/company';
import { getImageUrl } from '../utils/imageUrl';

interface PublishDialogProps {
  opened: boolean;
  onClose: () => void;
  onConfirm: (data: {
    routePath: string;
    description: string;
    version: string;
    pageName: string;
    coverImage: string;
  }) => void;
  loading?: boolean;
  initialData?: {
    routePath?: string;
    description?: string;
    version?: string;
    pageName?: string;
    coverImage?: string;
  } | null;
}

export const PublishDialog: React.FC<PublishDialogProps> = ({
  opened,
  onClose,
  onConfirm,
  loading = false,
  initialData = null,
}) => {
  const [routePath, setRoutePath] = useState('');
  const [description, setDescription] = useState('');
  const [version, setVersion] = useState('1.0.0');
  const [pageName, setPageName] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [coverImagePreview, setCoverImagePreview] = useState(''); // base64 预览或已保存的 URL
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 当弹框打开或初始数据变化时，回显数据
  useEffect(() => {
    if (opened) {
      if (initialData) {
        setRoutePath(initialData.routePath || '');
        setDescription(initialData.description || '');
        setVersion(initialData.version || '1.0.0');
        setPageName(initialData.pageName || '');
        const coverImageUrl = initialData.coverImage || '';
        setCoverImage(coverImageUrl);
        // 使用 getImageUrl 处理后端返回的 URL，确保预览正确显示
        const previewUrl = coverImageUrl && !coverImageUrl.startsWith('data:') 
          ? getImageUrl(coverImageUrl) 
          : coverImageUrl;
        setCoverImagePreview(previewUrl);
        setCoverImageFile(null);
      } else {
        // 如果没有初始数据，重置为默认值
        setRoutePath('');
        setDescription('');
        setVersion('1.0.0');
        setPageName('');
        setCoverImage('');
        setCoverImagePreview('');
        setCoverImageFile(null);
      }
    }
  }, [opened, initialData]);

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('请选择图片文件');
      return;
    }

    setCoverImageFile(file);
    
    // 使用 base64 进行本地预览，不上传
    const reader = new FileReader();
    reader.onerror = () => {
      alert('文件读取失败，请重试');
      setCoverImageFile(null);
    };
    reader.onload = (event) => {
      const base64Result = event.target?.result as string;
      if (base64Result) {
        setCoverImagePreview(base64Result);
        // 清空已保存的 URL，因为选择了新文件
        setCoverImage('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCoverImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
    // 重置文件输入，以便可以再次选择同一文件
    if (e.target) {
      e.target.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleRemoveCoverImage = () => {
    setCoverImage('');
    setCoverImagePreview('');
    setCoverImageFile(null);
  };

  const handleConfirm = async () => {
    if (!routePath.trim()) {
      return;
    }
    if (!pageName.trim()) {
      return;
    }
    if (!coverImage.trim() && !coverImagePreview.trim()) {
      alert('请选择封面图片');
      return;
    }

    // 如果选择了新文件但还没有上传（只有 base64 预览），先上传
    let finalCoverImage = coverImage;
    if (coverImageFile && coverImagePreview.startsWith('data:')) {
      setUploadingCover(true);
      try {
        finalCoverImage = await uploadFile(coverImageFile);
        // 更新预览为后端返回的 URL
        setCoverImagePreview(finalCoverImage);
        setCoverImage(finalCoverImage);
      } catch (error) {
        console.error('上传封面图片失败:', error);
        alert('上传封面图片失败，请重试');
        setUploadingCover(false);
        return;
      } finally {
        setUploadingCover(false);
      }
    }

    // 如果 coverImage 为空但 coverImagePreview 有值（可能是已保存的 URL），使用 coverImagePreview
    if (!finalCoverImage && coverImagePreview) {
      finalCoverImage = coverImagePreview;
    }

    onConfirm({
      routePath: routePath.trim(),
      description: description.trim(),
      version: version.trim() || '1.0.0',
      pageName: pageName.trim(),
      coverImage: finalCoverImage,
    });
  };

  const handleClose = () => {
    if (!loading) {
      setRoutePath('');
      setDescription('');
      setVersion('1.0.0');
      setPageName('');
      setCoverImage('');
      setCoverImagePreview('');
      setCoverImageFile(null);
      setIsDragging(false);
      onClose();
    }
  };

  const isUpdateMode = !!initialData;

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={isUpdateMode ? '更新页面' : '发布页面'}
      centered
      size="lg"
      zIndex={10000}
      overlayProps={{ zIndex: 9999 }}
    >
      <Stack gap="md">
        <TextInput
          label="路由路径"
          placeholder="/home"
          value={routePath}
          onChange={(e) => setRoutePath(e.target.value)}
          required
          disabled={loading}
          description="页面的访问路径，例如：/home"
        />
        <TextInput
          label="页面名称"
          placeholder="首页"
          value={pageName}
          onChange={(e) => setPageName(e.target.value)}
          required
          disabled={loading}
          description="页面的显示名称"
        />
        <TextInput
          label="版本号"
          placeholder="1.0.0"
          value={version}
          onChange={(e) => setVersion(e.target.value)}
          disabled={loading}
          description="页面版本号，默认为 1.0.0"
        />
        <Textarea
          label="描述"
          placeholder="请输入页面描述"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={loading}
          minRows={3}
          description="页面的描述信息（可选）"
        />
        <div>
          <Text size="sm" fw={500} mb={5}>
            封面图片
            <Text component="span" c="red" ml={4}>*</Text>
          </Text>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleCoverImageChange}
            disabled={loading || uploadingCover}
            style={{ display: 'none' }}
            id="cover-image-upload"
          />
          <Box
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => {
              if (!loading && !uploadingCover) {
                fileInputRef.current?.click();
              }
            }}
            style={{
              border: `2px dashed ${isDragging ? 'var(--mantine-color-blue-6)' : coverImagePreview ? 'var(--mantine-color-gray-4)' : 'var(--mantine-color-gray-4)'}`,
              borderRadius: 'var(--mantine-radius-md)',
              padding: coverImagePreview ? '8px' : 'var(--mantine-spacing-xl)',
              textAlign: 'center',
              cursor: loading || uploadingCover ? 'not-allowed' : 'pointer',
              backgroundColor: isDragging ? 'var(--mantine-color-blue-0)' : coverImagePreview ? 'transparent' : 'var(--mantine-color-gray-0)',
              transition: 'all 0.2s ease',
              position: 'relative',
              minHeight: coverImagePreview ? 'auto' : '200px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onMouseEnter={(e) => {
              if (!loading && !uploadingCover && !coverImagePreview) {
                e.currentTarget.style.backgroundColor = 'var(--mantine-color-gray-1)';
                e.currentTarget.style.borderColor = 'var(--mantine-color-blue-4)';
              }
            }}
            onMouseLeave={(e) => {
              if (!loading && !uploadingCover && !coverImagePreview) {
                e.currentTarget.style.backgroundColor = 'var(--mantine-color-gray-0)';
                e.currentTarget.style.borderColor = 'var(--mantine-color-gray-4)';
              }
            }}
          >
            {coverImagePreview ? (
              <Box style={{ position: 'relative', width: '100%' }}>
                <MantineImage
                  src={getImageUrl(coverImagePreview)}
                  alt="封面预览"
                  height={200}
                  fit="cover"
                  radius="md"
                  style={{ width: '100%' }}
                />
                {!loading && !uploadingCover && (
                  <Button
                    variant="filled"
                    color="red"
                    size="xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveCoverImage();
                    }}
                    style={{
                      position: 'absolute',
                      top: '8px',
                      right: '8px',
                    }}
                  >
                    删除
                  </Button>
                )}
                {coverImagePreview.startsWith('data:') && (
                  <Text size="xs" c="dimmed" mt={8} style={{ textAlign: 'center' }}>
                    已选择，点击确认按钮后上传
                  </Text>
                )}
              </Box>
            ) : (
              <Stack align="center" gap="xs">
                <Text size="sm" c="dimmed">
                  {uploadingCover ? '上传中...' : '点击或拖拽图片到此处'}
                </Text>
                <Text size="xs" c="dimmed">
                  支持 JPG、PNG 等图片格式
                </Text>
              </Stack>
            )}
          </Box>
          <Text size="xs" c="dimmed" mt={5}>
            用于展示页面的封面图片
          </Text>
        </div>
        <Group justify="flex-end" mt="md">
          <Button variant="default" onClick={handleClose} disabled={loading}>
            取消
          </Button>
          <Button
            onClick={handleConfirm}
            loading={loading || uploadingCover}
            disabled={!routePath.trim() || !pageName.trim() || (!coverImage.trim() && !coverImagePreview.trim())}
          >
            {isUpdateMode ? '更新' : '发布'}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
};


