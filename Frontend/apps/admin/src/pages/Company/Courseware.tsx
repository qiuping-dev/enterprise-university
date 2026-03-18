import { useState, useEffect, useCallback, useRef } from 'react';
import {
  MagnifyingGlass,
  Eye,
  FileText,
  Video,
  Image as ImageIcon,
  File,
  Folder,
  CaretRight,
  CaretDown,
  Clock,
} from '@phosphor-icons/react';
import {
  Container,
  Paper,
  TextInput,
  Group,
  Text,
  Stack,
  Grid,
  Box,
  ScrollArea,
  ActionIcon,
  Title,
  Center,
  Alert,
  Loader,
  Collapse,
  Switch,
  Button,
} from '@mantine/core';
import { getApplicationList } from '../../api/application';
import { getDirectories, getChaptersByPid, type CourseChapter, updateExamConfig } from '../../api/courseChapter';
import { getCoursewareFilesByChapterId, type CoursewareFile } from '../../api/coursewareFile';
import type { ApplicationRaw } from '../../api/types';
import { FilePreviewModal } from '../../components/FilePreviewModal';
import { ExamSelectionModal, type ExamType } from '../../components/ExamSelectionModal';

// 数据类型定义
interface ChapterFile {
  id: number;
  title: string;
  fileName: string;
  fileType: string;
  fileUrl: string;
  uploadDate: string;
  description?: string;
}

interface Chapter {
  id: number;
  title: string;
  files: ChapterFile[];
  uploadDate: string;
  needExam?: boolean;
  examType?: ExamType;
  selectedExamIds?: number[];
}

interface CourseDirectory {
  id: number;
  name: string;
  chapters: Chapter[];
  subdirectories?: CourseDirectory[];
  files?: ChapterFile[];
  uploadDate: string;
  needExam?: boolean;
  examType?: ExamType;
  selectedExamIds?: number[];
}

interface Company {
  id: number;
  enterpriseId: number;
  name: string;
  universityName?: string;
  directoryCount: number;
  directories: CourseDirectory[];
}

// 将 CoursewareFile 转换为 ChapterFile
const coursewareFileToChapterFile = (file: CoursewareFile): ChapterFile => {
  return {
    id: file.id,
    title: file.fileName,
    fileName: file.fileName,
    fileType: file.fileType.toLowerCase(),
    fileUrl: file.fileUrl,
    uploadDate: file.createdAt ? new Date(file.createdAt).toISOString().split('T')[0] : '',
    description: file.description || undefined,
  };
};

// 递归转换单个目录（支持嵌套结构）
async function transformDirectoryRecursive(
  directory: CourseChapter
): Promise<CourseDirectory> {
  // 获取该目录下的所有子项（pid=directory.id）
  const childrenResponse = await getChaptersByPid(directory.id);
  const children: CourseChapter[] = childrenResponse.data || [];

  // 获取该目录下的直接文件
  const directFilesResponse = await getCoursewareFilesByChapterId(directory.id);
  const directFiles: CoursewareFile[] = directFilesResponse.data || [];

  // 转换直接文件格式
  const directoryFiles: ChapterFile[] = directFiles.map(coursewareFileToChapterFile);

  // 分离章节和子目录
  const chapters: Chapter[] = [];
  const subdirectories: CourseDirectory[] = [];

  for (const child of children) {
    // 检查是否有子项（子目录或子章节）
    const grandChildrenResponse = await getChaptersByPid(child.id);
    const grandChildren: CourseChapter[] = grandChildrenResponse.data || [];
    
    // 检查是否有文件
    const childFilesResponse = await getCoursewareFilesByChapterId(child.id);
    const childFiles: CoursewareFile[] = childFilesResponse.data || [];

    // 如果有子项或文件，则作为子目录处理；否则作为章节处理
    if (grandChildren.length > 0 || childFiles.length > 0) {
      // 递归处理子目录（child 已经包含了 requireExam 和 examId 字段）
      const subdirectory = await transformDirectoryRecursive(child);
      subdirectories.push(subdirectory);
    } else {
      // 作为章节处理（虽然可能没有文件，但保持兼容性）
      const chapterFiles: ChapterFile[] = childFiles.map(coursewareFileToChapterFile);

      const chapterUploadDate = chapterFiles.length > 0
        ? chapterFiles.reduce((earliest, file) => {
            return !earliest || file.uploadDate < earliest ? file.uploadDate : earliest;
          }, null as string | null) || directory.createdAt
        : directory.createdAt;

      // 从后端数据中读取考试配置
      const needExam = child.requireExam === 1;
      const selectedExamIds = child.examId ? [child.examId] : [];
      
      chapters.push({
        id: child.id,
        title: child.name,
        uploadDate: chapterUploadDate,
        files: chapterFiles,
        needExam,
        examType: 'course', // 默认类型，实际应该根据 examId 关联的试卷类型判断
        selectedExamIds,
      });
    }
  }

  // 计算目录的上传时间（取最早的文件或子项时间）
  let directoryUploadDate = directory.createdAt;
  const allDates: string[] = [];

  // 添加直接文件的时间
  directoryFiles.forEach(file => allDates.push(file.uploadDate));

  // 添加章节的时间
  chapters.forEach(chapter => {
    allDates.push(chapter.uploadDate);
    chapter.files.forEach(file => allDates.push(file.uploadDate));
  });

  // 添加子目录的时间
  subdirectories.forEach(subdir => allDates.push(subdir.uploadDate));

  if (allDates.length > 0) {
    const earliestDate = allDates.reduce((earliest, date) => {
      return !earliest || date < earliest ? date : earliest;
    }, null as string | null);
    if (earliestDate) {
      directoryUploadDate = earliestDate;
    }
  }

  // 从后端数据中读取考试配置
  const needExam = directory.requireExam === 1;
  const selectedExamIds = directory.examId ? [directory.examId] : [];
  
  return {
    id: directory.id,
    name: directory.name,
    chapters: chapters,
    subdirectories: subdirectories.length > 0 ? subdirectories : undefined,
    files: directoryFiles.length > 0 ? directoryFiles : undefined,
    uploadDate: directoryUploadDate,
    needExam,
    examType: 'course', // 默认类型，实际应该根据 examId 关联的试卷类型判断
    selectedExamIds,
  };
}

