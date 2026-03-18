import { useState } from 'react';
import {
  Paper,
  Group,
  Text,
  Stack,
  ActionIcon,
  Box,
  Collapse,
  Modal,
  Button,
  Switch,
} from '@mantine/core';
import {
  FileText,
  Clock,
  FilePdf,
  FilePpt,
  FileDoc,
  Eye,
  CaretRight,
  CaretDown,
  Folder,
  PencilSimple,
  Trash,
} from '@phosphor-icons/react';
import type { CoursewareDirectory, ChapterFile } from '../types';
import { FilePreviewModal } from '../../../components/FilePreviewModal';
import { deleteCourseware, deleteDirectory } from '../../../api/courseware';
import type { ExamType } from '../../../components/ExamSelectionModal';

interface CoursewareListProps {
  directories: CoursewareDirectory[];
  onEdit?: (file: ChapterFile) => void;
  onDelete?: () => void;
  onToggleExam?: (id: number, type: 'directory' | 'chapter', needExam: boolean) => void;
  onSelectExams?: (id: number, type: 'directory' | 'chapter', examType: ExamType) => void;
  enterpriseId?: number;
}

const getFileTypeIcon = (fileType: ChapterFile['fileType']) => {
  switch (fileType) {
    case 'pdf':
      return <FilePdf size={18} />;
    case 'ppt':
    case 'pptx':
      return <FilePpt size={18} />;
    case 'doc':
    case 'docx':
      return <FileDoc size={18} />;
    default:
      return <FileText size={18} />;
  }
};

