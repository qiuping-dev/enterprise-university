import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Group,
  Text,
  Stack,
  Button,
  ActionIcon,
  Modal,
  Title,
  Box,
  Paper,
  Grid,
  ScrollArea,
  Loader,
  Collapse,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  ArrowLeft,
  Plus,
  Trash,
  FolderOpen,
  Building,
  CaretRight,
  CaretDown,
  Play,
} from '@phosphor-icons/react';
import type { Enterprise, Course, Chapter } from '../EducationalVideo';
import { AddChapterModal } from './AddChapterModal';
import { FilePreview } from '../../../components/FilePreview';
import { DeleteConfirmModal } from '../../../components/DeleteConfirmModal';
import { 
  getDirectories, 
  getChaptersByPid, 
  deleteCourseChapter,
  type CourseChapter 
} from '../../../api/courseChapter';
import { 
  getCourseVideosByChapterId,
  deleteCourseVideo,
  type CourseVideo 
} from '../../../api/courseVideo';

interface CourseManagerProps {
  enterprise: Enterprise;
  onBack: () => void;
  onUpdate: (enterprise: Enterprise) => void;
}

// 解析时长字符串（支持 MM:SS 或 HH:MM:SS 格式）为秒数
function parseDurationToSeconds(duration: string): number {
  if (!duration || duration === '00:00' || duration === '0:00') {
    return 0;
  }
  
  const parts = duration.split(':').map(Number);
  if (parts.length === 3) {
    // HH:MM:SS
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  } else if (parts.length === 2) {
    // MM:SS
    return parts[0] * 60 + parts[1];
  }
  return 0;
}

// 将秒数转换为 HH:MM:SS 格式
function secondsToDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  } else {
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
}

// 扩展 Chapter 类型以包含视频列表和子章节
interface ChapterWithVideos extends Chapter {
  chapterName: string; // 章节名称
  videos: CourseVideo[]; // 当前章节的直接视频列表
  subChapters?: ChapterWithVideos[]; // 子章节列表
}

// 缓存接口
interface CacheData {
  chapters: Map<number, CourseChapter[]>;
  videos: Map<number, CourseVideo[]>;
  chapterData: Map<number, ChapterWithVideos | null>;
  lastUpdate: Map<number, number>;
}

// 创建缓存实例
const createCache = (): CacheData => ({
  chapters: new Map(),
  videos: new Map(),
  chapterData: new Map(),
  lastUpdate: new Map(),
});

// 递归查找章节节点，只返回包含视频的章节（带缓存）
async function findChaptersWithVideosRecursively(
  chapterChapter: CourseChapter,
  cache: CacheData
): Promise<ChapterWithVideos | null> {
  // 检查缓存
  const cached = cache.chapterData.get(chapterChapter.id);
  if (cached !== undefined) {
    return cached;
  }
  
  // 获取直接子章节（使用缓存）
  let subChapters: CourseChapter[] = [];
  if (cache.chapters.has(chapterChapter.id)) {
    subChapters = cache.chapters.get(chapterChapter.id)!;
  } else {
    const subChaptersResponse = await getChaptersByPid(chapterChapter.id);
    subChapters = subChaptersResponse.data || [];
    cache.chapters.set(chapterChapter.id, subChapters);
  }
  
  // 递归处理子章节，只保留有视频的子章节
  const validSubChapters: ChapterWithVideos[] = [];
  for (const subChapter of subChapters) {
    const subChapterWithVideos = await findChaptersWithVideosRecursively(subChapter, cache);
    if (subChapterWithVideos) {
      validSubChapters.push(subChapterWithVideos);
    }
  }
  
  // 获取当前章节的直接视频（使用缓存）
  let directVideos: CourseVideo[] = [];
  if (cache.videos.has(chapterChapter.id)) {
    directVideos = cache.videos.get(chapterChapter.id)!;
  } else {
    const directVideosResponse = await getCourseVideosByChapterId(chapterChapter.id);
    directVideos = directVideosResponse.data || [];
    cache.videos.set(chapterChapter.id, directVideos);
  }
  
  // 如果没有直接视频且没有有效的子章节，返回 null
  if (directVideos.length === 0 && validSubChapters.length === 0) {
    cache.chapterData.set(chapterChapter.id, null);
    return null;
  }
  
  // 计算总时长（包括直接视频和所有子章节中的视频）
  let totalSeconds = 0;
  directVideos.forEach(video => {
    if (video.duration) {
      totalSeconds += parseDurationToSeconds(video.duration);
    }
  });
  
  // 递归计算子章节的总时长
  const calculateSubChaptersDuration = (chapters: ChapterWithVideos[]): number => {
    let seconds = 0;
    chapters.forEach(chapter => {
      chapter.videos.forEach(video => {
        if (video.duration) {
          seconds += parseDurationToSeconds(video.duration);
        }
      });
      if (chapter.subChapters && chapter.subChapters.length > 0) {
        seconds += calculateSubChaptersDuration(chapter.subChapters);
      }
    });
    return seconds;
  };
  totalSeconds += calculateSubChaptersDuration(validSubChapters);
  
  // 确定第一个视频（优先使用直接视频，否则使用第一个子章节的第一个视频）
  const firstVideo = directVideos.length > 0 
    ? directVideos[0]
    : validSubChapters.length > 0 && validSubChapters[0].videos.length > 0
      ? validSubChapters[0].videos[0]
      : null;
  
  if (!firstVideo) {
    cache.chapterData.set(chapterChapter.id, null);
    return null;
  }
  
  const result: ChapterWithVideos = {
    id: chapterChapter.id.toString(),
    title: firstVideo.videoName || chapterChapter.name,
    chapterName: chapterChapter.name,
    videoUrl: firstVideo.videoUrl || '',
    duration: secondsToDuration(totalSeconds),
    uploadDate: firstVideo.createdAt || chapterChapter.createdAt || new Date().toISOString().split('T')[0],
    description: firstVideo.description || chapterChapter.description || undefined,
    videos: directVideos, // 只保存当前章节的直接视频
    subChapters: validSubChapters.length > 0 ? validSubChapters : undefined, // 保存子章节
  };
  
  // 保存到缓存
  cache.chapterData.set(chapterChapter.id, result);
  return result;
}

