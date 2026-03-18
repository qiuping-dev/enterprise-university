import { useState, useEffect } from 'react';
import {
  Modal,
  Button,
  TextInput,
  Combobox,
  useCombobox,
  Textarea,
  FileButton,
  Group,
  Stack,
  Text,
  Box,
  Paper,
  Divider,
  Loader,
  Image,
} from '@mantine/core';
import { UploadSimple, FileText, X } from '@phosphor-icons/react';
import { notifications } from '@mantine/notifications';
import { uploadFile, uploadAiLibraryBook, createAiLibraryCategory } from '../../../api/company';
import type { UploadMetadata } from '../types';

interface UploadModalProps {
  opened: boolean;
  onClose: () => void;
  onSubmit: (file: File, metadata: UploadMetadata) => void;
  categories: Array<{ id: number | string; name: string; code?: string }>;
  onCategoryCreated?: () => void; // 分类创建后的回调，用于刷新分类列表
}

export function UploadModal({ opened, onClose, onSubmit, categories, onCategoryCreated }: UploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [categoryInput, setCategoryInput] = useState('');
  const combobox = useCombobox({
    onDropdownClose: () => combobox.resetSelectedOption(),
  });
  const [metadata, setMetadata] = useState<UploadMetadata>({
    title: '',
    author: '',
    organization: '',
    category: '',
    description: '',
    tags: '',
  });

  // 分类选项（过滤掉'all'）
  const categoryOptions = categories.filter((cat) => cat.id !== 'all').map((cat) => ({
    value: String(cat.id),
    label: cat.name,
    code: cat.code,
  }));

  // 根据输入过滤分类选项
  const filteredOptions = categoryOptions.filter((option) =>
    option.label.toLowerCase().includes(categoryInput.toLowerCase())
  );

  // 当弹窗打开时，重置状态并从本地获取用户信息回填
  useEffect(() => {
    if (opened) {
      setCategoryInput('');
      
      // 从 localStorage 获取用户信息并回填作者和机构
      try {
        const userStr = localStorage.getItem('company_user');
        const enterpriseInfoStr = localStorage.getItem('company_enterpriseInfo');
        
        if (userStr) {
          const user = JSON.parse(userStr);
          setMetadata((prev) => ({
            ...prev,
            author: user.username || prev.author,
          }));
        }
        
        if (enterpriseInfoStr) {
          const enterpriseInfo = JSON.parse(enterpriseInfoStr);
          setMetadata((prev) => ({
            ...prev,
            organization: enterpriseInfo.name || prev.organization,
          }));
        } else if (userStr) {
          // 如果没有企业信息，尝试从用户信息中获取机构名称
          const user = JSON.parse(userStr);
          if (user.enterpriseName) {
            setMetadata((prev) => ({
              ...prev,
              organization: user.enterpriseName,
            }));
          }
        }
      } catch {
        // 获取用户信息失败，静默处理
      }
    }
  }, [opened]);

  const handleFileSelect = (selectedFile: File | null) => {
    if (selectedFile && (selectedFile.type === 'application/pdf' || selectedFile.name.endsWith('.pdf'))) {
      setFile(selectedFile);
      const fileName = selectedFile.name.replace('.pdf', '');
      setMetadata((prev) => ({ ...prev, title: fileName }));
    } else {
      notifications.show({
        title: '文件格式错误',
        message: '请上传PDF格式的文件',
        color: 'red',
      });
    }
  };

  const handleCoverSelect = (selectedFile: File | null) => {
    if (selectedFile) {
      // 验证文件类型（jpg、png）
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      const isValidType = validTypes.includes(selectedFile.type) || 
                         selectedFile.name.toLowerCase().endsWith('.jpg') ||
                         selectedFile.name.toLowerCase().endsWith('.jpeg') ||
                         selectedFile.name.toLowerCase().endsWith('.png');
      
      if (!isValidType) {
        notifications.show({
          title: '文件格式错误',
          message: '封面图片仅支持JPG、PNG格式',
          color: 'red',
        });
        return;
      }

      // 验证文件大小（最大5MB）
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (selectedFile.size > maxSize) {
        notifications.show({
          title: '文件过大',
          message: '封面图片大小不能超过5MB',
          color: 'red',
        });
        return;
      }

      setCoverFile(selectedFile);
      
      // 创建预览URL
      const previewUrl = URL.createObjectURL(selectedFile);
      setCoverPreview(previewUrl);
    }
  };

  const handleRemoveCover = () => {
    setCoverFile(null);
    if (coverPreview) {
      URL.revokeObjectURL(coverPreview);
      setCoverPreview(null);
    }
  };

  const handleSubmit = async () => {
    if (!file || !metadata.title) {
      notifications.show({
        title: '验证失败',
        message: '请填写必要信息（标题和文件）',
        color: 'red',
      });
      return;
    }

    // 验证封面图片（必填）
    if (!coverFile) {
      notifications.show({
        title: '验证失败',
        message: '请上传封面图片',
        color: 'red',
      });
      return;
    }

    // 验证文件大小（最大100MB）
    const maxSize = 100 * 1024 * 1024; // 100MB
    if (file.size > maxSize) {
      notifications.show({
        title: '文件过大',
        message: 'PDF文件大小不能超过100MB',
        color: 'red',
      });
      return;
    }

    // 验证分类
    if (!categoryInput || categoryInput.trim() === '') {
      notifications.show({
        title: '验证失败',
        message: '请选择或输入分类',
        color: 'red',
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress('正在上传文件到OSS...');

    try {
      // 第一步：上传PDF文件到OSS
      const pdfUrl = await uploadFile(file);
      setUploadProgress('PDF文件上传成功，正在上传封面...');

      // 第二步：上传封面到OSS（必填）
      const coverUrl = await uploadFile(coverFile);
      setUploadProgress('文件上传成功，正在处理分类...');

      // 第三步：处理分类（检查是否为现有分类，如果不是则创建新分类）
      let categoryId: number;
      let categoryCode: string | undefined;
      let categoryName: string | undefined;

      // 查找现有分类
      const existingCategory = categoryOptions.find(
        (opt) => opt.label.toLowerCase() === categoryInput.trim().toLowerCase()
      );

      if (existingCategory) {
        // 使用现有分类
        categoryId = parseInt(existingCategory.value, 10);
        if (isNaN(categoryId)) {
          throw new Error('分类ID格式错误');
        }
      } else {
        // 创建新分类
        setUploadProgress('创建新分类...');
        const newCategoryName = categoryInput.trim();
        // 生成分类代码（基于名称，转换为小写并替换空格为下划线）
        const newCategoryCode = newCategoryName.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
        
        const createResponse = await createAiLibraryCategory(newCategoryName, newCategoryCode);
        
        if (createResponse.code === 200 || createResponse.success) {
          categoryId = createResponse.data?.id || createResponse.data?.data?.id;
          categoryCode = createResponse.data?.code || createResponse.data?.data?.code || newCategoryCode;
          categoryName = newCategoryName;
          
          // 通知父组件刷新分类列表
          if (onCategoryCreated) {
            onCategoryCreated();
          }
        } else {
          throw new Error(createResponse.message || '创建分类失败');
        }
      }

      // 第四步：调用后端接口上传报告
      setUploadProgress('正在提交报告信息...');

      const response = await uploadAiLibraryBook({
        pdfUrl,
        pdfFilename: file.name,
        coverUrl,
        coverFilename: coverFile.name,
        title: metadata.title,
        author: metadata.author || undefined,
        organization: metadata.organization || undefined,
        categoryId,
        categoryCode,
        categoryName,
        description: metadata.description || undefined,
        tags: metadata.tags || undefined,
      });

      if (response.code === 200 || response.success) {
        notifications.show({
          title: '上传成功',
          message: '报告已上传成功，正在处理中...',
          color: 'green',
        });

        // 调用父组件的onSubmit回调（如果需要）
        onSubmit(file, metadata);

        // 关闭弹窗
        handleClose();
      } else {
        throw new Error(response.message || '上传失败');
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : '上传报告失败，请稍后重试';
      notifications.show({
        title: '上传失败',
        message,
        color: 'red',
      });
    } finally {
      setIsUploading(false);
      setUploadProgress('');
    }
  };

  const handleClose = () => {
    setFile(null);
    setCoverFile(null);
    if (coverPreview) {
      URL.revokeObjectURL(coverPreview);
      setCoverPreview(null);
    }
    setCategoryInput('');
    setMetadata({
      title: '',
      author: '',
      organization: '',
      category: '',
      description: '',
      tags: '',
    });
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={
        <Group>
          <Box
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              backgroundColor: '#f3e8ff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <UploadSimple size={20} color="#9333ea" />
          </Box>
          <Text fw={600} size="xl">
            上传报告
          </Text>
        </Group>
      }
      size="lg"
      radius="md"
    >
      <Stack gap="md">
        {/* File Upload Area */}
        <Box>
          <Text size="sm" fw={500} mb={8}>
            选择文件 <Text component="span" c="red">*</Text>
          </Text>
          <FileButton onChange={handleFileSelect} accept="application/pdf">
            {(props) => (
              <Paper
                {...props}
                p="xl"
                radius="md"
                style={{
                  border: '2px dashed #d1d5db',
                  cursor: 'pointer',
                  textAlign: 'center',
                  backgroundColor: file ? '#faf5ff' : 'transparent',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#9333ea';
                  e.currentTarget.style.backgroundColor = '#faf5ff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#d1d5db';
                  e.currentTarget.style.backgroundColor = file ? '#faf5ff' : 'transparent';
                }}
              >
                {file ? (
                  <Group justify="center">
                    <FileText size={32} color="#9333ea" />
                    <Stack gap={4}>
                      <Text fw={500}>{file.name}</Text>
                      <Text size="sm" c="dimmed">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </Text>
                    </Stack>
                  </Group>
                ) : (
                  <Stack gap={8}>
                    <UploadSimple size={40} color="#9ca3af" style={{ margin: '0 auto' }} />
                    <Text>点击上传或拖拽文件到这里</Text>
                    <Text size="sm" c="dimmed">
                      支持 PDF 格式，最大 100MB
                    </Text>
                  </Stack>
                )}
              </Paper>
            )}
          </FileButton>
        </Box>

        {/* Cover Upload Area */}
        <Box>
          <Text size="sm" fw={500} mb={8}>
            封面图片 <Text component="span" c="red">*</Text>
          </Text>
          {coverPreview ? (
            <Box pos="relative" style={{ width: '100%', maxWidth: 300 }}>
              <Image
                src={coverPreview}
                alt="封面预览"
                radius="md"
                style={{ maxHeight: 200, objectFit: 'contain' }}
              />
              <Button
                variant="subtle"
                color="red"
                size="xs"
                pos="absolute"
                top={4}
                right={4}
                onClick={handleRemoveCover}
                p={4}
              >
                <X size={16} />
              </Button>
            </Box>
          ) : (
            <FileButton onChange={handleCoverSelect} accept="image/jpeg,image/jpg,image/png">
              {(props) => (
                <Paper
                  {...props}
                  p="md"
                  radius="md"
                  style={{
                    border: '2px dashed #d1d5db',
                    cursor: 'pointer',
                    textAlign: 'center',
                    backgroundColor: 'transparent',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#9333ea';
                    e.currentTarget.style.backgroundColor = '#faf5ff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#d1d5db';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <Stack gap={4}>
                    <UploadSimple size={24} color="#9ca3af" style={{ margin: '0 auto' }} />
                    <Text size="sm">点击上传封面</Text>
                    <Text size="xs" c="dimmed">
                      支持 JPG、PNG 格式，最大 5MB
                    </Text>
                  </Stack>
                </Paper>
              )}
            </FileButton>
          )}
        </Box>

        {/* Form Fields */}
        <TextInput
          label={
            <>
              报告标题
            </>
          }
          placeholder="请输入报告标题"
          value={metadata.title}
          onChange={(e) => setMetadata({ ...metadata, title: e.target.value })}
          required
        />

        <Group grow>
          <TextInput
            label="作者"
            placeholder="作者姓名"
            value={metadata.author}
            onChange={(e) => setMetadata({ ...metadata, author: e.target.value })}
          />
          <TextInput
            label="机构"
            placeholder="发布机构"
            value={metadata.organization}
            onChange={(e) => setMetadata({ ...metadata, organization: e.target.value })}
          />
        </Group>

        <Combobox
          store={combobox}
          onOptionSubmit={(value) => {
            const option = categoryOptions.find((opt) => opt.value === value);
            setCategoryInput(option ? option.label : value);
            combobox.closeDropdown();
          }}
        >
          <Combobox.Target>
            <TextInput
              label={
                <>
                  分类
                </>
              }
              placeholder="选择分类或输入新分类名称"
              value={categoryInput}
              onChange={(e) => {
                setCategoryInput(e.currentTarget.value);
                combobox.openDropdown();
              }}
              onFocus={() => combobox.openDropdown()}
              onBlur={() => combobox.closeDropdown()}
              rightSection={<Combobox.Chevron />}
              required
            />
          </Combobox.Target>

          <Combobox.Dropdown>
            <Combobox.Options>
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => (
                  <Combobox.Option value={option.value} key={option.value}>
                    {option.label}
                  </Combobox.Option>
                ))
              ) : categoryInput.trim() ? (
                <Combobox.Option value={categoryInput}>
                  创建新分类: {categoryInput}
                </Combobox.Option>
              ) : (
                <Combobox.Empty>输入分类名称创建新分类</Combobox.Empty>
              )}
            </Combobox.Options>
          </Combobox.Dropdown>
        </Combobox>

        <Textarea
          label="描述"
          placeholder="简要描述报告内容..."
          value={metadata.description}
          onChange={(e) => setMetadata({ ...metadata, description: e.target.value })}
          rows={3}
        />

        <TextInput
          label="标签"
          placeholder="多个标签用逗号分隔，例如：人工智能,技术,趋势"
          value={metadata.tags}
          onChange={(e) => setMetadata({ ...metadata, tags: e.target.value })}
        />
      </Stack>

      <Divider my="md" />

      {uploadProgress && (
        <Box p="md" style={{ backgroundColor: '#f3f4f6', borderRadius: 8 }}>
          <Group gap="sm">
            <Loader size="sm" />
            <Text size="sm" c="dimmed">
              {uploadProgress}
            </Text>
          </Group>
        </Box>
      )}

      <Group justify="flex-end">
        <Button variant="subtle" onClick={handleClose} disabled={isUploading}>
          取消
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={!file || !metadata.title || !coverFile || isUploading}
          leftSection={isUploading ? <Loader size={16} /> : <UploadSimple size={16} />}
          loading={isUploading}
        >
          {isUploading ? '上传中...' : '确认上传'}
        </Button>
      </Group>
    </Modal>
  );
}