// 递归渲染目录组件
function DirectoryItem({
  directory,
  level = 0,
  expandedDirectories,
  onToggleDirectory,
  onPreview,
  onEdit,
  onDeleteClick,
  onDeleteDirectoryClick,
  onToggleExam,
  onSelectExams,
  enterpriseId,
}: {
  directory: CoursewareDirectory;
  level?: number;
  expandedDirectories: Set<string>;
  onToggleDirectory: (dirId: string) => void;
  onPreview: (file: ChapterFile, e: React.MouseEvent) => void;
  onEdit?: (file: ChapterFile) => void;
  onDeleteClick: (file: ChapterFile, e: React.MouseEvent) => void;
  onDeleteDirectoryClick: (directory: CoursewareDirectory, e: React.MouseEvent) => void;
  onToggleExam?: (id: number, type: 'directory' | 'chapter', needExam: boolean) => void;
  onSelectExams?: (id: number, type: 'directory' | 'chapter', examType: ExamType) => void;
  enterpriseId?: number;
}) {
  const isExpanded = expandedDirectories.has(directory.id);
  const hasSubdirectories = directory.subdirectories && directory.subdirectories.length > 0;
  const hasDirectFiles = directory.files && directory.files.length > 0;
  const hasChapters = directory.chapters && directory.chapters.length > 0;
  
  // 计算总文件数（包括子目录中的文件）
  const countFilesRecursive = (dir: CoursewareDirectory): number => {
    let count = (dir.files?.length || 0);
    count += dir.chapters.reduce((sum, ch) => sum + ch.files.length, 0);
    if (dir.subdirectories) {
      count += dir.subdirectories.reduce((sum, subdir) => sum + countFilesRecursive(subdir), 0);
    }
    return count;
  };
  
  const totalFiles = countFilesRecursive(directory);
  const totalSubdirectories = directory.subdirectories?.length || 0;

  return (
    <Paper
      p="lg"
      radius="lg"
      withBorder
      style={{
        transition: 'all 0.2s ease',
        marginLeft: level > 0 ? 'xl' : 0,
        backgroundColor: isExpanded ? '#f8f9fa' : 'white',
        border: isExpanded ? '1px solid #e9ecef' : '1px solid #e9ecef',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = '#f8f9fa';
        e.currentTarget.style.borderColor = '#dee2e6';
        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.08)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = isExpanded ? '#f8f9fa' : 'white';
        e.currentTarget.style.borderColor = '#e9ecef';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* 目录头部 */}
      <Group 
        align="center" 
        gap="md" 
        wrap="nowrap"
      >
        <Group 
          align="center" 
          gap="md" 
          wrap="nowrap"
          style={{ cursor: 'pointer', flex: 1 }}
          onClick={() => onToggleDirectory(directory.id)}
        >
          {/* 展开/折叠图标 */}
          {(hasSubdirectories || hasChapters || hasDirectFiles) && (
            <ActionIcon 
              variant="subtle" 
              size="md"
              style={{
                color: isExpanded ? '#1c7ed6' : '#495057',
              }}
            >
              {isExpanded ? <CaretDown size={18} weight="bold" /> : <CaretRight size={18} weight="bold" />}
            </ActionIcon>
          )}
          {!(hasSubdirectories || hasChapters || hasDirectFiles) && (
            <Box style={{ width: 36 }} />
          )}

          {/* 目录图标 */}
          <Box
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              transition: 'all 0.2s ease',
            }}
          >
            <Folder 
              size={28} 
              weight="duotone" 
              color={isExpanded ? '#4c6ef5' : '#868e96'} 
            />
          </Box>

          {/* Content */}
          <Stack gap={4} style={{ flex: 1, minWidth: 0 }}>
            <Group gap="xs" align="center" wrap="nowrap">
              <Text fw={600} size="lg" c="gray.9" lineClamp={1}>
                {directory.title}
              </Text>
            </Group>
            
            <Group gap="md" wrap="wrap" align="center" justify="space-between">
              <Group gap="md" wrap="nowrap" align="center">
                {directory.chapters.length > 0 && (
                  <Group gap={4}>
                    <Text size="xs" c="dimmed" fw={500}>
                      {directory.chapters.length} 章节
                    </Text>
                  </Group>
                )}
                {totalSubdirectories > 0 && (
                  <Group gap={4}>
                    <Text size="xs" c="dimmed" fw={500}>
                      {totalSubdirectories} 子目录
                    </Text>
                  </Group>
                )}
                {totalFiles > 0 && (
                  <Group gap={4}>
                    <Text size="xs" c="dimmed" fw={500}>
                      {totalFiles} 文件
                    </Text>
                  </Group>
                )}
              </Group>

              {/* 是否需要考试开关 */}
              {onToggleExam && onSelectExams && (
                <Group gap="sm" wrap="nowrap" align="center">
                  <Switch
                    label="是否需要考试"
                    checked={directory.needExam || false}
                    onChange={(e) => {
                      const needExam = e.currentTarget.checked;
                      const dirId = parseInt(directory.id.replace('dir-', ''), 10);
                      if (!isNaN(dirId)) {
                        onToggleExam(dirId, 'directory', needExam);
                        // 如果打开考试开关，自动打开弹框
                        if (needExam) {
                          setTimeout(() => {
                            onSelectExams(dirId, 'directory', directory.examType || 'course');
                          }, 0);
                        }
                      }
                    }}
                    size="sm"
                    onClick={(e) => e.stopPropagation()}
                  />
                  {directory.needExam && directory.selectedExamIds && directory.selectedExamIds.length > 0 && (
                    <Button
                      size="xs"
                      variant="light"
                      onClick={(e) => {
                        e.stopPropagation();
                        const dirId = parseInt(directory.id.replace('dir-', ''), 10);
                        if (!isNaN(dirId)) {
                          onSelectExams(dirId, 'directory', directory.examType || 'course');
                        }
                      }}
                    >
                      已选 ({directory.selectedExamIds.length})
                    </Button>
                  )}
                </Group>
              )}
            </Group>

            <Group gap="md" wrap="nowrap" align="center">
              <Group gap={4}>
                <Clock size={12} weight="duotone" />
                <Text size="xs" c="dimmed">
                  {directory.uploadDate.toLocaleDateString('zh-CN', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </Text>
              </Group>
            </Group>
          </Stack>
        </Group>

        {/* 删除目录按钮 */}
        <ActionIcon 
          variant="subtle" 
          color="red" 
          size="lg"
          onClick={(e) => onDeleteDirectoryClick(directory, e)}
          style={{
            opacity: 0.7,
            transition: 'opacity 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = '1';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = '0.7';
          }}
        >
          <Trash size={18} weight="duotone" />
        </ActionIcon>
      </Group>

      {/* 展开内容 */}
      <Collapse in={isExpanded}>
        <Box mt="md" pt="md" style={{ borderTop: '1px solid #e9ecef' }}>
          <Stack gap="md" pl="xl">
            {/* 目录下的直接文件 */}
            {hasDirectFiles && (
              <Box>
                <Group gap="xs" mb="sm">
                  <Box
                    style={{
                      width: 3,
                      height: 16,
                      borderRadius: 2,
                      background: 'linear-gradient(135deg, #4c6ef5 0%, #364fc7 100%)',
                    }}
                  />
                  <Text fw={600} size="sm" c="gray.8">
                    目录文件
                  </Text>
                  <Text size="xs" c="dimmed" fw={500}>
                    {directory.files!.length} 个文件
                  </Text>
                </Group>
                <Stack gap="xs" pl="md">
                  {directory.files!.map((file) => (
                    <Paper
                      key={file.id}
                      p="sm"
                      radius="md"
                      withBorder
                      style={{
                        transition: 'all 0.2s ease',
                        cursor: 'pointer',
                        backgroundColor: 'white',
                        borderColor: '#e9ecef',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#f8f9fa';
                        e.currentTarget.style.borderColor = '#dee2e6';
                        e.currentTarget.style.boxShadow = '0 1px 4px rgba(0, 0, 0, 0.05)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'white';
                        e.currentTarget.style.borderColor = '#e9ecef';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                    <Group align="center" gap="md" wrap="nowrap">
                      <Box
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {getFileTypeIcon(file.fileType)}
                      </Box>
                      <Stack gap={2} style={{ flex: 1, minWidth: 0 }}>
                        <Text fw={500} size="sm" c="gray.9" lineClamp={1}>
                          {file.title}
                        </Text>
                        <Text size="xs" c="dimmed" lineClamp={1}>
                          {file.fileTitle}
                        </Text>
                      </Stack>
                      <Group gap={4} wrap="nowrap">
                        <ActionIcon
                          variant="light"
                          color="gray"
                          size="md"
                          onClick={(e) => onPreview(file, e)}
                          style={{ opacity: 0.8 }}
                        >
                          <Eye size={16} weight="duotone" />
                        </ActionIcon>
                        
                        <ActionIcon 
                          variant="light" 
                          color="blue" 
                          size="md"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onEdit) {
                              onEdit(file);
                            }
                          }}
                          style={{ opacity: 0.8 }}
                        >
                          <PencilSimple size={16} weight="duotone" />
                        </ActionIcon>
                        <ActionIcon 
                          variant="light" 
                          color="red" 
                          size="md"
                          onClick={(e) => onDeleteClick(file, e)}
                          style={{ opacity: 0.8 }}
                        >
                          <Trash size={16} weight="duotone" />
                        </ActionIcon>
                      </Group>
                    </Group>
                  </Paper>
                ))}
              </Stack>
            </Box>
          )}

            {/* 章节列表 */}
            {hasChapters && directory.chapters.map((chapter) => (
              <Box key={chapter.id}>
                <Group gap="xs" mb="sm" align="center" wrap="wrap" justify="space-between" pl="md">
                  <Group gap="xs" wrap="nowrap" align="center">
                    <Box
                      style={{
                        width: 3,
                        height: 16,
                        borderRadius: 2,
                        background: 'linear-gradient(135deg, #51cf66 0%, #40c057 100%)',
                      }}
                    />
                    <Text fw={600} size="sm" c="gray.8">
                      {chapter.title}
                    </Text>
                    <Text size="xs" c="dimmed" fw={500}>
                      {chapter.files.length} 个文件
                    </Text>
                  </Group>
                  
                  {/* 章节是否需要考试开关 */}
                  {onToggleExam && onSelectExams && (
                    <Group gap="sm" wrap="nowrap" align="center">
                      <Switch
                        label="是否需要考试"
                        checked={chapter.needExam || false}
                        onChange={(e) => {
                          const needExam = e.currentTarget.checked;
                          const chId = parseInt(chapter.id.replace('ch-', ''), 10);
                          if (!isNaN(chId)) {
                            onToggleExam(chId, 'chapter', needExam);
                            // 如果打开考试开关，自动打开弹框
                            if (needExam) {
                              setTimeout(() => {
                                onSelectExams(chId, 'chapter', chapter.examType || 'course');
                              }, 0);
                            }
                          }
                        }}
                        size="sm"
                      />
                      {chapter.needExam && chapter.selectedExamIds && chapter.selectedExamIds.length > 0 && (
                        <Button
                          size="xs"
                          variant="light"
                          onClick={() => {
                            const chId = parseInt(chapter.id.replace('ch-', ''), 10);
                            if (!isNaN(chId)) {
                              onSelectExams(chId, 'chapter', chapter.examType || 'course');
                            }
                          }}
                        >
                          已选 ({chapter.selectedExamIds.length})
                        </Button>
                      )}
                    </Group>
                  )}
                </Group>
                <Stack gap="xs" pl="md">
                  {chapter.files.map((file) => (
                    <Paper
                      key={file.id}
                      p="sm"
                      radius="md"
                      withBorder
                      style={{
                        transition: 'all 0.2s ease',
                        cursor: 'pointer',
                        backgroundColor: 'white',
                        borderColor: '#e9ecef',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#f8f9fa';
                        e.currentTarget.style.borderColor = '#dee2e6';
                        e.currentTarget.style.boxShadow = '0 1px 4px rgba(0, 0, 0, 0.05)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'white';
                        e.currentTarget.style.borderColor = '#e9ecef';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                    <Group align="center" gap="md" wrap="nowrap">
                      <Box
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {getFileTypeIcon(file.fileType)}
                      </Box>
                      <Stack gap={2} style={{ flex: 1, minWidth: 0 }}>
                        <Text fw={500} size="sm" c="gray.9" lineClamp={1}>
                          {file.title}
                        </Text>
                        <Text size="xs" c="dimmed" lineClamp={1}>
                          {file.fileTitle}
                        </Text>
                      </Stack>
                      <Group gap={4} wrap="nowrap">
                        <ActionIcon
                          variant="light"
                          color="gray"
                          size="md"
                          onClick={(e) => onPreview(file, e)}
                          style={{ opacity: 0.8 }}
                        >
                          <Eye size={16} weight="duotone" />
                        </ActionIcon>
                        
                        <ActionIcon 
                          variant="light" 
                          color="blue" 
                          size="md"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onEdit) {
                              onEdit(file);
                            }
                          }}
                          style={{ opacity: 0.8 }}
                        >
                          <PencilSimple size={16} weight="duotone" />
                        </ActionIcon>
                        <ActionIcon 
                          variant="light" 
                          color="red" 
                          size="md"
                          onClick={(e) => onDeleteClick(file, e)}
                          style={{ opacity: 0.8 }}
                        >
                          <Trash size={16} weight="duotone" />
                        </ActionIcon>
                      </Group>
                    </Group>
                  </Paper>
                ))}
              </Stack>
            </Box>
          ))}

            {/* 子目录列表（递归渲染） */}
            {hasSubdirectories && directory.subdirectories!.map((subdirectory) => (
              <DirectoryItem
                key={subdirectory.id}
                directory={subdirectory}
                level={level + 1}
                expandedDirectories={expandedDirectories}
                onToggleDirectory={onToggleDirectory}
                onPreview={onPreview}
                onEdit={onEdit}
                onDeleteClick={onDeleteClick}
                onDeleteDirectoryClick={onDeleteDirectoryClick}
                onToggleExam={onToggleExam}
                onSelectExams={onSelectExams}
                enterpriseId={enterpriseId}
              />
            ))}
          </Stack>
        </Box>
      </Collapse>
    </Paper>
  );
}