// 递归计算章节及其子章节的所有视频总时长
function calculateChapterTotalDuration(chapter: ChapterWithVideos): number {
  let totalSeconds = 0;
  
  // 累加当前章节的直接视频时长
  chapter.videos.forEach(video => {
    if (video.duration) {
      totalSeconds += parseDurationToSeconds(video.duration);
    }
  });
  
  // 递归累加子章节的视频时长
  if (chapter.subChapters) {
    chapter.subChapters.forEach(subChapter => {
      totalSeconds += calculateChapterTotalDuration(subChapter);
    });
  }
  
  return totalSeconds;
}

  // 递归转换课程数据：CourseChapter (type=0) -> Course，包含其下的章节和视频（带缓存）
async function transformCourseRecursive(
  courseChapter: CourseChapter,
  cache: CacheData
): Promise<Course | null> {
  // 先检查课程本身是否有直接视频
  let directVideos: CourseVideo[] = [];
  if (cache.videos.has(courseChapter.id)) {
    directVideos = cache.videos.get(courseChapter.id)!;
  } else {
    const directVideosResponse = await getCourseVideosByChapterId(courseChapter.id);
    directVideos = directVideosResponse.data || [];
    cache.videos.set(courseChapter.id, directVideos);
  }

  // 获取课程下的章节（type=1，pid=courseChapter.id）
  let chapterChapters: CourseChapter[] = [];
  if (cache.chapters.has(courseChapter.id)) {
    chapterChapters = cache.chapters.get(courseChapter.id)!;
  } else {
    const chaptersResponse = await getChaptersByPid(courseChapter.id);
    chapterChapters = chaptersResponse.data || [];
    cache.chapters.set(courseChapter.id, chapterChapters);
  }

  // 递归加载每个章节下的视频，只保留有视频的章节
  let totalSeconds = 0;
  const chaptersWithVideos: ChapterWithVideos[] = [];
  
  for (const chapterChapter of chapterChapters) {
    const chapterWithVideos = await findChaptersWithVideosRecursively(chapterChapter, cache);
    if (chapterWithVideos) {
      // 递归累加该章节及其所有子章节的视频时长
      totalSeconds += calculateChapterTotalDuration(chapterWithVideos);
      chaptersWithVideos.push(chapterWithVideos);
    }
  }
  
  // 如果课程有直接视频，创建一个章节来包含这些视频
  if (directVideos.length > 0) {
    // 计算直接视频的总时长
    let directVideosSeconds = 0;
    directVideos.forEach(video => {
      if (video.duration) {
        directVideosSeconds += parseDurationToSeconds(video.duration);
      }
    });
    totalSeconds += directVideosSeconds;

    // 确定第一个视频
    const firstVideo = directVideos[0];
    if (firstVideo) {
      const directVideosChapter: ChapterWithVideos = {
        id: courseChapter.id.toString() + '_direct',
        title: firstVideo.videoName || courseChapter.name,
        chapterName: courseChapter.name,
        videoUrl: firstVideo.videoUrl || '',
        duration: secondsToDuration(directVideosSeconds),
        uploadDate: firstVideo.createdAt || courseChapter.createdAt || new Date().toISOString().split('T')[0],
        description: firstVideo.description || courseChapter.description || undefined,
        videos: directVideos,
        subChapters: undefined,
      };
      chaptersWithVideos.unshift(directVideosChapter); // 放在最前面
    }
  }
  
  // 如果课程下没有任何有视频的章节和直接视频，返回 null（不显示该课程）
  if (chaptersWithVideos.length === 0) {
    return null;
  }
  
  const chapters = chaptersWithVideos;

  // 计算课程的总时长和章节数量
  const totalDuration = secondsToDuration(totalSeconds);
  const chapterCount = chapters.length;

  return {
    id: courseChapter.id.toString(),
    title: courseChapter.name,
    coverUrl: '', // 课程封面需要从其他地方获取，或者使用默认值
    chapters: chapters as Chapter[], // 类型转换
    createdDate: courseChapter.createdAt || new Date().toISOString().split('T')[0],
    description: courseChapter.description || undefined,
    chapterCount: chapterCount,
    totalDuration: totalDuration,
  };
}

