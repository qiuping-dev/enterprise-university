import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  Clock, BookOpen, CaretRight, ArrowLeft, 
  Play
} from '@phosphor-icons/react';
import { Button, Card, Image } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { UniversityList } from './UniversityList';
import { getEnterpriseApplications, type EnterpriseApplication } from '../../api/enterprise';
import { getCoursesByCompanyId, getCourseDetailById, type TrainingCourse } from '../../api/course';
import { FilePreview } from '../../components/FilePreview';
import { useAuth } from '../../auth/AuthContext';
import { getWebsiteConfigByEnterpriseIdAndPageType, getCoverImageByEnterpriseId } from '../../api/customWebsite';
import { CustomPageRenderer, type FullPageConfig } from '../../components/CustomPageRenderer';

// 默认课程封面占位图片
// 如果项目中有默认封面图片，可以替换为实际路径，例如：'/default-course-cover.jpg'
const DEFAULT_COURSE_COVER = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=420&fit=crop&auto=format';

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

interface University {
  id: string;
  name: string;
  nameEn?: string;
  description: string;
  color: string;
  courses: number;
  students: number;
  rating: number;
  image?: string;
  coverImage?: string; // 封面图片（来自 custom-website-configs 接口）
  universityImages?: string[]; // 企业大学图片数组
  enterpriseId: number | null;
  needsStatement: string;
  expectedCourses: string;
}

