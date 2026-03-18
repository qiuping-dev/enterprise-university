import { useState, useEffect, useRef } from 'react';
import {
  Button,
  Group,
  Text,
  TextInput,
  Tabs,
  Badge,
  Stack,
  Paper,
  Title,
  ActionIcon,
  Box,
  Loader,
  Center,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  MagnifyingGlass,
  Sliders,
  FileText,
  PlayCircle,
  UploadSimple,
} from '@phosphor-icons/react';
import { CoursewareUpload } from './components/CoursewareUpload';
import { CoursewareList } from './components/CoursewareList';
import { CourseGrid } from './components/CourseGrid';
import { CoursePlayer } from './components/CoursePlayer';
import { VideoUpload } from './components/VideoUpload';
import { type Courseware as ApiCourseware, getCourseChapters, getCoursewareFiles, getCourseVideos, type CourseChapter, type CoursewareFile } from '../../api/courseware';
import { updateExamConfig } from '../../api/courseChapter';
import type { CoursewareDirectory, Course, ChapterFile, VideoChapter, Chapter, VideoItem } from './types';
import { ExamSelectionModal, type ExamType } from '../../components/ExamSelectionModal';

export type { CoursewareDirectory, Course, ChapterFile, VideoChapter, VideoItem };

/**
 * 递归转换单个目录（支持嵌套结构）
 */
