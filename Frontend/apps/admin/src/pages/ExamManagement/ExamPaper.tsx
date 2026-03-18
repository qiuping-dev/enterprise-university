import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Group,
  Stack,
  SegmentedControl,
  Badge,
  Text,
  Loader,
  Button,
  Select,
  Box,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { BookOpen, ArrowLeft } from '@phosphor-icons/react';
import { CourseList, type QuestionBank as CourseQuestionBank } from './components/CourseList';
import { QuestionBankList, type QuestionBank as ComponentQuestionBank } from './components/QuestionBankList';
import { QuestionList } from './components/QuestionList';
import { ExamPreview } from './components/ExamPreview';
import { GeneratedExamView } from './components/GeneratedExamView';
import { SuccessModal } from './components/SuccessModal';
import { getDirectories, getChaptersByPid, type CourseChapter } from '../../api/courseChapter';
import { getQuestionBanks, type QuestionBank as ApiQuestionBank } from '../../api/questionBank';
import { getQuestions, getQuestion, type Question as ApiQuestion } from '../../api/question';
import { getApplicationList } from '../../api/application';
import type { ApplicationRaw } from '../../api/types/application';
import {
  saveExam,
  configureQuestionBanks,
  configureSections,
  publishExam,
  getExam,
  saveSelectedQuestions,
  getSelectedQuestions,
  type Exam,
  type ExamQuestionBank,
  type ExamSection,
} from '../../api/exam';
import type {
  Course,
  Chapter,
  Question,
  SelectedQuestion,
  GeneratedExam,
} from './types';

// 题型映射：API 数字 -> 中文
const typeMap: Record<number, '选择题' | '填空题' | '判断题' | '问答题'> = {
  0: '选择题',
  1: '选择题', // 多选题也显示为选择题
  2: '判断题',
  3: '填空题',
  4: '问答题',
};

// 难度映射：API 数字 -> 中文
const difficultyMap: Record<number, '简单' | '中等' | '困难'> = {
  0: '简单',
  1: '中等',
  2: '困难',
};

// 将 API 题目格式转换为组件需要的格式
const convertApiQuestionToComponentQuestion = (
  apiQuestion: ApiQuestion,
  courseId: number,
  chapterId: number,
  bankId?: number
): Question => {
  return {
    id: apiQuestion.id,
    courseId,
    chapterId,
    bankId: bankId || apiQuestion.bankId,
    type: typeMap[apiQuestion.type] || '选择题',
    content: apiQuestion.stem,
    score: apiQuestion.scoreDefault,
    difficulty: difficultyMap[apiQuestion.difficulty] || '中等',
  };
};