// 获取文件类型图标（简洁小图标）
const getFileTypeIcon = (fileType: string) => {
  const lowerType = fileType.toLowerCase();
  if (lowerType.includes('pdf')) {
    return <FileText size={16} weight="duotone" />;
  }
  if (lowerType.includes('ppt') || lowerType.includes('pptx')) {
    return <File size={16} weight="duotone" />;
  }
  if (lowerType.includes('video') || lowerType.includes('mp4') || lowerType.includes('avi')) {
    return <Video size={16} weight="duotone" />;
  }
  if (lowerType.includes('image') || lowerType.includes('jpg') || lowerType.includes('png')) {
    return <ImageIcon size={16} weight="duotone" />;
  }
  return <File size={16} weight="duotone" />;
};

// 递归计算总文件数（包括子目录中的文件）
const countFilesRecursive = (dir: CourseDirectory): number => {
  let count = (dir.files?.length || 0);
  count += dir.chapters.reduce((sum, ch) => sum + ch.files.length, 0);
  if (dir.subdirectories) {
    count += dir.subdirectories.reduce((sum, subdir) => sum + countFilesRecursive(subdir), 0);
  }
  return count;
};

// 递归渲染目录组件
function DirectoryItem({
  directory,
  level = 0,
  expandedDirectories,
  onToggleDirectory,
  onPreview,
  onToggleExam,
  onSelectExams,
}: {
  directory: CourseDirectory;
  level?: number;
  expandedDirectories: Set<number>;
  onToggleDirectory: (dirId: number) => void;
  onPreview: (file: ChapterFile) => void;
  onToggleExam: (id: number, type: 'directory' | 'chapter', needExam: boolean) => void;
  onSelectExams: (id: number, type: 'directory' | 'chapter', examType: ExamType) => void;
}) {
  const isExpanded = expandedDirectories.has(directory.id);
  const hasSubdirectories = directory.subdirectories && directory.subdirectories.length > 0;
  const hasDirectFiles = directory.files && directory.files.length > 0;
  const hasChapters = directory.chapters && directory.chapters.length > 0;
  
  // 计算总文件数（包括子目录中的文件）
  const totalFiles = countFilesRecursive(directory);
  const totalSubdirectories = directory.subdirectories?.length || 0;

  return (
    <Paper
      p="md"
      radius="md"
      withBorder
      style={{
        transition: 'all 0.2s ease',
        marginLeft: level > 0 ? 'xl' : 0,
        backgroundColor: isExpanded ? '#f8f9fa' : 'white',
        border: '1px solid #e9ecef',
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
              size="sm"
              style={{
                color: isExpanded ? '#1c7ed6' : '#495057',
              }}
            >
              {isExpanded ? <CaretDown size={16} weight="bold" /> : <CaretRight size={16} weight="bold" />}
            </ActionIcon>
          )}
          {!(hasSubdirectories || hasChapters || hasDirectFiles) && (
            <Box style={{ width: 28 }} />
          )}

          {/* 目录图标 */}
          <Box
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Folder 
              size={20} 
              weight="duotone" 
              color={isExpanded ? '#4c6ef5' : '#868e96'} 
            />
          </Box>

          {/* 目录内容 */}
          <Stack gap={4} style={{ flex: 1, minWidth: 0 }}>
            <Group gap="xs" align="center" wrap="nowrap">
              <Text fw={600} size="sm" c="gray.9" lineClamp={1}>
                {directory.name}
              </Text>
            </Group>
            
            {/* 目录信息和考试设置在同一水平线 */}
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
                <Group gap={4}>
                  <Clock size={12} weight="duotone" />
                  <Text size="xs" c="dimmed">
                    {new Date(directory.uploadDate).toLocaleDateString('zh-CN', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </Text>
                </Group>
              </Group>

              {/* 是否需要考试开关 */}
              <Group gap="sm" wrap="nowrap" align="center">
                <Switch
                  label="是否需要考试"
                  checked={directory.needExam || false}
                  onChange={(e) => {
                    const needExam = e.currentTarget.checked;
                    onToggleExam(directory.id, 'directory', needExam);
                    // 如果打开考试开关，自动打开弹框
                    if (needExam) {
                      setTimeout(() => {
                        onSelectExams(directory.id, 'directory', directory.examType || 'course');
                      }, 0);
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
                      onSelectExams(directory.id, 'directory', directory.examType || 'course');
                    }}
                  >
                    已选 ({directory.selectedExamIds.length})
                  </Button>
                )}
              </Group>
            </Group>
          </Stack>
        </Group>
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
                            {file.fileName}
                          </Text>
                        </Stack>
                        <Group gap={4} wrap="nowrap">
                          <ActionIcon
                            variant="light"
                            color="gray"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              onPreview(file);
                            }}
                            style={{ opacity: 0.8 }}
                          >
                            <Eye size={14} weight="duotone" />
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
                {/* 章节信息和考试设置在同一水平线 */}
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
                  <Group gap="sm" wrap="nowrap" align="center">
                    <Switch
                      label="是否需要考试"
                      checked={chapter.needExam || false}
                      onChange={(e) => {
                        const needExam = e.currentTarget.checked;
                        onToggleExam(chapter.id, 'chapter', needExam);
                        // 如果打开考试开关，自动打开弹框
                        if (needExam) {
                          setTimeout(() => {
                            onSelectExams(chapter.id, 'chapter', chapter.examType || 'course');
                          }, 0);
                        }
                      }}
                      size="sm"
                    />
                    {chapter.needExam && chapter.selectedExamIds && chapter.selectedExamIds.length > 0 && (
                      <Button
                        size="xs"
                        variant="light"
                        onClick={() => onSelectExams(chapter.id, 'chapter', chapter.examType || 'course')}
                      >
                        已选 ({chapter.selectedExamIds.length})
                      </Button>
                    )}
                  </Group>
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
                            {file.fileName}
                          </Text>
                        </Stack>
                        <Group gap={4} wrap="nowrap">
                          <ActionIcon
                            variant="light"
                            color="gray"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              onPreview(file);
                            }}
                            style={{ opacity: 0.8 }}
                          >
                            <Eye size={14} weight="duotone" />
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
                onToggleExam={onToggleExam}
                onSelectExams={onSelectExams}
              />
            ))}
          </Stack>
        </Box>
      </Collapse>
    </Paper>
  );
}

