import { useState, useEffect, useRef } from 'react';
import {
  Modal,
  Stack,
  TextInput,
  Textarea,
  Button,
  FileButton,
  Group,
  Text,
  Loader,
  Radio,
  Popover,
  Box,
  ScrollArea,
  Breadcrumbs,
  Anchor,
  Progress,
  Paper,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { Upload, Check, CaretRight, Plus, X } from '@phosphor-icons/react';
import { uploadFile } from '../../../api/upload';
import { 
  getDirectories, 
  getChaptersByPid, 
  createCourseChapter,
  type CourseChapter 
} from '../../../api/courseChapter';
import { createCourseVideo } from '../../../api/courseVideo';
import type { Chapter } from '../EducationalVideo';

interface AddChapterModalProps {
  opened: boolean;
  onClose: () => void;
  onSubmit: (chapter: Chapter) => void;
  enterpriseId: number; // 企业ID
}

// 章节树节点类型
interface ChapterTreeNode extends CourseChapter {
  children?: ChapterTreeNode[];
}

export function AddChapterModal({ opened, onClose, onSubmit, enterpriseId }: AddChapterModalProps) {
  const [directoryOption, setDirectoryOption] = useState<'existing' | 'new'>('existing');
  const [selectedDirectoryId, setSelectedDirectoryId] = useState<number | null>(null);
  const [directoryName, setDirectoryName] = useState('');
  
  // 级联选择器状态
  const [chapterTree, setChapterTree] = useState<ChapterTreeNode[]>([]);
  const [loadingTree, setLoadingTree] = useState(false);
  const [cascaderOpened, setCascaderOpened] = useState(false);
  const [selectedPath, setSelectedPath] = useState<number[]>([]);
  const [hoveredPath, setHoveredPath] = useState<number[]>([]);
  const [newChapterName, setNewChapterName] = useState('');
  const [isCreatingChapter, setIsCreatingChapter] = useState(false);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Cleanup preview URL
  useEffect(() => {
    return () => {
      if (videoPreview) {
        URL.revokeObjectURL(videoPreview);
      }
    };
  }, [videoPreview]);

  // 递归加载章节树（添加深度限制和访问记录防止循环调用）
  const loadChapterTree = async (
    chapters: CourseChapter[], 
    visited: Set<number> = new Set(),
    maxDepth: number = 10,
    currentDepth: number = 0
  ): Promise<ChapterTreeNode[]> => {
    // 防止无限递归：达到最大深度时停止
    if (currentDepth >= maxDepth) {
      return chapters.map(chapter => ({ ...chapter }));
    }
    
    const tree: ChapterTreeNode[] = [];
    
    for (const chapter of chapters) {
      // 防止循环引用：如果已经访问过该节点，跳过
      if (visited.has(chapter.id)) {
        tree.push({ ...chapter });
        continue;
      }
      
      const node: ChapterTreeNode = { ...chapter };
      
      try {
        // 将当前节点加入访问记录
        const newVisited = new Set(visited);
        newVisited.add(chapter.id);
        
        const childrenResponse = await getChaptersByPid(chapter.id);
        const children = childrenResponse.data || [];
        if (children.length > 0) {
          node.children = await loadChapterTree(children, newVisited, maxDepth, currentDepth + 1);
        }
      } catch (error) {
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
          const response = await getDirectories(enterpriseId);
          const directoriesData = response.data || [];
          
          const tree = await loadChapterTree(directoriesData);
          setChapterTree(tree);
        } catch (error: any) {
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
  }, [opened, directoryOption, enterpriseId]);

  // 重置表单
  useEffect(() => {
    if (opened) {
      setDirectoryOption('existing');
      setSelectedDirectoryId(null);
      setDirectoryName('');
      setSelectedPath([]);
      setNewChapterName('');
      setTitle('');
      setDescription('');
      setDuration('');
      setVideoFile(null);
      if (videoPreview) {
        URL.revokeObjectURL(videoPreview);
      }
      setVideoPreview(null);
      setUploadProgress(0);
    }
  }, [opened]);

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

  // 处理级联选择
  const handleCascaderSelect = (path: number[]) => {
    setSelectedPath(path);
    setSelectedDirectoryId(path[0]);
    setCascaderOpened(false);
  };

  // 获取当前选中节点的父级ID（用于创建新章节）
  const getParentIdForNewChapter = (): number | null => {
    if (selectedPath.length === 0) {
      return selectedDirectoryId;
    }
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
      notifications.show({
        title: '创建失败',
        message: error.message || '创建章节时发生错误，请稍后重试',
        color: 'red',
      });
    } finally {
      setIsCreatingChapter(false);
    }
  };

  // 获取文件类型
  const getFileType = (fileName: string): string => {
    const extension = fileName.split('.').pop()?.toUpperCase() || '';
    return extension || 'MP4';
  };

  // 获取面包屑路径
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

  const handleVideoFileSelect = (file: File | null) => {
    if (!file) return;

    setUploading(true);
    setVideoFile(file);

    if (videoPreview) {
      URL.revokeObjectURL(videoPreview);
    }

    const objectUrl = URL.createObjectURL(file);
    setVideoPreview(objectUrl);

    const video = document.createElement('video');
    video.preload = 'metadata';
    video.src = objectUrl;

    video.onloadedmetadata = () => {
      const durationSeconds = video.duration;
      const hours = Math.floor(durationSeconds / 3600);
      const minutes = Math.floor((durationSeconds % 3600) / 60);
      const seconds = Math.floor(durationSeconds % 60);
      
      let durationStr = '';
      if (hours > 0) {
        durationStr = `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
      } else {
        durationStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;
      }

      setDuration(durationStr);
      setUploading(false);
    };

    video.onerror = () => {
      setUploading(false);
      notifications.show({
        title: '错误',
        message: '无法读取视频文件，请确保文件格式正确',
        color: 'red',
      });
    };
  };

  const handleSubmit = async () => {
    if (directoryOption !== 'new' && !title.trim()) {
      notifications.show({
        title: '验证失败',
        message: '请填写视频名称',
        color: 'red',
      });
      return;
    }

    if (!videoFile) {
      notifications.show({
        title: '验证失败',
        message: '请选择视频文件',
        color: 'red',
      });
      return;
    }

    if (directoryOption === 'existing') {
      if (!selectedDirectoryId) {
        notifications.show({
          title: '验证失败',
          message: '请选择目录',
          color: 'red',
        });
        return;
      }
    } else {
      if (!directoryName.trim()) {
        notifications.show({
          title: '验证失败',
          message: '请输入目录名称',
          color: 'red',
        });
        return;
      }
    }

    setSubmitting(true);
    setUploadProgress(0);

    try {
      let courseChapterId: number;

      // 第一步：确定 courseChapterId
      if (directoryOption === 'new') {
        setUploadProgress(10);
        notifications.show({
          title: '创建目录',
          message: '正在创建目录...',
          color: 'blue',
        });
        
        try {
          const createDirResponse = await createCourseChapter({
            enterpriseId,
            name: directoryName.trim(),
            pid: 0,
            type: 0, // 目录类型
            sortOrder: 0,
          });
          
          if (createDirResponse.code === 200 || createDirResponse.success === true) {
            courseChapterId = createDirResponse.data.id;
            notifications.show({
              title: '目录创建成功',
              message: '目录已创建，正在上传视频...',
              color: 'green',
            });
          } else {
            throw new Error(createDirResponse.message || '创建目录失败');
          }
        } catch (error: any) {
          throw new Error(`创建目录失败: ${error.message}`);
        }
      } else {
        if (selectedPath.length > 0) {
          courseChapterId = selectedPath[selectedPath.length - 1];
        } else {
          courseChapterId = selectedDirectoryId!;
        }
      }

      // 第二步：上传视频文件
      setUploadProgress(30);
      notifications.show({
        title: '开始上传',
        message: '正在上传视频到服务器...',
        color: 'blue',
      });

      const videoUrl = await uploadFile(videoFile);
      setUploadProgress(70);

      // 第三步：创建视频记录
      setUploadProgress(80);
      const videoType = getFileType(videoFile.name);

      const response = await createCourseVideo({
        courseChapterId,
        videoName: title.trim() || videoFile.name.replace(/\.[^/.]+$/, ''),
        videoType,
        videoUrl,
        duration: duration || '0:00',
        fileSize: videoFile.size,
        description: description.trim() || undefined,
      });

      setUploadProgress(100);

      if (response.code === 200 || response.success === true || (response.code !== undefined && response.code < 400)) {
        notifications.show({
          title: '上传成功',
          message: '视频已成功创建',
          color: 'green',
        });

        // 转换为 Chapter 格式
        const chapter: Chapter = {
          id: response.data.id?.toString() || Date.now().toString(),
          title: response.data.videoName,
          duration: response.data.duration || '0:00',
          videoUrl: response.data.videoUrl,
          uploadDate: response.data.createdAt 
            ? new Date(response.data.createdAt).toISOString().split('T')[0]
            : new Date().toISOString().split('T')[0],
          description: response.data.description || undefined,
        };

        onSubmit(chapter);
        handleClose();
      } else {
        throw new Error(response.message || '创建视频失败');
      }
    } catch (error: any) {
      notifications.show({
        title: '创建失败',
        message: error.message || '创建视频时发生错误，请稍后重试',
        color: 'red',
      });
    } finally {
      setSubmitting(false);
      setUploadProgress(0);
    }
  };

  const handleClose = () => {
    if (!submitting) {
      if (videoPreview) {
        URL.revokeObjectURL(videoPreview);
      }
      setDirectoryOption('existing');
      setSelectedDirectoryId(null);
      setDirectoryName('');
      setSelectedPath([]);
      setNewChapterName('');
      setTitle('');
      setDescription('');
      setDuration('');
      setVideoFile(null);
      setVideoPreview(null);
      setUploading(false);
      setSubmitting(false);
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
                  // 允许选择任何一级目录，不仅仅是最后一级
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
      title="上传视频"
      size="md"
      centered
      closeOnClickOutside={!submitting}
      closeOnEscape={!submitting}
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
            disabled={submitting}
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
                  disabled={submitting || loadingTree}
                  rightSection={loadingTree ? <Loader size="xs" /> : undefined}
                  onClick={() => !submitting && !loadingTree && setCascaderOpened(true)}
                  style={{ cursor: 'pointer' }}
                />
              </Popover.Target>
              <Popover.Dropdown p={0}>
                <Box style={{ display: 'flex', border: '1px solid var(--mantine-color-gray-3)' }}>
                  {(() => {
                    const displayPath = hoveredPath.length > 0 ? hoveredPath : selectedPath;
                    const levelsToShow: Array<{ nodes: ChapterTreeNode[]; path: number[] }> = [];
                    levelsToShow.push({ nodes: chapterTree, path: [] });
                    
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

            {/* 新建章节输入框 */}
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
                  disabled={submitting || isCreatingChapter}
                  style={{ flex: 1 }}
                  description={selectedPath.length > 0 
                    ? `将在"${getBreadcrumbPath().map(p => p.name).join(' > ')}"下创建新章节`
                    : '将在当前目录下创建新章节'}
                />
                <Button
                  variant="light"
                  leftSection={<Plus size={16} />}
                  onClick={handleCreateChapter}
                  disabled={submitting || isCreatingChapter || !newChapterName.trim()}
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
            disabled={submitting}
            description="新目录将使用此名称创建"
          />
        )}

        {/* 视频名称 */}
        <TextInput
          label={directoryOption === 'new' ? '视频名称（可选）' : '视频名称'}
          placeholder="请输入视频名称"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required={directoryOption !== 'new'}
          disabled={submitting}
          description={directoryOption === 'new' ? '新建目录模式下视频名称为可选' : undefined}
        />

        {/* 描述 */}
        <Textarea
          label="描述"
          placeholder="请输入描述（可选）"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          disabled={submitting}
        />

        {/* 视频文件选择 */}
        <div>
          <Text size="sm" fw={500} mb="xs">
            选择视频文件
          </Text>
          {videoFile ? (
            <Paper p="md" radius="md" withBorder>
              <Group justify="space-between">
                <Group gap="xs">
                  <Text size="sm" fw={500}>{videoFile.name}</Text>
                  <Text size="xs" c="dimmed">
                    {(videoFile.size / (1024 * 1024)).toFixed(2)} MB
                  </Text>
                  {duration && (
                    <Text size="xs" c="dimmed">
                      时长: {duration}
                    </Text>
                  )}
                </Group>
                {!submitting && (
                  <Button
                    variant="subtle"
                    color="red"
                    size="xs"
                    onClick={() => {
                      setVideoFile(null);
                      if (videoPreview) {
                        URL.revokeObjectURL(videoPreview);
                      }
                      setVideoPreview(null);
                      setDuration('');
                    }}
                  >
                    <X size={16} />
                  </Button>
                )}
              </Group>
            </Paper>
          ) : (
            <FileButton
              onChange={handleVideoFileSelect}
              accept="video/*"
              disabled={submitting}
            >
              {(props) => (
                <Button
                  {...props}
                  leftSection={uploading ? <Loader size={16} /> : <Upload size={18} />}
                  variant="light"
                  fullWidth
                  disabled={submitting || uploading}
                >
                  {uploading ? '正在读取视频...' : '选择视频文件'}
                </Button>
              )}
            </FileButton>
          )}
        </div>

        {/* 视频预览 */}
        {videoPreview && (
          <div>
            <Text size="sm" fw={500} mb="xs">视频预览</Text>
            <video
              ref={videoRef}
              src={videoPreview}
              controls
              style={{ width: '100%', maxHeight: '200px', borderRadius: '8px' }}
            />
          </div>
        )}

        {/* 上传进度 */}
        {submitting && (
          <div>
            <Text size="sm" c="dimmed" mb="xs">上传中...</Text>
            <Progress value={uploadProgress} animated />
          </div>
        )}

        <Group justify="flex-end" mt="md">
          <Button
            variant="subtle"
            onClick={handleClose}
            disabled={submitting}
          >
            取消
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={
              (directoryOption !== 'new' && !title.trim()) || 
              (directoryOption === 'existing' && !selectedDirectoryId) ||
              (directoryOption === 'new' && !directoryName.trim()) ||
              !videoFile || 
              submitting
            }
            loading={submitting}
          >
            上传
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