async function transformDirectoryRecursive(
  directory: CourseChapter,
  fileIdToCourseware: Map<string, CoursewareFile>
): Promise<CoursewareDirectory> {
  // 获取该目录下的所有子项（pid=directory.id）
  const childrenResponse = await getCourseChapters({ pid: directory.id });
  const children: CourseChapter[] = childrenResponse.data || [];

  // 获取该目录下的直接文件
  const directFilesResponse = await getCoursewareFiles(directory.id);
  const directFiles: CoursewareFile[] = directFilesResponse.data || [];

  // 转换直接文件格式
  const directoryFiles: ChapterFile[] = directFiles.map((file) => {
    const fileType = file.fileType.toLowerCase() as 'pdf' | 'ppt' | 'pptx' | 'doc' | 'docx';
    fileIdToCourseware.set(`f-${file.id}`, file);
    const fileSizeInMB = (file.fileSize / (1024 * 1024)).toFixed(2);
    const fileSizeStr = `${fileSizeInMB} MB`;

    return {
      id: `f-${file.id}`,
      title: file.fileName,
      fileName: file.fileName,
      fileTitle: file.fileName,
      fileUrl: file.fileUrl,
      fileType: fileType,
      fileSize: fileSizeStr,
      pageCount: 0,
      uploadDate: new Date(file.createdAt),
      status: 'completed' as const,
    };
  });

  // 分离章节和子目录
  // type=1 且没有子项的作为章节，有子项的作为子目录
  const chapters: Chapter[] = [];
  const subdirectories: CoursewareDirectory[] = [];

  for (const child of children) {
    // 检查是否有子项（子目录或子章节）
    const grandChildrenResponse = await getCourseChapters({ pid: child.id });
    const grandChildren: CourseChapter[] = grandChildrenResponse.data || [];
    
    // 检查是否有文件
    const childFilesResponse = await getCoursewareFiles(child.id);
    const childFiles: CoursewareFile[] = childFilesResponse.data || [];

    // 如果有子项或文件，则作为子目录处理；否则作为章节处理
    if (grandChildren.length > 0 || childFiles.length > 0) {
      // 递归处理子目录
      const subdirectory = await transformDirectoryRecursive(child, fileIdToCourseware);
      subdirectories.push(subdirectory);
    } else {
      // 作为章节处理（虽然可能没有文件，但保持兼容性）
      const chapterFiles: ChapterFile[] = childFiles.map((file) => {
        const fileType = file.fileType.toLowerCase() as 'pdf' | 'ppt' | 'pptx' | 'doc' | 'docx';
        fileIdToCourseware.set(`f-${file.id}`, file);
        const fileSizeInMB = (file.fileSize / (1024 * 1024)).toFixed(2);
        const fileSizeStr = `${fileSizeInMB} MB`;

        return {
          id: `f-${file.id}`,
          title: file.fileName,
          fileName: file.fileName,
          fileTitle: file.fileName,
          fileUrl: file.fileUrl,
          fileType: fileType,
          fileSize: fileSizeStr,
          pageCount: 0,
          uploadDate: new Date(file.createdAt),
          status: 'completed' as const,
        };
      });

      const chapterUploadDate = chapterFiles.length > 0
        ? chapterFiles.reduce((earliest, file) => {
            return !earliest || file.uploadDate < earliest ? file.uploadDate : earliest;
          }, null as Date | null) || new Date()
        : new Date(child.createdAt);

      // 从后端数据中读取考试配置
      const needExam = child.requireExam === 1;
      const selectedExamIds = child.examId ? [child.examId] : [];
      
      chapters.push({
        id: `ch-${child.id}`,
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
  let directoryUploadDate = new Date(directory.createdAt);
  const allDates: Date[] = [];

  // 添加直接文件的时间
  directoryFiles.forEach(file => allDates.push(file.uploadDate));

  // 添加章节的时间
  chapters.forEach(chapter => {
    allDates.push(chapter.uploadDate);
    chapter.files.forEach((file: ChapterFile) => allDates.push(file.uploadDate));
  });

  // 添加子目录的时间
  subdirectories.forEach(subdir => allDates.push(subdir.uploadDate));

  if (allDates.length > 0) {
    const earliestDate = allDates.reduce((earliest, date) => {
      return !earliest || date < earliest ? date : earliest;
    }, null as Date | null);
    if (earliestDate) {
      directoryUploadDate = earliestDate;
    }
  }

  // 从后端数据中读取考试配置
  const needExam = directory.requireExam === 1;
  const selectedExamIds = directory.examId ? [directory.examId] : [];
  
  return {
    id: `dir-${directory.id}`,
    title: directory.name,
    description: directory.description || '',
    chapters: chapters,
    subdirectories: subdirectories.length > 0 ? subdirectories : undefined,
    files: directoryFiles.length > 0 ? directoryFiles : undefined,
    uploadDate: directoryUploadDate,
    thumbnail: undefined,
    needExam,
    examType: 'course', // 默认类型，实际应该根据 examId 关联的试卷类型判断
    selectedExamIds,
  };
}

/**
 * 将后端返回的 CourseChapter[] 和 CoursewareFile[] 转换为前端需要的 CoursewareDirectory[] 格式
 * 返回目录列表和文件ID到原始CoursewareFile的映射（支持嵌套结构）
 */
async function transformCourseChaptersToDirectories(
  directories: CourseChapter[],
  _enterpriseId: number
): Promise<{ directories: CoursewareDirectory[]; fileIdToCourseware: Map<string, CoursewareFile> }> {
  // 创建文件ID到原始CoursewareFile的映射
  const fileIdToCourseware = new Map<string, CoursewareFile>();

  // 转换为目录结构（递归处理）
  const resultDirectories = await Promise.all(
    directories.map(directory => transformDirectoryRecursive(directory, fileIdToCourseware))
  );

  // 按上传时间倒序排列
  resultDirectories.sort((a, b) => b.uploadDate.getTime() - a.uploadDate.getTime());

  return { directories: resultDirectories, fileIdToCourseware };
}

export function ContentCenter() {
  const [activeTab, setActiveTab] = useState<'courses' | 'courseware'>('courseware');
  const [showUpload, setShowUpload] = useState(false);
  const [showVideoUpload, setShowVideoUpload] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [coursesError, setCoursesError] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [coursewareDirectories, setCoursewareDirectories] = useState<CoursewareDirectory[]>([]);
  const [fileIdToCourseware, setFileIdToCourseware] = useState<Map<string, CoursewareFile>>(new Map());
  const [editingCourseware, setEditingCourseware] = useState<ApiCourseware | null>(null);
  const allCoursewareDirectoriesRef = useRef<CoursewareDirectory[]>([]);
  const allFileIdToCoursewareRef = useRef<Map<string, CoursewareFile>>(new Map());
  
  const [courses, setCourses] = useState<Course[]>([]);
  const allCoursesRef = useRef<Course[]>([]);

  // 试卷选择相关状态
  const [examModalOpened, setExamModalOpened] = useState(false);
  const [examModalTarget, setExamModalTarget] = useState<{
    id: number;
    type: 'directory' | 'chapter';
    examType: ExamType;
  } | null>(null);

  // 获取企业ID
  const getEnterpriseId = (): number | null => {
    try {
      // 优先从 company_enterpriseInfo 获取
      const enterpriseInfoStr = localStorage.getItem('company_enterpriseInfo');
      if (enterpriseInfoStr) {
        const enterpriseInfo = JSON.parse(enterpriseInfoStr);
        if (enterpriseInfo.id) {
          return typeof enterpriseInfo.id === 'number' ? enterpriseInfo.id : parseInt(enterpriseInfo.id, 10);
        }
      }
      
      // 从 company_user 对象获取
      const userStr = localStorage.getItem('company_user');
      if (userStr) {
        const user = JSON.parse(userStr);
        if (user.enterpriseId) {
          return typeof user.enterpriseId === 'number' ? user.enterpriseId : parseInt(user.enterpriseId, 10);
        }
      }
    } catch (error) {
      console.warn('获取企业ID失败:', error);
    }
    return null;
  };

  /**
   * 将后端返回的 CourseChapter（课程）和章节列表转换为前端需要的 Course 格式
   */
  async function transformCourseChapterToCourse(
    apiCourse: CourseChapter,
    chapters: CourseChapter[]
  ): Promise<Course> {
    const videoChapters: VideoChapter[] = [];

    // 1. 首先获取课程本身（顶级目录）的视频
    try {
      const courseVideosResponse = await getCourseVideos(apiCourse.id);
      const courseVideos = courseVideosResponse.code === 200 && courseVideosResponse.data ? courseVideosResponse.data : [];
      
      if (courseVideos.length > 0) {
        // 转换课程的视频
        const courseVideoItems: VideoItem[] = courseVideos.map((video, index) => ({
          id: `v-${video.id}`,
          title: video.videoName || `视频 ${index + 1}`,
          videoUrl: video.videoUrl || '',
          duration: video.duration || '00:00',
          uploadDate: new Date(video.createdAt),
        }));

        // 计算课程视频总时长
        const courseTotalSeconds = courseVideoItems.reduce((total, video) => {
          const [minutes, seconds] = video.duration.split(':').map(Number);
          return total + minutes * 60 + seconds;
        }, 0);
        const courseTotalMinutes = Math.floor(courseTotalSeconds / 60);
        const courseTotalSecs = courseTotalSeconds % 60;
        const courseDuration = `${courseTotalMinutes}:${courseTotalSecs.toString().padStart(2, '0')}`;

        // 创建课程视频章节（放在最前面）
        videoChapters.push({
          id: `vc-course-${apiCourse.id}`,
          title: apiCourse.name,
          introduction: apiCourse.description || '',
          videos: courseVideoItems,
          duration: courseDuration,
          uploadDate: new Date(apiCourse.createdAt),
        });
      }
    } catch (err) {
      console.error(`获取课程 ${apiCourse.id} 的视频失败:`, err);
    }

    // 2. 获取所有子章节的视频
    const sortedChapters = [...chapters].sort((a, b) => a.sortOrder - b.sortOrder);
    
    const chapterVideoChapters = await Promise.all(
      sortedChapters.map(async (chapter) => {
        try {
          // 获取该章节的视频列表
          const videosResponse = await getCourseVideos(chapter.id);
          const videos = videosResponse.code === 200 && videosResponse.data ? videosResponse.data : [];
          
          // 转换所有视频
          const videoItems: VideoItem[] = videos.map((video, index) => ({
            id: `v-${video.id}`,
            title: video.videoName || `视频 ${index + 1}`,
            videoUrl: video.videoUrl || '',
            duration: video.duration || '00:00',
            uploadDate: new Date(video.createdAt),
          }));

          // 计算章节总时长
          const totalSeconds = videoItems.reduce((total, video) => {
            const [minutes, seconds] = video.duration.split(':').map(Number);
            return total + minutes * 60 + seconds;
          }, 0);
          const totalMinutes = Math.floor(totalSeconds / 60);
          const totalSecs = totalSeconds % 60;
          const chapterDuration = `${totalMinutes}:${totalSecs.toString().padStart(2, '0')}`;

          return {
            id: `vc-${chapter.id}`,
            title: chapter.name,
            introduction: chapter.description || '',
            videos: videoItems,
            duration: chapterDuration,
            uploadDate: new Date(chapter.createdAt),
          };
        } catch (err) {
          console.error(`获取章节 ${chapter.id} 的视频失败:`, err);
          // 即使获取视频失败，也返回章节（视频为空）
          return {
            id: `vc-${chapter.id}`,
            title: chapter.name,
            introduction: chapter.description || '',
            videos: [],
            duration: '00:00',
            uploadDate: new Date(chapter.createdAt),
          };
        }
      })
    );

    // 合并课程视频和章节视频
    videoChapters.push(...chapterVideoChapters);

    // 过滤掉没有视频的章节
    const validChapters = videoChapters.filter(ch => ch.videos.length > 0);

    // 获取第一个视频作为封面（优先使用课程视频，否则使用第一个章节的第一个视频）
    const firstVideo = validChapters.length > 0 && validChapters[0].videos.length > 0
      ? validChapters[0].videos[0].videoUrl
      : undefined;

    return {
      id: `c-${apiCourse.id}`,
      title: apiCourse.name,
      introduction: apiCourse.description || '',
      thumbnail: firstVideo, // 使用第一个视频作为封面
      chapters: validChapters,
      uploadDate: new Date(apiCourse.createdAt),
      coursewareId: `dir-${apiCourse.id}`, // 使用课程ID作为 coursewareId
    };
  }

  // 加载课程数据
  useEffect(() => {
    const loadCourses = async () => {
      setCoursesLoading(true);
      setCoursesError(null);
      
      try {
        const enterpriseId = getEnterpriseId();
        if (!enterpriseId) {
          setCoursesError('无法获取企业ID，请先登录');
          setCoursesLoading(false);
          return;
        }

        // 获取课程列表（type=0表示课程）
        const coursesResponse = await getCourseChapters({ enterpriseId, type: 0 });
        if (coursesResponse.code === 200 && coursesResponse.data) {
          // 获取每个课程的章节数据
          const coursesWithChapters = await Promise.all(
            coursesResponse.data.map(async (apiCourse) => {
              try {
                // 根据课程ID（作为pid）获取章节列表
                const chaptersResponse = await getCourseChapters({ pid: apiCourse.id });
                const chapters = chaptersResponse.code === 200 && chaptersResponse.data 
                  ? chaptersResponse.data 
                  : [];
                return await transformCourseChapterToCourse(apiCourse, chapters);
              } catch (err) {
                console.error(`获取课程 ${apiCourse.id} 的章节失败:`, err);
                // 即使获取章节失败，也返回课程（章节为空）
                return await transformCourseChapterToCourse(apiCourse, []);
              }
            })
          );
          
          setCourses(coursesWithChapters);
          allCoursesRef.current = coursesWithChapters;
        } else {
          setCoursesError(coursesResponse.message || '获取课程列表失败');
        }
      } catch (err: any) {
        console.error('加载课程失败:', err);
        setCoursesError(err.message || '加载课程失败，请稍后重试');
      } finally {
        setCoursesLoading(false);
      }
    };

    loadCourses();
  }, []);

  // 加载课件数据
  useEffect(() => {
    const loadCoursewares = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const enterpriseId = getEnterpriseId();
        if (!enterpriseId) {
          setError('无法获取企业ID，请先登录');
          setLoading(false);
          return;
        }

        // 获取目录列表（type=0表示课程/顶级目录）
        const directoriesResponse = await getCourseChapters({ enterpriseId, type: 0 });
        if (directoriesResponse.code === 200 && directoriesResponse.data) {
          const { directories, fileIdToCourseware: mapping } = await transformCourseChaptersToDirectories(
            directoriesResponse.data,
            enterpriseId
          );
          setCoursewareDirectories(directories);
          setFileIdToCourseware(mapping);
          allCoursewareDirectoriesRef.current = directories;
          allFileIdToCoursewareRef.current = mapping;
        } else {
          setError(directoriesResponse.message || '获取课件列表失败');
        }
      } catch (err: any) {
        console.error('加载课件失败:', err);
        setError(err.message || '加载课件失败，请稍后重试');
      } finally {
        setLoading(false);
      }
    };

    loadCoursewares();
  }, []);


  // 重新加载课程数据
  const reloadCourses = async () => {
    setCoursesLoading(true);
    setCoursesError(null);
    
    try {
      const enterpriseId = getEnterpriseId();
      if (!enterpriseId) {
        setCoursesError('无法获取企业ID，请先登录');
        setCoursesLoading(false);
        return;
      }

      // 获取课程列表（type=0表示课程）
      const coursesResponse = await getCourseChapters({ enterpriseId, type: 0 });
      if (coursesResponse.code === 200 && coursesResponse.data) {
        // 获取每个课程的章节数据
        const coursesWithChapters = await Promise.all(
          coursesResponse.data.map(async (apiCourse) => {
            try {
              // 根据课程ID（作为pid）获取章节列表
              const chaptersResponse = await getCourseChapters({ pid: apiCourse.id });
              const chapters = chaptersResponse.code === 200 && chaptersResponse.data 
                ? chaptersResponse.data 
                : [];
              return await transformCourseChapterToCourse(apiCourse, chapters);
            } catch (err) {
              console.error(`获取课程 ${apiCourse.id} 的章节失败:`, err);
              // 即使获取章节失败，也返回课程（章节为空）
              return await transformCourseChapterToCourse(apiCourse, []);
            }
          })
        );
        
        setCourses(coursesWithChapters);
        allCoursesRef.current = coursesWithChapters;
      } else {
        setCoursesError(coursesResponse.message || '获取课程列表失败');
      }
    } catch (err: any) {
      console.error('加载课程失败:', err);
      setCoursesError(err.message || '加载课程失败，请稍后重试');
    } finally {
      setCoursesLoading(false);
    }
  };

  // 重新加载课件数据
  const reloadCoursewares = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const enterpriseId = getEnterpriseId();
      if (!enterpriseId) {
        setError('无法获取企业ID，请先登录');
        setLoading(false);
        return;
      }

      // 获取目录列表（type=0表示课程/顶级目录）
      const directoriesResponse = await getCourseChapters({ enterpriseId, type: 0 });
      if (directoriesResponse.code === 200 && directoriesResponse.data) {
        const { directories, fileIdToCourseware: mapping } = await transformCourseChaptersToDirectories(
          directoriesResponse.data,
          enterpriseId
        );
        setCoursewareDirectories(directories);
        setFileIdToCourseware(mapping);
        allCoursewareDirectoriesRef.current = directories;
        allFileIdToCoursewareRef.current = mapping;
      } else {
        setError(directoriesResponse.message || '获取课件列表失败');
      }
    } catch (err: any) {
      console.error('加载课件失败:', err);
      setError(err.message || '加载课件失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCourseware = async (_data: {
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
  }) => {
    // 上传/更新成功后重新加载数据
    setShowUpload(false);
    setEditingCourseware(null);
    await reloadCoursewares();
  };

  // 递归查找文件所属的目录和章节
  const findFileInDirectory = (
    directory: CoursewareDirectory,
    fileId: string
  ): { directory: CoursewareDirectory; chapter?: Chapter } | null => {
    // 检查目录下的直接文件
    if (directory.files?.some(f => f.id === fileId)) {
      return { directory };
    }

    // 检查章节中的文件
    for (const chapter of directory.chapters) {
      if (chapter.files.some(f => f.id === fileId)) {
        return { directory, chapter };
      }
    }

    // 递归检查子目录
    if (directory.subdirectories) {
      for (const subdir of directory.subdirectories) {
        const result = findFileInDirectory(subdir, fileId);
        if (result) {
          return result;
        }
      }
    }

    return null;
  };

  const handleEditCourseware = (file: ChapterFile) => {
    // 从映射中获取原始 CoursewareFile 数据
    const coursewareFile = fileIdToCourseware.get(file.id);
    if (coursewareFile) {
      // 将 CoursewareFile 转换为 Courseware 格式（用于编辑）
      const adaptedCourseware: ApiCourseware = {
        id: coursewareFile.id,
        enterpriseId: 0,
        directoryId: null,
        directoryName: null,
        chapterTitle: '',
        fileTitle: coursewareFile.fileName,
        description: coursewareFile.description || null,
        filePath: coursewareFile.fileUrl,
        fileType: coursewareFile.fileType.toUpperCase(),
        createdAt: coursewareFile.createdAt,
        updatedAt: coursewareFile.updatedAt,
      };
      
      // 递归查找文件所属的目录和章节
      for (const directory of allCoursewareDirectoriesRef.current) {
        const result = findFileInDirectory(directory, file.id);
        if (result) {
          adaptedCourseware.enterpriseId = getEnterpriseId() || 0;
          adaptedCourseware.directoryId = parseInt(result.directory.id.replace('dir-', ''), 10);
          adaptedCourseware.directoryName = result.directory.title;
          adaptedCourseware.chapterTitle = result.chapter?.title || '';
          break;
        }
      }
      
      setEditingCourseware(adaptedCourseware as any);
      setShowUpload(true);
    } else {
      console.error('未找到对应的课件数据:', file.id);
    }
  };

  // 递归更新目录或章节的考试状态
  const updateDirectoryOrChapterExam = (
    directories: CoursewareDirectory[],
    id: number,
    type: 'directory' | 'chapter',
    updates: Partial<Pick<CoursewareDirectory, 'needExam' | 'examType' | 'selectedExamIds'>>
  ): CoursewareDirectory[] => {
    return directories.map(dir => {
      const dirId = parseInt(dir.id.replace('dir-', ''), 10);
      if (type === 'directory' && dirId === id) {
        return { ...dir, ...updates };
      }
      
      // 更新章节
      const updatedChapters = dir.chapters.map(ch => {
        const chId = parseInt(ch.id.replace('ch-', ''), 10);
        if (type === 'chapter' && chId === id) {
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
  };

  // 切换考试开关
  const handleToggleExam = async (id: number, type: 'directory' | 'chapter', needExam: boolean) => {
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
      const updates: Partial<Pick<CoursewareDirectory, 'needExam' | 'examType' | 'selectedExamIds'>> = {
        needExam,
        ...(needExam ? {} : { selectedExamIds: [], examType: 'course' }),
      };
      
      const updatedDirectories = updateDirectoryOrChapterExam(
        coursewareDirectories,
        id,
        type,
        updates
      );
      
      setCoursewareDirectories(updatedDirectories);
      allCoursewareDirectoriesRef.current = updatedDirectories;
    } catch (error: any) {
      console.error('更新考试配置失败:', error);
      notifications.show({
        title: '错误',
        message: error.message || '更新考试配置失败，请重试',
        color: 'red',
      });
    }
  };

  // 打开试卷选择模态框
  const handleSelectExams = (id: number, type: 'directory' | 'chapter', examType: ExamType) => {
    setExamModalTarget({ id, type, examType });
    setExamModalOpened(true);
  };

  // 确认选择试卷
  const handleConfirmExamSelection = async (examType: ExamType, selectedExamIds: number[]) => {
    if (!examModalTarget) return;
    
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
      const updates: Partial<Pick<CoursewareDirectory, 'needExam' | 'examType' | 'selectedExamIds'>> = {
        needExam: true,
        examType,
        selectedExamIds,
      };
      
      const updatedDirectories = updateDirectoryOrChapterExam(
        coursewareDirectories,
        id,
        type,
        updates
      );
      
      setCoursewareDirectories(updatedDirectories);
      allCoursewareDirectoriesRef.current = updatedDirectories;
      
      setExamModalOpened(false);
      setExamModalTarget(null);
    } catch (error: any) {
      console.error('更新考试配置失败:', error);
      notifications.show({
        title: '错误',
        message: error.message || '更新考试配置失败，请重试',
        color: 'red',
      });
    }
  };


  // 递归过滤目录（支持嵌套结构）
  const filterDirectoryRecursive = (
    directory: CoursewareDirectory,
    queryLower: string
  ): CoursewareDirectory | null => {
    // 过滤直接文件
    const filteredDirectFiles = directory.files?.filter(file =>
      file.title.toLowerCase().includes(queryLower) ||
      file.fileTitle.toLowerCase().includes(queryLower) ||
      file.fileName.toLowerCase().includes(queryLower)
    ) || [];

    // 过滤章节
    const filteredChapters: Chapter[] = directory.chapters
      .map(chapter => {
        const filteredFiles = chapter.files.filter(file =>
          file.title.toLowerCase().includes(queryLower) ||
          file.fileTitle.toLowerCase().includes(queryLower) ||
          file.fileName.toLowerCase().includes(queryLower)
        );

        if (chapter.title.toLowerCase().includes(queryLower) || filteredFiles.length > 0) {
          return {
            ...chapter,
            files: filteredFiles,
          };
        }
        return null;
      })
      .filter((chapter): chapter is Chapter => chapter !== null);

    // 递归过滤子目录
    const filteredSubdirectories = directory.subdirectories
      ?.map(subdir => filterDirectoryRecursive(subdir, queryLower))
      .filter((subdir): subdir is CoursewareDirectory => subdir !== null) || [];

    // 检查目录本身是否匹配
    const directoryMatches =
      directory.title.toLowerCase().includes(queryLower) ||
      directory.description.toLowerCase().includes(queryLower);

    // 如果目录匹配、有匹配的文件、章节或子目录，则保留
    if (
      directoryMatches ||
      filteredDirectFiles.length > 0 ||
      filteredChapters.length > 0 ||
      filteredSubdirectories.length > 0
    ) {
      return {
        ...directory,
        files: filteredDirectFiles.length > 0 ? filteredDirectFiles : directory.files,
        chapters: filteredChapters,
        subdirectories: filteredSubdirectories.length > 0 ? filteredSubdirectories : directory.subdirectories,
      };
    }

    return null;
  };

  // 执行搜索的函数（客户端过滤）
  const performSearch = async (query: string) => {
    // 如果不在课件标签页，不执行搜索
    if (activeTab !== 'courseware') {
      return;
    }

    // 如果搜索框为空，恢复显示所有课件
    if (!query.trim()) {
      setCoursewareDirectories(allCoursewareDirectoriesRef.current);
      setFileIdToCourseware(allFileIdToCoursewareRef.current);
      setSearching(false);
      return;
    }

    setSearching(true);
    setError(null);
    
    try {
      // 客户端过滤：在所有目录中递归搜索
      const queryLower = query.trim().toLowerCase();
      const filteredDirectories = allCoursewareDirectoriesRef.current
        .map(directory => filterDirectoryRecursive(directory, queryLower))
        .filter((directory): directory is CoursewareDirectory => directory !== null);

      setCoursewareDirectories(filteredDirectories);
      // 搜索时保持原有的文件映射
      setFileIdToCourseware(allFileIdToCoursewareRef.current);
    } catch (err: any) {
      console.error('搜索课件失败:', err);
      setError(err.message || '搜索失败，请稍后重试');
      // 搜索失败时恢复显示所有课件
      setCoursewareDirectories(allCoursewareDirectoriesRef.current);
      setFileIdToCourseware(allFileIdToCoursewareRef.current);
    } finally {
      setSearching(false);
    }
  };

  // 搜索课件功能 - 防抖处理
  useEffect(() => {
    // 如果不在课件标签页，不执行搜索
    if (activeTab !== 'courseware') {
      return;
    }

    // 清除之前的定时器
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // 如果搜索框为空，立即恢复显示所有课件
    if (!searchQuery.trim()) {
      setCoursewareDirectories(allCoursewareDirectoriesRef.current);
      setFileIdToCourseware(allFileIdToCoursewareRef.current);
      setSearching(false);
      return;
    }

    // 防抖处理 - 等用户停止输入1000ms后再搜索
    searchTimeoutRef.current = setTimeout(() => {
      performSearch(searchQuery);
    }, 1000); // 1000ms 防抖，等用户输入完成

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery, activeTab]);

  const filteredCourses = courses.filter(course => {
    if (!searchQuery.trim()) {
      return true;
    }
    const query = searchQuery.toLowerCase();
    const matchesSearch = course.title.toLowerCase().includes(query) ||
                         course.introduction.toLowerCase().includes(query) ||
                         course.chapters.some(ch => ch.title.toLowerCase().includes(query));
    return matchesSearch;
  });

  // 课件目录直接使用 coursewareDirectories（已经通过搜索接口过滤）
  const filteredCoursewareDirectories = coursewareDirectories;

  return (
    <Box style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Paper
        shadow="sm"
        p="md"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          backdropFilter: 'blur(12px)',
          backgroundColor: 'rgba(255, 255, 255, 0.8)',
          borderBottom: '1px solid rgba(229, 231, 235, 0.6)',
          flexShrink: 0,
        }}
      >
        <Box px="xl">
          <Group justify="space-between" mb="md">
            <Stack gap={4}>
              <Title order={2} c="gray.9">课程管理</Title>
              <Text size="sm" c="dimmed">智能课件转换 · 专业课程管理</Text>
            </Stack>
            <Group gap="sm">
              {activeTab === 'courseware' ? (
                <Button
                  leftSection={<UploadSimple size={18} />}
                  onClick={() => setShowUpload(true)}
                  size="md"
                  radius="xl"
                  style={{
                    background: 'linear-gradient(to right, #1a1a1a, #404040)',
                  }}
                >
                  上传课件
                </Button>
              ) : (
                <Button
                  leftSection={<UploadSimple size={18} />}
                  onClick={() => setShowVideoUpload(true)}
                  size="md"
                  radius="xl"
                  style={{
                    background: 'linear-gradient(to right, #1a1a1a, #404040)',
                  }}
                >
                  上传视频
                </Button>
              )}
            </Group>
          </Group>

          {/* Tab Navigation */}
          <Tabs value={activeTab} onChange={(value) => setActiveTab(value as 'courses' | 'courseware')}>
            <Tabs.List>
              <Tabs.Tab
                value="courseware"
                leftSection={<FileText size={16} />}
                rightSection={
                  <Badge size="sm" variant={activeTab === 'courseware' ? 'filled' : 'light'}>
                    {coursewareDirectories.length}
                  </Badge>
                }
              >
                我的课件
              </Tabs.Tab>
              <Tabs.Tab
                value="courses"
                leftSection={<PlayCircle size={16} />}
                rightSection={
                  <Badge size="sm" variant={activeTab === 'courses' ? 'filled' : 'light'}>
                    {courses.length}
                  </Badge>
                }
              >
                视频课程
              </Tabs.Tab>
            </Tabs.List>
          </Tabs>
        </Box>
      </Paper>

      <Box 
        px="xl"
        py="xl"
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
          width: '100%',
        }}
      >
        {/* Search and Filter Bar */}
        <Stack gap="md" mb="xl" style={{ flexShrink: 0 }}>
          <Group>
            <TextInput
              placeholder={activeTab === 'courses' ? '搜索视频课程...' : '搜索课件文件...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                // 按回车键立即触发搜索
                if (e.key === 'Enter' && activeTab === 'courseware' && searchQuery.trim()) {
                  if (searchTimeoutRef.current) {
                    clearTimeout(searchTimeoutRef.current);
                  }
                  performSearch(searchQuery);
                }
              }}
              leftSection={searching ? <Loader size={20} /> : <MagnifyingGlass size={20} />}
              style={{ flex: 1 }}
              radius="md"
              disabled={searching}
            />
            <ActionIcon variant="light" size="lg" radius="md">
              <Sliders size={20} />
            </ActionIcon>
          </Group>
        </Stack>

        {/* Content Area */}
        {activeTab === 'courses' ? (
          <>
            {coursesLoading ? (
              <Center style={{ flex: 1, minHeight: 400 }}>
                <Stack align="center" gap="md">
                  <Loader size="lg" />
                  <Text c="dimmed">加载课程列表中...</Text>
                </Stack>
              </Center>
            ) : coursesError ? (
              <Paper p="xl" radius="md" style={{ textAlign: 'center' }}>
                <Stack align="center" gap="md">
                  <Box
                    style={{
                      width: 96,
                      height: 96,
                      borderRadius: 24,
                      background: 'linear-gradient(to bottom right, #fee2e2, #fecaca)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <PlayCircle size={48} color="#ef4444" />
                  </Box>
                  <Title order={4} c="red">加载失败</Title>
                  <Text c="dimmed" size="sm">{coursesError}</Text>
                  <Button 
                    onClick={() => {
                      const loadCourses = async () => {
                        setCoursesLoading(true);
                        setCoursesError(null);
                        try {
                          const enterpriseId = getEnterpriseId();
                          if (!enterpriseId) {
                            setCoursesError('无法获取企业ID，请先登录');
                            setCoursesLoading(false);
                            return;
                          }
                          // 获取课程列表（type=0表示课程）
                          const coursesResponse = await getCourseChapters({ enterpriseId, type: 0 });
                          if (coursesResponse.code === 200 && coursesResponse.data) {
                            const coursesWithChapters = await Promise.all(
                              coursesResponse.data.map(async (apiCourse) => {
                                try {
                                  // 根据课程ID（作为pid）获取章节列表
                                  const chaptersResponse = await getCourseChapters({ pid: apiCourse.id });
                                  const chapters = chaptersResponse.code === 200 && chaptersResponse.data 
                                    ? chaptersResponse.data 
                                    : [];
                                  return await transformCourseChapterToCourse(apiCourse, chapters);
                                } catch (err) {
                                  console.error(`获取课程 ${apiCourse.id} 的章节失败:`, err);
                                  return await transformCourseChapterToCourse(apiCourse, []);
                                }
                              })
                            );
                            setCourses(coursesWithChapters);
                            allCoursesRef.current = coursesWithChapters;
                          } else {
                            setCoursesError(coursesResponse.message || '获取课程列表失败');
                          }
                        } catch (err: any) {
                          console.error('加载课程失败:', err);
                          setCoursesError(err.message || '加载课程失败，请稍后重试');
                        } finally {
                          setCoursesLoading(false);
                        }
                      };
                      loadCourses();
                    }} 
                    variant="light"
                  >
                    重试
                  </Button>
                </Stack>
              </Paper>
            ) : filteredCourses.length > 0 ? (
              <CourseGrid
                courses={filteredCourses}
                onSelectCourse={setSelectedCourse}
              />
            ) : (
              <Paper p="xl" radius="md" style={{ textAlign: 'center' }}>
                <Stack align="center" gap="md">
                  <Box
                    style={{
                      width: 96,
                      height: 96,
                      borderRadius: 24,
                      background: 'linear-gradient(to bottom right, #f3f4f6, #e5e7eb)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <PlayCircle size={48} color="#9ca3af" />
                  </Box>
                  <Title order={4} c="gray.9">
                    {searchQuery.trim() ? '未找到匹配的课程' : '暂无视频课程'}
                  </Title>
                  <Text c="dimmed" size="sm">
                    {searchQuery.trim() 
                      ? '请尝试其他搜索关键词' 
                      : '上传课件后，系统会自动生成视频课程'}
                  </Text>
                </Stack>
              </Paper>
            )}
          </>
        ) : (
          <>
            {loading && !searching ? (
              <Center style={{ flex: 1, minHeight: 400 }}>
                <Stack align="center" gap="md">
                  <Loader size="lg" />
                  <Text c="dimmed">加载课件列表中...</Text>
                </Stack>
              </Center>
            ) : error && !searching ? (
              <Paper p="xl" radius="md" style={{ textAlign: 'center' }}>
                <Stack align="center" gap="md">
                  <Box
                    style={{
                      width: 96,
                      height: 96,
                      borderRadius: 24,
                      background: 'linear-gradient(to bottom right, #fee2e2, #fecaca)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <FileText size={48} color="#ef4444" />
                  </Box>
                  <Title order={4} c="red">加载失败</Title>
                  <Text c="dimmed" size="sm">{error}</Text>
                  <Button onClick={reloadCoursewares} variant="light">
                    重试
                  </Button>
                </Stack>
              </Paper>
            ) : filteredCoursewareDirectories.length > 0 ? (
              <CoursewareList 
                directories={filteredCoursewareDirectories}
                onEdit={handleEditCourseware}
                onDelete={reloadCoursewares}
                onToggleExam={handleToggleExam}
                onSelectExams={handleSelectExams}
                enterpriseId={getEnterpriseId() || undefined}
              />
            ) : (
              <Paper p="xl" radius="md" style={{ textAlign: 'center' }}>
                <Stack align="center" gap="md">
                  <Box
                    style={{
                      width: 96,
                      height: 96,
                      borderRadius: 24,
                      background: 'linear-gradient(to bottom right, #f3f4f6, #e5e7eb)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <FileText size={48} color="#9ca3af" />
                  </Box>
                  <Title order={4} c="gray.9">暂无课件文件</Title>
                  <Text c="dimmed" size="sm">点击"上传课件"开始创建您的第一个课程</Text>
                </Stack>
              </Paper>
            )}
          </>
        )}
      </Box>

      {/* Upload Modal */}
      <CoursewareUpload
        opened={showUpload}
        onClose={() => {
          setShowUpload(false);
          setEditingCourseware(null);
        }}
        onSubmit={handleAddCourseware}
        editData={editingCourseware}
      />

      {/* Video Upload Modal */}
      {getEnterpriseId() && (
        <VideoUpload
          opened={showVideoUpload}
          onClose={() => setShowVideoUpload(false)}
          onSubmit={reloadCourses}
          enterpriseId={getEnterpriseId()!}
        />
      )}

      {/* Course Player Modal */}
      {selectedCourse && (
        <CoursePlayer
          course={selectedCourse}
          onClose={() => setSelectedCourse(null)}
        />
      )}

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
              const target = examModalTarget.type === 'directory'
                ? coursewareDirectories.find(d => {
                    const dirId = parseInt(d.id.replace('dir-', ''), 10);
                    return dirId === examModalTarget.id;
                  })
                : coursewareDirectories
                    .flatMap(d => d.chapters)
                    .find(c => {
                      const chId = parseInt(c.id.replace('ch-', ''), 10);
                      return chId === examModalTarget.id;
                    });
              return target?.selectedExamIds || [];
            })()
          }
          enterpriseId={getEnterpriseId() || undefined}
          courseChapterId={
            // 当选择课程试卷类型时，传入当前章节/目录的ID
            examModalTarget.examType === 'course' ? examModalTarget.id : undefined
          }
        />
      )}
    </Box>
  );
}
