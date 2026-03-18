import { useState, useEffect, useCallback, useRef } from 'react';
import { Container, Box, Loader, Center } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { QuestionBankTable } from './components/QuestionBankTable';
import { ViewBankDialog } from './components/ViewBankDialog';
import { CreateBankForm } from './components/CreateBankForm';
import { CreateBankDialog } from './components/CreateBankDialog';
import { DeleteConfirmModal } from '../../components/DeleteConfirmModal';
import QuestionManagement from './QuestionManagement';
import { getDirectories, getChaptersByPid, type CourseChapter } from '../../api/courseChapter';
import { getQuestionBanks, saveQuestionBank, deleteQuestionBank, getQuestionBank, type QuestionBank as QuestionBankType } from '../../api/questionBank';
import { getQuestions, type Question, type QuestionOption, type FillBlankOptions } from '../../api/question';
import { getApplicationList } from '../../api/application';
import type { ApplicationRaw } from '../../api/types/application';

// 类型定义
interface Course {
  id: string;
  name: string;
  chapters: Chapter[];
}

interface Chapter {
  id: string;
  name: string;
}

interface QuestionDisplay {
  id: string;
  title: string;
  type: string;
  answer: string;
  options?: string[];
}

interface QuestionBankDisplay {
  id: string;
  name: string; // 题库名称
  courseName: string;
  chapterName?: string;
  questions: QuestionDisplay[];
  questionCount: number; // 题目数量
  createTime: string;
}

interface Enterprise {
  id: number;
  enterpriseId: number;
  name: string;
}

