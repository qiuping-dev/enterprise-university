import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Button,  Text,  Loader, Tabs, ScrollArea } from '@mantine/core';
import { ArrowLeft, Play, MonitorPlay, Clock, CaretDown, CaretRight, Exam as ExamIcon, Robot, Bookmark, Note, FileText, CheckCircle } from '@phosphor-icons/react';
import { 
  getCourseDetailById, 
  type CourseChapter, 
  type CourseVideo, 
  type ChapterWithVideos,
  updateVideoProgress,
  getVideoProgress,
  getCourseProgress,
  getUserCourseByCourseId,
  type VideoProgress,
  type CourseProgressInfo
} from '../../api/course';
import { getUserAttempts, getExam, type ExamAttempt, type Exam } from '../../api/exam';
import { recordVideoWatch } from '../../api/video';

// 构建完整的预览URL
const buildPreviewUrl = (filePath: string, baseUrl: string = 'https://doc.corporate-advisory.cn/'): string => {
  if (!filePath) return '';
  
  // 如果filePath已经是完整URL，直接返回
  if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
    return filePath;
  }
  
  // 规范化baseUrl：确保不以/结尾
  const normalizedBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  
  // 规范化filePath：确保以/开头
  const normalizedPath = filePath.startsWith('/') ? filePath : `/${filePath}`;
  
  // 拼接完整URL
  return `${normalizedBaseUrl}${normalizedPath}`;
};

