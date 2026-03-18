import { useState, useEffect } from 'react';
import {
  Modal,
  Button,
  Group,
  TextInput,
  Textarea,
  FileButton,
  Stack,
  Text,
  Progress,
  Paper,
  Radio,
  Loader,
  Breadcrumbs,
  Anchor,
  Popover,
  Box,
  ScrollArea,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { UploadSimple, X, FileText, Check, CaretRight, Plus } from '@phosphor-icons/react';
import { uploadFile } from '../../../api/company';
import { updateCourseware, type Courseware } from '../../../api/courseware';
import { 
  getDirectories, 
  getChaptersByPid, 
  createCourseChapter,
  type CourseChapter 
} from '../../../api/courseChapter';
import { createCoursewareFile } from '../../../api/coursewareFile';
import type { EnterpriseInfo } from '../../../api/types/company';

interface CoursewareUploadProps {
  opened: boolean;
  onClose: () => void;
  onSubmit: (data: {
    directoryId: string | null;
    chapterTitle: string;
    title: string;
    description: string;
    fileName: string;
    fileUrl: string;
    fileType: 'pdf' | 'ppt' | 'pptx' | 'doc' | 'docx';
    fileSize: string;
    pageCount: number;
    thumbnail?: string;
  }) => void;
  editData?: Courseware | null; // 编辑模式的数据
}

// 章节树节点类型
interface ChapterTreeNode extends CourseChapter {
  children?: ChapterTreeNode[];
}


export function CoursewareUpload({ opened, onClose, onSubmit, editData }: CoursewareUploadProps) {
  const [directoryOption, setDirectoryOption] = useState<'existing' | 'new'>('existing');
  const [selectedDirectoryId, setSelectedDirectoryId] = useState<number | null>(null);
  const [directoryName, setDirectoryName] = useState('');
  
  // 级联选择器状态
  const [chapterTree, setChapterTree] = useState<ChapterTreeNode[]>([]); // 树形结构数据
  const [loadingTree, setLoadingTree] = useState(false); // 加载树形数据状态
  const [cascaderOpened, setCascaderOpened] = useState(false); // 级联选择器打开状态
  const [selectedPath, setSelectedPath] = useState<number[]>([]); // 选中的路径 [目录ID, 一级ID, 二级ID, ...]
  const [hoveredPath, setHoveredPath] = useState<number[]>([]); // 鼠标悬停的路径
  const [newChapterName, setNewChapterName] = useState(''); // 新建章节的名称
  const [isCreatingChapter, setIsCreatingChapter] = useState(false); // 正在创建章节
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const isEditMode = !!editData;

  const handleFileSelect = (selectedFile: File | null) => {
    if (selectedFile) {
      setFile(selectedFile);
      // 自动填充标题为文件名（不含扩展名）
      const nameWithoutExt = selectedFile.name.replace(/\.[^/.]+$/, '');
      if (!title) {
        setTitle(nameWithoutExt);
      }
    }
  };

  // 获取企业ID
  const getEnterpriseId = (): number => {
    try {
      const enterpriseInfoStr = localStorage.getItem('company_enterpriseInfo');
      if (enterpriseInfoStr) {
        const enterpriseInfo: EnterpriseInfo = JSON.parse(enterpriseInfoStr);
        if (enterpriseInfo.id !== undefined && enterpriseInfo.id !== null) {
          return typeof enterpriseInfo.id === 'number' 
            ? enterpriseInfo.id 
            : parseInt(String(enterpriseInfo.id), 10);
        }
      }
    } catch (error) {
      console.error('获取企业信息失败:', error);
    }
    throw new Error('无法获取企业ID，请先登录');
  };

  // 获取企业名称
  const getEnterpriseName = (): string | undefined => {
    try {
      // 优先从 localStorage 的 'company_enterpriseInfo' 对象中获取 name
      const enterpriseInfoStr = localStorage.getItem('company_enterpriseInfo');
      if (enterpriseInfoStr) {
        const enterpriseInfo: EnterpriseInfo = JSON.parse(enterpriseInfoStr);
        if (enterpriseInfo.name) {
          return enterpriseInfo.name;
        }
      }
      
      // 如果 'company_enterpriseInfo' 中不存在，尝试从 'company_user' 对象中获取
      const userData = localStorage.getItem('company_user');
      if (userData) {
        const user = JSON.parse(userData);
        if (user.enterpriseName) {
          return user.enterpriseName;
        }
      }
    } catch (error) {
      console.warn('获取企业名称失败:', error);
    }
    return undefined;
  };

  // 递归加载章节树
  const loadChapterTree = async (chapters: CourseChapter[]): Promise<ChapterTreeNode[]> => {
    const tree: ChapterTreeNode[] = [];
    
    for (const chapter of chapters) {
      const node: ChapterTreeNode = { ...chapter };
      
      // 尝试加载子章节
      try {
        const childrenResponse = await getChaptersByPid(chapter.id);
        const children = childrenResponse.data || [];
        if (children.length > 0) {
          node.children = await loadChapterTree(children);
        }
      } catch (error) {
        console.warn(`加载章节 ${chapter.id} 的子章节失败:`, error);
      }
      
      tree.push(node);
    }
    
    return tree;
  };

  // 加载目录树
  useEffect(() => {
    if (opened && directoryOption === 'existing') {
      const fetchChapterTree = async () => {
        try {
          setLoadingTree(true);
          const enterpriseId = getEnterpriseId();
          const response = await getDirectories(enterpriseId);
          const directoriesData = response.data || [];
          
          // 递归加载所有子章节
          const tree = await loadChapterTree(directoriesData);
          setChapterTree(tree);
        } catch (error: any) {
          console.error('获取目录树失败:', error);
          notifications.show({
            title: '获取目录列表失败',
            message: error.message || '无法获取目录列表，请稍后重试',
            color: 'red',
          });
          setChapterTree([]);
        } finally {
          setLoadingTree(false);
        }
      };
      fetchChapterTree();
    } else {
      setChapterTree([]);
      setSelectedPath([]);
    }
  }, [opened, directoryOption]);


  // 获取当前选中节点的显示文本
  const getSelectedText = (): string => {
    if (selectedPath.length === 0) return '';
    
    const pathTexts: string[] = [];
    let current: ChapterTreeNode[] = chapterTree;
    
    for (const id of selectedPath) {
      const node = current.find(n => n.id === id);
      if (node) {
        pathTexts.push(node.name);
        current = node.children || [];
      } else {
        return '';
      }
    }
    
    return pathTexts.join(' > ');
  };

  // 数据回显（编辑模式）
  useEffect(() => {
    if (opened && editData) {
      // 编辑模式暂时保持原有逻辑（因为需要兼容现有数据结构）
      if (editData.directoryId) {
        setDirectoryOption('existing');
        setSelectedDirectoryId(editData.directoryId);
        // 尝试从 chapterTitle 解析路径
        if (editData.chapterTitle) {
          // 这里可以根据实际数据结构来解析路径
          // 暂时只设置目录ID
          setSelectedPath([editData.directoryId]);
        }
      } else {
        setDirectoryOption('new');
        setDirectoryName(editData.directoryName || '');
      }
      setTitle(editData.fileTitle || '');
      setDescription(editData.description || '');
      setFile(null);
    } else if (opened && !editData) {
      // 新建模式，重置表单
      setDirectoryOption('existing');
      setSelectedDirectoryId(null);
      setDirectoryName('');
      setSelectedPath([]);
      setNewChapterName('');
      setTitle('');
      setDescription('');
      setFile(null);
    }
  }, [opened, editData]);

  // 处理级联选择
  const handleCascaderSelect = (path: number[]) => {
    setSelectedPath(path);
    setSelectedDirectoryId(path[0]);
    setCascaderOpened(false);
  };

  // 获取当前选中节点的父级ID（用于创建新章节）
  const getParentIdForNewChapter = (): number | null => {
    if (selectedPath.length === 0) {
      // 如果没有选中路径，使用目录ID
      return selectedDirectoryId;
    }
    // 使用选中路径的最后一个ID作为父级ID
    return selectedPath[selectedPath.length - 1];
  };

  // 创建新章节
  const handleCreateChapter = async () => {
    const chapterName = newChapterName.trim();
    if (!chapterName) {
      notifications.show({
        title: '验证失败',
        message: '请输入章节名称',
        color: 'red',
      });
      return;
    }

    const parentId = getParentIdForNewChapter();
    if (!parentId) {
      notifications.show({
        title: '验证失败',
        message: '请先选择目录或章节',
        color: 'red',
      });
      return;
    }

    try {
      setIsCreatingChapter(true);
      const enterpriseId = getEnterpriseId();
      
      const response = await createCourseChapter({
        enterpriseId,
        name: chapterName,
        pid: parentId,
        type: 1, // 章节类型
        sortOrder: 0,
      });

      if (response.code === 200 || response.success === true) {
        const newChapter = response.data;
        
        // 重新加载树形数据
        const dirResponse = await getDirectories(enterpriseId);
        const directoriesData = dirResponse.data || [];
        const tree = await loadChapterTree(directoriesData);
        setChapterTree(tree);
        
        // 选中新创建的章节
        const newPath = [...selectedPath, newChapter.id];
        handleCascaderSelect(newPath);
        
        // 清除输入框
        setNewChapterName('');
        
        notifications.show({
          title: '创建成功',
          message: '章节已成功创建',
          color: 'green',
        });
      } else {
        throw new Error(response.message || '创建章节失败');
      }
    } catch (error: any) {
      console.error('创建章节失败:', error);
      notifications.show({
        title: '创建失败',
        message: error.message || '创建章节时发生错误，请稍后重试',
        color: 'red',
      });
    } finally {
      setIsCreatingChapter(false);
    }
  };


  // 获取文件类型（转换为后端需要的格式）
  const getFileType = (fileName: string): string => {
    const extension = fileName.split('.').pop()?.toUpperCase() || '';
    // 将扩展名映射为大写格式
    const typeMap: Record<string, string> = {
      'PDF': 'PDF',
      'PPT': 'PPT',
      'PPTX': 'PPTX',
      'DOC': 'DOC',
      'DOCX': 'DOCX',
    };
    return typeMap[extension] || extension;
  };

  // 获取当前选择的路径显示（面包屑）
  const getBreadcrumbPath = (): Array<{ id: number; name: string }> => {
    const path: Array<{ id: number; name: string }> = [];
    
    if (selectedPath.length === 0) return path;
    
    let current: ChapterTreeNode[] = chapterTree;
    
    for (const id of selectedPath) {
      const node = current.find(n => n.id === id);
      if (node) {
        path.push({ id: node.id, name: node.name });
        current = node.children || [];
      }
    }
    
    return path;
  };

  const handleSubmit = async () => {
    // 在新建目录模式下，文件标题和文件都是可选的
    if (directoryOption !== 'new' && !title) {
      notifications.show({
        title: '验证失败',
        message: '请填写文件标题',
        color: 'red',
      });
      return;
    }

    // 在新建目录模式下，文件是可选的；其他模式下文件是必填的
    if (!isEditMode && !file && directoryOption !== 'new') {
      notifications.show({
        title: '验证失败',
        message: '请选择文件',
        color: 'red',
      });
      return;
    }

    // 验证目录选择
    // 目录（type=0）可以直接有文件，不需要选择章节
    if (directoryOption === 'existing') {
      if (!selectedDirectoryId) {
        notifications.show({
          title: '验证失败',
          message: '请选择目录',
          color: 'red',
        });
        return;
      }
      // 如果选择了目录但没有选择章节，使用目录ID作为 courseChapterId
      // finalChapterId 可以为空（使用目录ID）或已选择章节ID
    } else {
      if (!directoryName) {
        notifications.show({
          title: '验证失败',
          message: '请输入目录名称',
          color: 'red',
        });
        return;
      }
      // 新建目录模式下，需要先创建目录
      // 创建目录后，可以使用目录ID或创建章节
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      let fileUrl: string;
      let fileTypeForBackend: string;
      let fileType: 'pdf' | 'ppt' | 'pptx' | 'doc' | 'docx';
      let fileName: string;
      let fileSize: string;

      if (isEditMode) {
        // 编辑模式
        if (file) {
          // 如果选择了新文件，需要上传
          setUploadProgress(10);
          notifications.show({
            title: '开始上传',
            message: '正在上传文件到服务器...',
            color: 'blue',
          });

          try {
            fileUrl = await uploadFile(file);
            setUploadProgress(60);
            const fileExtension = file.name.split('.').pop()?.toLowerCase() || '';
            fileType = fileExtension as 'pdf' | 'ppt' | 'pptx' | 'doc' | 'docx';
            fileTypeForBackend = getFileType(file.name);
            fileName = file.name;
            fileSize = `${(file.size / (1024 * 1024)).toFixed(2)} MB`;
          } catch (error: any) {
            throw new Error(`文件上传失败: ${error.message}`);
          }
        } else {
          // 使用原文件信息
          fileUrl = editData!.filePath;
          fileTypeForBackend = editData!.fileType;
          const fileExtension = editData!.fileType.toLowerCase();
          fileType = fileExtension as 'pdf' | 'ppt' | 'pptx' | 'doc' | 'docx';
          fileName = editData!.filePath.split('/').pop() || editData!.fileTitle;
          fileSize = '0 MB'; // 原数据可能没有文件大小
        }

        // 更新课件（编辑模式暂时保持使用旧的 Courseware 接口）
        setUploadProgress(70);
        const directoryId = directoryOption === 'existing' && selectedDirectoryId
          ? selectedDirectoryId
          : editData!.directoryId || undefined;

        // 获取企业名称
        const enterpriseName = getEnterpriseName();
        
        // 更新 selectedDirectoryId
        if (selectedPath.length > 0) {
          setSelectedDirectoryId(selectedPath[0]);
        }
        
        // 生成章节标题（从路径）
        const breadcrumbPath = getBreadcrumbPath();
        const chapterTitle = breadcrumbPath.length > 0 
          ? breadcrumbPath.map(p => p.name).join(' > ')
          : editData!.chapterTitle || '';
        
        // 更新 directoryId
        if (selectedPath.length > 0) {
          const newDirectoryId = selectedPath[0];
          if (newDirectoryId !== directoryId) {
            // 如果路径改变了，更新 directoryId
            // directoryId 已经在上面定义了，这里不需要重新定义
          }
        }

        const updateData = {
          ...(enterpriseName ? { enterpriseName } : {}),
          chapterTitle,
          fileTitle: title,
          description: description || undefined,
          ...(file ? { filePath: fileUrl, fileType: fileTypeForBackend } : {}),
          ...(directoryId !== undefined ? { directoryId } : {}),
        };

        try {
          const response = await updateCourseware(editData!.id, updateData);
          setUploadProgress(100);

          if (response.code === 200 || response.success === true || (response.code !== undefined && response.code < 400)) {
            notifications.show({
              title: '更新成功',
              message: '课件已成功更新',
              color: 'green',
            });

            // 调用父组件的 onSubmit 回调
            onSubmit({
              directoryId: directoryOption === 'existing' ? selectedDirectoryId?.toString() || null : null,
              chapterTitle,
              title,
              description,
              fileName,
              fileUrl,
              fileType,
              fileSize,
              pageCount: 0,
              thumbnail: undefined,
            });

            // 重置表单
            setDirectoryOption('existing');
            setSelectedDirectoryId(null);
            setDirectoryName('');
            setSelectedPath([]);
            setNewChapterName('');
            setTitle('');
            setDescription('');
            setFile(null);
            setUploadProgress(0);
            setIsUploading(false);
            
            // 关闭模态框
            onClose();
          } else {
            throw new Error(response.message || '更新课件失败');
          }
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || '未知错误';
          throw new Error(`更新课件失败: ${errorMessage}`);
        }
      } else {
        // 新建模式
        // 第一步：上传文件到OSS（新建目录模式下文件可选）
        if (file) {
          setUploadProgress(10);
          notifications.show({
            title: '开始上传',
            message: '正在上传文件到服务器...',
            color: 'blue',
          });

          try {
            fileUrl = await uploadFile(file);
            setUploadProgress(60);
            notifications.show({
              title: '文件上传成功',
              message: '文件已上传，正在创建课件...',
              color: 'green',
            });
          } catch (error: any) {
            throw new Error(`文件上传失败: ${error.message}`);
          }
        } else {
          // 新建目录模式下没有文件，跳过上传步骤
          fileUrl = '';
          setUploadProgress(60);
        }

        // 第二步：确定 courseChapterId
        // 如果是新建目录模式，需要先创建目录
        let courseChapterId: number;
        let createdDirectoryId: number | null = null; // 新建目录模式下创建的目录ID
        
        if (directoryOption === 'new') {
          // 新建目录模式：先创建目录
          setUploadProgress(65);
          notifications.show({
            title: '创建目录',
            message: '正在创建目录...',
            color: 'blue',
          });
          
          try {
            const enterpriseId = getEnterpriseId();
            const createDirResponse = await createCourseChapter({
              enterpriseId,
              name: directoryName.trim(),
              pid: 0, // 顶级目录
              type: 0, // 目录类型
              sortOrder: 0,
            });
            
            if (createDirResponse.code === 200 || createDirResponse.success === true) {
              courseChapterId = createDirResponse.data.id;
              createdDirectoryId = createDirResponse.data.id;
              notifications.show({
                title: '目录创建成功',
                message: '目录已创建，正在创建课件文件...',
                color: 'green',
              });
            } else {
              throw new Error(createDirResponse.message || '创建目录失败');
            }
          } catch (error: any) {
            throw new Error(`创建目录失败: ${error.message}`);
          }
        } else {
          // 现有目录模式：优先使用最终选择的章节ID，如果没有则使用目录ID
          // 目录（type=0）可以直接有文件，不需要选择章节
          if (selectedPath.length > 0) {
            courseChapterId = selectedPath[selectedPath.length - 1];
          } else {
            courseChapterId = selectedDirectoryId!;
          }
        }
        
        if (!courseChapterId) {
          throw new Error('未选择目录或章节');
        }

        // 第三步：创建课件文件（新建目录模式下文件可选）
        setUploadProgress(75);
        
        // 如果有文件，处理文件信息
        if (file) {
          const fileExtension = file.name.split('.').pop()?.toLowerCase() || '';
          fileType = fileExtension as 'pdf' | 'ppt' | 'pptx' | 'doc' | 'docx';
          fileTypeForBackend = getFileType(file.name);
          fileName = file.name;
          const fileSizeBytes = file.size;
          fileSize = `${(fileSizeBytes / (1024 * 1024)).toFixed(2)} MB`;
        } else {
          // 新建目录模式下没有文件时，使用默认值
          fileType = 'pdf';
          fileTypeForBackend = 'PDF';
          fileName = title || '未命名文件';
          fileSize = '0 MB';
        }

        try {
          const response = await createCoursewareFile({
            courseChapterId: courseChapterId,
            fileName: title || '未命名文件',
            fileType: fileTypeForBackend,
            fileUrl: fileUrl || '', // 新建目录模式下可能没有文件URL
            fileSize: file ? file.size : 0,
            description: description || undefined,
          });
          
          setUploadProgress(100);

          // 判断响应是否成功
          if (response.code === 200 || response.success === true || (response.code !== undefined && response.code < 400)) {
            notifications.show({
              title: '上传成功',
              message: '课件已成功创建',
              color: 'green',
            });

            // 获取章节路径用于显示
            const breadcrumbPath = getBreadcrumbPath();
            const chapterTitle = breadcrumbPath.length > 0 
              ? breadcrumbPath.map(p => p.name).join(' > ')
              : '';

            // 调用父组件的 onSubmit 回调（保持兼容性）
            onSubmit({
              directoryId: (directoryOption === 'new' && createdDirectoryId) 
                ? createdDirectoryId.toString() 
                : selectedDirectoryId?.toString() || null,
              chapterTitle,
              title: title || '未命名文件',
              description,
              fileName,
              fileUrl,
              fileType,
              fileSize,
              pageCount: 0,
              thumbnail: undefined,
            });

            // 重置表单
            setDirectoryOption('existing');
            setSelectedDirectoryId(null);
            setDirectoryName('');
            setSelectedPath([]);
            setNewChapterName('');
            setTitle('');
            setDescription('');
            setFile(null);
            setUploadProgress(0);
            setIsUploading(false);
            
            // 关闭模态框
            onClose();
          } else {
            throw new Error(response.message || '创建课件失败');
          }
        } catch (error: any) {
          // 处理 axios 错误响应
          const errorMessage = error.response?.data?.message || error.message || '未知错误';
          throw new Error(`创建课件失败: ${errorMessage}`);
        }
      }
    } catch (error: any) {
      console.error(isEditMode ? '更新失败:' : '上传失败:', error);
      notifications.show({
        title: isEditMode ? '更新失败' : '上传失败',
        message: error.message || (isEditMode ? '更新过程中发生错误，请稍后重试' : '上传过程中发生错误，请稍后重试'),
        color: 'red',
      });
      setUploadProgress(0);
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    if (!isUploading) {
      setDirectoryOption('existing');
      setSelectedDirectoryId(null);
      setDirectoryName('');
      setSelectedPath([]);
      setNewChapterName('');
      setTitle('');
      setDescription('');
      setFile(null);
      setUploadProgress(0);
      setCascaderOpened(false);
      onClose();
    }
  };

  // 渲染级联选择器的菜单项
  const renderCascaderMenu = (nodes: ChapterTreeNode[], _level: number, currentPath: number[]): React.ReactNode => {
    return (
      <ScrollArea h={300} w={200}>
        <Stack gap={0}>
          {nodes.map((node) => {
            const nodePath = [...currentPath, node.id];
            const isSelected = selectedPath.length === nodePath.length && 
              selectedPath.every((id, idx) => id === nodePath[idx]);
            const isHovered = hoveredPath.length >= nodePath.length &&
              hoveredPath.slice(0, nodePath.length).every((id, idx) => id === nodePath[idx]);
            const hasChildren = node.children && node.children.length > 0;
            
            return (
              <Box
                key={node.id}
                p="xs"
                style={{
                  cursor: 'pointer',
                  backgroundColor: isSelected ? 'var(--mantine-color-blue-1)' : 
                                  isHovered ? 'var(--mantine-color-gray-1)' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
                onMouseEnter={() => {
                  setHoveredPath(nodePath);
                }}
                onClick={() => {
                  // 每一级都可以选择，不仅仅是最后一级
                  handleCascaderSelect(nodePath);
                }}
              >
                <Group gap="xs" style={{ flex: 1 }}>
                  {isSelected && <Check size={14} />}
                  <Text size="sm" style={{ flex: 1 }}>{node.name}</Text>
                </Group>
                {hasChildren && <CaretRight size={14} />}
              </Box>
            );
          })}
        </Stack>
      </ScrollArea>
    );
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={isEditMode ? '编辑课件' : '上传课件'}
      size="md"
      centered
      closeOnClickOutside={!isUploading}
      closeOnEscape={!isUploading}
    >
      <Stack gap="md">
        {/* 目录选择 */}
        <div>
          <Text size="sm" fw={500} mb="xs">
            选择目录
          </Text>
          <Radio.Group
            value={directoryOption}
            onChange={(value) => {
              setDirectoryOption(value as 'existing' | 'new');
              if (value === 'new') {
                setSelectedDirectoryId(null);
                setSelectedPath([]);
                setCascaderOpened(false);
                setNewChapterName('');
              } else {
                setDirectoryName('');
              }
            }}
            disabled={isUploading}
          >
            <Stack gap="xs">
              <Radio value="existing" label="选择现有目录" />
              <Radio value="new" label="新建目录" />
            </Stack>
          </Radio.Group>
        </div>

        {/* 现有目录选择 - 级联选择器 */}
        {directoryOption === 'existing' && (
          <>
            <Popover
              opened={cascaderOpened}
              onChange={setCascaderOpened}
              position="bottom-start"
              width="auto"
              shadow="md"
            >
              <Popover.Target>
                <TextInput
                  label="选择目录"
                  placeholder={loadingTree ? '正在加载目录列表...' : '请选择目录'}
                  value={getSelectedText()}
                  readOnly
                  required
                  disabled={isUploading || loadingTree}
                  rightSection={loadingTree ? <Loader size="xs" /> : undefined}
                  onClick={() => !isUploading && !loadingTree && setCascaderOpened(true)}
                  style={{ cursor: 'pointer' }}
                />
              </Popover.Target>
              <Popover.Dropdown p={0}>
                <Box style={{ display: 'flex', border: '1px solid var(--mantine-color-gray-3)' }}>
                  {(() => {
                    // 根据 hoveredPath 或 selectedPath 确定显示的层级
                    const displayPath = hoveredPath.length > 0 ? hoveredPath : selectedPath;
                    
                    // 构建要显示的层级列表
                    const levelsToShow: Array<{ nodes: ChapterTreeNode[]; path: number[] }> = [];
                    
                    // 第一级：目录
                    levelsToShow.push({ nodes: chapterTree, path: [] });
                    
                    // 后续层级：根据 displayPath 展开
                    let currentNodes: ChapterTreeNode[] = chapterTree;
                    let currentPath: number[] = [];
                    
                    for (let i = 0; i < displayPath.length && currentNodes.length > 0; i++) {
                      const nodeId = displayPath[i];
                      const node = currentNodes.find(n => n.id === nodeId);
                      if (node) {
                        currentPath = [...currentPath, nodeId];
                        if (node.children && node.children.length > 0) {
                          levelsToShow.push({ nodes: node.children, path: [...currentPath] });
                          currentNodes = node.children;
                        } else {
                          break;
                        }
                      } else {
                        break;
                      }
                    }
                    
                    return levelsToShow.map((level, index) => (
                      <Box
                        key={index}
                        style={{ 
                          borderRight: index < levelsToShow.length - 1 ? '1px solid var(--mantine-color-gray-3)' : 'none'
                        }}
                      >
                        {renderCascaderMenu(level.nodes, index, level.path)}
                      </Box>
                    ));
                  })()}
                </Box>
              </Popover.Dropdown>
            </Popover>

            {/* 面包屑导航 */}
            {selectedPath.length > 0 && (
              <div>
                <Text size="sm" fw={500} mb="xs">当前位置：</Text>
                <Breadcrumbs>
                  {getBreadcrumbPath().map((item, index) => (
                    <Anchor
                      key={item.id}
                      onClick={() => {
                        // 点击面包屑可以回退到对应层级
                        const newPath = selectedPath.slice(0, index + 1);
                        handleCascaderSelect(newPath);
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      {item.name}
                    </Anchor>
                  ))}
                </Breadcrumbs>
              </div>
            )}

            {/* 新建章节输入框 - 只要选择了目录就显示 */}
            {selectedDirectoryId && (
              <Group gap="xs" align="flex-end">
                <TextInput
                  label="新建章节（可选）"
                  placeholder="输入新章节名称"
                  value={newChapterName}
                  onChange={(e) => setNewChapterName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && newChapterName.trim()) {
                      handleCreateChapter();
                    } else if (e.key === 'Escape') {
                      setNewChapterName('');
                    }
                  }}
                  disabled={isUploading || isCreatingChapter}
                  style={{ flex: 1 }}
                  description={selectedPath.length > 0 
                    ? `将在"${getBreadcrumbPath().map(p => p.name).join(' > ')}"下创建新章节`
                    : '将在当前目录下创建新章节'}
                />
                <Button
                  variant="light"
                  leftSection={<Plus size={16} />}
                  onClick={handleCreateChapter}
                  disabled={isUploading || isCreatingChapter || !newChapterName.trim()}
                  loading={isCreatingChapter}
                >
                  创建
                </Button>
              </Group>
            )}
          </>
        )}

        {/* 新建目录模式 */}
        {directoryOption === 'new' && (
          <TextInput
            label="目录名称"
            placeholder="请输入目录名称"
            value={directoryName}
            onChange={(e) => setDirectoryName(e.target.value)}
            required
            disabled={isUploading}
            description="新目录将使用此名称创建，创建后需要选择或创建章节"
          />
        )}

        {/* 文件标题 */}
        <TextInput
          label={directoryOption === 'new' ? '文件标题（可选）' : '文件标题'}
          placeholder="请输入文件标题"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required={directoryOption !== 'new'}
          disabled={isUploading}
          description={directoryOption === 'new' ? '新建目录模式下文件标题为可选' : undefined}
        />

        {/* 描述 */}
        <Textarea
          label="描述"
          placeholder="请输入描述（可选）"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          disabled={isUploading}
        />

        <div>
          <Text size="sm" fw={500} mb="xs">
            {isEditMode 
              ? '选择文件（可选，不选择则保留原文件）' 
              : directoryOption === 'new' 
                ? '选择文件（可选）' 
                : '选择文件'}
          </Text>
          {file ? (
            <Paper p="md" radius="md" withBorder>
              <Group justify="space-between">
                <Group gap="xs">
                  <FileText size={20} />
                  <div>
                    <Text size="sm" fw={500}>{file.name}</Text>
                    <Text size="xs" c="dimmed">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB
                    </Text>
                  </div>
                </Group>
                {!isUploading && (
                  <Button
                    variant="subtle"
                    color="red"
                    size="xs"
                    onClick={() => setFile(null)}
                  >
                    <X size={16} />
                  </Button>
                )}
              </Group>
            </Paper>
          ) : (
            <FileButton
              onChange={handleFileSelect}
              accept=".pdf,.ppt,.pptx,.doc,.docx"
              disabled={isUploading}
            >
              {(props) => (
                <Button
                  {...props}
                  leftSection={<UploadSimple size={18} />}
                  variant="light"
                  fullWidth
                  disabled={isUploading}
                >
                  选择文件 (PDF, PPT, DOC)
                </Button>
              )}
            </FileButton>
          )}
        </div>

        {isUploading && (
          <div>
            <Text size="sm" c="dimmed" mb="xs">上传中...</Text>
            <Progress value={uploadProgress} animated />
          </div>
        )}

        <Group justify="flex-end" mt="md">
          <Button
            variant="subtle"
            onClick={handleClose}
            disabled={isUploading}
          >
            取消
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={
              (directoryOption !== 'new' && !title) || 
              (directoryOption === 'existing' && selectedPath.length === 0) ||
              (directoryOption === 'new' && !directoryName) ||
              (!isEditMode && !file && directoryOption !== 'new') || 
              isUploading
            }
            loading={isUploading}
          >
            {isEditMode ? '更新' : '上传'}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