export default function Courseware() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [companySearchTerm, setCompanySearchTerm] = useState('');
  const [previewFile, setPreviewFile] = useState<ChapterFile | null>(null);
  const [expandedDirectories, setExpandedDirectories] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadingDirectories, setLoadingDirectories] = useState(false);
  const loadingRef = useRef(false);
  const loadedEnterprisesRef = useRef<Set<number>>(new Set());
  
  // 试卷选择相关状态
  const [examModalOpened, setExamModalOpened] = useState(false);
  const [examModalTarget, setExamModalTarget] = useState<{
    id: number;
    type: 'directory' | 'chapter';
    examType: ExamType;
  } | null>(null);

  // 获取企业列表
  const fetchCompanies = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      // 获取所有已通过的企业申请（status=1）
      const response = await getApplicationList({ status: 1, pageSize: 1000 });
      let applications: ApplicationRaw[] = [];
      if (response.data) {
        if (Array.isArray(response.data)) {
          applications = response.data;
        } else if ('list' in response.data) {
          applications = response.data.list;
        }
      }
      if (applications.length > 0) {
        const approvedApplications = applications.filter((app: ApplicationRaw) => {
          return app.status === 1 && (app as any).enterpriseId;
        });
        const companiesData: Company[] = approvedApplications.map((app: ApplicationRaw) => ({
          id: app.id,
          enterpriseId: (app as any).enterpriseId as number,
          name: app.companyName,
          universityName: app.universityName,
          directoryCount: 0,
          directories: [],
        }));
        setCompanies(companiesData);
        if (companiesData.length > 0 && !selectedCompany) {
          setSelectedCompany(companiesData[0]);
        }
      }
    } catch (err: any) {
      setError(err.message || '获取企业列表失败');
    } finally {
      setLoading(false);
    }
  }, []);

  // 获取目录和课件数据
  const fetchDirectoriesAndCoursewares = useCallback(async (enterpriseId: number) => {
    // 防止重复请求
    if (loadingRef.current) {
      return;
    }
    
    try {
      loadingRef.current = true;
      setLoadingDirectories(true);
      setError(null);
      
      // 获取目录列表（type=0的课程章节）
      const directoriesResponse = await getDirectories(enterpriseId);
      const directories: CourseChapter[] = directoriesResponse.data || [];
      
      // 递归获取每个目录的所有子目录、章节和文件
      const directoriesWithChapters: CourseDirectory[] = await Promise.all(
        directories.map(dir => transformDirectoryRecursive(dir))
      );
      
      // 更新选中企业的目录数据（只更新 companies 数组，不更新 selectedCompany 对象引用）
      setCompanies(prev => prev.map(company => {
        if (company.enterpriseId === enterpriseId) {
          return {
            ...company,
            directoryCount: directories.length,
            directories: directoriesWithChapters,
          };
        }
        return company;
      }));
      
      // 更新选中的企业（使用函数式更新，确保即使没有目录也能正确更新）
      setSelectedCompany(prev => {
        if (prev && prev.enterpriseId === enterpriseId) {
          return {
            ...prev,
            directoryCount: directories.length,
            directories: directoriesWithChapters,
          };
        }
        return prev;
      });
      
      // 标记该企业已加载过数据
      loadedEnterprisesRef.current.add(enterpriseId);
    } catch (err: any) {
      // 即使出错，也要确保选中状态保持，并设置空数组
      setSelectedCompany(prev => {
        if (prev && prev.enterpriseId === enterpriseId) {
          return {
            ...prev,
            directoryCount: 0,
            directories: [],
          };
        }
        return prev;
      });
      // 即使出错也标记为已加载，避免重复请求
      loadedEnterprisesRef.current.add(enterpriseId);
      setError(err.message || '获取目录和课件失败');
    } finally {
      setLoadingDirectories(false);
      loadingRef.current = false;
    }
  }, []);

  // 递归过滤目录（支持嵌套结构，搜索目录名称、章节名称和文件名）
  const filterDirectoryRecursive = (
    directory: CourseDirectory,
    queryLower: string
  ): CourseDirectory | null => {
    // 先递归过滤子目录（先处理子目录，以便判断是否应该保留父目录）
    const filteredSubdirectories = directory.subdirectories
      ?.map(subdir => filterDirectoryRecursive(subdir, queryLower))
      .filter((subdir): subdir is CourseDirectory => subdir !== null) || [];

    // 过滤直接文件
    const filteredDirectFiles = directory.files?.filter(file =>
      file.title.toLowerCase().includes(queryLower) ||
      file.fileName.toLowerCase().includes(queryLower)
    ) || [];

    // 过滤章节（检查章节名称是否匹配）
    const filteredChapters: Chapter[] = directory.chapters
      .map(chapter => {
        // 检查章节名称是否匹配
        const chapterMatches = chapter.title.toLowerCase().includes(queryLower);
        
        // 过滤章节下的文件
        const filteredFiles = chapter.files.filter(file =>
          file.title.toLowerCase().includes(queryLower) ||
          file.fileName.toLowerCase().includes(queryLower)
        );

        // 如果章节名称匹配或文件匹配，则保留该章节
        if (chapterMatches || filteredFiles.length > 0) {
          return {
            ...chapter,
            files: filteredFiles.length > 0 ? filteredFiles : chapter.files,
          };
        }
        return null;
      })
      .filter((chapter): chapter is Chapter => chapter !== null);

    // 检查目录本身是否匹配（名称匹配）
    const directoryMatches = directory.name.toLowerCase().includes(queryLower);

    // 判断是否应该保留此目录：
    // 1. 目录名称匹配
    // 2. 有匹配的直接文件
    // 3. 有匹配的章节
    // 4. 有匹配的子目录（即使目录本身不匹配，只要子目录匹配，也要保留父目录）
    const shouldKeep = directoryMatches ||
      filteredDirectFiles.length > 0 ||
      filteredChapters.length > 0 ||
      filteredSubdirectories.length > 0;

    if (!shouldKeep) {
      return null;
    }

    // 返回过滤后的目录
    // 如果目录本身匹配，显示所有内容；否则只显示匹配的内容
    return {
      ...directory,
      // 文件：如果有匹配的文件，显示匹配的；如果目录匹配，显示所有；否则不显示
      files: filteredDirectFiles.length > 0 
        ? filteredDirectFiles 
        : (directoryMatches ? directory.files : undefined),
      // 章节：如果有匹配的章节，显示匹配的；如果目录匹配，显示所有；否则不显示
      chapters: filteredChapters.length > 0 
        ? filteredChapters 
        : (directoryMatches ? directory.chapters : []),
      // 子目录：如果有匹配的子目录，显示匹配的；如果目录匹配，显示所有；否则不显示
      subdirectories: filteredSubdirectories.length > 0 
        ? filteredSubdirectories 
        : (directoryMatches ? directory.subdirectories : undefined),
    };
  };

  // 搜索课件（优先使用已加载数据，避免重复API调用）
  const handleSearch = useCallback(async (enterpriseId: number, keyword: string) => {
    if (!keyword.trim()) {
      // 如果搜索关键词为空，恢复显示所有已加载的数据
      // 优先使用 selectedCompany 的数据，如果没有则从 companies 中查找
      setSelectedCompany(prev => {
        if (prev && prev.enterpriseId === enterpriseId) {
          // 尝试从 companies 中获取完整数据
          const company = companies.find(c => c.enterpriseId === enterpriseId);
          if (company && company.directories.length > 0) {
            return {
              ...prev,
              directoryCount: company.directories.length,
              directories: company.directories,
            };
          }
          // 如果 companies 中没有数据，保持当前数据
          return prev;
        }
        return prev;
      });
      return;
    }
    
    try {
      setLoadingDirectories(true);
      setError(null);
      
      // 优先使用已加载的数据，如果没有则先加载数据
      let allDirectories: CourseDirectory[] = [];
      
      // 首先尝试从 companies 中获取（这是最可靠的数据源）
      const company = companies.find(c => c.enterpriseId === enterpriseId);
      if (company && company.directories && company.directories.length > 0) {
        allDirectories = company.directories;
      } 
      // 其次尝试使用 selectedCompany 的数据
      else if (selectedCompany && selectedCompany.enterpriseId === enterpriseId && 
               selectedCompany.directories && selectedCompany.directories.length > 0) {
        allDirectories = selectedCompany.directories;
      } 
      // 最后才加载数据
      else {
        // 如果数据还没有加载，先加载数据
        const directoriesResponse = await getDirectories(enterpriseId);
        const directories: CourseChapter[] = directoriesResponse.data || [];
        
        // 递归获取所有目录数据
        allDirectories = await Promise.all(
          directories.map(dir => transformDirectoryRecursive(dir))
        );
        
        // 更新companies数组，缓存数据
        setCompanies(prev => prev.map(c => {
          if (c.enterpriseId === enterpriseId) {
            return {
              ...c,
              directoryCount: directories.length,
              directories: allDirectories,
            };
          }
          return c;
        }));
      }
      
      // 如果还是没有数据，说明确实没有目录
      if (allDirectories.length === 0) {
        setSelectedCompany(prev => {
          if (prev && prev.enterpriseId === enterpriseId) {
            return {
              ...prev,
              directoryCount: 0,
              directories: [],
            };
          }
          return prev;
        });
        return;
      }
      
      // 主要使用前端过滤，不依赖后端搜索（避免额外API调用）
      // 前端过滤已经能够搜索目录名称、章节名称和文件名
      const queryLower = keyword.trim().toLowerCase();
      
      const filteredDirectories = allDirectories
        .map(directory => filterDirectoryRecursive(directory, queryLower))
        .filter((directory): directory is CourseDirectory => directory !== null);
      
      // 更新选中企业的目录数据
      setSelectedCompany(prev => {
        if (prev && prev.enterpriseId === enterpriseId) {
          return {
            ...prev,
            directoryCount: filteredDirectories.length,
            directories: filteredDirectories,
          };
        }
        return prev;
      });
    } catch (err: any) {
      setError(err.message || '搜索课件失败');
    } finally {
      setLoadingDirectories(false);
    }
  }, [selectedCompany, companies, fetchDirectoriesAndCoursewares]);

  // 根据企业名称搜索课件
  const handleSearchByEnterpriseName = useCallback(async (enterpriseName: string) => {
    if (!enterpriseName.trim()) {
      // 如果搜索关键词为空，恢复显示所有企业
      return;
    }
    
    try {
      setLoadingDirectories(true);
      setError(null);
      
      // 在企业列表中查找匹配的企业
      const matchedCompanies = companies.filter(c => 
        c.name.toLowerCase().includes(enterpriseName.toLowerCase().trim())
      );
      
      if (matchedCompanies.length > 0) {
        // 如果找到匹配的企业，使用第一个企业的数据
        const matchedCompany = matchedCompanies[0];
        await fetchDirectoriesAndCoursewares(matchedCompany.enterpriseId);
        setSelectedCompany(matchedCompany);
      } else {
        // 没有找到匹配的企业
        setSelectedCompany(null);
      }
    } catch (err: any) {
      setError(err.message || '根据企业名称搜索课件失败');
    } finally {
      setLoadingDirectories(false);
    }
  }, [companies, fetchDirectoriesAndCoursewares]);

  // 初始加载企业列表
  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  // 当选中企业的 enterpriseId 改变时，加载目录和课件
  const currentEnterpriseId = selectedCompany?.enterpriseId;
  useEffect(() => {
    if (currentEnterpriseId && !searchTerm.trim() && !companySearchTerm.trim()) {
      // 只有当没有搜索关键词时才自动加载，避免与搜索功能冲突
      // 检查该企业是否已经加载过数据
      if (!loadedEnterprisesRef.current.has(currentEnterpriseId)) {
        fetchDirectoriesAndCoursewares(currentEnterpriseId);
      }
    }
  }, [currentEnterpriseId, searchTerm, companySearchTerm, fetchDirectoriesAndCoursewares]);

  // 搜索功能（防抖处理，避免频繁调用）
  useEffect(() => {
    if (!selectedCompany) return;
    
    const enterpriseId = selectedCompany.enterpriseId;
    
    // 如果数据正在加载，等待加载完成后再搜索
    if (loadingDirectories) {
      return;
    }
    
    // 防抖处理：500ms 后才执行搜索
    const timeoutId = setTimeout(() => {
      handleSearch(enterpriseId, searchTerm);
    }, 500);
    
    return () => clearTimeout(timeoutId);
  }, [searchTerm, selectedCompany?.enterpriseId, loadingDirectories, handleSearch]);

  // 根据企业名称搜索课件（当企业搜索框有输入时触发）
  useEffect(() => {
    if (companySearchTerm.trim()) {
      const timeoutId = setTimeout(() => {
        handleSearchByEnterpriseName(companySearchTerm);
      }, 500);
      return () => clearTimeout(timeoutId);
    }
    // 移除清空搜索框时自动切换企业的逻辑，让用户手动选择
  }, [companySearchTerm, handleSearchByEnterpriseName]);

  const toggleDirectory = (directoryId: number) => {
    setExpandedDirectories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(directoryId)) {
        newSet.delete(directoryId);
      } else {
        newSet.add(directoryId);
      }
      return newSet;
    });
  };

  const handlePreview = (file: ChapterFile) => {
    setPreviewFile(file);
  };

  const handleClosePreview = () => {
    setPreviewFile(null);
  };

  // 递归更新目录或章节的考试状态
  const updateDirectoryOrChapterExam = useCallback((
    directories: CourseDirectory[],
    id: number,
    type: 'directory' | 'chapter',
    updates: Partial<Pick<CourseDirectory, 'needExam' | 'examType' | 'selectedExamIds'>>
  ): CourseDirectory[] => {
    return directories.map(dir => {
      if (type === 'directory' && dir.id === id) {
        return { ...dir, ...updates };
      }
      
      // 更新章节
      const updatedChapters = dir.chapters.map(ch => {
        if (type === 'chapter' && ch.id === id) {
          return { ...ch, ...updates };
        }
        return ch;
      });
      
      // 递归更新子目录
      const updatedSubdirectories = dir.subdirectories
        ? updateDirectoryOrChapterExam(dir.subdirectories, id, type, updates)
        : undefined;
      
      return {
        ...dir,
        chapters: updatedChapters,
        subdirectories: updatedSubdirectories,
      };
    });
  }, []);

  // 切换考试开关
  const handleToggleExam = useCallback(async (id: number, type: 'directory' | 'chapter', needExam: boolean) => {
    if (!selectedCompany) return;
    
    try {
      // 调用后端接口更新考试配置
      if (needExam) {
        // 打开考试开关：设置 requireExam = 1，examId = null（等待用户选择试卷）
        await updateExamConfig(id, {
          requireExam: 1,
          examId: null, // 打开开关时，examId 为 null，等待用户选择
        });
      } else {
        // 关闭考试开关：设置 requireExam = 0，examId = null（清空）
        await updateExamConfig(id, {
          requireExam: 0,
          examId: null, // 关闭时清空 examId
        });
      }
      
      // 更新前端状态
      const updates: Partial<Pick<CourseDirectory, 'needExam' | 'examType' | 'selectedExamIds'>> = {
        needExam,
        ...(needExam ? {} : { selectedExamIds: [], examType: 'course' }),
      };
      
      const updatedDirectories = updateDirectoryOrChapterExam(
        selectedCompany.directories,
        id,
        type,
        updates
      );
      
      setSelectedCompany(prev => prev ? { ...prev, directories: updatedDirectories } : null);
      
      // 同时更新 companies 数组
      setCompanies(prev => prev.map(company => {
        if (company.enterpriseId === selectedCompany.enterpriseId) {
          return {
            ...company,
            directories: updateDirectoryOrChapterExam(company.directories, id, type, updates),
          };
        }
        return company;
      }));
    } catch (error: any) {
      alert(error.message || '更新考试配置失败，请重试');
    }
  }, [selectedCompany, updateDirectoryOrChapterExam]);


  // 打开试卷选择模态框
  const handleSelectExams = useCallback((id: number, type: 'directory' | 'chapter', examType: ExamType) => {
    setExamModalTarget({ id, type, examType });
    setExamModalOpened(true);
  }, []);

  // 确认选择试卷
  const handleConfirmExamSelection = useCallback(async (examType: ExamType, selectedExamIds: number[]) => {
    if (!examModalTarget || !selectedCompany) return;
    
    const { id, type } = examModalTarget;
    
    try {
      // 调用后端接口更新考试配置
      // requireExam = 1（需要考试），examId = 第一个选中的试卷ID
      const examId = selectedExamIds.length > 0 ? selectedExamIds[0] : null;
      
      await updateExamConfig(id, {
        requireExam: 1, // 选择了试卷，说明需要考试
        examId: examId as number | null | undefined,
      });
      
      // 更新前端状态
      const updates: Partial<Pick<CourseDirectory, 'needExam' | 'examType' | 'selectedExamIds'>> = {
        needExam: true,
        examType,
        selectedExamIds,
      };
      
      const updatedDirectories = updateDirectoryOrChapterExam(
        selectedCompany.directories,
        id,
        type,
        updates
      );
      
      setSelectedCompany(prev => prev ? { ...prev, directories: updatedDirectories } : null);
      
      // 同时更新 companies 数组
      setCompanies(prev => prev.map(company => {
        if (company.enterpriseId === selectedCompany.enterpriseId) {
          return {
            ...company,
            directories: updateDirectoryOrChapterExam(company.directories, id, type, updates),
          };
        }
        return company;
      }));
      
      setExamModalOpened(false);
      setExamModalTarget(null);
    } catch (error: any) {
      alert(error.message || '更新考试配置失败，请重试');
    }
  }, [examModalTarget, selectedCompany, updateDirectoryOrChapterExam]);

  const filteredCompanies = companies.filter(company =>
    company.name.toLowerCase().includes(companySearchTerm.toLowerCase())
  );

  // 直接使用 selectedCompany.directories，搜索过滤已经在 handleSearch 中完成
  const filteredDirectories = selectedCompany?.directories || [];

  if (loading) {
    return (
      <Container size="xl" py="sm" className='h-full'>
        <Center h="100%">
          <Stack align="center" gap="md">
            <Loader size="lg" />
            <Text size="sm" c="dimmed">加载中...</Text>
          </Stack>
        </Center>
      </Container>
    );
  }

  if (error && companies.length === 0) {
    return (
      <Container size="xl" py="sm" className='h-full'>
        <Alert color="red" title="错误">
          {error}
        </Alert>
      </Container>
    );
  }

  return (
    <Container size="xl" py="sm" className='h-full'>
      {error && (
        <Alert color="red" title="错误" mb="md" onClose={() => setError(null)} withCloseButton>
          {error}
        </Alert>
      )}
      <Grid gutter="md" className='h-full'>
        {/* 左侧：企业列表 */}
        <Grid.Col span={4} style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          <Paper shadow="sm" p="md" withBorder style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Stack gap="xs" mb="sm">
              <Title order={5}>企业列表</Title>
              <Text size="xs" c="dimmed">
                {companies.length} 家企业
              </Text>
            </Stack>
            <TextInput
              placeholder="搜索企业..."
              value={companySearchTerm}
              onChange={(e) => setCompanySearchTerm(e.target.value)}
              leftSection={<MagnifyingGlass size={16} />}
              mb="sm"
            />
            <ScrollArea type="auto" style={{ flex: 1, minHeight: 0 }}>
              <Stack gap="xs" pb="xs">
                {filteredCompanies.map((company) => (
                  <Paper
                    key={company.id}
                    p="sm"
                    withBorder
                    style={{
                      cursor: 'pointer',
                      backgroundColor: selectedCompany?.enterpriseId === company.enterpriseId ? 'var(--mantine-color-blue-0)' : undefined,
                      borderColor: selectedCompany?.enterpriseId === company.enterpriseId ? 'var(--mantine-color-blue-3)' : undefined,
                    }}
                    onClick={() => {
                      // 立即设置选中状态，确保可以选中
                      setSelectedCompany(company);
                      setExpandedDirectories(new Set());
                      setSearchTerm('');
                      setCompanySearchTerm(''); // 清空企业搜索框
                      // 无论是否有目录数据，都尝试加载数据（如果没有数据，API会返回空数组）
                      fetchDirectoriesAndCoursewares(company.enterpriseId);
                    }}
                  >
                    <Group gap="xs" mb={4}>
                      <Text size="sm" fw={500} style={{ flex: 1 }}>
                        {company.name}
                        {company.universityName && `（${company.universityName}）`}
                      </Text>
                    </Group>
                    <Group gap={4} ml={28}>
                      <Folder size={12} />
                      <Text size="xs" c="dimmed">
                        {company.directories?.length || 0} 个目录
                      </Text>
                    </Group>
                  </Paper>
                ))}
                {filteredCompanies.length === 0 && (
                  <Center py="xl">
                    <Text size="sm" c="dimmed">未找到企业</Text>
                  </Center>
                )}
              </Stack>
            </ScrollArea>
          </Paper>
        </Grid.Col>

        {/* 右侧：课件目录和章节 */}
        <Grid.Col span={8} style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          <Paper shadow="sm" withBorder style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Box p="md" style={{ borderBottom: '1px solid var(--mantine-color-gray-3)', flexShrink: 0 }}>
              <Stack gap="xs" mb="sm">
                <Title order={4}>
                  {selectedCompany?.name || '请选择企业'}
                  {selectedCompany?.universityName && `（${selectedCompany.universityName}）`}
                </Title>
                <Text size="xs" c="dimmed">
                  {selectedCompany?.directories?.length || 0} 个课件目录
                </Text>
              </Stack>
              <TextInput
                placeholder="搜索课件目录或章节..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                leftSection={<MagnifyingGlass size={16} />}
                disabled={!selectedCompany}
              />
            </Box>

            <ScrollArea type="auto" style={{ flex: 1, minHeight: 0 }}>
              <Box p="md" pb="sm">
                {loadingDirectories ? (
                  <Center py="xl">
                    <Stack align="center" gap="md">
                      <Loader size="lg" />
                      <Text size="sm" c="dimmed">加载中...</Text>
                    </Stack>
                  </Center>
                ) : !selectedCompany ? (
                  <Center py="xl">
                    <Stack align="center" gap="md">
                      <Folder size={48} weight="duotone" style={{ color: 'var(--mantine-color-gray-4)' }} />
                      <Text size="sm" c="dimmed">请从左侧选择企业</Text>
                    </Stack>
                  </Center>
                ) : filteredDirectories.length === 0 ? (
                  <Center py="xl">
                    <Stack align="center" gap="md">
                      <MagnifyingGlass size={48} weight="duotone" style={{ color: 'var(--mantine-color-gray-4)' }} />
                      <Text size="sm" c="dimmed">
                        {searchTerm.trim() ? '未找到相关课件' : '该企业暂无课件目录'}
                      </Text>
                    </Stack>
                  </Center>
                ) : (
                  <Stack gap="md">
                    {filteredDirectories.map((directory) => (
                      <DirectoryItem
                        key={directory.id}
                        directory={directory}
                        expandedDirectories={expandedDirectories}
                        onToggleDirectory={toggleDirectory}
                        onPreview={handlePreview}
                        onToggleExam={handleToggleExam}
                        onSelectExams={handleSelectExams}
                      />
                    ))}
                  </Stack>
                )}
              </Box>
            </ScrollArea>
          </Paper>
        </Grid.Col>
      </Grid>

      {/* 预览模态框 */}
      <FilePreviewModal
        opened={!!previewFile}
        onClose={handleClosePreview}
        filePath={previewFile?.fileUrl || ''}
        fileName={previewFile?.fileName || previewFile?.title || ''}
      />

      {/* 试卷选择模态框 */}
      {examModalTarget && (
        <ExamSelectionModal
          opened={examModalOpened}
          onClose={() => {
            setExamModalOpened(false);
            setExamModalTarget(null);
          }}
          onConfirm={handleConfirmExamSelection}
          initialExamType={examModalTarget.examType}
          initialSelectedIds={
            (() => {
              if (!selectedCompany) return [];
              const target = examModalTarget.type === 'directory'
                ? selectedCompany.directories.find(d => d.id === examModalTarget.id)
                : selectedCompany.directories
                    .flatMap(d => d.chapters)
                    .find(c => c.id === examModalTarget.id);
              return target?.selectedExamIds || [];
            })()
          }
          enterpriseId={selectedCompany?.enterpriseId}
          courseChapterId={
            // 当选择课程试卷类型时，传入当前章节/目录的ID
            examModalTarget.examType === 'course' ? examModalTarget.id : undefined
          }
        />
      )}
    </Container>
  );
}