export function CourseDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const universityId = (location.state as any)?.universityId;
  const [course, setCourse] = useState<CourseChapter | null>(null);
  const [chapters, setChapters] = useState<ChapterWithVideos[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState<CourseVideo | null>(null);
  const [expandedChapters, setExpandedChapters] = useState<Set<number>>(new Set());
  const [totalDuration, setTotalDuration] = useState<string>('00:00:00');
  const [chapterCount, setChapterCount] = useState<number>(0);
  // 存储每个章节的考试记录和试卷信息
  const [chapterExamData, setChapterExamData] = useState<Map<number, {
    attempts: ExamAttempt[];
    exam: Exam | null;
    latestAttempt: ExamAttempt | null;
  }>>(new Map());
  // 视频播放器引用
  const videoRef = useRef<HTMLVideoElement>(null);
  // 进度相关状态
  const [videoProgress, setVideoProgress] = useState<VideoProgress | null>(null);
  const [courseProgress, setCourseProgress] = useState<CourseProgressInfo | null>(null);
  const [userCourseId, setUserCourseId] = useState<number | null>(null);
  // 进度更新定时器
  const progressUpdateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // 整体进度更新定时器（防抖）
  const courseProgressUpdateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // 记录观看状态（防止重复记录）
  const hasRecordedWatchRef = useRef<Map<number, boolean>>(new Map());

  // 跳转到顶部
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  // 视频切换时更新视频源（不刷新页面）
  useEffect(() => {
    if (videoRef.current && selectedVideo) {
      const video = videoRef.current;
      const currentSrc = video.currentSrc || video.src;
      const newSrc = buildPreviewUrl(selectedVideo.videoUrl);
      
      if (currentSrc !== newSrc) {
        video.src = newSrc;
        video.load(); // 重新加载视频
        // 切换视频时重置观看记录状态，允许新视频记录观看
        // 注意：这里不重置当前视频，因为同一视频可能多次播放
      }
    }
  }, [selectedVideo]);

  // 加载课程进度数据（只依赖id）
  useEffect(() => {
    const loadCourseProgress = async () => {
      if (!id) {
        return;
      }
      
      const courseId = parseInt(id);
      
      try {
        // 获取用户课程关联ID
        const userCourse = await getUserCourseByCourseId(courseId);
        
        if (userCourse) {
          setUserCourseId(userCourse.id);
        }
        
        // 无论 userCourse 是否存在，都尝试加载整体进度
        // 因为后端可能会自动创建 userCourse，所以即使前端获取不到，也应该尝试加载进度
        const courseProgressData = await getCourseProgress(courseId);
        setCourseProgress(courseProgressData);
        
        // 如果之前 userCourse 为 null，但现在整体进度加载成功，说明后端已经创建了 userCourse
        // 尝试重新获取 userCourseId
        if (!userCourse && courseProgressData.videoProgresses.length > 0) {
          const retryUserCourse = await getUserCourseByCourseId(courseId);
          if (retryUserCourse) {
            setUserCourseId(retryUserCourse.id);
          }
        }
      } catch (error) {
        // 静默处理错误
      }
    };
    
    loadCourseProgress();
  }, [id]);

  // 加载视频进度数据（依赖selectedVideo）
  useEffect(() => {
    const loadVideoProgress = async () => {
      if (!selectedVideo || !id) return;
      
      try {
        const progress = await getVideoProgress(selectedVideo.id);
        setVideoProgress(progress);
      } catch (error) {
        // 静默处理错误
      }
    };
    
    loadVideoProgress();
  }, [selectedVideo, id]);

  // 视频加载完成后，恢复播放位置
  useEffect(() => {
    if (!videoRef.current || !selectedVideo) return;
    
    const video = videoRef.current;
    
    // 只有当进度数据存在且是当前视频的进度时才恢复
    if (!videoProgress || videoProgress.videoId !== selectedVideo.id) {
      return;
    }
    
    // 确保视频已加载元数据
    const restorePosition = () => {
      if (videoProgress.currentPosition > 0 && video.readyState >= 2) {
        // 确保播放位置不超过视频总时长
        if (videoProgress.currentPosition < video.duration) {
          video.currentTime = videoProgress.currentPosition;
        }
      }
    };
    
    // 如果视频已经加载了元数据，直接恢复
    if (video.readyState >= 2) {
      restorePosition();
    } else {
      // 否则等待元数据加载完成
      const handleLoadedMetadata = () => {
        restorePosition();
        video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      };
      video.addEventListener('loadedmetadata', handleLoadedMetadata);
      
      return () => {
        video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      };
    }
  }, [videoProgress, selectedVideo]);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (progressUpdateTimerRef.current) {
        clearTimeout(progressUpdateTimerRef.current);
      }
      if (courseProgressUpdateTimerRef.current) {
        clearTimeout(courseProgressUpdateTimerRef.current);
      }
    };
  }, []);

  // 统一的保存视频进度函数
  const saveCurrentVideoProgress = async (): Promise<void> => {
    if (!videoRef.current || !selectedVideo || !id) {
      return;
    }
    
    const video = videoRef.current;
    const currentPosition = Math.floor(video.currentTime);
    const totalDuration = Math.floor(video.duration);
    
    // 只要视频有总时长，就保存进度（即使 currentPosition 为 0，也表示用户已开始观看）
    if (totalDuration > 0 && !isNaN(currentPosition) && currentPosition >= 0) {
      // 构建进度数据，userCourseId 可以为 undefined，让后端自动查找
      const progressData: {
        userCourseId?: number;
        courseId: number;
        videoId: number;
        currentPosition: number;
        totalDuration: number;
      } = {
        courseId: parseInt(id),
        videoId: selectedVideo.id,
        currentPosition,
        totalDuration,
      };
      
      // 如果 userCourseId 存在，则传递；如果不存在，让后端自动查找
      if (userCourseId) {
        progressData.userCourseId = userCourseId;
      }
      
      try {
        const result = await updateVideoProgress(progressData);
        
        // 如果之前 userCourseId 为 null，现在从结果中获取并保存
        if (!userCourseId && result.userCourseId) {
          setUserCourseId(result.userCourseId);
        }
        
        // 保存成功后，更新整体进度（防抖，避免频繁请求）
        if (courseProgressUpdateTimerRef.current) {
          clearTimeout(courseProgressUpdateTimerRef.current);
        }
        courseProgressUpdateTimerRef.current = setTimeout(async () => {
          if (id) {
            try {
              const courseProgressData = await getCourseProgress(parseInt(id));
              setCourseProgress(courseProgressData);
            } catch (error) {
              // 静默处理错误
            }
          }
        }, 3000); // 3秒防抖
      } catch (error: any) {
        // 如果是用户未加入课程的错误，尝试获取 userCourseId
        if (error?.response?.data?.message?.includes('用户课程关联不存在') || 
            error?.response?.data?.message?.includes('请先加入课程')) {
          try {
            const courseId = parseInt(id);
            const userCourse = await getUserCourseByCourseId(courseId);
            if (userCourse) {
              setUserCourseId(userCourse.id);
            }
          } catch (fetchError) {
            // 静默处理错误
          }
        }
      }
    }
  };

  // 页面卸载和隐藏时保存进度
  useEffect(() => {
    // 页面隐藏时保存进度（更可靠的方式）
    const handleVisibilityChange = () => {
      if (document.hidden) {
        saveCurrentVideoProgress();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      
      // 组件卸载时也保存一次
      saveCurrentVideoProgress();
    };
  }, [selectedVideo, userCourseId, id]);

  // 将秒数转换为 HH:MM:SS 格式
  const secondsToDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    } else {
      return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
  };


  // 递归收集所有有考试的章节ID
  const collectExamChapters = (chapters: ChapterWithVideos[]): Array<{ chapterId: number; examId: number }> => {
    const result: Array<{ chapterId: number; examId: number }> = [];
    chapters.forEach(ch => {
      if (ch.chapter.requireExam === 1 && ch.chapter.examId) {
        result.push({ chapterId: ch.chapter.id, examId: ch.chapter.examId });
      }
      if (ch.subChapters.length > 0) {
        result.push(...collectExamChapters(ch.subChapters));
      }
    });
    return result;
  };

  // 获取章节的考试数据
  const fetchChapterExamData = async (_chapterId: number, examId: number) => {
    try {
      const [attempts, exam] = await Promise.all([
        getUserAttempts(examId),
        getExam(examId).catch(() => null) // 如果获取失败，返回null
      ]);
      
      // 找到最新的已完成考试记录（status=1）
      const completedAttempts = attempts.filter(a => a.status === 1);
      const latestAttempt = completedAttempts.length > 0 
        ? completedAttempts.sort((a, b) => {
            const aTime = a.finishedAt ? new Date(a.finishedAt).getTime() : 0;
            const bTime = b.finishedAt ? new Date(b.finishedAt).getTime() : 0;
            return bTime - aTime;
          })[0]
        : null;

      return {
        attempts,
        exam,
        latestAttempt
      };
    } catch (error) {
      return {
        attempts: [],
        exam: null,
        latestAttempt: null
      };
    }
  };

  useEffect(() => {
    const fetchCourseData = async () => {
      if (!id) return;

      try {
        setLoading(true);
        const courseId = parseInt(id);
        const data = await getCourseDetailById(courseId);
        const sortedChapters = data.chapters.sort((a, b) => a.chapter.sortOrder - b.chapter.sortOrder);
        setCourse(data.course);
        setChapters(sortedChapters);
        setTotalDuration(secondsToDuration(data.totalDuration));
        setChapterCount(data.chapterCount);
        
        // 默认展开所有章节
        const allChapterIds = new Set<number>();
        const collectChapterIds = (chapters: ChapterWithVideos[]) => {
          chapters.forEach(ch => {
            allChapterIds.add(ch.chapter.id);
            if (ch.subChapters.length > 0) {
              collectChapterIds(ch.subChapters);
            }
          });
        };
        collectChapterIds(sortedChapters);
        setExpandedChapters(allChapterIds);
        
        // 选择第一个视频
        const findFirstVideo = (chapters: ChapterWithVideos[]): CourseVideo | null => {
          for (const ch of chapters) {
            if (ch.videos.length > 0) {
              return ch.videos[0];
            }
            const subVideo = findFirstVideo(ch.subChapters);
            if (subVideo) return subVideo;
          }
          return null;
        };
        const firstVideo = findFirstVideo(sortedChapters);
        if (firstVideo) {
          setSelectedVideo(firstVideo);
        }

        // 只有当课程需要考试时，才获取考试数据
        // 检查课程是否需要考试（顶层课程的 requireExam）
        const courseNeedsExam = data.course.requireExam === 1;
        if (courseNeedsExam) {
          // 获取所有有考试的章节的考试数据
          const examChapters = collectExamChapters(sortedChapters);
          const examDataPromises = examChapters.map(({ chapterId, examId }) =>
            fetchChapterExamData(chapterId, examId).then(data => ({ chapterId, data }))
          );
          const examDataResults = await Promise.allSettled(examDataPromises);
          const newExamDataMap = new Map<number, { attempts: ExamAttempt[]; exam: Exam | null; latestAttempt: ExamAttempt | null }>();
          examDataResults.forEach((result) => {
            if (result.status === 'fulfilled') {
              newExamDataMap.set(result.value.chapterId, result.value.data);
            } else {
            }
          });
          setChapterExamData(newExamDataMap);
        }
      } catch (error) {
      } finally {
        setLoading(false);
      }
    };

    fetchCourseData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white">
        <Loader size="lg" />
        <Text className="mt-4 text-gray-600">加载中...</Text>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white">
        <Text className="mb-4 text-gray-600">未找到课程信息</Text>
        <Button 
          onClick={() => navigate(universityId ? `/courses/${universityId}` : '/courses')} 
          variant="light"
        >
          返回课程列表
        </Button>
      </div>
    );
  }

  // 侧边栏显示所有章节（使用滚动区域）

  // 切换章节展开/折叠
  const toggleChapter = (chapterId: number) => {
    setExpandedChapters(prev => {
      const newSet = new Set(prev);
      if (newSet.has(chapterId)) {
        newSet.delete(chapterId);
      } else {
        newSet.add(chapterId);
      }
      return newSet;
    });
  };

  // 处理考试按钮点击
  const handleExamClick = (chapterId: number, examId: number, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    const examData = chapterExamData.get(chapterId);
    const latestAttempt = examData?.latestAttempt;
    
    if (latestAttempt && latestAttempt.status === 1) {
      // 已经考试过，跳转到考试页面查看结果（传递attemptId）
      navigate(`/exam/${examId}`, {
        state: { 
          courseId: id,
          attemptId: latestAttempt.id,
          viewResult: true
        }
      });
    } else {
      // 未考试过，正常跳转到考试页面
      navigate(`/exam/${examId}`, {
        state: { courseId: id }
      });
    }
  };

  // 处理重考按钮点击（保留用于可能的未来需求）
  // const handleRetakeClick = (examId: number, e: React.MouseEvent) => {
  //   e.stopPropagation();
  //   navigate(`/exam/${examId}`, {
  //     state: { courseId: id, retake: true }
  //   });
  // };

  // 处理视频点击
  const handleVideoClick = async (video: CourseVideo, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // 先保存当前视频的进度（如果有正在播放的视频）
    // 移除 selectedVideo.id !== video.id 条件，确保即使点击同一个视频也会保存
    if (videoRef.current && selectedVideo && userCourseId && id) {
      await saveCurrentVideoProgress();
    }
    
    // 切换视频
    setSelectedVideo(video);
    
    // 加载新视频的进度和更新课程整体进度（关键时机3：视频切换时更新）
    if (id) {
      try {
        const [progress, courseProgressData] = await Promise.all([
          getVideoProgress(video.id),
          getCourseProgress(parseInt(id))
        ]);
        setVideoProgress(progress);
        setCourseProgress(courseProgressData);
      } catch (error) {
        // 静默处理错误
      }
    }
  };

  // 视频播放事件处理
  const handleTimeUpdate = () => {
    if (!videoRef.current || !selectedVideo || !userCourseId || !id) {
      return;
    }
    
    const video = videoRef.current;
    
    // 只有在视频播放时才进行轮询
    if (video.paused) {
      return;
    }
    
    const totalDuration = Math.floor(video.duration);
    
    if (isNaN(totalDuration) || totalDuration <= 0) {
      return;
    }
    
    // 对于短视频（小于30秒），缩短防抖时间到2秒，确保进度能及时保存
    const debounceTime = totalDuration < 30 ? 2000 : 5000;
    
    // 防抖：定期更新视频进度（只更新视频进度，不更新整体进度）
    if (progressUpdateTimerRef.current) {
      clearTimeout(progressUpdateTimerRef.current);
    }
    
    progressUpdateTimerRef.current = setTimeout(async () => {
      // 在 setTimeout 回调中重新获取当前进度，而不是使用闭包中的旧值
      if (!videoRef.current || !selectedVideo || !id) {
        return;
      }
      
      const currentVideo = videoRef.current;
      
      // 再次检查视频是否仍在播放
      if (currentVideo.paused) {
        return;
      }
      
      const currentPosition = Math.floor(currentVideo.currentTime);
      const currentTotalDuration = Math.floor(currentVideo.duration);
      
      if (currentPosition >= 0 && currentTotalDuration > 0) {
        // 构建进度数据，userCourseId 可以为 undefined，让后端自动查找
        const progressData: {
          userCourseId?: number;
          courseId: number;
          videoId: number;
          currentPosition: number;
          totalDuration: number;
        } = {
          courseId: parseInt(id),
          videoId: selectedVideo.id,
          currentPosition,
          totalDuration: currentTotalDuration,
        };
        
        // 如果 userCourseId 存在，则传递；如果不存在，让后端自动查找
        if (userCourseId) {
          progressData.userCourseId = userCourseId;
        }
        
        try {
          const updatedProgress = await updateVideoProgress(progressData);
          setVideoProgress(updatedProgress);
          
          // 如果之前 userCourseId 为 null，现在从结果中获取并保存
          if (!userCourseId && updatedProgress.userCourseId) {
            setUserCourseId(updatedProgress.userCourseId);
          }
          
          // 更新整体进度（防抖，每10秒更新一次）
          if (courseProgressUpdateTimerRef.current) {
            clearTimeout(courseProgressUpdateTimerRef.current);
          }
          courseProgressUpdateTimerRef.current = setTimeout(async () => {
            if (id) {
              try {
                const courseProgressData = await getCourseProgress(parseInt(id));
                setCourseProgress(courseProgressData);
              } catch (error) {
                // 静默处理错误
              }
            }
          }, 10000); // 10秒防抖
        } catch (error: any) {
          // 如果是用户未加入课程的错误，尝试获取 userCourseId
          if (error?.response?.data?.message?.includes('用户课程关联不存在') || 
              error?.response?.data?.message?.includes('请先加入课程')) {
            try {
              const courseId = parseInt(id);
              const userCourse = await getUserCourseByCourseId(courseId);
              if (userCourse) {
                setUserCourseId(userCourse.id);
              }
            } catch (fetchError) {
              // 静默处理错误
            }
          }
        }
      }
    }, debounceTime);
  };

  // 视频播放结束事件
  const handleVideoEnded = async () => {
    if (!selectedVideo || !id) {
      return;
    }
    
    try {
      const video = videoRef.current;
      const totalDuration = video ? Math.floor(video.duration) : 0;
      
      // 构建进度数据，userCourseId 可以为 undefined，让后端自动查找
      const progressData: {
        userCourseId?: number;
        courseId: number;
        videoId: number;
        currentPosition: number;
        totalDuration: number;
      } = {
        courseId: parseInt(id),
        videoId: selectedVideo.id,
        currentPosition: totalDuration,
        totalDuration: totalDuration,
      };
      
      // 如果 userCourseId 存在，则传递；如果不存在，让后端自动查找
      if (userCourseId) {
        progressData.userCourseId = userCourseId;
      }
      
      // 标记视频为已完成
      const result = await updateVideoProgress(progressData);
      
      // 如果之前 userCourseId 为 null，现在从结果中获取并保存
      if (!userCourseId && result.userCourseId) {
        setUserCourseId(result.userCourseId);
      }
      
      // 重新加载进度
      const progress = await getVideoProgress(selectedVideo.id);
      setVideoProgress(progress);
      
      // 视频完成时更新课程整体进度（关键时机1）
      const courseProgressData = await getCourseProgress(parseInt(id));
      setCourseProgress(courseProgressData);
    } catch (error: any) {
      // 如果是用户未加入课程的错误，尝试获取 userCourseId
      if (error?.response?.data?.message?.includes('用户课程关联不存在') || 
          error?.response?.data?.message?.includes('请先加入课程')) {
        try {
          const courseId = parseInt(id);
          const userCourse = await getUserCourseByCourseId(courseId);
          if (userCourse) {
            setUserCourseId(userCourse.id);
          }
        } catch (fetchError) {
          // 静默处理错误
        }
      }
    }
  };

  // 视频暂停事件处理（关键时机2：用户暂停时更新整体进度）
  const handleVideoPause = async () => {
    if (!selectedVideo || !userCourseId || !id) {
      return;
    }
    
    // 先保存当前视频进度
    await saveCurrentVideoProgress();
    
    // 用户暂停时更新课程整体进度
    try {
      const courseProgressData = await getCourseProgress(parseInt(id));
      setCourseProgress(courseProgressData);
    } catch (error) {
      // 静默处理错误
    }
  };

  // 查找当前选中视频所属的章节
  const findChapterForVideo = (videoId: number, chapters: ChapterWithVideos[]): { chapter: CourseChapter; examId: number } | null => {
    for (const chapterData of chapters) {
      // 检查当前章节的视频
      if (chapterData.videos.some(v => v.id === videoId)) {
        if (chapterData.chapter.requireExam === 1 && chapterData.chapter.examId) {
          return { chapter: chapterData.chapter, examId: chapterData.chapter.examId };
        }
        return null;
      }
      // 递归检查子章节
      const subResult = findChapterForVideo(videoId, chapterData.subChapters);
      if (subResult) {
        return subResult;
      }
    }
    return null;
  };


  // 渲染层级章节（用于侧边栏）
  const renderChapter = (chapterData: ChapterWithVideos, level: number = 0) => {
    const { chapter, videos, subChapters } = chapterData;
    const isExpanded = expandedChapters.has(chapter.id);
    const hasChildren = subChapters.length > 0 || videos.length > 0;
    const indentStyle = level > 0 ? { marginLeft: `${level * 20}px` } : {};

    return (
      <div key={chapter.id} style={indentStyle}>
        {/* 章节标题 */}
        {hasChildren && (
          <div className="flex items-center justify-between py-2 px-2">
            <div
              className="flex items-center gap-2 flex-1 cursor-pointer hover:bg-gray-50 rounded px-2 py-1 transition-colors"
              onClick={() => toggleChapter(chapter.id)}
            >
              {isExpanded ? (
                <CaretDown className="w-3.5 h-3.5 text-gray-500 shrink-0" />
              ) : (
                <CaretRight className="w-3.5 h-3.5 text-gray-500 shrink-0" />
              )}
              <span className="text-sm font-medium text-gray-900 truncate">{chapter.name}</span>
              {videos.length > 0 && (
                <span className="text-xs text-gray-500 shrink-0">({videos.length})</span>
              )}
            </div>
          </div>
        )}
        
        {/* 展开的内容 */}
        {isExpanded && (
          <div className="space-y-1">
            {/* 直接视频 */}
            {videos.map((video) => {
              const isSelected = selectedVideo?.id === video.id;
              // 获取视频进度
              const videoProg = courseProgress?.videoProgresses.find(
                p => p.videoId === video.id
              );
              const isCompleted = videoProg?.isCompleted === 1;
              const progressPercent = videoProg?.progress || 0;
              
              return (
                <div
                  key={video.id}
                  className={`flex items-center gap-2 px-2 py-2 rounded cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-blue-50 text-gray-900 border border-blue-200'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                  onClick={(e) => {
                    handleVideoClick(video, e);
                  }}
                >
                  <div className="shrink-0">
                    {isCompleted ? (
                      <CheckCircle className="w-4 h-4 text-green-600" weight="fill" />
                    ) : isSelected ? (
                      <Play className="w-4 h-4 text-blue-600" weight="fill" />
                    ) : progressPercent > 0 ? (
                      <div className="relative w-4 h-4">
                        <div className="w-4 h-4 rounded-full border-2 border-blue-400"></div>
                        <div 
                          className="absolute top-0 left-0 w-4 h-4 rounded-full border-2 border-blue-600"
                          style={{
                            clipPath: `inset(0 ${100 - progressPercent}% 0 0)`
                          }}
                        ></div>
                      </div>
                    ) : (
                      <div className="w-4 h-4 rounded-full border-2 border-gray-400"></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <div className="text-sm font-medium truncate flex-1">{video.videoName}</div>
                      {video.duration && (
                        <div className={`text-xs shrink-0 ${isSelected ? 'text-gray-600' : 'text-gray-500'}`}>
                          {video.duration}
                        </div>
                      )}
                      {progressPercent > 0 && !isCompleted && (
                        <div className="text-xs shrink-0 text-blue-600">
                          {Math.round(progressPercent)}%
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            
            {/* 子章节 */}
            {subChapters.map((subChapter) => 
              renderChapter(subChapter, level + 1)
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden">
      {/* 顶部导航栏 */}
      <div className="flex items-center justify-between px-2 md:px-4 py-2 md:py-3 border-b border-gray-200 bg-white shrink-0">
        <div className="flex items-center gap-2 md:gap-4 min-w-0 flex-1">
          <Button
            variant="subtle"
            size="sm"
            onClick={() => navigate(universityId ? `/courses/${universityId}` : '/courses')}
            className="text-gray-600 hover:text-gray-900 transition-colors shrink-0"
            leftSection={<ArrowLeft className="w-4 h-4" />}
          >
            <span className="hidden sm:inline">返回</span>
          </Button>
          <div className="h-6 w-px bg-gray-300 shrink-0"></div>
          <div className="flex items-center gap-1 md:gap-2 min-w-0">
            <span className="text-xs md:text-sm font-medium text-gray-900 truncate">{course.name}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 md:gap-4 shrink-0">
          <div className="flex items-center gap-1 md:gap-2 text-xs md:text-sm text-gray-600">
            <MonitorPlay className="w-3 h-3 md:w-4 md:h-4" />
            <span className="hidden sm:inline">{chapterCount} 章节</span>
          </div>
          <div className="flex items-center gap-1 md:gap-2 text-xs md:text-sm text-gray-600">
            <Clock className="w-3 h-3 md:w-4 md:h-4" />
            <span className="hidden sm:inline">{totalDuration}</span>
          </div>
          <div className="text-xs md:text-sm text-gray-600 hidden md:block">
            进度 <span className="font-medium">
              {courseProgress ? `${Math.round(courseProgress.overallProgress)}%` : '0%'}
            </span>
          </div>
        </div>
      </div>

      {/* 主内容区域 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 左侧边栏 - 课程目录 */}
        <div className="relative bg-gray-50 border-r border-gray-200 flex flex-col w-56 md:w-64">
          <div className="p-3 border-b border-gray-200 shrink-0">
            <h3 className="text-sm font-semibold text-gray-900">{course.name}</h3>
          </div>
          <ScrollArea className="flex-1" style={{ height: '100%' }}>
            <div className="p-2 space-y-1">
              {chapters.map((chapterData) => renderChapter(chapterData, 0))}
            </div>
          </ScrollArea>
        </div>

        {/* 中间内容区 - 视频播放器 */}
        <div className="flex-1 flex flex-col overflow-hidden bg-white">
          {selectedVideo ? (
            <>
              {/* 视频播放器 */}
              <div className="relative w-full bg-black shrink-0" style={{ aspectRatio: '16/9' }}>
                <video
                  ref={videoRef}
                  src={buildPreviewUrl(selectedVideo.videoUrl)}
                  controls
                  className="w-full h-full"
                  preload="metadata"
                  onTimeUpdate={handleTimeUpdate}
                  onPlay={async () => {
                    // 视频开始播放时立即保存一次进度，标记用户已开始观看
                    if (!videoRef.current || !selectedVideo || !id) {
                      return;
                    }
                    
                    const video = videoRef.current;
                    const currentPosition = Math.floor(video.currentTime);
                    const totalDuration = Math.floor(video.duration);
                    
                    // 记录视频观看统计（防止重复记录）
                    if (!hasRecordedWatchRef.current.get(selectedVideo.id)) {
                      try {
                        hasRecordedWatchRef.current.set(selectedVideo.id, true);
                        await recordVideoWatch(selectedVideo.id);
                      } catch (error) {
                        // 静默处理错误，不影响视频播放
                        // 记录视频观看失败，静默处理
                        hasRecordedWatchRef.current.set(selectedVideo.id, false); // 失败后重置，允许重试
                      }
                    }
                    
                    // 即使 currentPosition 为 0，也保存进度，表示用户已开始观看
                    if (totalDuration > 0 && !isNaN(currentPosition) && currentPosition >= 0) {
                      // 构建进度数据，userCourseId 可以为 undefined，让后端自动查找
                      const progressData: {
                        userCourseId?: number;
                        courseId: number;
                        videoId: number;
                        currentPosition: number;
                        totalDuration: number;
                      } = {
                        courseId: parseInt(id),
                        videoId: selectedVideo.id,
                        currentPosition,
                        totalDuration,
                      };
                      
                      // 如果 userCourseId 存在，则传递；如果不存在，让后端自动查找
                      if (userCourseId) {
                        progressData.userCourseId = userCourseId;
                      }
                      
                      updateVideoProgress(progressData)
                        .then(result => {
                          // 如果之前 userCourseId 为 null，现在从结果中获取并保存
                          if (!userCourseId && result.userCourseId) {
                            setUserCourseId(result.userCourseId);
                          }
                        })
                        .catch((error: any) => {
                          // 如果是用户未加入课程的错误，尝试获取 userCourseId
                          if (error?.response?.data?.message?.includes('用户课程关联不存在') || 
                              error?.response?.data?.message?.includes('请先加入课程')) {
                            getUserCourseByCourseId(parseInt(id))
                              .then(userCourse => {
                                if (userCourse) {
                                  setUserCourseId(userCourse.id);
                                }
                              })
                              .catch(() => {
                                // 静默处理错误
                              });
                          }
                        });
                    }
                  }}
                  onEnded={handleVideoEnded}
                  onPause={handleVideoPause}
                  onLoadedMetadata={() => {
                    // 视频元数据加载完成后，恢复播放位置
                    if (videoRef.current && videoProgress && selectedVideo) {
                      const video = videoRef.current;
                      // 确保这是当前选中的视频
                      if (videoProgress.videoId === selectedVideo.id && videoProgress.currentPosition > 0) {
                        video.currentTime = videoProgress.currentPosition;
                      }
                    }
                  }}
                >
                  您的浏览器不支持视频播放。
                </video>
                {/* 视频标题（覆盖在视频上方） */}
                <div className="absolute top-4 left-4">
                  <div className="bg-black/70 backdrop-blur-sm px-3 py-1.5 rounded text-white text-sm font-medium">
                    {selectedVideo.videoName}
                  </div>
                </div>
              </div>

              {/* 考试按钮区域 */}
              {(() => {
                const chapterInfo = selectedVideo ? findChapterForVideo(selectedVideo.id, chapters) : null;
                if (chapterInfo && course && course.requireExam === 1) {
                  const examData = chapterExamData.get(chapterInfo.chapter.id);
                  const latestAttempt = examData?.latestAttempt;
                  const hasCompletedExam = latestAttempt && latestAttempt.status === 1;
                  
                  return (
                    <div className="shrink-0 px-4 py-3 border-b border-gray-200 bg-white">
                      <Button
                        onClick={(e) => handleExamClick(chapterInfo.chapter.id, chapterInfo.examId, e)}
                        className={`w-full ${
                          hasCompletedExam
                            ? 'bg-blue-600 hover:bg-blue-700 text-white'
                            : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                        }`}
                        leftSection={hasCompletedExam ? <CheckCircle className="w-5 h-5" weight="fill" /> : <ExamIcon className="w-5 h-5" />}
                        size="md"
                      >
                        {hasCompletedExam ? '查看考试结果' : '开始考试'}
                      </Button>
                    </div>
                  );
                }
                return null;
              })()}

              {/* 标签页区域 */}
              <div className="shrink-0 border-t border-gray-200 bg-white">
                <Tabs defaultValue="notes" className="w-full">
                  <Tabs.List className="px-4">
                    <Tabs.Tab value="notes" leftSection={<FileText className="w-4 h-4" />}>
                      课程讲义
                    </Tabs.Tab>
                    <Tabs.Tab value="practice" leftSection={<Robot className="w-4 h-4" />}>
                      AI实操台
                    </Tabs.Tab>
                    <Tabs.Tab value="assignment" leftSection={<Note className="w-4 h-4" />}>
                      作业提交
                    </Tabs.Tab>
                  </Tabs.List>

                  <Tabs.Panel value="notes" className="p-4">
                    <div className="text-sm text-gray-600">
                      <p className="mb-2">课程讲义内容将在此显示</p>
                      <p className="text-xs text-gray-500">视频描述：{selectedVideo.description || '暂无描述'}</p>
                    </div>
                  </Tabs.Panel>

                  <Tabs.Panel value="practice" className="p-4">
                    <div className="text-sm text-gray-600">
                      AI实操台功能开发中...
                    </div>
                  </Tabs.Panel>

                  <Tabs.Panel value="assignment" className="p-4">
                    <div className="text-sm text-gray-600">
                      作业提交功能开发中...
                    </div>
                  </Tabs.Panel>
                </Tabs>
              </div>

              {/* 底部信息 */}
              <div className="shrink-0 px-4 py-2 border-t border-gray-200 bg-gray-50">
                <div className="text-xs text-gray-500">
                  {course.name} / {selectedVideo.videoName}
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <MonitorPlay className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>请从左侧选择一个视频开始学习</p>
              </div>
            </div>
          )}
        </div>

        {/* 右侧边栏 - AI导师 */}
        <div className="relative bg-white border-l border-gray-200 flex flex-col w-64 md:w-80">
          <Tabs defaultValue="tutor" className="flex-1 flex flex-col overflow-hidden">
            <div className="p-3 border-b border-gray-200 shrink-0">
              <Tabs.List className="grid grid-cols-2 gap-1.5 w-full">
                <Tabs.Tab 
                  value="tutor" 
                  leftSection={<Robot className="w-4 h-4" />}
                  className="text-xs py-2 justify-center"
                >
                  AI导师
                </Tabs.Tab>
                <Tabs.Tab 
                  value="notes" 
                  leftSection={<Note className="w-4 h-4" />}
                  className="text-xs py-2 justify-center"
                >
                  笔记
                </Tabs.Tab>
                <Tabs.Tab 
                  value="bookmark" 
                  leftSection={<Bookmark className="w-4 h-4" />}
                  className="text-xs py-2 justify-center"
                >
                  书签
                </Tabs.Tab>
                <Tabs.Tab 
                  value="progress" 
                  leftSection={<CheckCircle className="w-4 h-4" />}
                  className="text-xs py-2 justify-center"
                >
                  进度
                </Tabs.Tab>
                <Tabs.Tab 
                  value="materials" 
                  leftSection={<FileText className="w-4 h-4" />}
                  className="text-xs py-2 justify-center"
                >
                  资料
                </Tabs.Tab>
              </Tabs.List>
            </div>
                <ScrollArea className="flex-1" style={{ height: '100%' }}>
                  <Tabs.Panel value="tutor" className="p-4">
                    <div className="space-y-4">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-start gap-3 mb-2">
                          <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center shrink-0">
                            <Robot className="w-5 h-5 text-white" weight="fill" />
                          </div>
                          <div className="flex-1">
                            <div className="text-xs font-semibold text-gray-900 mb-1">ETT导师</div>
                            <div className="text-xs text-gray-500 mb-2">专业导师 · 法证经济学专家,新结构经济学研究员</div>
                            <div className="text-sm text-gray-700 leading-relaxed">
                              你好, Alex。我是你的ETT学习导师。作为你的专业导师,我可以帮助你: •分析资产和资源禀赋 •进行七维度扫描 •验证数据和分析结果 •解答课程相关问题 随时向我提问,我会基于新结构经济学和法证经济学原理为你提供专业指导和建议。
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="bg-blue-50 rounded-lg p-3 ml-auto max-w-[80%]">
                        <div className="text-sm text-gray-700">
                          我 如何判断废弃矿区是资产还是负债?
                        </div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center shrink-0">
                            <Robot className="w-5 h-5 text-white" weight="fill" />
                          </div>
                          <div className="flex-1">
                            <div className="text-xs font-semibold text-gray-900 mb-1">ETT导师</div>
                            <div className="text-sm text-gray-700 leading-relaxed">
                              关键看两点·
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="输入问题或消息..."
                          className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700">
                          发送
                        </Button>
                      </div>
                      <div className="flex gap-2 mt-2">
                        <Button variant="subtle" size="xs" leftSection={<Note className="w-3 h-3" />}>
                          记笔记
                        </Button>
                        <Button variant="subtle" size="xs" leftSection={<Bookmark className="w-3 h-3" />}>
                          书签
                        </Button>
                      </div>
                    </div>
                  </Tabs.Panel>
                  <Tabs.Panel value="notes" className="p-4">
                    <div className="text-sm text-gray-600 text-center py-8">
                      学习笔记功能开发中...
                    </div>
                  </Tabs.Panel>
                  <Tabs.Panel value="bookmark" className="p-4">
                    <div className="text-sm text-gray-600 text-center py-8">
                      书签功能开发中...
                    </div>
                  </Tabs.Panel>
                  <Tabs.Panel value="progress" className="p-4">
                    {courseProgress ? (
                      <div className="space-y-4">
                        {/* 整体进度 */}
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-gray-900">整体进度</span>
                            <span className="text-sm text-gray-600">
                              {Math.round(courseProgress.overallProgress)}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full transition-all"
                              style={{ width: `${courseProgress.overallProgress}%` }}
                            ></div>
                          </div>
                        </div>
                        
                        {/* 章节进度列表 */}
                        {courseProgress.chapterProgresses.length > 0 && (
                          <div className="space-y-2">
                            <div className="text-sm font-medium text-gray-900 mb-2">章节进度</div>
                            {courseProgress.chapterProgresses.map((chapterProg) => {
                              // 查找章节名称
                              const findChapterName = (chapters: ChapterWithVideos[], chapterId: number): string | null => {
                                for (const ch of chapters) {
                                  if (ch.chapter.id === chapterId) {
                                    return ch.chapter.name;
                                  }
                                  const subName = findChapterName(ch.subChapters, chapterId);
                                  if (subName) return subName;
                                }
                                return null;
                              };
                              const chapterName = findChapterName(chapters, chapterProg.courseId) || `章节 ${chapterProg.courseId}`;
                              
                              return (
                                <div key={chapterProg.id} className="text-xs">
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-gray-700 truncate flex-1">{chapterName}</span>
                                    <span className="text-gray-600 shrink-0 ml-2">{Math.round(chapterProg.progress)}%</span>
                                  </div>
                                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                                    <div
                                      className="bg-green-500 h-1.5 rounded-full transition-all"
                                      style={{ width: `${chapterProg.progress}%` }}
                                    ></div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                        
                        {/* 视频进度统计 */}
                        {courseProgress.videoProgresses.length > 0 && (
                          <div className="pt-2 border-t border-gray-200">
                            <div className="text-xs text-gray-600">
                              已完成: {courseProgress.videoProgresses.filter(v => v.isCompleted === 1).length} / 
                              {courseProgress.videoProgresses.length} 个视频
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-sm text-gray-600 text-center py-8">
                        暂无进度数据
                      </div>
                    )}
                  </Tabs.Panel>
                  <Tabs.Panel value="materials" className="p-4">
                    <div className="text-sm text-gray-600 text-center py-8">
                      资料功能开发中...
                    </div>
                  </Tabs.Panel>
                </ScrollArea>
              </Tabs>
        </div>
      </div>
    </div>
  );
}