export function CourseBrowser() {
  const navigate = useNavigate();
  const params = useParams();
  const universityIdFromParams = params.universityId;
  const { loading: authLoading } = useAuth();

  const [selectedUniversity, setSelectedUniversity] = useState<string | null>(null);
  const [universities, setUniversities] = useState<University[]>([]);
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<TrainingCourse[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [pageConfig, setPageConfig] = useState<FullPageConfig | null>(null);
  const [pageConfigLoading, setPageConfigLoading] = useState(false);
  
  // 处理课程点击，跳转到报名页面
  const handleCourseClick = async (course: TrainingCourse) => {
    try {
      // 获取课程详情（包含目录）
      const courseDetail = await getCourseDetailById(course.id);
      
      // courseDetail 包含以下数据：
      // - course: 课程基本信息
      // - chapters: 章节列表（ChapterWithVideos[]），包含层级结构
      // - totalDuration: 总时长（秒）
      // - chapterCount: 章节数量
      
      // 检查是否有报名配置ID
      const registrationConfigId = courseDetail.course.registrationConfigId;
      
      // 如果有报名配置ID，跳转到报名表单页面
      if (registrationConfigId && registrationConfigId > 0) {
        navigate(`/course/${course.id}/registration`, { 
          state: { 
            course: courseDetail.course, 
            chapters: courseDetail.chapters, // 传递目录数据
            universityId: selectedUniversity,
            registrationConfigId: registrationConfigId // 传递报名配置ID
          } 
        });
        return;
      }
      
      // 如果没有报名配置ID，直接跳转到课程详情页（视频页面）
      navigate(`/course/${course.id}`, { 
        state: { 
          universityId: selectedUniversity 
        } 
      });
    } catch (error) {
      // 如果获取失败，默认跳转到课程详情页
      navigate(`/course/${course.id}`, { 
        state: { 
          universityId: selectedUniversity 
        } 
      });
    }
  };

  // 从接口获取企业大学列表 - 等待认证完成后再发起请求
  useEffect(() => {
    // 如果认证还在加载中，等待完成
    if (authLoading) {
      return;
    }

    const fetchUniversities = async () => {
      try {
        setLoading(true);
        const response = await getEnterpriseApplications(1, 100, 1); // status=1 表示已通过
        
        // 筛选有 enterpriseId 的数据
        const approvedApplications = response.list.filter(
          (app: EnterpriseApplication) => app.status === 1 && app.enterpriseId !== null
        );

        // 并行获取每个企业的课程数量和封面图片
        const universitiesWithCourses = await Promise.all(
          approvedApplications.map(async (app: EnterpriseApplication) => {
            let courseCount = 0;
            try {
              const courseList = await getCoursesByCompanyId(app.enterpriseId!);
              courseCount = courseList.length;
            } catch (error) {
              // 如果获取失败，courseCount 保持为 0
            }

            // 从 custom-website-configs 接口获取封面图片和描述
            let coverImage: string | undefined;
            let customDescription: string | undefined;
            try {
              const coverImagePath = await getCoverImageByEnterpriseId(app.enterpriseId!);
              if (coverImagePath) {
                coverImage = buildPreviewUrl(coverImagePath);
              }
              
              // 获取自定义网站配置的描述
              const websiteConfig = await getWebsiteConfigByEnterpriseIdAndPageType(app.enterpriseId!, 'home');
              if (websiteConfig) {
                // 优先使用 description，如果没有则使用 pageName
                customDescription = websiteConfig.description || websiteConfig.pageName;
              }
            } catch (error) {
            }

            // 解析 trademarks JSON 字符串，获取第一个图片 URL（作为备用）
            let imageUrl: string | undefined;
            if (app.trademarks) {
              try {
                const trademarksArray = JSON.parse(app.trademarks);
                if (Array.isArray(trademarksArray) && trademarksArray.length > 0 && trademarksArray[0]) {
                  imageUrl = buildPreviewUrl(trademarksArray[0]);
                }
              } catch (error) {
              }
            }

            // 解析 universityImages JSON 字符串，获取图片数组
            let universityImagesArray: string[] = [];
            if (app.universityImages) {
              try {
                const parsedImages = JSON.parse(app.universityImages);
                if (Array.isArray(parsedImages)) {
                  universityImagesArray = parsedImages
                    .filter((img: any) => img) // 过滤空值
                    .map((img: string) => buildPreviewUrl(img));
                }
              } catch (error) {
              }
            }

            return {
              id: String(app.enterpriseId), // 使用 enterpriseId 作为 id
              name: app.universityName || app.companyName || '企业大学',
              description: customDescription || app.universityGoals || '企业大学学习平台', // 优先使用自定义接口的描述
              color: 'from-blue-600 to-indigo-800',
              courses: courseCount,
              students: 0, // 可以从其他接口获取
              rating: 5.0,
              image: imageUrl,
              coverImage: coverImage, // 封面图片（优先使用）
              universityImages: universityImagesArray,
              enterpriseId: app.enterpriseId,
              needsStatement: app.needsStatement || '',
              expectedCourses: app.expectedCourses || '',
            };
          })
        );

        setUniversities(universitiesWithCourses);
      } catch (error) {
        // 如果接口失败，使用空数组
        setUniversities([]);
      } finally {
        setLoading(false);
      }
    };

    fetchUniversities();
  }, [authLoading]);

  // Initialize from URL params
  useEffect(() => {
    if (universityIdFromParams) {
      setSelectedUniversity(universityIdFromParams);
    } else {
      setSelectedUniversity(null);
    }
  }, [universityIdFromParams]);

  // 获取页面配置
  useEffect(() => {
    const fetchPageConfig = async () => {
      const currentUni = universities.find(u => u.id === selectedUniversity);
      if (!selectedUniversity || !currentUni?.enterpriseId) {
        setPageConfig(null);
        // 清除 enterpriseId
        delete (window as any).__ENTERPRISE_ID__;
        localStorage.removeItem('currentEnterpriseId');
        return;
      }

      try {
        setPageConfigLoading(true);
        const config = await getWebsiteConfigByEnterpriseIdAndPageType(currentUni.enterpriseId, 'home');
        
        // 设置 enterpriseId 到全局变量和 localStorage，供 PageRenderer 使用
        (window as any).__ENTERPRISE_ID__ = currentUni.enterpriseId;
        localStorage.setItem('currentEnterpriseId', String(currentUni.enterpriseId));
        
        if (config && config.pageConfig) {
          try {
            const parsedConfig = JSON.parse(config.pageConfig) as FullPageConfig;
            setPageConfig(parsedConfig);
          } catch (error) {
            setPageConfig(null);
          }
        } else {
          setPageConfig(null);
        }
      } catch (error) {
        setPageConfig(null);
      } finally {
        setPageConfigLoading(false);
      }
    };

    fetchPageConfig();
  }, [selectedUniversity, universities]);

  // 获取课程列表
  useEffect(() => {
    const fetchCourses = async () => {
      const currentUni = universities.find(u => u.id === selectedUniversity);
      if (!selectedUniversity || !currentUni?.enterpriseId) {
        setCourses([]);
        return;
      }

      try {
        setCoursesLoading(true);
        const courseList = await getCoursesByCompanyId(currentUni.enterpriseId);
        // 过滤掉没有视频的课程（只显示章节数大于0的课程）
        const coursesWithVideos = courseList.filter(course => course.chapterCount > 0);
        setCourses(coursesWithVideos);
      } catch (error) {
        setCourses([]);
      } finally {
        setCoursesLoading(false);
      }
    };

    fetchCourses();
  }, [selectedUniversity, universities]);

  const selectedUni = universities.find(u => u.id === selectedUniversity);

  // 监听全屏页面按钮点击事件
  useEffect(() => {
    // 测试函数：手动触发事件来测试监听器是否工作
    const testEvent = () => {
      const testEvent = new CustomEvent('fullscreenButtonClick', {
        detail: { buttonText: '测试按钮', pageIndex: 0 },
        bubbles: true,
      });
      window.dispatchEvent(testEvent);
    };
    
    // 将测试函数挂载到 window 上，方便在控制台手动测试
    (window as any).testFullscreenButtonClick = testEvent;
    
    const handleFullscreenButtonClick = (_event: Event) => {
      // 不管按钮名称是什么，只要点击就跳转到报名表单
      // 获取企业ID（从当前选择的大学中获取）
      const currentUni = universities.find(u => u.id === selectedUniversity);
      
      if (currentUni && currentUni.enterpriseId) {
        // 跳转到系统报名表单页面
        const targetUrl = `/registration-form?enterpriseId=${currentUni.enterpriseId}&configType=system`;
        try {
          navigate(targetUrl);
        } catch (error) {
          Notifications.show({
            title: '错误',
            message: '跳转失败，请稍后再试',
            color: 'red',
          });
        }
      } else {
        Notifications.show({
          title: '错误',
          message: `无法获取企业信息。当前大学: ${selectedUniversity}, 企业ID: ${currentUni?.enterpriseId || '未找到'}`,
          color: 'red',
        });
      }
    };

    // 监听自定义事件
    window.addEventListener('fullscreenButtonClick', handleFullscreenButtonClick as EventListener);

    return () => {
      window.removeEventListener('fullscreenButtonClick', handleFullscreenButtonClick as EventListener);
    };
  }, [navigate, selectedUniversity, universities]);

  // 大学列表视图
  // 如果没有选择大学，或者选择的大学ID在列表中不存在，则显示大学列表
  if (!selectedUniversity || !selectedUni) {
    if (loading) {
      return (
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="text-gray-600">加载中...</div>
        </div>
      );
    }
    return (
      <UniversityList 
        universities={universities} 
        onSelectUniversity={(id) => {
          setSelectedUniversity(id);
          navigate(`/courses/${id}`);
        }} 
      />
    );
  }

  // 大学详情视图
  if (selectedUniversity) {
    // 如果有页面配置，使用页面配置渲染
    if (pageConfig && !pageConfigLoading) {
      return (
        <div className="h-full bg-white">
          {/* 主内容区域 */}
          <div className="pt-8 h-full px-16">
            {/* 返回按钮 */}
            <div className="mb-16">
              <Button
                variant="subtle"
                onClick={() => {
                  setSelectedUniversity(null);
                  navigate('/courses');
                }}
                className="text-gray-600 hover:text-gray-900 transition-colors hover:bg-transparent px-0"
                leftSection={<ArrowLeft className="w-4 h-4" />}
              >
                <span className="text-sm tracking-wide">返回大学列表</span>
              </Button>
            </div>

            {/* 页面配置内容 */}
            <div className="mb-32">
              <CustomPageRenderer 
                pageConfig={pageConfig}
                previewBaseUrl="https://doc.corporate-advisory.cn/"
                pageType="home"
              />
            </div>

            {/* 课程视频 - 固定在底部 */}
            {selectedUni && (
              <section id="courses" className="mb-32">
                {/* 标题区 */}
                <div className="mb-16">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-px bg-gray-900"></div>
                    <span className="text-xs tracking-[0.4em] text-gray-500 font-light">COURSES</span>
                  </div>
                  <h2 className="text-4xl sm:text-5xl lg:text-6xl tracking-tight mb-6 font-light text-gray-900">课程视频</h2>
                  <p className="text-gray-600 leading-relaxed text-base sm:text-lg max-w-2xl font-light">
                    选择您感兴趣的课程，开启学习之旅
                  </p>
                </div>

                {/* 课程网格 */}
                {coursesLoading ? (
                  <div className="flex items-center justify-center py-32">
                    <div className="text-gray-600">加载中...</div>
                  </div>
                ) : courses.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                    {courses.map((course) => (
                      <Card
                        key={course.id}
                        padding="0"
                        radius="lg"
                        withBorder={false}
                        className="group cursor-pointer overflow-hidden"
                        onClick={() => handleCourseClick(course)}
                      >
                        <div className="relative overflow-hidden mb-6 group/image-container">
                          <div className="w-full relative overflow-hidden h-[280px] sm:h-[350px] lg:h-[420px]">
                            {course.coverImage ? (
                              <FilePreview
                                filePath={course.coverImage}
                                fileName={course.name}
                                fit="cover"
                                height="420px"
                                className="w-full h-full group-hover:scale-105 transition-transform duration-700 object-cover"
                              />
                            ) : (
                              <FilePreview
                                filePath={DEFAULT_COURSE_COVER}
                                fileName={course.name}
                                fit="cover"
                                height="420px"
                                className="w-full h-full group-hover:scale-105 transition-transform duration-700 object-cover"
                              />
                            )}
                          </div>
                          <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                          
                          {/* Play 按钮 */}
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-20 h-20 border-2 border-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 transform scale-75 group-hover:scale-100 backdrop-blur-sm">
                              <Play className="w-8 h-8 text-white ml-1" weight="fill" />
                            </div>
                          </div>
                          
                          {/* 标签 */}
                          <div className="absolute top-6 left-6 px-4 py-2 bg-white/95 backdrop-blur-sm text-gray-900 text-xs tracking-wider">
                            {course.chapterCount} 章节
                          </div>
                          <div className="absolute top-6 right-6 px-4 py-2 bg-black/60 backdrop-blur-sm text-white text-xs flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5" />
                            {course.totalDuration || '00:00:00'}
                          </div>
                        </div>
                        
                        <div className="space-y-3 px-4 sm:px-6 pb-4 sm:pb-6">
                          <div className="text-xs tracking-[0.3em] text-gray-400 font-light">
                            COURSE {String(course.id).padStart(3, '0')} · {selectedUni?.name}
                          </div>
                          <h3 className="text-xl sm:text-2xl tracking-tight leading-tight group-hover:text-gray-600 transition-colors font-light text-gray-900">
                            {course.name}
                          </h3>
                          {course.introduction && (
                            <p className="text-sm sm:text-base text-gray-600 leading-relaxed font-light line-clamp-2">
                              {course.introduction}
                            </p>
                          )}
                          <div className="flex items-center justify-between pt-2">
                            <div className="flex items-center gap-4 sm:gap-6 text-xs text-gray-500">
                              <div className="flex items-center gap-2">
                                <BookOpen className="w-3.5 h-3.5" />
                                {course.chapterCount} 章节
                              </div>
                            </div>
                            <div className="flex items-center gap-2 text-gray-900 hover:gap-3 transition-all">
                              <span className="text-xs">查看详情</span>
                              <CaretRight className="w-3.5 h-3.5" />
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center justify-center py-32">
                    <div className="text-gray-600">暂无课程</div>
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      );
    }

    // 如果没有页面配置，使用固定模板
    return (
      <div className="h-full bg-white">
        {/* 主内容区域 */}
        <div className="pt-28 h-full px-16">
          {/* 返回按钮 */}
          <div className="mb-16">
            <Button
              variant="subtle"
              onClick={() => {
                setSelectedUniversity(null);
                navigate('/courses');
              }}
              className="text-gray-600 hover:text-gray-900 transition-colors hover:bg-transparent px-0"
              leftSection={<ArrowLeft className="w-4 h-4" />}
            >
              <span className="text-sm tracking-wide">返回大学列表</span>
            </Button>
          </div>

          {selectedUni && (
            <>
              {/* Hero Section */}
              <section className="mb-16">
                <div className="grid grid-cols-12 gap-16">
                  {/* 左侧文字 */}
                  <div className="col-span-5 flex flex-col justify-center">
                    <div className="space-y-12">
                      <div>
                        <div className="flex items-center gap-3 mb-8">
                          <div className="w-12 h-px bg-gray-900"></div>
                          <span className="text-xs tracking-[0.4em] text-gray-500 font-light">UNIVERSITY</span>
                        </div>
                        <h1 className="mb-8">
                          {(() => {
                            const name = selectedUni.name;
                            
                            // 处理包含分隔符的标题（如：克来姆公益咖啡与茶 —— 企业大学）
                            if (name.includes('——')) {
                              const parts = name.split('——');
                              const mainTitle = parts[0].trim();
                              const subtitle = parts[1]?.trim() || '';
                              return (
                                <div className="space-y-2">
                                  <div className="text-[72px] leading-[0.92] tracking-[-0.02em] font-light text-gray-900">
                                    {mainTitle}
                                  </div>
                                  {subtitle && (
                                    <>
                                      <div className="w-16 h-px bg-gray-300 mt-4 mb-2"></div>
                                      <div className="text-[32px] leading-[1.2] tracking-widest text-gray-500 font-light uppercase">
                                        {subtitle}
                                      </div>
                                    </>
                                  )}
                                </div>
                              );
                            }
                            
                            // 处理包含英文的标题（如：TAC Elite 新锐菁英研修计划）
                            const hasEnglish = /[a-zA-Z]/.test(name);
                            if (hasEnglish) {
                              // 分离英文和中文部分
                              const englishMatch = name.match(/([a-zA-Z\s]+)/);
                              const chinesePart = name.replace(/[a-zA-Z\s]+/g, '').trim();
                              
                              if (englishMatch) {
                                const englishText = englishMatch[1].trim();
                                return (
                                  <div className="space-y-1">
                                    {/* 英文部分：保持在同一行 */}
                                    <div className="text-[72px] leading-[0.92] tracking-[-0.02em] font-light text-gray-900">
                                      {englishText}
                                    </div>
                                    {/* 中文部分：智能分行 */}
                                    {chinesePart && (
                                      <div className="text-[72px] leading-[0.92] tracking-[-0.02em] font-light text-gray-900 mt-2">
                                        {(() => {
                                          // 智能分行：每行约4-5个字
                                          const chars = chinesePart.split('');
                                          const lines: string[] = [];
                                          let currentLine = '';
                                          
                                          chars.forEach((char, i) => {
                                            currentLine += char;
                                            // 每5个字换行，或者到达末尾
                                            if (currentLine.length >= 5 || i === chars.length - 1) {
                                              lines.push(currentLine);
                                              currentLine = '';
                                            }
                                          });
                                          
                                          return lines.map((line, i) => (
                                            <div key={i} className={i > 0 ? 'pl-6' : ''}>
                                              {line}
                                            </div>
                                          ));
                                        })()}
                                      </div>
                                    )}
                                  </div>
                                );
                              }
                            }
                            
                            // 处理纯中文标题：智能分行
                            const chars = name.split('');
                            const lines: string[] = [];
                            let currentLine = '';
                            
                            chars.forEach((char, i) => {
                              if (char === ' ') {
                                if (currentLine) {
                                  lines.push(currentLine);
                                  currentLine = '';
                                }
                              } else {
                                currentLine += char;
                                // 每5个字换行，或者到达末尾
                                if (currentLine.length >= 5 || i === chars.length - 1) {
                                  lines.push(currentLine);
                                  currentLine = '';
                                }
                              }
                            });
                            
                            if (currentLine) lines.push(currentLine);
                            
                            return (
                              <div className="text-[72px] leading-[0.92] tracking-[-0.02em] font-light text-gray-900">
                                {lines.map((line, i) => (
                                  <div key={i} className={i > 0 ? 'pl-6' : ''}>
                                    {line}
                                  </div>
                                ))}
                              </div>
                            );
                          })()}
                        </h1>
                        <p className="text-xl text-gray-600 leading-relaxed max-w-md font-light">
                          {selectedUni.description}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 右侧图片 */}
                  <div className="col-span-7">
                    <div className="relative">
                      {(selectedUni.universityImages?.[0] || selectedUni.image) ? (
                        <Image
                          src={selectedUni.universityImages?.[0] || selectedUni.image}
                          alt={selectedUni.name}
                          className="w-full object-contain"
                        />
                      ) : (
                        <div className="w-full h-[400px] bg-gray-200 flex items-center justify-center">
                          <span className="text-gray-400">暂无图片</span>
                        </div>
                      )}
                      <div className="absolute -bottom-8 -left-8 w-48 h-48 bg-[#d4b896] z-[-1]"></div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 简介区域 */}
              <section id="about" className="mb-32">
                <div className="grid grid-cols-12 gap-16">
                  {/* 左侧 - 大数字 */}
                  <div className="col-span-4">
                    <div className="sticky top-32">
                      <div className="mb-12">
                        <div className="text-[200px] leading-[0.85] tracking-tighter text-gray-900 mb-4 font-light">
                          {selectedUni.rating}<span className="text-gray-300 font-extralight">.0</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-px bg-gray-300"></div>
                          <span className="text-sm tracking-widest text-gray-500 font-light">学校评分</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 中间 - 简介文字 */}
                  <div className="col-span-4 space-y-16 pt-12">
                    <div>
                      <div className="text-xs tracking-[0.3em] text-gray-400 mb-6 font-light">01 / ABOUT</div>
                      <h2 className="text-3xl leading-tight mb-8 tracking-tight font-light text-gray-900">
                        {selectedUni.name}
                      </h2>
                      <div className="space-y-4 text-gray-600 leading-relaxed font-light">
                        <p>{selectedUni.needsStatement}</p>
                      </div>
                    </div>

                    <div>
                      <div className="text-xs tracking-[0.3em] text-gray-400 mb-6 font-light">02 COURSES</div>
                      <h3 className="text-2xl mb-6 tracking-tight font-light text-gray-900">课程领域</h3>
                      <div className="space-y-3">
                         <div className="space-y-4 text-gray-600 leading-relaxed font-light">
                        <p>{selectedUni.expectedCourses}</p>
                      </div>
                       
                      </div>
                    </div>
                  </div>

                  {/* 右侧 - 图片 */}
                  <div className="col-span-4 space-y-8">
                    <div className="relative">
                      {(selectedUni.universityImages?.[1] || selectedUni.universityImages?.[0] || selectedUni.image) ? (
                        <Image
                          src={selectedUni.universityImages?.[1] || selectedUni.universityImages?.[0] || selectedUni.image}
                          alt="Architecture"
                          className="w-full object-contain"
                        />
                      ) : (
                        <div className="w-full h-[300px] bg-gray-200 flex items-center justify-center">
                          <span className="text-gray-400">暂无图片</span>
                        </div>
                      )}
                    </div>
                    <div className="bg-[#d4b896] p-10 text-white relative overflow-hidden">
                      <div className="relative z-10">
                        <div className="text-xs tracking-[0.3em] mb-6 opacity-80 font-light">CERTIFICATE</div>
                        <h4 className="text-2xl mb-4 tracking-tight font-light">认证证书</h4>
                        <p className="leading-relaxed opacity-90 font-light">
                          完成课程获得{selectedUni.name}颁发的专业认证证书
                        </p>
                      </div>
                      <div className="absolute -bottom-4 -right-4 text-[120px] leading-none opacity-10">03</div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 数据展示 */}
              <section className="mb-32">
                <div className="grid grid-cols-12 gap-16">
                  <div className="col-span-5 space-y-12">
                    <div>
                      <div className="text-[160px] leading-[0.85] tracking-tighter text-gray-900 mb-6 font-light">
                        {selectedUni.rating}
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-px bg-gray-300"></div>
                        <span className="text-sm tracking-widest text-gray-500 font-light">学员满意度</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-8">
                      <div className="border-t-2 border-gray-900 pt-6">
                        <div className="text-5xl mb-3 tracking-tight font-light">{selectedUni.courses}</div>
                        <div className="text-sm text-gray-600 tracking-wide font-light">精品课程</div>
                      </div>
                      <div className="border-t-2 border-gray-900 pt-6">
                        <div className="text-5xl mb-3 tracking-tight font-light">{(selectedUni.students / 1000).toFixed(0)}K</div>
                        <div className="text-sm text-gray-600 tracking-wide font-light">活跃学员</div>
                      </div>
                      <div className="border-t-2 border-gray-900 pt-6">
                        <div className="text-5xl mb-3 tracking-tight font-light">98%</div>
                        <div className="text-sm text-gray-600 tracking-wide font-light">完成率</div>
                      </div>
                      <div className="border-t-2 border-gray-900 pt-6">
                        <div className="text-5xl mb-3 tracking-tight font-light">{selectedUni.rating}</div>
                        <div className="text-sm text-gray-600 tracking-wide font-light">平均评分</div>
                      </div>
                    </div>
                  </div>

                  <div className="col-span-7">
                    <div className="relative">
                      {(selectedUni.universityImages?.[2] || selectedUni.universityImages?.[0] || selectedUni.image) ? (
                        <Image
                          src={selectedUni.universityImages?.[2] || selectedUni.universityImages?.[0] || selectedUni.image}
                          alt="Team"
                          className="w-full object-contain"
                        />
                      ) : (
                        <div className="w-full h-[400px] bg-gray-200 flex items-center justify-center">
                          <span className="text-gray-400">暂无图片</span>
                        </div>
                      )}
                      <div className="absolute -top-8 -right-8 w-48 h-48 bg-[#d4b896] z-[-1]"></div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 课程视频 */}
              <section id="courses" className="mb-32">
                {/* 标题区 */}
                <div className="mb-16">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-px bg-gray-900"></div>
                    <span className="text-xs tracking-[0.4em] text-gray-500 font-light">COURSES</span>
                  </div>
                  <h2 className="text-4xl sm:text-5xl lg:text-6xl tracking-tight mb-6 font-light text-gray-900">课程视频</h2>
                  <p className="text-gray-600 leading-relaxed text-base sm:text-lg max-w-2xl font-light">
                    选择您感兴趣的课程，开启学习之旅
                  </p>
                </div>

                {/* 课程网格 */}
                {coursesLoading ? (
                  <div className="flex items-center justify-center py-32">
                    <div className="text-gray-600">加载中...</div>
                  </div>
                ) : courses.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                    {courses.map((course) => (
                      <Card
                        key={course.id}
                        padding="0"
                        radius="lg"
                        withBorder={false}
                        className="group cursor-pointer overflow-hidden"
                        onClick={() => handleCourseClick(course)}
                      >
                        <div className="relative overflow-hidden mb-6 group/image-container">
                          <div className="w-full relative overflow-hidden h-[280px] sm:h-[350px] lg:h-[420px]">
                            {course.coverImage ? (
                              <FilePreview
                                filePath={course.coverImage}
                                fileName={course.name}
                                fit="cover"
                                height="420px"
                                className="w-full h-full group-hover:scale-105 transition-transform duration-700 object-cover"
                              />
                            ) : (
                              <FilePreview
                                filePath={DEFAULT_COURSE_COVER}
                                fileName={course.name}
                                fit="cover"
                                height="420px"
                                className="w-full h-full group-hover:scale-105 transition-transform duration-700 object-cover"
                              />
                            )}
                          </div>
                          <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                          
                          {/* Play 按钮 */}
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-20 h-20 border-2 border-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 transform scale-75 group-hover:scale-100 backdrop-blur-sm">
                              <Play className="w-8 h-8 text-white ml-1" weight="fill" />
                            </div>
                          </div>
                          
                          {/* 标签 */}
                          <div className="absolute top-6 left-6 px-4 py-2 bg-white/95 backdrop-blur-sm text-gray-900 text-xs tracking-wider">
                            {course.chapterCount} 章节
                          </div>
                          <div className="absolute top-6 right-6 px-4 py-2 bg-black/60 backdrop-blur-sm text-white text-xs flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5" />
                            {course.totalDuration || '00:00:00'}
                          </div>
                        </div>
                        
                        <div className="space-y-3 px-4 sm:px-6 pb-4 sm:pb-6">
                          <div className="text-xs tracking-[0.3em] text-gray-400 font-light">
                            COURSE {String(course.id).padStart(3, '0')} · {selectedUni?.name}
                          </div>
                          <h3 className="text-xl sm:text-2xl tracking-tight leading-tight group-hover:text-gray-600 transition-colors font-light text-gray-900">
                            {course.name}
                          </h3>
                          {course.introduction && (
                            <p className="text-sm sm:text-base text-gray-600 leading-relaxed font-light line-clamp-2">
                              {course.introduction}
                            </p>
                          )}
                          <div className="flex items-center justify-between pt-2">
                            <div className="flex items-center gap-4 sm:gap-6 text-xs text-gray-500">
                              <div className="flex items-center gap-2">
                                <BookOpen className="w-3.5 h-3.5" />
                                {course.chapterCount} 章节
                              </div>
                            </div>
                            <div className="flex items-center gap-2 text-gray-900 hover:gap-3 transition-all">
                              <span className="text-xs">查看详情</span>
                              <CaretRight className="w-3.5 h-3.5" />
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center justify-center py-32">
                    <div className="text-gray-600">暂无课程</div>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    );
  }
}