export function CourseManager({ enterprise, onBack, onUpdate }: CourseManagerProps) {
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(
    enterprise.courses.length > 0 ? enterprise.courses[0] : null
  );
  const [showAddChapter, setShowAddChapter] = useState(false);
  const [playingChapter, setPlayingChapter] = useState<Chapter | null>(null);
  const [showDeleteChapterModal, setShowDeleteChapterModal] = useState(false);
  const [showDeleteVideoModal, setShowDeleteVideoModal] = useState(false);
  const [chapterToDelete, setChapterToDelete] = useState<string | null>(null);
  const [videoToDelete, setVideoToDelete] = useState<{ chapterId: string; videoId: number; videoName: string } | null>(null);
  const [deletingChapter, setDeletingChapter] = useState(false);
  const [deletingVideo, setDeletingVideo] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [loadingChapters, setLoadingChapters] = useState(false);
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set());
  
  // 使用 ref 存储缓存，避免重新渲染时丢失
  const cacheRef = useRef<CacheData>(createCache());
  // 使用 ref 存储 enterprise，避免依赖项变化导致循环调用
  const enterpriseRef = useRef(enterprise);
  enterpriseRef.current = enterprise;
  // 使用 ref 存储 onUpdate，避免依赖项变化导致循环调用
  const onUpdateRef = useRef(onUpdate);
  onUpdateRef.current = onUpdate;
  
  // 清除指定章节及其子章节的缓存（内部递归函数）
  const clearChapterCacheRecursive = useCallback((chapterId: number, cache: CacheData) => {
    // 先获取子章节
    const subChapters = cache.chapters.get(chapterId) || [];
    
    // 递归清除子章节缓存
    subChapters.forEach(subChapter => {
      clearChapterCacheRecursive(subChapter.id, cache);
    });
    
    // 删除当前章节的缓存
    cache.chapterData.delete(chapterId);
    cache.videos.delete(chapterId);
    cache.chapters.delete(chapterId);
    cache.lastUpdate.delete(chapterId);
  }, []);
  
  // 清除指定章节及其子章节的缓存（公共接口）
  const clearChapterCache = useCallback((chapterId: number) => {
    clearChapterCacheRecursive(chapterId, cacheRef.current);
  }, [clearChapterCacheRecursive]);
  
  // 清除课程缓存
  const clearCourseCache = useCallback((courseId: number) => {
    const cache = cacheRef.current;
    cache.chapters.delete(courseId);
    cache.videos.delete(courseId); // 清除课程本身的视频缓存
    cache.lastUpdate.delete(courseId);
    
    // 清除课程下所有章节的缓存
    const courseChapters = cache.chapters.get(courseId) || [];
    courseChapters.forEach(chapter => {
      clearChapterCache(chapter.id);
    });
  }, [clearChapterCache]);

  // 加载单个课程的章节数据
  const loadCourseChapters = useCallback(async (course: Course, forceRefresh: boolean = false) => {
    if (!course?.id) return;

    try {
      // 如果已有章节数据且不强制刷新，检查是否需要更新
      if (!forceRefresh && course.chapters && course.chapters.length > 0) {
        // 检查缓存是否仍然有效
        const cache = cacheRef.current;
        const courseId = Number(course.id);
        const cachedChapters = cache.chapters.get(courseId);
        
        if (cachedChapters && cachedChapters.length === course.chapters.length) {
          // 章节数量相同，使用现有数据
          setLoadingChapters(false);
          return;
        }
      }
      
      setLoadingChapters(true);
      const courseId = Number(course.id);
      const cache = cacheRef.current;
      
      // 先检查课程本身是否有直接视频
      let directVideos: CourseVideo[] = [];
      if (cache.videos.has(courseId)) {
        directVideos = cache.videos.get(courseId)!;
      } else {
        const directVideosResponse = await getCourseVideosByChapterId(courseId);
        directVideos = directVideosResponse.data || [];
        cache.videos.set(courseId, directVideos);
      }
      
      // 获取课程下的章节（type=1，pid=courseId）
      let chapterChapters: CourseChapter[] = [];
      if (cache.chapters.has(courseId)) {
        chapterChapters = cache.chapters.get(courseId)!;
      } else {
        const chaptersResponse = await getChaptersByPid(courseId);
        chapterChapters = chaptersResponse.data || [];
        cache.chapters.set(courseId, chapterChapters);
      }

      // 递归加载每个章节下的视频，只保留有视频的章节（使用缓存）
      let totalSeconds = 0;
      const chaptersWithVideos: ChapterWithVideos[] = [];
      
      for (const chapterChapter of chapterChapters) {
        const chapterWithVideos = await findChaptersWithVideosRecursively(chapterChapter, cache);
        if (chapterWithVideos) {
          // 递归累加该章节及其所有子章节的视频时长
          totalSeconds += calculateChapterTotalDuration(chapterWithVideos);
          chaptersWithVideos.push(chapterWithVideos);
        }
      }
      
      // 如果课程有直接视频，创建一个章节来包含这些视频
      if (directVideos.length > 0) {
        // 计算直接视频的总时长
        let directVideosSeconds = 0;
        directVideos.forEach(video => {
          if (video.duration) {
            directVideosSeconds += parseDurationToSeconds(video.duration);
          }
        });
        totalSeconds += directVideosSeconds;

        // 确定第一个视频
        const firstVideo = directVideos[0];
        if (firstVideo) {
          const directVideosChapter: ChapterWithVideos = {
            id: courseId.toString() + '_direct',
            title: firstVideo.videoName || course.title,
            chapterName: course.title,
            videoUrl: firstVideo.videoUrl || '',
            duration: secondsToDuration(directVideosSeconds),
            uploadDate: firstVideo.createdAt || course.createdDate || new Date().toISOString().split('T')[0],
            description: firstVideo.description || course.description || undefined,
            videos: directVideos,
            subChapters: undefined,
          };
          chaptersWithVideos.unshift(directVideosChapter); // 放在最前面
        }
      }
      
      const chapters = chaptersWithVideos;

      // 计算总时长
      const totalDuration = secondsToDuration(totalSeconds);

      // 更新选中课程的章节数据
      const updatedCourse: Course = {
        ...course,
        chapters: chapters as Chapter[], // 类型转换
        chapterCount: chapters.length,
        totalDuration: totalDuration,
      };

      setSelectedCourse(updatedCourse);

      // 同时更新 enterprise 中的课程数据
      const currentEnterprise = enterpriseRef.current;
      const updatedCourses = currentEnterprise.courses.map((c) =>
        c.id === course.id ? updatedCourse : c
      );

      // 检查数据是否真的变化了，避免不必要的更新
      const coursesChanged = updatedCourses.some((c, index) => {
        const oldCourse = currentEnterprise.courses[index];
        return !oldCourse || c.id !== oldCourse.id || 
               c.chapterCount !== oldCourse.chapterCount ||
               c.totalDuration !== oldCourse.totalDuration;
      });

      if (coursesChanged || updatedCourses.length !== currentEnterprise.courses.length) {
        const updatedEnterprise: Enterprise = {
          ...currentEnterprise,
          courses: updatedCourses,
        };
        onUpdateRef.current(updatedEnterprise);
      }
    } catch (error: any) {
      console.error('加载章节数据失败:', error);
      notifications.show({
        title: '加载失败',
        message: error.message || '加载章节数据失败，请稍后重试',
        color: 'red',
      });
    } finally {
      setLoadingChapters(false);
    }
  }, []);

  // 加载课程列表
  const loadCourses = useCallback(async (forceRefresh: boolean = false) => {
    const currentEnterprise = enterpriseRef.current;
    const enterpriseId = currentEnterprise.id ? Number(currentEnterprise.id) : null;
    if (!enterpriseId) return;

    try {
      setLoadingCourses(true);
      const cache = cacheRef.current;
      
      // 如果已有缓存且不强制刷新，检查是否需要更新
      if (!forceRefresh && currentEnterprise.courses.length > 0) {
        // 检查缓存是否仍然有效（简单检查：如果课程数量相同，认为缓存有效）
        const directoriesResponse = await getDirectories(enterpriseId);
        const courseChapters: CourseChapter[] = directoriesResponse.data || [];
        
        if (courseChapters.length === currentEnterprise.courses.length) {
          // 课程数量相同，使用现有数据，不更新避免循环调用
          setLoadingCourses(false);
          return;
        }
      }
      
      // 获取所有课程目录（type=0）
      const directoriesResponse = await getDirectories(enterpriseId);
      const courseChapters: CourseChapter[] = directoriesResponse.data || [];

      // 递归转换每个课程，即使没有视频也显示目录
      const coursesResults = await Promise.all(
        courseChapters.map(courseChapter => transformCourseRecursive(courseChapter, cache))
      );
      const courses: Course[] = coursesResults.filter((course): course is Course => course !== null);

      // 检查数据是否真的变化了，避免不必要的更新
      const coursesChanged = courses.length !== currentEnterprise.courses.length ||
        courses.some((c, index) => {
          const oldCourse = currentEnterprise.courses[index];
          return !oldCourse || c.id !== oldCourse.id;
        });

      if (coursesChanged) {
        // 更新企业数据
        const updatedEnterprise: Enterprise = {
          ...currentEnterprise,
          courses: courses,
        };
        onUpdateRef.current(updatedEnterprise);
      }

      // 如果有课程且当前没有选中课程，选中第一个
      setSelectedCourse(prevSelected => {
        if (courses.length > 0 && !prevSelected) {
          return courses[0];
        } else if (prevSelected) {
          // 更新选中的课程
          const updatedSelectedCourse = courses.find(c => c.id === prevSelected.id);
          if (updatedSelectedCourse) {
            return updatedSelectedCourse;
          } else if (courses.length > 0) {
            return courses[0];
          } else {
            return null;
          }
        }
        return prevSelected;
      });
    } catch (error: any) {
      console.error('加载课程列表失败:', error);
      notifications.show({
        title: '加载失败',
        message: error.message || '加载课程列表失败，请稍后重试',
        color: 'red',
      });
    } finally {
      setLoadingCourses(false);
    }
  }, []);

  // 初始加载课程列表
  useEffect(() => {
    // 只在 enterprise.id 变化且没有课程时加载
    if (enterprise.courses.length === 0 && enterprise.id) {
      loadCourses();
    }
  }, [enterprise.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // 当选中课程变化时，重新加载该课程的章节数据（使用缓存）
  useEffect(() => {
    if (selectedCourse && enterpriseRef.current.courses.length > 0) {
      // 检查是否已有章节数据，如果有则使用缓存
      const courseFromEnterprise = enterpriseRef.current.courses.find(c => c.id === selectedCourse.id);
      if (courseFromEnterprise && courseFromEnterprise.chapters && courseFromEnterprise.chapters.length > 0) {
        // 已有数据，不需要重新加载
        return;
      }
      loadCourseChapters(selectedCourse, false);
    }
  }, [selectedCourse?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAddChapter = async (_chapter: Chapter) => {
    setShowAddChapter(false);
    
    // 保存当前选中的课程ID（如果有）
    const currentCourseId = selectedCourse?.id;
    
    // 清除相关缓存，强制刷新
    if (currentCourseId) {
      clearCourseCache(Number(currentCourseId));
    }
    
    // 重新加载课程数据（强制刷新）
    await loadCourses(true);
    
    // 如果有选中的课程，重新加载章节列表（强制刷新）
    if (currentCourseId) {
      const updatedCourse = enterprise.courses.find(c => c.id === currentCourseId);
      if (updatedCourse) {
        await loadCourseChapters(updatedCourse, true);
      }
    }
  };

  const handleDeleteChapter = (chapterId: string) => {
    if (!selectedCourse) return;
    setChapterToDelete(chapterId);
    setShowDeleteChapterModal(true);
  };

  const confirmDeleteChapter = async () => {
    if (!selectedCourse || !chapterToDelete) return;

    try {
      setDeletingChapter(true);
      const chapterId = Number(chapterToDelete);
      
      // 删除章节（type=1的章节）
      const response = await deleteCourseChapter(chapterId);
      
      if (response.code === 200 || response.code === 0) {
        notifications.show({
          title: '删除成功',
          message: '章节已成功删除',
          color: 'green',
        });
        
        // 清除章节缓存
        clearChapterCache(chapterId);
        if (selectedCourse?.id) {
          clearCourseCache(Number(selectedCourse.id));
        }
        
        setShowDeleteChapterModal(false);
        setChapterToDelete(null);
        
        // 重新加载当前课程的章节数据（强制刷新）
        await loadCourseChapters(selectedCourse, true);
        
        // 重新加载课程列表以更新章节数量（强制刷新）
        await loadCourses(true);
      } else {
        throw new Error(response.message || '删除章节失败');
      }
    } catch (error: any) {
      console.error('删除章节失败:', error);
      notifications.show({
        title: '删除失败',
        message: error.message || '删除章节失败，请稍后重试',
        color: 'red',
      });
    } finally {
      setDeletingChapter(false);
    }
  };

  const handleDeleteVideo = (chapterId: string, videoId: number, videoName: string) => {
    setVideoToDelete({ chapterId, videoId, videoName });
    setShowDeleteVideoModal(true);
  };

  const confirmDeleteVideo = async () => {
    if (!selectedCourse || !videoToDelete) return;

    try {
      setDeletingVideo(true);
      
      // 删除视频
      const response = await deleteCourseVideo(videoToDelete.videoId);
      
      if (response.code === 200 || response.code === 0) {
        notifications.show({
          title: '删除成功',
          message: '视频已成功删除',
          color: 'green',
        });
        
        // 清除相关缓存
        // 如果是顶级目录的视频（chapterId 以 '_direct' 结尾），只清除课程缓存
        if (videoToDelete.chapterId.endsWith('_direct')) {
          if (selectedCourse?.id) {
            clearCourseCache(Number(selectedCourse.id));
          }
        } else {
          const chapterId = Number(videoToDelete.chapterId);
          clearChapterCache(chapterId);
          if (selectedCourse?.id) {
            clearCourseCache(Number(selectedCourse.id));
          }
        }
        
        setShowDeleteVideoModal(false);
        setVideoToDelete(null);
        
        // 重新加载当前课程的章节数据（强制刷新）
        await loadCourseChapters(selectedCourse, true);
        
        // 重新加载课程列表以更新总时长（强制刷新）
        await loadCourses(true);
      } else {
        throw new Error(response.message || '删除视频失败');
      }
    } catch (error: any) {
      console.error('删除视频失败:', error);
      notifications.show({
        title: '删除失败',
        message: error.message || '删除视频失败，请稍后重试',
        color: 'red',
      });
    } finally {
      setDeletingVideo(false);
    }
  };

  // 递归渲染章节组件
  const renderChapter = (chapter: ChapterWithVideos, level: number = 0) => {
    const isExpanded = expandedChapters.has(chapter.id);
    const hasDirectVideos = chapter.videos && chapter.videos.length > 0;
    const hasSubChapters = chapter.subChapters && chapter.subChapters.length > 0;
    const hasContent = hasDirectVideos || hasSubChapters;
    const chapterName = chapter.chapterName || chapter.title;
    
    // 判断是否是顶级目录（课程的直接视频）
    const isTopLevelDirect = chapter.id.endsWith('_direct');
    
    // 计算总视频数（包括子章节中的视频）
    const getTotalVideoCount = (ch: ChapterWithVideos): number => {
      let count = ch.videos ? ch.videos.length : 0;
      if (ch.subChapters) {
        ch.subChapters.forEach(subCh => {
          count += getTotalVideoCount(subCh);
        });
      }
      return count;
    };
    const totalVideoCount = getTotalVideoCount(chapter);
    
    // 如果是顶级目录的直接视频，不显示章节卡片，直接显示视频列表
    if (isTopLevelDirect && hasDirectVideos) {
      return (
        <Stack gap="xs" key={chapter.id}>
          {chapter.videos.map((video) => (
            <Paper
              key={video.id}
              p="sm"
              withBorder
              className="hover:shadow-sm transition-all cursor-pointer"
              onClick={() => {
                setPlayingChapter({
                  id: chapter.id,
                  title: video.videoName,
                  videoUrl: video.videoUrl || '',
                  duration: video.duration || '00:00',
                  uploadDate: video.createdAt || chapter.uploadDate,
                  description: video.description || undefined,
                });
              }}
            >
              <Group justify="space-between" align="center" gap="md">
                <Stack gap={4} className="flex-1">
                  <Group gap="xs" align="center">
                    <Play size={16} weight="fill" className="text-blue-500" />
                    <Text fw={500} size="sm">
                      {video.videoName}
                    </Text>
                    {video.duration && video.duration !== '00:00' && (
                      <Text size="xs" c="dimmed" style={{ 
                        backgroundColor: 'rgba(0, 0, 0, 0.05)', 
                        padding: '2px 6px', 
                        borderRadius: '4px',
                        whiteSpace: 'nowrap'
                      }}>
                        {formatDuration(video.duration)}
                      </Text>
                    )}
                  </Group>
                  {video.description && (
                    <Text size="xs" c="dimmed" lineClamp={1}>
                      {video.description}
                    </Text>
                  )}
                </Stack>
                <Group gap="xs" align="center">
                  {video.videoUrl && (
                    <div 
                      className="relative w-20 h-14 rounded-lg overflow-hidden bg-gray-200 shrink-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPlayingChapter({
                          id: chapter.id,
                          title: video.videoName,
                          videoUrl: video.videoUrl || '',
                          duration: video.duration || '00:00',
                          uploadDate: video.createdAt || chapter.uploadDate,
                          description: video.description || undefined,
                        });
                      }}
                    >
                      <FilePreview
                        filePath={video.videoUrl}
                        fileName={video.videoName}
                        width="100%"
                        height="100%"
                        fit="cover"
                        showPlayButton={true}
                      />
                    </div>
                  )}
                  {video.id && (
                    <ActionIcon
                      variant="subtle"
                      color="red"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteVideo(chapter.id, video.id!, video.videoName);
                      }}
                    >
                      <Trash size={16} />
                    </ActionIcon>
                  )}
                </Group>
              </Group>
            </Paper>
          ))}
          
          {/* 递归渲染子章节 */}
          {hasSubChapters && chapter.subChapters!.map((subChapter) => 
            renderChapter(subChapter, level + 1)
          )}
        </Stack>
      );
    }
    
    return (
      <Paper
        key={chapter.id}
        shadow="sm"
        p="md"
        withBorder
        className="hover:shadow-md transition-all"
        style={{ marginLeft: level > 0 ? `${level * 24}px` : '0' }}
      >
        <Stack gap="xs">
          {/* 章节头部 */}
          <Group justify="space-between" align="center" gap="md">
            <Group 
              gap="xs" 
              align="center" 
              className="flex-1 cursor-pointer"
              onClick={() => {
                if (hasContent) {
                  setExpandedChapters(prev => {
                    const newSet = new Set(prev);
                    if (newSet.has(chapter.id)) {
                      newSet.delete(chapter.id);
                    } else {
                      newSet.add(chapter.id);
                    }
                    return newSet;
                  });
                }
              }}
            >
              {/* 展开/折叠图标 */}
              {hasContent && (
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
              {!hasContent && (
                <Box style={{ width: 28 }} />
              )}

              {/* 章节名称 */}
              <Stack gap={0} className="flex-1">
                <Text fw={500} size="md">
                  {chapterName}
                </Text>
                {hasContent && (
                  <Text size="xs" c="dimmed">
                    {totalVideoCount} 个视频
                  </Text>
                )}
              </Stack>
            </Group>

            {/* Delete Icon */}
            <ActionIcon
              variant="subtle"
              color="red"
              size="lg"
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteChapter(chapter.id);
              }}
            >
              <Trash size={20} />
            </ActionIcon>
          </Group>

          {/* 展开内容：直接视频和子章节 */}
          {hasContent && (
            <Collapse in={isExpanded}>
              <Box mt="sm" pl="xl" style={{ borderLeft: '2px solid #e9ecef' }}>
                <Stack gap="xs">
                  {/* 渲染直接视频 */}
                  {hasDirectVideos && chapter.videos.map((video) => (
                    <Paper
                      key={video.id}
                      p="sm"
                      withBorder
                      className="hover:shadow-sm transition-all cursor-pointer"
                      onClick={() => {
                        setPlayingChapter({
                          id: chapter.id,
                          title: video.videoName,
                          videoUrl: video.videoUrl || '',
                          duration: video.duration || '00:00',
                          uploadDate: video.createdAt || chapter.uploadDate,
                          description: video.description || undefined,
                        });
                      }}
                    >
                      <Group justify="space-between" align="center" gap="md">
                        <Stack gap={4} className="flex-1">
                          <Group gap="xs" align="center">
                            <Play size={16} weight="fill" className="text-blue-500" />
                            <Text fw={500} size="sm">
                              {video.videoName}
                            </Text>
                            {video.duration && video.duration !== '00:00' && (
                              <Text size="xs" c="dimmed" style={{ 
                                backgroundColor: 'rgba(0, 0, 0, 0.05)', 
                                padding: '2px 6px', 
                                borderRadius: '4px',
                                whiteSpace: 'nowrap'
                              }}>
                                {formatDuration(video.duration)}
                              </Text>
                            )}
                          </Group>
                          {video.description && (
                            <Text size="xs" c="dimmed" lineClamp={1}>
                              {video.description}
                            </Text>
                          )}
                        </Stack>
                        <Group gap="xs" align="center">
                          {video.videoUrl && (
                            <div 
                              className="relative w-20 h-14 rounded-lg overflow-hidden bg-gray-200 shrink-0"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPlayingChapter({
                                  id: chapter.id,
                                  title: video.videoName,
                                  videoUrl: video.videoUrl || '',
                                  duration: video.duration || '00:00',
                                  uploadDate: video.createdAt || chapter.uploadDate,
                                  description: video.description || undefined,
                                });
                              }}
                            >
                              <FilePreview
                                filePath={video.videoUrl}
                                fileName={video.videoName}
                                width="100%"
                                height="100%"
                                fit="cover"
                                showPlayButton={true}
                              />
                            </div>
                          )}
                          {video.id && (
                            <ActionIcon
                              variant="subtle"
                              color="red"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteVideo(chapter.id, video.id!, video.videoName);
                              }}
                            >
                              <Trash size={16} />
                            </ActionIcon>
                          )}
                        </Group>
                      </Group>
                    </Paper>
                  ))}
                  
                  {/* 递归渲染子章节 */}
                  {hasSubChapters && chapter.subChapters!.map((subChapter) => 
                    renderChapter(subChapter, level + 1)
                  )}
                </Stack>
              </Box>
            </Collapse>
          )}
        </Stack>
      </Paper>
    );
  };

  // 格式化时长：将 HH:MM:SS 格式转换为可读格式
  const formatDuration = (duration?: string): string => {
    if (!duration || duration === '00:00:00' || duration === '0:00') {
      return '0分钟';
    }
    
    // 处理 HH:MM:SS 格式
    const parts = duration.split(':').map(Number);
    if (parts.length === 3) {
      const hours = parts[0];
      const minutes = parts[1];
      const seconds = parts[2];
      
      if (hours > 0) {
        return `${hours}小时 ${minutes}分钟`;
      } else if (minutes > 0) {
        return `${minutes}分钟 ${seconds}秒`;
      } else {
        return `${seconds}秒`;
      }
    } else if (parts.length === 2) {
      // 处理 MM:SS 格式
      const minutes = parts[0];
      const seconds = parts[1];
      if (minutes > 0) {
        return `${minutes}分钟 ${seconds}秒`;
      } else {
        return `${seconds}秒`;
      }
    }
    
    return duration;
  };

  // 没有课程时的空状态
  if (loadingCourses || (enterprise.courses.length === 0 && !loadingCourses)) {
    return (
      <div className="w-full">
        {/* Header Section */}
        <Group justify="space-between" align="flex-start" className="mb-8">
          <Group gap="md" align="flex-start">
            <ActionIcon
              variant="light"
              onClick={onBack}
              size="lg"
              className="rounded-full"
            >
              <ArrowLeft size={20} />
            </ActionIcon>
            <Stack gap={4}>
              <Group gap="xs" align="center">
                <Building size={20} weight="duotone" className="text-gray-600" />
                <Title order={2} fw={700}>
                  {enterprise.name}
                  {enterprise.universityName && `（${enterprise.universityName}）`}
                </Title>
              </Group>
              <Text size="sm" c="dimmed" style={{ marginLeft: '28px' }}>
                培训课程管理
              </Text>
            </Stack>
          </Group>
          <Button
            leftSection={<Plus size={18} />}
            onClick={() => setShowAddChapter(true)}
            className="bg-blue-500 hover:bg-blue-600"
            size="md"
          >
            上传视频
          </Button>
        </Group>

        {/* Empty State or Loading */}
        {loadingCourses ? (
          <div className="flex flex-col items-center justify-center" style={{ minHeight: '400px', paddingTop: '80px', paddingBottom: '80px' }}>
            <Loader size="lg" />
            <Text size="sm" c="dimmed" mt="md">加载中...</Text>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center" style={{ minHeight: '400px', paddingTop: '80px', paddingBottom: '80px' }}>
            <FolderOpen size={120} weight="duotone" className="text-gray-300" style={{ marginBottom: '24px' }} />
            <Text size="xl" fw={500} style={{ marginBottom: '32px', color: '#000' }}>
              暂无培训课程
            </Text>
            <Button
              leftSection={<Plus size={20} />}
              onClick={() => setShowAddChapter(true)}
              className="bg-blue-500 hover:bg-blue-600"
              size="lg"
            >
              上传第一个视频
            </Button>
          </div>
        )}

        {/* Upload Video Modal */}
        <AddChapterModal
          opened={showAddChapter}
          onClose={() => setShowAddChapter(false)}
          onSubmit={handleAddChapter}
          enterpriseId={Number(enterprise.id)}
        />
      </div>
    );
  }

  const totalDuration = selectedCourse ? formatDuration(selectedCourse.totalDuration) : '0分钟';

  return (
    <div className="w-full">
      {/* Top Header */}
      <Group gap="md" className="mb-6" align="flex-start" justify="space-between">
        <Group gap="md" align="flex-start">
          <ActionIcon
            variant="light"
            onClick={onBack}
            size="lg"
            className="rounded-full bg-gray-100 hover:bg-gray-200"
          >
            <ArrowLeft size={20} />
          </ActionIcon>
          <Stack gap={4}>
            <Group gap="xs" align="center">
              <Building size={20} weight="duotone" className="text-gray-600" />
              <Title order={2} fw={700}>
                {enterprise.name}
                {enterprise.universityName && `（${enterprise.universityName}）`}
              </Title>
            </Group>
            <Text size="sm" c="dimmed" style={{ marginLeft: '28px' }}>
              培训课程管理
            </Text>
          </Stack>
        </Group>
        <Button
          leftSection={<Plus size={18} />}
          onClick={() => setShowAddChapter(true)}
          className="bg-blue-500 hover:bg-blue-600"
          size="md"
        >
          上传视频
        </Button>
      </Group>

      {/* Main Content: Left Course List + Right Course Detail */}
      <Grid gutter="lg">
        {/* Left: Course List */}
        <Grid.Col span={{ base: 12, md: 4 }}>
          <Paper shadow="sm" p="md" withBorder className="h-full">
            <Stack gap="md">
              <Group justify="space-between" align="center">
                <Title order={4}>课程列表</Title>
                <Text size="sm" c="dimmed">
                  {enterprise.courses.length} 个课程
                </Text>
              </Group>
              <ScrollArea h="calc(100vh - 300px)">
                <Stack gap="sm">
                  {enterprise.courses.map((course) => {
                    const courseDuration = formatDuration(course.totalDuration);
                    const isSelected = selectedCourse?.id === course.id;
                    const chapterCount = course.chapterCount ?? (course.chapters?.length || 0);
                    return (
                      <Paper
                        key={course.id}
                        p="md"
                        withBorder
                        style={{
                          borderWidth: isSelected ? '2px' : '1px',
                          borderColor: isSelected ? '#3b82f6' : undefined,
                          borderStyle: 'solid',
                        }}
                        className={`cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-blue-50 shadow-md'
                            : 'hover:shadow-md hover:border-gray-300'
                        }`}
                        onClick={() => setSelectedCourse(course)}
                      >
                        <Stack gap="xs">
                          <Title order={5} lineClamp={2} fw={600}>
                            {course.title}
                          </Title>
                          {course.description && (
                            <Text size="xs" c="dimmed" lineClamp={2}>
                              {course.description}
                            </Text>
                          )}
                          <Group gap="xs" justify="space-between">
                            <Text size="xs" c="dimmed">
                              {chapterCount} 个章节
                            </Text>
                            <Text size="xs" c="dimmed">
                              {courseDuration}
                            </Text>
                          </Group>
                          <Text size="xs" c="dimmed">
                            创建于 {course.createdDate ? new Date(course.createdDate).toLocaleString('zh-CN', { 
                              year: 'numeric', 
                              month: '2-digit', 
                              day: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit'
                            }) : '未知'}
                          </Text>
                        </Stack>
                      </Paper>
                    );
                  })}
                </Stack>
              </ScrollArea>
            </Stack>
          </Paper>
        </Grid.Col>

        {/* Right: Course Detail */}
        <Grid.Col span={{ base: 12, md: 8 }}>
          {selectedCourse ? (
            <Stack gap="md">
              {/* Course Header */}
              <Paper shadow="sm" p="lg" withBorder>
                <Stack gap="md">
                  <Title order={2} fw={700}>
                    {selectedCourse.title}
                  </Title>
                  {selectedCourse.description && (
                    <Text size="sm" c="dimmed" lineClamp={2}>
                      {selectedCourse.description}
                    </Text>
                  )}
                  <Group gap="md">
                    <Text size="sm" c="dimmed">
                      {selectedCourse.chapterCount ?? (selectedCourse.chapters?.length || 0)} 个章节
                    </Text>
                    <Text size="sm" c="dimmed">
                      总时长 {totalDuration}
                    </Text>
                    <Text size="sm" c="dimmed">
                      创建于 {selectedCourse.createdDate ? new Date(selectedCourse.createdDate).toLocaleString('zh-CN', { 
                        year: 'numeric', 
                        month: '2-digit', 
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit'
                      }) : '未知'}
                    </Text>
                  </Group>
                </Stack>
              </Paper>

              {/* Action Buttons */}
              <Group gap="md">
                <Button
                  leftSection={<Plus size={18} />}
                  onClick={() => setShowAddChapter(true)}
                  className="flex-1 bg-blue-500 hover:bg-blue-600"
                  size="md"
                >
                  添加章节
                </Button>
              </Group>

              {/* Chapters List */}
              <Stack gap="md">
                <Title order={4}>课程章节</Title>
                {loadingChapters ? (
                  <Paper shadow="sm" p="xl" withBorder className="text-center">
                    <Stack align="center" gap="md">
                      <Loader size="md" />
                      <Text c="dimmed">加载章节中...</Text>
                    </Stack>
                  </Paper>
                ) : selectedCourse.chapters.length === 0 ? (
                  <Paper shadow="sm" p="xl" withBorder className="text-center">
                    <Text c="dimmed">暂无章节，点击上方按钮添加章节</Text>
                  </Paper>
                ) : (
                  <Stack gap="sm">
                    {selectedCourse.chapters.map((chapter) => {
                      const chapterWithVideos = chapter as ChapterWithVideos;
                      return renderChapter(chapterWithVideos, 0);
                    })}
                  </Stack>
                )}
              </Stack>
            </Stack>
          ) : (
            <Paper shadow="sm" p="xl" withBorder className="text-center">
              <Stack gap="md" align="center">
                <FolderOpen size={80} weight="duotone" className="text-gray-300" />
                <Text c="dimmed" size="lg">
                  请从左侧选择一个课程查看详情
                </Text>
              </Stack>
            </Paper>
          )}
        </Grid.Col>
      </Grid>

      {/* Video Player Modal */}
      <Modal
        opened={!!playingChapter}
        onClose={() => setPlayingChapter(null)}
        title={playingChapter?.title || ''}
        centered
        size="xl"
        styles={{
          body: { padding: 0 },
        }}
      >
        {playingChapter && (() => {
          // 构建完整的视频URL
          const getVideoUrl = (): string => {
            const videoUrl = playingChapter.videoUrl;
            if (!videoUrl) return '';
            
            // 如果已经是完整URL，直接返回
            if (videoUrl.startsWith('http://') || videoUrl.startsWith('https://')) {
              return videoUrl;
            }
            
            // 规范化baseUrl
            const previewBaseUrl = 'https://doc.corporate-advisory.cn';
            const normalizedBaseUrl = previewBaseUrl.endsWith('/') 
              ? previewBaseUrl.slice(0, -1) 
              : previewBaseUrl;
            
            // 规范化videoPath：确保以/开头
            const normalizedPath = videoUrl.startsWith('/') ? videoUrl : `/${videoUrl}`;
            
            // 拼接完整URL
            return `${normalizedBaseUrl}${normalizedPath}`;
          };

          const videoUrl = getVideoUrl();

          return (
            <Box style={{ position: 'relative', width: '100%', paddingTop: '56.25%', background: '#000' }}>
              <video
                key={playingChapter.id}
                src={videoUrl}
                controls
                autoPlay
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                }}
              >
                您的浏览器不支持视频播放
              </video>
            </Box>
          );
        })()}
      </Modal>

      {/* Add Chapter Modal */}
      <AddChapterModal
        opened={showAddChapter}
        onClose={() => setShowAddChapter(false)}
        onSubmit={handleAddChapter}
        enterpriseId={Number(enterprise.id)}
      />

      {/* Delete Chapter Confirmation Modal */}
      <DeleteConfirmModal
        opened={showDeleteChapterModal}
        onClose={() => {
          setShowDeleteChapterModal(false);
          setChapterToDelete(null);
        }}
        onConfirm={confirmDeleteChapter}
        title="确认删除章节"
        itemName={selectedCourse?.chapters.find(ch => ch.id === chapterToDelete)?.title || ''}
        loading={deletingChapter}
      />

      {/* Delete Video Confirmation Modal */}
      <DeleteConfirmModal
        opened={showDeleteVideoModal}
        onClose={() => {
          setShowDeleteVideoModal(false);
          setVideoToDelete(null);
        }}
        onConfirm={confirmDeleteVideo}
        title="确认删除视频"
        itemName={videoToDelete?.videoName || ''}
        loading={deletingVideo}
      />
    </div>
  );
}