export default function QuestionBank() {
  // 企业数据
  const [enterprises, setEnterprises] = useState<Enterprise[]>([]);
  const [selectedEnterpriseId, setSelectedEnterpriseId] = useState<number | null>(null);
  const [loadingEnterprises, setLoadingEnterprises] = useState(true);

  // 课程数据
  const [courses, setCourses] = useState<Course[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);

  // 选择状态
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [selectedChapterId, setSelectedChapterId] = useState('');
  const [searchTerm, setSearchTerm] = useState(''); // 用户输入的搜索词
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(''); // 防抖后的搜索词
  const searchTimeoutRef = useRef<number | null>(null);

  // 题库列表
  const [questionBanks, setQuestionBanks] = useState<QuestionBankDisplay[]>([]);
  const [loadingBanks, setLoadingBanks] = useState(false);

  // 对话框状态
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [viewingBank, setViewingBank] = useState<QuestionBankDisplay | null>(null);
  const [showCreateBankDialog, setShowCreateBankDialog] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [bankToDelete, setBankToDelete] = useState<{ id: string; name: string } | null>(null);

  // 题目管理页面状态
  const [showQuestionManagement, setShowQuestionManagement] = useState(false);
  const [managingBankId, setManagingBankId] = useState<number | null>(null);
  const [managingBankName, setManagingBankName] = useState<string>('');

  // 获取当前选择的课程
  const selectedCourse = courses.find((c) => c.id === selectedCourseId);

  // 转换题目格式为显示格式（公共函数）
  const convertQuestionToDisplay = (q: Question): QuestionDisplay => {
    let answer = '';
    let options: string[] | undefined;
    
    if (q.type === 0 || q.type === 1 || q.type === 2) {
      // 单选/多选/判断题
      const opts = q.options as QuestionOption[];
      options = opts?.map((opt) => opt.content) || [];
      const correctAnswers = opts?.filter((opt) => opt.is_answer === 1).map((opt) => {
        const index = opts.indexOf(opt);
        return String.fromCharCode(65 + index);
      }) || [];
      answer = correctAnswers.join(',');
    } else if (q.type === 3) {
      // 填空题
      const blanks = (q.options as FillBlankOptions)?.blanks || [];
      answer = blanks.join(', ');
    } else {
      // 简答题
      answer = q.answerExplanation || '';
    }
    
    const typeMap: Record<number, string> = {
      0: '单选',
      1: '多选',
      2: '判断',
      3: '填空',
      4: '简答',
    };
    
    return {
      id: q.id.toString(),
      title: q.stem,
      type: typeMap[q.type] || '未知',
      answer,
      options,
    };
  };

  // 加载企业列表
  const loadEnterprises = useCallback(async () => {
    try {
      setLoadingEnterprises(true);
      
      // 获取所有审核通过的企业
      const applicationsResponse = await getApplicationList({
        page: 1,
        pageSize: 1000,
        status: 1, // 审核通过
      });
      
      let applications: ApplicationRaw[] = [];
      if (applicationsResponse.data) {
        if (Array.isArray(applicationsResponse.data)) {
          applications = applicationsResponse.data;
        } else if ('list' in applicationsResponse.data) {
          applications = applicationsResponse.data.list;
        }
      }
      
      // 过滤出有 enterpriseId 的企业
      const enterprisesData = applications
        .filter((app: ApplicationRaw) => app.enterpriseId != null && app.enterpriseId !== undefined)
        .map((app: ApplicationRaw) => ({
          id: app.id,
          enterpriseId: app.enterpriseId!,
          name: app.companyName,
        }));
      
      setEnterprises(enterprisesData);
      
      // 如果还没有选中企业且有可用企业，默认选择第一个
      if (enterprisesData.length > 0 && selectedEnterpriseId === null) {
        setSelectedEnterpriseId(enterprisesData[0].enterpriseId);
      }
    } catch (error: any) {
      console.error('加载企业列表失败:', error);
      notifications.show({
        title: '错误',
        message: error.message || '加载企业列表失败',
        color: 'red',
      });
    } finally {
      setLoadingEnterprises(false);
    }
  }, [selectedEnterpriseId]);

  // 加载课程数据（基于选中的企业）
  const loadCourses = useCallback(async (enterpriseId: number) => {
    try {
      setLoadingCourses(true);
      
      // 获取选中企业的课程
      const directoriesResponse = await getDirectories(enterpriseId, false);
      const courseChapters: CourseChapter[] = directoriesResponse.data || [];
      
      // 为每个课程获取子章节
      const coursesData = await Promise.all(
        courseChapters.map(async (courseChapter) => {
          const chaptersResponse = await getChaptersByPid(courseChapter.id, false);
          const chapters: CourseChapter[] = chaptersResponse.data || [];
          
          return {
            id: courseChapter.id.toString(),
            name: courseChapter.name,
            chapters: chapters.map((ch) => ({
              id: ch.id.toString(),
              name: ch.name,
            })),
          };
        })
      );
      
      setCourses(coursesData);
    } catch (error: any) {
      console.error('加载课程失败:', error);
      notifications.show({
        title: '错误',
        message: error.message || '加载课程失败',
        color: 'red',
      });
      setCourses([]);
    } finally {
      setLoadingCourses(false);
    }
  }, []);

  // 加载题库列表
  const loadQuestionBanks = useCallback(async (filterCourseChapterId?: number) => {
    if (courses.length === 0) {
      setQuestionBanks([]);
      return;
    }
    
    try {
      setLoadingBanks(true);
      
      // 收集所有需要查询的课程章节ID
      const chapterIds: number[] = [];
      
      if (filterCourseChapterId) {
        // 如果指定了章节ID，只查询该章节
        chapterIds.push(filterCourseChapterId);
      } else if (selectedCourseId) {
        // 如果选择了课程，只查询该课程下的所有章节
        const course = courses.find((c) => c.id === selectedCourseId);
        if (course) {
          // 添加课程ID（课程级别的题库）
          chapterIds.push(Number(course.id));
          // 添加该课程下所有章节ID
          course.chapters.forEach((chapter) => {
            chapterIds.push(Number(chapter.id));
          });
        }
      } else {
        // 如果没有选择，查询所有课程和章节
        courses.forEach((course) => {
          // 添加课程ID（课程级别的题库）
          chapterIds.push(Number(course.id));
          // 添加所有章节ID
          course.chapters.forEach((chapter) => {
            chapterIds.push(Number(chapter.id));
          });
        });
      }
      
      // 并行查询所有章节的题库
      const allBanksPromises = chapterIds.map(async (chapterId) => {
        try {
          const response = await getQuestionBanks({
            courseChapterId: chapterId,
            keyword: debouncedSearchTerm || undefined,
          });
          return response.code === 200 && response.data ? response.data : [];
        } catch (error) {
          console.error(`加载章节 ${chapterId} 的题库失败:`, error);
          return [];
        }
      });
      
      const allBanksResults = await Promise.all(allBanksPromises);
      const allBanks = allBanksResults.flat();
      
      // 批量查询每个题库的题目数量（并行查询以提高性能）
      const questionCountPromises = allBanks.map(async (bank) => {
        try {
          const questionsResponse = await getQuestions({ bankId: bank.id });
          return {
            bankId: bank.id,
            count: questionsResponse.data?.length || 0,
          };
        } catch (error) {
          console.error(`获取题库 ${bank.id} 的题目数量失败:`, error);
          return {
            bankId: bank.id,
            count: 0,
          };
        }
      });
      
      const questionCounts = await Promise.all(questionCountPromises);
      const questionCountMap = new Map(
        questionCounts.map((item) => [item.bankId, item.count])
      );
      
      // 转换数据格式以匹配前端显示
      const banksData: QuestionBankDisplay[] = allBanks.map((bank) => {
        // 获取题库对应的课程章节信息
        const courseChapter = courses
          .flatMap((c) => [
            { id: c.id, name: c.name, type: 'course' },
            ...c.chapters.map((ch) => ({ id: ch.id, name: ch.name, type: 'chapter' })),
          ])
          .find((item) => item.id === bank.courseChapterId.toString());
        
        return {
          id: bank.id.toString(),
          name: bank.name, // 题库名称
          courseName: courseChapter?.name || '未知课程',
          chapterName: courseChapter?.type === 'chapter' ? courseChapter.name : undefined,
          questions: [], // 列表页面不加载题目，查看详情时再加载
          questionCount: questionCountMap.get(bank.id) || 0, // 题目数量
          createTime: new Date(bank.createdAt).toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          }),
        };
      });
      
      // 后端已经根据 keyword 进行了搜索过滤，直接使用返回的数据
      setQuestionBanks(banksData);
    } catch (error: any) {
      console.error('加载题库失败:', error);
      notifications.show({
        title: '错误',
        message: error.message || '加载题库失败',
        color: 'red',
      });
    } finally {
      setLoadingBanks(false);
    }
  }, [courses, debouncedSearchTerm, selectedCourseId]);

  // 处理搜索输入变化（不触发接口调用，只更新显示）
  const handleSearchChange = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  // 搜索防抖：用户输入完成后800ms才更新防抖搜索词
  useEffect(() => {
    // 清除之前的定时器
    if (searchTimeoutRef.current) {
      window.clearTimeout(searchTimeoutRef.current);
    }

    // 如果搜索词为空，立即更新（不需要防抖）
    if (!searchTerm.trim()) {
      setDebouncedSearchTerm('');
      return;
    }

    // 设置新的定时器，800ms后才更新防抖搜索词
    searchTimeoutRef.current = window.setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 800);

    // 清理函数
    return () => {
      if (searchTimeoutRef.current) {
        window.clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchTerm]);

  // 初始化加载企业列表
  useEffect(() => {
    loadEnterprises();
  }, [loadEnterprises]);

  // 当选中企业变化时，加载该企业的课程
  useEffect(() => {
    if (selectedEnterpriseId !== null) {
      setSelectedCourseId('');
      setSelectedChapterId('');
      setQuestionBanks([]);
      loadCourses(selectedEnterpriseId);
    } else {
      setCourses([]);
      setQuestionBanks([]);
    }
  }, [selectedEnterpriseId, loadCourses]);

  // 当课程加载完成后或选择变化时，加载题库列表
  useEffect(() => {
    if (courses.length > 0 && !loadingCourses) {
      // 根据选择状态决定加载范围
      if (selectedChapterId) {
        // 如果选择了章节，只加载该章节的题库
        loadQuestionBanks(Number(selectedChapterId));
      } else if (selectedCourseId) {
        // 如果只选择了课程，加载该课程下所有章节的题库
        loadQuestionBanks();
      } else {
        // 如果没有选择，加载所有题库
        loadQuestionBanks();
      }
    }
  }, [courses, loadingCourses, selectedCourseId, selectedChapterId, debouncedSearchTerm, loadQuestionBanks]);

  // 打开创建题库弹框
  const handleOpenCreateBankDialog = () => {
    if (!selectedEnterpriseId) {
      notifications.show({
        title: '提示',
        message: '请先选择企业',
        color: 'orange',
      });
      return;
    }
    if (!selectedCourseId) {
      notifications.show({
        title: '提示',
        message: '请至少选择一个课程',
        color: 'orange',
      });
      return;
    }
    setShowCreateBankDialog(true);
  };

  // 处理企业选择变化
  const handleEnterpriseChange = (enterpriseId: number | null) => {
    setSelectedEnterpriseId(enterpriseId);
    setSelectedCourseId('');
    setSelectedChapterId('');
    setQuestionBanks([]);
  };

  // 确认创建题库
  const handleCreateBank = async (data: { name: string; description?: string }) => {
    if (!selectedCourseId) {
      return;
    }

    const course = courses.find((c) => c.id === selectedCourseId);
    if (!course) {
      return;
    }

    // 确定要使用的章节ID（如果选择了章节就用章节ID，否则用课程ID）
    const courseChapterId = selectedChapterId ? Number(selectedChapterId) : Number(selectedCourseId);

    try {
      // 创建题库
      const bankResponse = await saveQuestionBank({
        courseChapterId,
        name: data.name,
        description: data.description,
      });

      if (bankResponse.code === 200 && bankResponse.data) {
        // 重新加载题库列表
        await loadQuestionBanks(courseChapterId);

        // 关闭弹框
        setShowCreateBankDialog(false);

        notifications.show({
          title: '成功',
          message: '题库创建成功！',
          color: 'green',
        });
      }
    } catch (error: any) {
      console.error('创建题库失败:', error);
      notifications.show({
        title: '错误',
        message: error.message || '创建题库失败',
        color: 'red',
      });
    }
  };

  // 查看题库
  const handleViewBank = useCallback(async (bank: QuestionBankDisplay) => {
    try {
      const bankId = Number(bank.id);
      
      // 先调用 getQuestionBank 获取题库详情
      const bankResponse = await getQuestionBank(bankId);
      if (bankResponse.code !== 200 || !bankResponse.data) {
        throw new Error('获取题库详情失败');
      }
      
      const bankDetail: QuestionBankType = bankResponse.data;
      
      // 再调用 getQuestions 获取题目列表
      const questionsResponse = await getQuestions({ bankId });
      const questions: Question[] = questionsResponse.data || [];
      
      // 转换题目格式
      const questionsDisplay: QuestionDisplay[] = questions.map(convertQuestionToDisplay);
      
      // 获取课程章节信息
      const courseChapter = courses
        .flatMap((c) => [
          { id: c.id, name: c.name, type: 'course' },
          ...c.chapters.map((ch) => ({ id: ch.id, name: ch.name, type: 'chapter' })),
        ])
        .find((item) => item.id === bankDetail.courseChapterId.toString());
      
      const bankWithQuestions: QuestionBankDisplay = {
        id: bankDetail.id.toString(),
        name: bankDetail.name, // 题库名称
        courseName: courseChapter?.name || '未知课程',
        chapterName: courseChapter?.type === 'chapter' ? courseChapter.name : undefined,
        questions: questionsDisplay,
        questionCount: questionsDisplay.length, // 题目数量
        createTime: new Date(bankDetail.createdAt).toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      
      setViewingBank(bankWithQuestions);
      setShowViewDialog(true);
    } catch (error: any) {
      console.error('加载题库详情失败:', error);
      notifications.show({
        title: '错误',
        message: error.message || '加载题库详情失败',
        color: 'red',
      });
    }
  }, [courses]);

  // 删除题库
  const handleDeleteBank = useCallback((id: string) => {
    const bank = questionBanks.find((b) => b.id === id);
    if (bank) {
      setBankToDelete({ id, name: bank.courseName + (bank.chapterName ? ` - ${bank.chapterName}` : '') });
      setShowDeleteModal(true);
    }
  }, [questionBanks]);

  // 管理题目
  const handleManageQuestions = useCallback((bankId: number) => {
    const bank = questionBanks.find((b) => b.id === bankId.toString());
    if (bank) {
      setManagingBankId(bankId);
      setManagingBankName(bank.courseName + (bank.chapterName ? ` - ${bank.chapterName}` : ''));
      setShowQuestionManagement(true);
      setShowViewDialog(false);
    }
  }, [questionBanks]);

  const confirmDeleteBank = async () => {
    if (!bankToDelete) return;
    
    try {
      const response = await deleteQuestionBank(Number(bankToDelete.id));
      if (response.code === 200) {
        // 重新加载题库列表
        if (selectedChapterId) {
          // 如果选择了章节，只加载该章节的题库
          await loadQuestionBanks(Number(selectedChapterId));
        } else if (selectedCourseId) {
          // 如果只选择了课程，加载该课程下所有章节的题库
          await loadQuestionBanks();
        } else {
          // 如果没有选择，加载所有题库
          await loadQuestionBanks();
        }
        
        notifications.show({
          title: '成功',
          message: '题库已删除',
          color: 'green',
        });
      }
    } catch (error: any) {
      console.error('删除题库失败:', error);
      notifications.show({
        title: '错误',
        message: error.message || '删除题库失败',
        color: 'red',
      });
    } finally {
      setShowDeleteModal(false);
      setBankToDelete(null);
    }
  };

  // 如果显示题目管理页面，则渲染题目管理页面
  if (showQuestionManagement && managingBankId !== null) {
    return (
      <QuestionManagement
        bankId={managingBankId}
        bankName={managingBankName}
        onBack={() => {
          setShowQuestionManagement(false);
          setManagingBankId(null);
          setManagingBankName('');
          // 重新加载题库列表
          if (selectedChapterId) {
            loadQuestionBanks(Number(selectedChapterId));
          } else if (selectedCourseId) {
            loadQuestionBanks();
          } else {
            loadQuestionBanks();
          }
        }}
      />
    );
  }

  if (loadingEnterprises) {
    return (
      <Box style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
        <Container size="xl" py="xl" px="xl">
          <Center h={400}>
            <Loader size="lg" />
          </Center>
        </Container>
      </Box>
    );
  }

  return (
    <Box style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      <Container size="xl" py="xl" px="xl">
        {/* 创建题库区域 */}
        <CreateBankForm
          enterprises={enterprises}
          selectedEnterpriseId={selectedEnterpriseId}
          courses={courses}
          selectedCourseId={selectedCourseId}
          selectedChapterId={selectedChapterId}
          onEnterpriseChange={handleEnterpriseChange}
          onCourseChange={(courseId) => {
            setSelectedCourseId(courseId);
            setSelectedChapterId('');
          }}
          onChapterChange={setSelectedChapterId}
          onCreateBank={handleOpenCreateBankDialog}
        />

        {/* 题库列表 */}
        {loadingBanks ? (
          <Center h={200}>
            <Loader size="md" />
          </Center>
        ) : (
          <QuestionBankTable
            banks={questionBanks}
            searchTerm={searchTerm}
            onSearchChange={handleSearchChange}
            onView={handleViewBank}
            onDelete={handleDeleteBank}
          />
        )}
      </Container>

      {/* 查看题库详情对话框 */}
      <ViewBankDialog
        opened={showViewDialog}
        onClose={() => {
          setShowViewDialog(false);
          setViewingBank(null);
        }}
        bank={viewingBank}
        onManageQuestions={handleManageQuestions}
      />

      {/* 创建题库对话框 */}
      {selectedCourse && (
        <CreateBankDialog
          opened={showCreateBankDialog}
          onClose={() => setShowCreateBankDialog(false)}
          onConfirm={handleCreateBank}
          courseName={selectedCourse.name}
          chapterName={selectedCourse.chapters.find((ch) => ch.id === selectedChapterId)?.name}
          questionCount={0}
        />
      )}

      {/* 删除确认对话框 */}
      <DeleteConfirmModal
        opened={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setBankToDelete(null);
        }}
        onConfirm={confirmDeleteBank}
        title="确认删除题库"
        itemName={bankToDelete?.name || ''}
      />
    </Box>
  );
}