export default function ExamPaper() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const editExamId = searchParams.get('examId') ? parseInt(searchParams.get('examId')!) : null;

  // 组卷模式：'random' 随机组卷，'course' 按课程组卷
  const [examMode, setExamMode] = useState<'random' | 'course'>('course');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [selectedBank, setSelectedBank] = useState<CourseQuestionBank | null>(null); // 按课程组卷模式下选中的题库
  const [currentBankId, setCurrentBankId] = useState<number | null>(null); // 当前显示的题库ID（随机组卷模式）
  const [selectedQuestions, setSelectedQuestions] = useState<SelectedQuestion[]>([]);
  const [examTitle, setExamTitle] = useState('');
  const [examDuration, setExamDuration] = useState<number | ''>(''); // 考试时长（分钟）
  const [passingScore, setPassingScore] = useState<number | ''>(''); // 合格分数
  const [activeTab, setActiveTab] = useState<'select' | 'preview'>('select');
  const [generatedExam, setGeneratedExam] = useState<GeneratedExam | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  
  // 课程和章节数据
  const [courses, setCourses] = useState<Course[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  // 题目选择模式：'fixed' 固定模式（手动添加），'random' 随机模式（按题型数量随机抽取）
  const [selectionMode, setSelectionMode] = useState<'fixed' | 'random'>('fixed');
  // 随机模式下，每个题库的题型数量配置（按题库ID存储）
  const [bankRandomCounts, setBankRandomCounts] = useState<Record<number, Record<string, number>>>({});

  // 企业数据
  const [enterprises, setEnterprises] = useState<Array<{ id: number; enterpriseId: number; name: string }>>([]);
  const [selectedEnterpriseId, setSelectedEnterpriseId] = useState<number | null>(null);
  const [loadingEnterprises, setLoadingEnterprises] = useState(true);

  // 试卷相关状态（第一阶段添加）
  const [examId, setExamId] = useState<number | null>(null);
  const [examStatus, setExamStatus] = useState<0 | 1 | 2 | 3 | null>(null);
  const [examModeType, setExamModeType] = useState<0 | 1 | 2>(0); // 0=固定题, 1=随机题目, 2=随机选项
  const [description, setDescription] = useState<string>('');
  const [allowRetake, setAllowRetake] = useState<boolean>(false);
  const [maxRetakes, setMaxRetakes] = useState<number>(-1);
  const [isPaid, setIsPaid] = useState<boolean>(false);
  const [feeAmount, setFeeAmount] = useState<number | null>(null);
  const [validDays, setValidDays] = useState<number>(7);
  const [savingDraft, setSavingDraft] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const hasShownLoadSuccessNotificationRef = useRef<number | null>(null); // 使用 ref 存储已显示提示的 examId
  
  // 获取当前题库的随机数量配置
  const getCurrentRandomCounts = (): Record<string, number> => {
    if (examMode === 'random' && currentBankId !== null) {
      return bankRandomCounts[currentBankId] || {
        '选择题': 0,
        '填空题': 0,
        '判断题': 0,
        '问答题': 0,
      };
    }
    return {
      '选择题': 0,
      '填空题': 0,
      '判断题': 0,
      '问答题': 0,
    };
  };
  
  // 更新当前题库的随机数量配置
  const updateCurrentRandomCounts = (counts: Record<string, number>) => {
    if (examMode === 'random' && currentBankId !== null) {
      setBankRandomCounts((prev) => ({
        ...prev,
        [currentBankId]: counts,
      }));
    }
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
          applications = (applicationsResponse.data as any).list;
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
      notifications.show({
        title: '错误',
        message: error.message || '加载企业列表失败',
        color: 'red',
      });
    } finally {
      setLoadingEnterprises(false);
    }
  }, [selectedEnterpriseId]);

  // 获取课程数据的辅助函数（返回课程列表，基于选中的企业）
  const fetchCoursesData = async (enterpriseId: number): Promise<Course[]> => {
    try {
      // 获取选中企业的课程
      const directoriesResponse = await getDirectories(enterpriseId, false);
      const courseChapters: CourseChapter[] = directoriesResponse.data || [];
      
      // 为每个课程获取子章节和题目数量
      const coursesData = await Promise.all(
        courseChapters.map(async (courseChapter) => {
          // 先统计课程本身的题目数量（课程级别的题库）
          let courseLevelQuestionCount = 0;
          try {
            const courseBanksResponse = await getQuestionBanks({
              courseChapterId: courseChapter.id,
            });
            const courseBanks: ApiQuestionBank[] = courseBanksResponse.data || [];
            
            for (const bank of courseBanks) {
              try {
                const questionsResponse = await getQuestions({
                  bankId: bank.id,
                });
                courseLevelQuestionCount += (questionsResponse.data || []).length;
              } catch (error) {
              }
            }
          } catch (error) {
          }
          
          const chaptersResponse = await getChaptersByPid(courseChapter.id, false);
          const chapters: CourseChapter[] = chaptersResponse.data || [];
          
          // 获取每个章节的题目数量
          const chaptersWithCount = await Promise.all(
            chapters.map(async (ch) => {
              try {
                // 获取该章节下的题库
                const banksResponse = await getQuestionBanks({
                  courseChapterId: ch.id,
                });
                const banks: ApiQuestionBank[] = banksResponse.data || [];
                
                // 统计所有题库的题目数量
                let questionCount = 0;
                for (const bank of banks) {
                  try {
                    const questionsResponse = await getQuestions({
                      bankId: bank.id,
                    });
                    questionCount += (questionsResponse.data || []).length;
                  } catch (error) {
                  }
                }
                
                return {
                  id: ch.id,
                  name: ch.name,
                  questionCount,
                };
              } catch (error) {
                return {
                  id: ch.id,
                  name: ch.name,
                  questionCount: 0,
                };
              }
            })
          );
          
          // 计算课程总题目数（课程级别 + 所有章节）
          const totalQuestionCount = courseLevelQuestionCount + chaptersWithCount.reduce(
            (sum, ch) => sum + ch.questionCount,
            0
          );
          
          return {
            id: courseChapter.id,
            name: courseChapter.name,
            questionCount: totalQuestionCount,
            category: '课程', // 默认分类
            chapters: chaptersWithCount, // 只包含真正的章节，不包含课程本身
          };
        })
      );
      
      return coursesData;
    } catch (error: any) {
      return [];
    }
  };

  // 加载课程和章节数据
  const loadCourses = useCallback(async (enterpriseId: number) => {
    try {
      setLoadingCourses(true);
      const coursesData = await fetchCoursesData(enterpriseId);
      setCourses(coursesData);
    } catch (error: any) {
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

  // 初始化加载企业列表
  useEffect(() => {
    loadEnterprises();
  }, [loadEnterprises]);

  // 当选中企业变化时，加载该企业的课程
  useEffect(() => {
    if (selectedEnterpriseId !== null) {
      setSelectedCourse(null);
      setSelectedChapter(null);
      setSelectedBank(null);
      setCurrentBankId(null);
      setSelectedQuestions([]);
      setQuestions([]);
      loadCourses(selectedEnterpriseId);
    } else {
      setCourses([]);
    }
  }, [selectedEnterpriseId, loadCourses]);

  // 编辑模式：加载试卷详情
  useEffect(() => {
    if (editExamId) {
      // 重置提示状态：如果 examId 变化，清除之前的记录
      hasShownLoadSuccessNotificationRef.current = null;
      loadExamForEdit(editExamId);
    }
  }, [editExamId]);

  // 加载试卷详情用于编辑
  const loadExamForEdit = async (id: number) => {
    try {
      setLoadingQuestions(true);
      const response = await getExam(id);
      if (response.code === 200 && response.data) {
        const exam = response.data;
        
        // 设置基础信息
        setExamId(exam.id!);
        setExamStatus(exam.status ?? null);
        setExamTitle(exam.title);
        setDescription(exam.description || '');
        setExamDuration(exam.durationMinutes || '');
        setPassingScore(exam.passingScore || '');
        setExamModeType(exam.examMode ?? 0);
        setAllowRetake(exam.allowRetake ?? false);
        setMaxRetakes(exam.maxRetakes ?? -1);
        setIsPaid(exam.isPaid ?? false);
        setFeeAmount(exam.feeAmount ?? null);
        setValidDays(exam.validDays ?? 7);
        
        // 设置企业ID（如果试卷中有企业ID）
        if (exam.enterpriseId && selectedEnterpriseId === null) {
          setSelectedEnterpriseId(exam.enterpriseId);
        }
        
        // 根据 courseChapterId 设置组卷模式
        // courseChapterId > 0 表示挂靠课程，使用按课程组卷模式
        // courseChapterId === 0 表示不挂靠，使用随机组卷模式
        if (exam.courseChapterId > 0) {
          setExamMode('course');
          // 查找对应的课程和章节
          // 获取课程数据（如果已有则使用，否则重新获取）
          // 注意：编辑模式需要先确定企业ID，这里暂时使用exam.enterpriseId
          const enterpriseIdForEdit = exam.enterpriseId || selectedEnterpriseId;
          let currentCourses: Course[] = courses;
          if (enterpriseIdForEdit) {
            currentCourses = courses.length > 0 ? courses : await fetchCoursesData(enterpriseIdForEdit);
            if (courses.length === 0 && currentCourses.length > 0) {
              setCourses(currentCourses);
              // 如果还没有选中企业，设置企业
              if (selectedEnterpriseId === null && exam.enterpriseId) {
                setSelectedEnterpriseId(exam.enterpriseId);
              }
            }
          }
          
          // 查找课程或章节
          let foundCourse: Course | null = null;
          let foundChapter: Chapter | null = null;
          
          for (const course of currentCourses) {
            if (course.id === exam.courseChapterId) {
              foundCourse = course;
              break;
            }
            // 检查是否是章节
            if (course.chapters) {
              const chapter = course.chapters.find((ch: Chapter) => ch.id === exam.courseChapterId);
              if (chapter) {
                foundCourse = course;
                foundChapter = chapter;
                break;
              }
            }
          }
          
          if (foundCourse) {
            setSelectedCourse(foundCourse);
            if (foundChapter) {
              setSelectedChapter(foundChapter);
            }
          }
        } else {
          setExamMode('random');
        }

        // 加载已配置的题库和题目
        let loadedQuestions: SelectedQuestion[] = [];
        
        // 优先从 sections 加载题目（固定题模式）
        if (exam.sections && exam.sections.length > 0) {
          const allQuestions: SelectedQuestion[] = [];
          
          for (const section of exam.sections) {
            if (!section.rules || section.rules.length === 0) continue;
            
            for (const rule of section.rules) {
              try {
                if (rule.ruleType === 0 && rule.questionId) {
                  // 固定题：直接获取题目
                  const questionResponse = await getQuestion(rule.questionId);
                  if (questionResponse.code === 200 && questionResponse.data) {
                    const apiQuestion = questionResponse.data;
                    const question: SelectedQuestion = {
                      id: apiQuestion.id,
                      courseId: exam.courseChapterId,
                      chapterId: exam.courseChapterId,
                      bankId: apiQuestion.bankId,
                      type: typeMap[apiQuestion.type] || '选择题',
                      content: apiQuestion.stem,
                      score: apiQuestion.scoreDefault,
                      difficulty: difficultyMap[apiQuestion.difficulty] || '中等',
                      customScore: rule.scorePerQuestion !== apiQuestion.scoreDefault ? rule.scorePerQuestion : undefined,
                    };
                    allQuestions.push(question);
                  }
                }
              } catch (error) {
              }
            }
          }
          
          loadedQuestions = allQuestions;
        } else {
          // 如果没有 sections，尝试从 selected_questions_draft 加载题目
          try {
            const selectedQuestionsResponse = await getSelectedQuestions(id);
            if (selectedQuestionsResponse.code === 200 && selectedQuestionsResponse.data) {
              const selectedData = selectedQuestionsResponse.data;
              if (selectedData.questionIds && selectedData.questionIds.length > 0) {
                const allQuestions: SelectedQuestion[] = [];
                
                for (const questionId of selectedData.questionIds) {
                  try {
                    const questionResponse = await getQuestion(questionId);
                    if (questionResponse.code === 200 && questionResponse.data) {
                      const apiQuestion = questionResponse.data;
                      const customScore = selectedData.questionScores?.[questionId.toString()];
                      const question: SelectedQuestion = {
                        id: apiQuestion.id,
                        courseId: exam.courseChapterId,
                        chapterId: exam.courseChapterId,
                        bankId: apiQuestion.bankId,
                        type: typeMap[apiQuestion.type] || '选择题',
                        content: apiQuestion.stem,
                        score: apiQuestion.scoreDefault,
                        difficulty: difficultyMap[apiQuestion.difficulty] || '中等',
                        customScore: customScore !== undefined && customScore !== apiQuestion.scoreDefault ? customScore : undefined,
                      };
                      allQuestions.push(question);
                    }
                  } catch (error) {
                  }
                }
                
                loadedQuestions = allQuestions;
              }
            }
          } catch (error) {
          }
        }
        
        // 设置已加载的题目
        if (loadedQuestions.length > 0) {
          setSelectedQuestions(loadedQuestions);
          setActiveTab('preview'); // 切换到预览标签
          
          // 如果有题目，尝试加载对应的题库题目列表（用于编辑）
          if (loadedQuestions.length > 0) {
            const firstQuestion = loadedQuestions[0];
            if (firstQuestion.bankId) {
              try {
                const questionsResponse = await getQuestions({
                  bankId: firstQuestion.bankId,
                });
                if (questionsResponse.code === 200 && questionsResponse.data) {
                  const apiQuestions: ApiQuestion[] = questionsResponse.data;
                  const convertedQuestions = apiQuestions.map((q) =>
                    convertApiQuestionToComponentQuestion(q, exam.courseChapterId, exam.courseChapterId, q.bankId)
                  );
                  setQuestions(convertedQuestions);
                  
                  // 设置当前题库
                  if (exam.courseChapterId > 0) {
                    // 按课程组卷模式，题库会在用户选择时自动加载
                    // 这里暂时不设置，保持当前选择状态
                  } else {
                    // 随机组卷模式
                    setCurrentBankId(firstQuestion.bankId);
                  }
                }
              } catch (error) {
              }
            }
          }
        }
        
        // 只在第一次加载成功时显示提示（使用 ref 避免重复显示）
        if (hasShownLoadSuccessNotificationRef.current !== id) {
          notifications.show({
            title: '成功',
            message: '试卷信息已加载',
            color: 'green',
          });
          hasShownLoadSuccessNotificationRef.current = id;
        }
      } else {
        notifications.show({
          title: '错误',
          message: response.message || '加载试卷失败',
          color: 'red',
        });
      }
    } catch (error: any) {
      notifications.show({
        title: '错误',
        message: error.message || '加载试卷失败',
        color: 'red',
      });
    } finally {
      setLoadingQuestions(false);
    }
  };

  // 选择课程（按课程组卷模式）- 只设置课程，不加载题目
  const handleCourseSelect = (course: Course) => {
    setSelectedCourse(course);
    setSelectedChapter(null);
    setSelectedBank(null);
    setCurrentBankId(null);
    setQuestions([]);
    setActiveTab('select');
  };

  // 选择章节（按课程组卷模式）- 只设置章节，不加载题目
  const handleChapterSelect = (course: Course, chapter: Chapter) => {
    setSelectedCourse(course);
    setSelectedChapter(chapter);
    setSelectedBank(null);
    setCurrentBankId(null);
    setQuestions([]);
    setActiveTab('select');
  };

  // 从课程/章节选择题库（按课程组卷模式）
  const handleBankSelectFromCourse = async (bank: CourseQuestionBank) => {
    setSelectedBank(bank);
    setCurrentBankId(null);
    setLoadingQuestions(true);
    setQuestions([]);
    setActiveTab('select');
    
    try {
      const questionsResponse = await getQuestions({
        bankId: bank.id,
      });
      
      if (questionsResponse.code === 200 && questionsResponse.data) {
        const apiQuestions: ApiQuestion[] = questionsResponse.data;
        
        // 转换题目格式
        const courseId = selectedCourse?.id || bank.courseChapterId;
        const chapterId = selectedChapter?.id || bank.courseChapterId;
        const convertedQuestions = apiQuestions.map((q) =>
          convertApiQuestionToComponentQuestion(q, courseId, chapterId, bank.id)
        );
        
        setQuestions(convertedQuestions);
        
        if (convertedQuestions.length === 0) {
          notifications.show({
            title: '提示',
            message: '该题库暂无题目',
            color: 'yellow',
          });
        }
      } else {
        setQuestions([]);
        notifications.show({
          title: '提示',
          message: '该题库暂无题目',
          color: 'yellow',
        });
      }
    } catch (error: any) {
      notifications.show({
        title: '错误',
        message: error.message || '加载题目失败',
        color: 'red',
      });
      setQuestions([]);
    } finally {
      setLoadingQuestions(false);
    }
  };

  // 选择题库（随机组卷模式）- 切换显示题目
  const handleBankSelect = async (bank: ComponentQuestionBank) => {
    setSelectedCourse(null);
    setSelectedChapter(null);
    
    // 如果点击的是当前题库，不重复加载
    if (currentBankId === bank.id) {
      return;
    }
    
    setLoadingQuestions(true);
    setActiveTab('select');
    setCurrentBankId(bank.id);
    
    try {
      const questionsResponse = await getQuestions({
        bankId: bank.id,
      });
      
      if (questionsResponse.code === 200 && questionsResponse.data) {
        const apiQuestions: ApiQuestion[] = questionsResponse.data;
        
        // 转换题目格式（随机组卷模式下，courseId 和 chapterId 使用题库的 courseChapterId）
        const convertedQuestions = apiQuestions.map((q) =>
          convertApiQuestionToComponentQuestion(q, bank.courseChapterId, bank.courseChapterId, bank.id)
        );
        
        // 切换显示该题库的题目（替换，不累加）
        setQuestions(convertedQuestions);
      } else {
        setQuestions([]);
      }
    } catch (error: any) {
      setQuestions([]);
    } finally {
      setLoadingQuestions(false);
    }
  };

  // 切换组卷模式
  const handleModeChange = (mode: 'random' | 'course') => {
    setExamMode(mode);
    setSelectedCourse(null);
    setSelectedChapter(null);
    setSelectedBank(null);
    setCurrentBankId(null);
    setSelectedQuestions([]);
    setQuestions([]);
    setExamTitle('');
    setExamDuration('');
    setPassingScore('');
    setActiveTab('select');
    setGeneratedExam(null);
    setSelectionMode('fixed');
    setBankRandomCounts({});
    // 重置试卷相关状态
    setExamId(null);
    setExamStatus(null);
    setDescription('');
    setAllowRetake(false);
    setMaxRetakes(-1);
    setIsPaid(false);
    setFeeAmount(null);
    setValidDays(7);
  };

  const handleAddQuestion = (question: Question) => {
    if (!selectedQuestions.find((q) => q.id === question.id)) {
      setSelectedQuestions([...selectedQuestions, question]);
    }
  };

  const handleRemoveQuestion = (questionId: number) => {
    setSelectedQuestions(selectedQuestions.filter((q) => q.id !== questionId));
  };

  // 更新题目分数
  const handleQuestionScoreChange = (questionId: number, score: number | null) => {
    setSelectedQuestions((prev) =>
      prev.map((q) => {
        if (q.id === questionId) {
          if (score === null) {
            // 恢复原始分数，删除 customScore
            const { customScore, ...rest } = q;
            return rest;
          } else {
            // 设置自定义分数
            return { ...q, customScore: score };
          }
        }
        return q;
      })
    );
  };

  // 随机抽取题目
  const handleRandomSelect = () => {
    const currentRandomCounts = getCurrentRandomCounts();
    
    // 检查是否有设置数量
    const hasAnyCount = Object.values(currentRandomCounts).some(count => count > 0);
    if (!hasAnyCount) {
      notifications.show({
        title: '提示',
        message: '请先设置各题型的数量',
        color: 'yellow',
      });
      return;
    }

    const newSelectedQuestions: SelectedQuestion[] = [];
    
    // 按题型分组（使用所有可用题目，不限于筛选后的）
    const questionsByType = questions.reduce(
      (acc, question) => {
        if (!acc[question.type]) {
          acc[question.type] = [];
        }
        acc[question.type].push(question);
        return acc;
      },
      {} as Record<string, Question[]>
    );

    // 获取已选中的题目ID集合，用于过滤重复
    const existingSelectedIds = new Set(selectedQuestions.map((q) => q.id));

    // 对每种题型进行随机抽取
    Object.entries(currentRandomCounts).forEach(([type, count]) => {
      if (count > 0 && questionsByType[type]) {
        // 过滤掉已选中的题目，避免重复
        const availableQuestions = questionsByType[type].filter(
          (q) => !existingSelectedIds.has(q.id)
        );
        const countToSelect = Math.min(count, availableQuestions.length);
        
        if (countToSelect > 0) {
          // 随机打乱数组并选择前 countToSelect 个
          const shuffled = [...availableQuestions].sort(() => Math.random() - 0.5);
          const selected = shuffled.slice(0, countToSelect);
          
          newSelectedQuestions.push(...selected);
        }
      }
    });

    // 累加到已选题目中（不覆盖）
    if (newSelectedQuestions.length > 0) {
      setSelectedQuestions((prev) => [...prev, ...newSelectedQuestions]);
      notifications.show({
        title: '成功',
        message: `已随机选择 ${newSelectedQuestions.length} 道题目，已累加到试卷中`,
        color: 'green',
      });
    } else {
      notifications.show({
        title: '提示',
        message: '没有可用的题目，请检查题目数量设置',
        color: 'yellow',
      });
    }
  };

  const getTotalScore = () => {
    return selectedQuestions.reduce((sum, q) => sum + (q.customScore || q.score), 0);
  };

  // 验证试卷数据
  const validateExamData = (): string | null => {
    if (selectedQuestions.length === 0) {
      return '请至少选择一道题目';
    }

    if (!examTitle.trim()) {
      return '请输入试卷标题';
    }

    // 验证考试时长
    if (examDuration === '' || examDuration === null || examDuration === undefined) {
      return '请输入考试时长';
    }

    if (typeof examDuration === 'number' && examDuration <= 0) {
      return '考试时长必须大于0';
    }

    // 验证合格分数
    if (passingScore === '' || passingScore === null || passingScore === undefined) {
      return '请输入合格分数';
    }

    if (typeof passingScore === 'number' && passingScore <= 0) {
      return '合格分数必须大于0';
    }

    const totalScore = getTotalScore();
    if (typeof passingScore === 'number' && passingScore > totalScore) {
      return `合格分数不能大于试卷总分（${totalScore}分）`;
    }

    // 付费试卷必须设置费用
    if (isPaid && (!feeAmount || feeAmount <= 0)) {
      return '付费试卷必须设置费用金额';
    }

    // 重考设置验证
    if (allowRetake && maxRetakes !== -1 && maxRetakes <= 0) {
      return '允许重考时，最大重考次数必须大于0或设置为-1（无限次）';
    }

    return null;
  };

  // 保存试卷的核心逻辑（不显示成功提示）
  const saveExamData = async (): Promise<number> => {
    // 1. 确定 courseChapterId（按课程组卷就是挂靠，随机组卷就是不挂靠）
    const courseChapterId =
      examMode === 'course' && selectedCourse
        ? selectedChapter?.id || selectedCourse.id
        : 0;

    // 验证企业ID
    if (!selectedEnterpriseId) {
      throw new Error('请先选择企业');
    }

    // 2. 第一步：保存基础信息
    const examData: Exam = {
      enterpriseId: selectedEnterpriseId,
      courseChapterId,
      title: examTitle,
      description: description || undefined,
      durationMinutes: typeof examDuration === 'number' ? examDuration : 60,
      totalScore: getTotalScore(),
      passingScore: typeof passingScore === 'number' ? passingScore : 60,
      allowRetake,
      maxRetakes: allowRetake ? maxRetakes : -1,
      examMode: examModeType,
      isPaid,
      feeAmount: isPaid ? feeAmount : null,
      validDays: isPaid ? validDays : 7,
    };

    // 如果是更新，添加id
    if (examId) {
      examData.id = examId;
    }

    const saveResponse = await saveExam(examData);
    if (saveResponse.code !== 200 || !saveResponse.data) {
      throw new Error(saveResponse.message || '保存试卷失败');
    }

    const savedExamId = saveResponse.data.id!;
    setExamId(savedExamId);
    setExamStatus(0); // 草稿状态

    // 3. 第二步：配置题库
    // 从已选题目中提取题库信息
    const bankMap = new Map<number, number>();
    selectedQuestions.forEach((q) => {
      if (q.bankId) {
        bankMap.set(q.bankId, (bankMap.get(q.bankId) || 0) + 1);
      }
    });

    const questionBanks: ExamQuestionBank[] = Array.from(bankMap.entries()).map(
      ([bankId, quantity], index) => ({
        questionBankId: bankId,
        quantity,
        sortOrder: index,
      })
    );

    if (questionBanks.length > 0) {
      await configureQuestionBanks(savedExamId, questionBanks);
    }

    // 4. 第三步：配置模块和规则
    // 按题型分组创建模块
    const sections: ExamSection[] = [];
    const questionsByType = selectedQuestions.reduce(
      (acc, q) => {
        if (!acc[q.type]) {
          acc[q.type] = [];
        }
        acc[q.type].push(q);
        return acc;
      },
      {} as Record<string, SelectedQuestion[]>
    );

    // 题型映射：中文 -> 数字
    const typeToNumberMap: Record<string, number> = {
      选择题: 0,
      判断题: 2,
      填空题: 3,
      问答题: 4,
    };

    Object.entries(questionsByType).forEach(([type, questions], index) => {
      const questionTypeNum = (typeToNumberMap[type] ?? 0) as 0 | 1 | 2 | 3 | 4;
      const rules: ExamSection['rules'] = questions.map((q, ruleIndex) => ({
        ruleType: 0, // 固定题模式
        questionId: q.id,
        quantity: 1,
        scorePerQuestion: q.customScore || q.score,
        sortOrder: ruleIndex,
        questionType: questionTypeNum,
      }));

      sections.push({
        title: `${type}模块`,
        sortOrder: index,
        rules,
      });
    });

    if (sections.length > 0) {
      await configureSections(savedExamId, sections);
    }

    // 5. 保存选中题目（用于详情查看时显示）
    if (selectedQuestions.length > 0) {
      const questionIds = selectedQuestions.map((q) => q.id);
      const questionScores: Record<string, number> = {};
      selectedQuestions.forEach((q) => {
        if (q.customScore !== undefined) {
          questionScores[q.id.toString()] = q.customScore;
        }
      });

      try {
        await saveSelectedQuestions(savedExamId, {
          questionIds,
          questionScores: Object.keys(questionScores).length > 0 ? questionScores : undefined,
        });
      } catch (error: any) {
        // 保存选中题目失败不影响主流程，只记录错误
      }
    }

    return savedExamId;
  };

  // 生成试卷（调用后端API保存）
  const handleGenerateExam = async () => {
    // 前端验证
    const validationError = validateExamData();
    if (validationError) {
      notifications.show({
        title: '提示',
        message: validationError,
        color: 'yellow',
      });
      return;
    }

    setSavingDraft(true);

    try {
      const savedExamId = await saveExamData();

      // 5. 保存成功，更新本地状态
      const courseName =
        examMode === 'course' ? selectedCourse?.name || '' : '独立组卷';

      const exam: GeneratedExam = {
        id: savedExamId.toString(),
        title: examTitle,
        courseName,
        createTime: new Date().toLocaleString('zh-CN'),
        questions: selectedQuestions,
        totalScore: getTotalScore(),
        examDuration: typeof examDuration === 'number' ? examDuration : 60,
        passingScore: typeof passingScore === 'number' ? passingScore : 60,
      };

      setGeneratedExam(exam);
      setShowSuccessModal(true);

      notifications.show({
        title: '成功',
        message: examId ? '试卷更新成功，已保存为草稿' : '试卷创建成功，已保存为草稿',
        color: 'green',
      });
    } catch (error: any) {
      notifications.show({
        title: '错误',
        message: error.message || '保存试卷失败，请重试',
        color: 'red',
      });
    } finally {
      setSavingDraft(false);
    }
  };

  // 发布试卷（先保存再发布）
  const handlePublishExam = async () => {
    // 前端验证
    const validationError = validateExamData();
    if (validationError) {
      notifications.show({
        title: '提示',
        message: validationError,
        color: 'yellow',
      });
      return;
    }

    setPublishing(true);

    try {
      // 先保存试卷（如果还没有保存或需要更新）
      const savedExamId = await saveExamData();

      // 然后发布
      const response = await publishExam(savedExamId, '配置完成');
      if (response.code === 200 && response.data) {
        setExamStatus(1); // 已发布
        
        // 更新本地状态
        const courseName =
          examMode === 'course' ? selectedCourse?.name || '' : '独立组卷';

        const exam: GeneratedExam = {
          id: savedExamId.toString(),
          title: examTitle,
          courseName,
          createTime: new Date().toLocaleString('zh-CN'),
          questions: selectedQuestions,
          totalScore: getTotalScore(),
          examDuration: typeof examDuration === 'number' ? examDuration : 60,
          passingScore: typeof passingScore === 'number' ? passingScore : 60,
        };

        setGeneratedExam(exam);
        setShowSuccessModal(true);

        notifications.show({
          title: '成功',
          message: '试卷保存并发布成功',
          color: 'green',
        });
      } else {
        throw new Error(response.message || '发布失败');
      }
    } catch (error: any) {
      notifications.show({
        title: '错误',
        message: error.message || '发布失败，请重试',
        color: 'red',
      });
    } finally {
      setPublishing(false);
    }
  };


  // 重新组卷
  const handleNewExam = () => {
    setGeneratedExam(null);
    setSelectedQuestions([]);
    setExamTitle('');
    setExamDuration('');
    setPassingScore('');
    setActiveTab('select');
    setSelectionMode('fixed');
    setExamId(null);
    setExamStatus(null);
    setDescription('');
    // 不重置 bankRandomCounts，保留各题库的设置
    // 根据模式重置选择
    if (examMode === 'course') {
      setSelectedCourse(null);
      setSelectedChapter(null);
      setSelectedBank(null);
    } else {
      setCurrentBankId(null);
    }
    setQuestions([]);
  };

  // 下载试卷
  const handleDownloadExam = () => {
    if (!generatedExam) return;

    let content = `${generatedExam.title}\n`;
    content += `课程：${generatedExam.courseName}\n`;
    content += `生成时间：${generatedExam.createTime}\n`;
    content += `总分：${generatedExam.totalScore}分\n`;
    content += `题目数量：${generatedExam.questions.length}道\n`;
    content += `考试时长：${generatedExam.examDuration}分钟\n`;
    content += `合格分数：${generatedExam.passingScore}分\n`;
    content += `\n${'='.repeat(50)}\n\n`;

    ['选择题', '填空题', '判断题', '问答题'].forEach((type, sectionIndex) => {
      const typeQuestions = generatedExam.questions.filter((q) => q.type === type);
      if (typeQuestions.length > 0) {
        const totalScore = typeQuestions.reduce((sum, q) => sum + (q.customScore || q.score), 0);
        const avgScore = totalScore / typeQuestions.length;
        content += `${sectionIndex + 1}、${type}（共${typeQuestions.length}题，总分${totalScore}分，平均每题${avgScore.toFixed(1)}分）\n\n`;
        typeQuestions.forEach((q, index) => {
          const score = q.customScore || q.score;
          content += `${index + 1}. ${q.content}（${score}分）\n\n`;
        });
        content += '\n';
      }
    });

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${generatedExam.title}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full w-full flex flex-col overflow-hidden">
      <div className="flex-1 flex flex-col overflow-hidden p-4 max-w-[1400px] mx-auto w-full min-h-0">
        {/* 返回按钮（编辑模式时显示） */}
        {editExamId && (
          <div className="mb-4 shrink-0">
            <Button
              variant="subtle"
              leftSection={<ArrowLeft size={18} />}
              onClick={() => navigate('/exam/list')}
              styles={{
                root: {
                  color: '#64748b',
                  '&:hover': {
                    backgroundColor: '#f1f5f9',
                  },
                },
              }}
            >
              返回试卷列表
            </Button>
          </div>
        )}
        {/* 企业选择器和模式选择器 */}
        <div className="mb-4 shrink-0 flex gap-4 items-end">
          <Box style={{ flex: '0 0 300px' }}>
            <Text size="sm" c="gray.7" mb={8}>
              选择企业 <Text span c="red.5">*</Text>
            </Text>
            <Select
              placeholder="请选择企业"
              value={selectedEnterpriseId?.toString() || null}
              onChange={(value) => {
                setSelectedEnterpriseId(value ? Number(value) : null);
                setSelectedCourse(null);
                setSelectedChapter(null);
                setSelectedBank(null);
                setCurrentBankId(null);
                setSelectedQuestions([]);
                setQuestions([]);
              }}
              data={enterprises.map((e) => ({ 
                value: e.enterpriseId.toString(), 
                label: e.name 
              }))}
              searchable
              disabled={loadingEnterprises}
              styles={{
                input: {
                  backgroundColor: '#f9fafb',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                },
              }}
            />
          </Box>
          <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-lg shadow-blue-100/50 border border-white/50 p-2 max-w-md">
            <SegmentedControl
              value={examMode}
              onChange={(value) => handleModeChange(value as 'random' | 'course')}
              data={[
                {
                  value: 'course',
                  label: '按课程组卷',
                },
                {
                  value: 'random',
                  label: '独立组卷',
                },
              ]}
              fullWidth
              radius="xl"
              disabled={!selectedEnterpriseId}
              styles={{
                root: {
                  backgroundColor: 'transparent',
                },
                indicator: {
                  background: 'linear-gradient(to right, #3b82f6, #2563eb)',
                  borderRadius: '16px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                },
                label: {
                  padding: '12px 24px',
                  fontSize: '14px',
                },
              }}
            />
          </div>
        </div>

        <div className="flex-1 flex gap-4 overflow-hidden min-h-0">
          {/* 左侧列表 */}
          {examMode === 'course' ? (
            loadingCourses ? (
              <div className="w-80 h-full flex items-center justify-center bg-white/90 backdrop-blur-xl rounded-3xl shadow-lg shadow-blue-100/50 border border-white/50">
                <Stack align="center" gap="md">
                  <Loader size="lg" />
                  <Text size="sm" c="dimmed">
                    加载课程中...
                  </Text>
                </Stack>
              </div>
            ) : (
              <CourseList
                courses={courses}
                selectedCourse={selectedCourse}
                selectedChapter={selectedChapter}
                selectedBank={selectedBank}
                onCourseSelect={handleCourseSelect}
                onChapterSelect={handleChapterSelect}
                onBankSelect={handleBankSelectFromCourse}
              />
            )
          ) : (
            <QuestionBankList
              loadedBankIds={currentBankId ? [currentBankId] : []}
              onBankSelect={handleBankSelect}
              enterpriseId={selectedEnterpriseId}
            />
          )}

          {/* 右侧内容区 */}
          <div className="flex-1 flex flex-col gap-4 overflow-hidden min-h-0">
            {((examMode === 'course' && selectedBank) || 
              (examMode === 'random' && currentBankId !== null)) ? (
              <>
                {!generatedExam ? (
                  <>
                    {/* 顶部标签切换 */}
                    <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-lg shadow-blue-100/50 border border-white/50 p-2 shrink-0">
                      <SegmentedControl
                        value={activeTab}
                        onChange={(value) => setActiveTab(value as 'select' | 'preview')}
                        data={[
                          {
                            value: 'select',
                            label: '选择题目',
                          },
                          {
                            value: 'preview',
                            label: (
                              <Group gap="xs">
                                试卷配置
                                {selectedQuestions.length > 0 && (
                                  <Badge
                                    size="xs"
                                    color="red"
                                    style={{
                                      borderRadius: '50%',
                                      width: 20,
                                      height: 20,
                                      padding: 0,
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                    }}
                                  >
                                    {selectedQuestions.length}
                                  </Badge>
                                )}
                              </Group>
                            ),
                          },
                        ]}
                        fullWidth
                        radius="xl"
                        styles={{
                          root: {
                            backgroundColor: 'transparent',
                          },
                          indicator: {
                            background: 'linear-gradient(to right, #3b82f6, #2563eb)',
                            borderRadius: '16px',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                          },
                          label: {
                            padding: '12px 24px',
                            fontSize: '14px',
                          },
                        }}
                      />
                    </div>

                    {/* 主内容区 */}
                    <div className="flex-1 overflow-hidden min-h-0">
                      {loadingQuestions ? (
                        <div className="h-full flex items-center justify-center bg-white/90 backdrop-blur-xl rounded-3xl shadow-lg shadow-blue-100/50 border border-white/50">
                          <Stack align="center" gap="md">
                            <Loader size="lg" />
                            <Text size="sm" c="dimmed">
                              加载题目中...
                            </Text>
                          </Stack>
                        </div>
                      ) : activeTab === 'select' ? (
                        <QuestionList
                          questions={questions}
                          selectedQuestions={selectedQuestions}
                          courseName={
                            examMode === 'course'
                              ? selectedCourse?.name || ''
                              : '随机组卷'
                          }
                          chapterName={
                            examMode === 'course'
                              ? (selectedChapter?.name || selectedCourse?.name || '')
                              : (currentBankId !== null
                                  ? '随机组卷'
                                  : '')
                          }
                          selectionMode={selectionMode}
                          randomCounts={getCurrentRandomCounts()}
                          onAddQuestion={handleAddQuestion}
                          onRemoveQuestion={handleRemoveQuestion}
                          onSelectionModeChange={setSelectionMode}
                          onRandomCountsChange={updateCurrentRandomCounts}
                          onRandomSelect={handleRandomSelect}
                        />
                      ) : (
                        <ExamPreview
                          selectedQuestions={selectedQuestions}
                          examTitle={examTitle}
                          examDuration={examDuration}
                          passingScore={passingScore}
                          totalScore={getTotalScore()}
                          onTitleChange={setExamTitle}
                          onExamDurationChange={setExamDuration}
                          onPassingScoreChange={setPassingScore}
                          onRemoveQuestion={handleRemoveQuestion}
                          onQuestionScoreChange={handleQuestionScoreChange}
                          onGenerateExam={handleGenerateExam}
                          savingDraft={savingDraft}
                          publishing={publishing}
                          examId={examId}
                          examStatus={examStatus}
                          onPublishExam={handlePublishExam}
                          examModeType={examModeType}
                          onExamModeTypeChange={setExamModeType}
                          description={description}
                          onDescriptionChange={setDescription}
                          allowRetake={allowRetake}
                          onAllowRetakeChange={setAllowRetake}
                          maxRetakes={maxRetakes}
                          onMaxRetakesChange={setMaxRetakes}
                          isPaid={isPaid}
                          onIsPaidChange={setIsPaid}
                          feeAmount={feeAmount}
                          onFeeAmountChange={setFeeAmount}
                          validDays={validDays}
                          onValidDaysChange={setValidDays}
                        />
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex-1 overflow-hidden min-h-0">
                    <GeneratedExamView
                      exam={generatedExam}
                      onDownload={handleDownloadExam}
                      onNewExam={handleNewExam}
                    />
                  </div>
                )}
              </>
            ) : (
              <div className="flex-1 bg-white/90 backdrop-blur-xl rounded-3xl shadow-lg shadow-blue-100/50 border border-white/50 flex flex-col items-center justify-center">
                <Stack align="center" gap="md">
                  <BookOpen size={128} weight="duotone" style={{ opacity: 0.2 }} />
                  <Text size="lg" fw={500} c="dimmed" mb="xs">
                    {examMode === 'course' ? '请先选择题库' : '请先选择题库'}
                  </Text>
                  <Text size="sm" c="dimmed">
                    {examMode === 'course' 
                      ? '从左侧列表中选择课程和题库开始组卷'
                      : '从左侧列表选择题库开始组卷'}
                  </Text>
                </Stack>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 成功提示弹窗 */}
      <SuccessModal
        opened={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        questionCount={selectedQuestions.length}
        totalScore={getTotalScore()}
      />
    </div>
  );
}