export function CoursewareList({ directories, onEdit, onDelete, onToggleExam, onSelectExams, enterpriseId }: CoursewareListProps) {
  const [expandedDirectories, setExpandedDirectories] = useState<Set<string>>(new Set());
  const [previewFile, setPreviewFile] = useState<ChapterFile | null>(null);
  const [previewOpened, setPreviewOpened] = useState(false);
  const [deleteFile, setDeleteFile] = useState<ChapterFile | null>(null);
  const [deleteModalOpened, setDeleteModalOpened] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteDirectoryId, setDeleteDirectoryId] = useState<string | null>(null);
  const [deleteDirectoryModalOpened, setDeleteDirectoryModalOpened] = useState(false);
  const [deletingDirectory, setDeletingDirectory] = useState(false);

  const toggleDirectory = (dirId: string) => {
    setExpandedDirectories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(dirId)) {
        newSet.delete(dirId);
      } else {
        newSet.add(dirId);
      }
      return newSet;
    });
  };

  const handlePreview = (file: ChapterFile, e: React.MouseEvent) => {
    e.stopPropagation();
    setPreviewFile(file);
    setPreviewOpened(true);
  };

  const handleClosePreview = () => {
    setPreviewOpened(false);
    setPreviewFile(null);
  };

  const handleDeleteClick = (file: ChapterFile, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteFile(file);
    setDeleteModalOpened(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteFile) return;

    // 从 file.id 中提取实际的 courseware.id
    // file.id 格式为 "f-{id}"，需要提取出 {id}
    const coursewareId = parseInt(deleteFile.id.replace('f-', ''), 10);
    
    if (isNaN(coursewareId)) {
      console.error('无效的课件ID:', deleteFile.id);
      setDeleteModalOpened(false);
      setDeleteFile(null);
      return;
    }

    setDeleting(true);
    try {
      const response = await deleteCourseware(coursewareId);
      if (response.code === 200) {
        // 删除成功，通知父组件刷新列表
        if (onDelete) {
          onDelete();
        }
        setDeleteModalOpened(false);
        setDeleteFile(null);
      } else {
        console.error('删除失败:', response.message);
        alert('删除失败: ' + (response.message || '未知错误'));
      }
    } catch (error: any) {
      console.error('删除课件失败:', error);
      alert('删除失败: ' + (error.message || '网络错误'));
    } finally {
      setDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setDeleteModalOpened(false);
    setDeleteFile(null);
  };

  const handleDeleteDirectoryClick = (directory: CoursewareDirectory, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteDirectoryId(directory.id);
    setDeleteDirectoryModalOpened(true);
  };

  const handleConfirmDeleteDirectory = async () => {
    if (!deleteDirectoryId) return;

    // 从 directory.id 中提取实际的 directoryId
    // directory.id 格式为 "dir-{id}"，需要提取出 {id}
    const directoryId = parseInt(deleteDirectoryId.replace('dir-', ''), 10);
    
    if (isNaN(directoryId)) {
      console.error('无效的目录ID:', deleteDirectoryId);
      setDeleteDirectoryModalOpened(false);
      setDeleteDirectoryId(null);
      return;
    }

    setDeletingDirectory(true);
    try {
      const response = await deleteDirectory(directoryId);
      if (response.code === 200) {
        // 删除成功，通知父组件刷新列表
        if (onDelete) {
          onDelete();
        }
        setDeleteDirectoryModalOpened(false);
        setDeleteDirectoryId(null);
      } else {
        console.error('删除目录失败:', response.message);
        alert('删除目录失败: ' + (response.message || '未知错误'));
      }
    } catch (error: any) {
      console.error('删除目录失败:', error);
      alert('删除目录失败: ' + (error.message || '网络错误'));
    } finally {
      setDeletingDirectory(false);
    }
  };

  const handleCancelDeleteDirectory = () => {
    setDeleteDirectoryModalOpened(false);
    setDeleteDirectoryId(null);
  };

  return (
    <Stack gap="md" className='w-full'>
      {directories.map((directory) => (
        <DirectoryItem
          key={directory.id}
          directory={directory}
          level={0}
          expandedDirectories={expandedDirectories}
          onToggleDirectory={toggleDirectory}
          onPreview={handlePreview}
          onEdit={onEdit}
          onDeleteClick={handleDeleteClick}
          onDeleteDirectoryClick={handleDeleteDirectoryClick}
          onToggleExam={onToggleExam}
          onSelectExams={onSelectExams}
          enterpriseId={enterpriseId}
        />
      ))}
      
      {/* 文件预览弹框 */}
      <FilePreviewModal
        opened={previewOpened}
        onClose={handleClosePreview}
        filePath={previewFile?.fileUrl || ''}
        fileName={previewFile?.fileTitle || ''}
      />

      {/* 删除文件确认弹框 */}
      <Modal
        opened={deleteModalOpened}
        onClose={handleCancelDelete}
        title="确认删除"
        centered
      >
        <Stack gap="md">
          <Text>
            确定要删除课件 <Text span fw={600}>"{deleteFile?.title}"</Text> 吗？
          </Text>
          <Text size="sm" c="dimmed">
            此操作不可恢复，请谨慎操作。
          </Text>
          <Group justify="flex-end" gap="sm">
            <Button
              variant="subtle"
              onClick={handleCancelDelete}
              disabled={deleting}
            >
              取消
            </Button>
            <Button
              color="red"
              onClick={handleConfirmDelete}
              loading={deleting}
            >
              确定删除
            </Button>
          </Group>
        </Stack>
      </Modal>

      {/* 删除目录确认弹框 */}
      <Modal
        opened={deleteDirectoryModalOpened}
        onClose={handleCancelDeleteDirectory}
        title="确认删除目录"
        centered
      >
        <Stack gap="md">
          <Text>
            确定要删除目录 <Text span fw={600}>"{directories.find(d => d.id === deleteDirectoryId)?.title}"</Text> 吗？
          </Text>
          <Text size="sm" c="dimmed">
            删除目录将同时删除该目录下的所有课件，此操作不可恢复，请谨慎操作。
          </Text>
          <Group justify="flex-end" gap="sm">
            <Button
              variant="subtle"
              onClick={handleCancelDeleteDirectory}
              disabled={deletingDirectory}
            >
              取消
            </Button>
            <Button
              color="red"
              onClick={handleConfirmDeleteDirectory}
              loading={deletingDirectory}
            >
              确定删除
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}

