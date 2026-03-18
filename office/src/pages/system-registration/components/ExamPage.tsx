import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Text, Card, Loader, Radio, Checkbox, Textarea, TextInput, Stack, Group, Badge, Modal } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { Clock, CheckCircle, XCircle, ArrowLeft } from '@phosphor-icons/react';
import { registerExam, startExam, submitAnswer, submitExam, getExamAttempt, getExam, getQuestion, getUserAttempts, type ExamAttempt, type Exam, type Question } from '../../../api/exam';
import { getRegistrationRecord } from '../../../api/registration';

interface UserAnswers {
  [questionId: number]: string | string[];
}

interface ExamPageProps {
  examId: number;
  registrationRecordId?: number; // 报名记录ID，用于考试完成后更新状态
  onExamComplete?: () => void; // 考试完成回调
  processOrder?: string[]; // 流程顺序，如：["exam", "payment"] 或 ["payment", "exam"]
  isPaid?: boolean; // 是否需要支付
}

export function ExamPage({ examId, registrationRecordId, onExamComplete, processOrder, isPaid }: ExamPageProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const viewResult = searchParams.get('viewResult') === 'true'; // 是否查看结果
  const attemptIdParam = searchParams.get('attemptId'); // 要查看的考试记录ID
  const isRetake = searchParams.get('retake') === 'true'; // 是否重考
  
  const [loading, setLoading] = useState(true);
  const [examAttempt, setExamAttempt] = useState<ExamAttempt | null>(null);
  const [exam, setExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [questionScores, setQuestionScores] = useState<Record<number, number>>({}); // 题目ID -> 分值
  const [userAnswers, setUserAnswers] = useState<UserAnswers>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState<number>(0); // 秒数
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [examFinished, setExamFinished] = useState(false);
  const [showQuestions, setShowQuestions] = useState(false); // 是否显示题目详情
  const [userId, setUserId] = useState<number | undefined>(undefined); // 用户ID，用于请求头（优先使用）
  const [userEmail, setUserEmail] = useState<string | undefined>(undefined); // 用户邮箱，用于请求头（备用）
  const [isRetakeNotAllowed, setIsRetakeNotAllowed] = useState(false); // 是否不允许重考
  
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoSubmitRef = useRef<boolean>(false); // 标记是否已经自动交卷，避免重复提交
  const timeInitializedRef = useRef<boolean>(false); // 标记倒计时是否已初始化

  // 获取用户信息（从报名记录中）
  useEffect(() => {
    const fetchUserInfo = async () => {
      if (registrationRecordId) {
        try {
          const record = await getRegistrationRecord(registrationRecordId);
          // 优先使用 userId
          if (record.userId) {
            setUserId(record.userId);
          }
          // 如果没有 userId，使用 email 作为备用
          if (record.email) {
            setUserEmail(record.email);
          }
        } catch (error) {
          // 获取失败不影响考试流程，继续执行
        }
      }
    };
    
    fetchUserInfo();
  }, [registrationRecordId]);

  // 初始化考试
  useEffect(() => {
    const initExam = async () => {
      if (!examId) {
        notifications.show({
          title: '错误',
          message: '缺少考试ID',
          color: 'red',
        });
        return;
      }

      try {
        setLoading(true);
        // ✅ 修复：重置倒计时初始化标志
        timeInitializedRef.current = false;
        autoSubmitRef.current = false;
        
        // 获取用户信息（使用局部变量，不依赖state）
        let currentUserId: number | undefined = userId;
        let currentUserEmail: string | undefined = userEmail;
        
        // 如果还没有用户信息且有报名记录ID，先获取用户信息
        if ((!currentUserId && !currentUserEmail) && registrationRecordId) {
          try {
            const record = await getRegistrationRecord(registrationRecordId);
            // 优先使用 userId
            if (record.userId) {
              currentUserId = record.userId;
              setUserId(record.userId);
            }
            // 如果没有 userId，使用 email 作为备用
            if (record.email) {
              currentUserEmail = record.email;
              setUserEmail(record.email);
            }
          } catch (error) {
            // 获取失败不影响考试流程，继续执行
          }
        }
        
        // 获取试卷详情
        const examData = await getExam(examId);
        setExam(examData);
        
        // 如果是查看结果模式，加载已完成的考试记录
        if (viewResult && attemptIdParam) {
          const attemptId = parseInt(attemptIdParam);
          const completedAttempt = await getExamAttempt(attemptId);
          setExamAttempt(completedAttempt);
          setExamFinished(true);
          
          // 从questionsSnapshot中解析题目（优先使用快照，适用于所有模式）
          let questionsLoaded = false;
          if (completedAttempt.questionsSnapshot) {
            try {
              const snapshotStr = completedAttempt.questionsSnapshot.trim();
              
              // 检查是否是空对象
              if (snapshotStr === '{}' || snapshotStr === 'null' || snapshotStr === '' || snapshotStr === 'null') {
                // 题目快照为空对象
              } else {
                const snapshot = JSON.parse(snapshotStr);
                
                if (snapshot && snapshot.questions && Array.isArray(snapshot.questions) && snapshot.questions.length > 0) {
                  setQuestions(snapshot.questions);
                  // 设置题目分值
                  const scores: Record<number, number> = {};
                  snapshot.questions.forEach((q: Question) => {
                    scores[q.id] = q.scoreDefault || 1;
                  });
                  setQuestionScores(scores);
                  questionsLoaded = true;
                }
              }
            } catch (error) {
              // 解析题目快照失败
            }
          }
          
          // 如果题目快照中没有题目，且是固定题模式，尝试从试卷规则中获取题目
          if (!questionsLoaded && examData.examMode === 0) {
            try {
              const questionIds: number[] = [];
              const scores: Record<number, number> = {};
              
              if (examData.sections) {
                for (const section of examData.sections) {
                  if (section.rules) {
                    for (const rule of section.rules) {
                      // 只处理固定题（ruleType=0）
                      if (rule.ruleType === 0 && rule.questionId) {
                        questionIds.push(rule.questionId);
                        scores[rule.questionId] = rule.scorePerQuestion;
                      }
                    }
                  }
                }
              }
              
              if (questionIds.length > 0) {
                // 批量获取题目详情
                const questionPromises = questionIds.map(id => getQuestion(id));
                const questionResults = await Promise.allSettled(questionPromises);
                const loadedQuestions: Question[] = [];
                const failedQuestions: number[] = [];
                
                questionResults.forEach((result, index) => {
                  if (result.status === 'fulfilled') {
                    loadedQuestions.push(result.value);
                  } else {
                    failedQuestions.push(questionIds[index]);
                  }
                });
                
                if (loadedQuestions.length > 0) {
                  // 只设置成功加载的题目的分值
                  const validScores: Record<number, number> = {};
                  loadedQuestions.forEach(q => {
                    if (scores[q.id]) {
                      validScores[q.id] = scores[q.id];
                    }
                  });
                  setQuestions(loadedQuestions);
                  setQuestionScores(validScores);
                  questionsLoaded = true;
                }
              }
            } catch (error) {
              // 从试卷规则加载题目失败
            }
          }
          
          // 恢复用户答案
          if (completedAttempt.userAnswers) {
            try {
              const savedAnswers = JSON.parse(completedAttempt.userAnswers);
              setUserAnswers(savedAnswers);
            } catch (error) {
              // 解析已保存答案失败
            }
          }
          
          setLoading(false);
          return;
        }
        
        // 如果是重考，先尝试报名
        if (isRetake) {
          try {
            await registerExam(examId);
          } catch (error: any) {
            // 忽略重复报名错误
            const errorCode = error.response?.data?.code;
            const errorMessage = error.message || '';
            const isDuplicateError = errorCode === 409 || 
                                     errorMessage.includes('Duplicate entry') || 
                                     errorMessage.includes('uk_user_exam');
            
            if (!isDuplicateError) {
              throw error;
            }
          }
        } else {
          // 先尝试报名（免费考试会自动创建报名记录）
          // 如果已经报名，会返回错误，我们需要忽略重复报名的错误
          try {
            await registerExam(examId);
          } catch (error: any) {
            // 如果已经报名，会返回409 Conflict或500错误（数据库唯一约束冲突）
            const errorCode = error.response?.data?.code;
            const errorMessage = error.message || '';
            const isDuplicateError = errorCode === 409 || 
                                     errorMessage.includes('Duplicate entry') || 
                                     errorMessage.includes('uk_user_exam');
            
            if (!isDuplicateError) {
              // 如果不是重复报名错误，可能是其他错误（如需要付费），继续抛出
              throw error;
            }
          }
        }
        
        // 根据考试模式处理题目
        let questionsLoaded = false; // 标记是否成功加载了题目
        if (examData.examMode === 0) {
          // 固定题模式：从 sections[].rules 中提取固定题
          const questionIds: number[] = [];
          const scores: Record<number, number> = {};
          
          if (examData.sections) {
            for (const section of examData.sections) {
              if (section.rules) {
                for (const rule of section.rules) {
                  // 只处理固定题（ruleType=0）
                  if (rule.ruleType === 0 && rule.questionId) {
                    questionIds.push(rule.questionId);
                    scores[rule.questionId] = rule.scorePerQuestion;
                  }
                }
              }
            }
          }
          
          if (questionIds.length === 0) {
            throw new Error('试卷中未找到固定题，请检查试卷配置或联系管理员');
          }
          
          // 批量获取题目详情
          const questionPromises = questionIds.map(id => getQuestion(id));
          const questionResults = await Promise.allSettled(questionPromises);
          const loadedQuestions: Question[] = [];
          const failedQuestions: number[] = [];
          
          questionResults.forEach((result, index) => {
            if (result.status === 'fulfilled') {
              loadedQuestions.push(result.value);
            } else {
              failedQuestions.push(questionIds[index]);
            }
          });
          
          // 如果所有题目加载失败，抛出错误
          if (loadedQuestions.length === 0) {
            throw new Error(`未能加载任何题目。失败的题目ID: ${failedQuestions.join(', ')}，请检查题目是否存在或联系管理员`);
          }
          
          // 如果部分题目加载失败，记录警告但不中断流程
          if (failedQuestions.length > 0) {
            console.warn(`部分题目加载失败（${failedQuestions.length}个），已加载${loadedQuestions.length}个题目。失败的题目ID: ${failedQuestions.join(', ')}`);
          }
          
          setQuestions(loadedQuestions);
          setQuestionScores(scores);
          questionsLoaded = true; // 标记题目已成功加载
        }
        
        // 开始考试（内部会检查是否可以参加考试）
        // 对于随机题目模式，后端会根据 questionBanks 自动生成题目
        let attempt: ExamAttempt;
        try {
          attempt = await startExam(examId);
          setExamAttempt(attempt);
        } catch (error: any) {
          // ✅ 处理不允许重考的情况
          const errorCode = error.response?.status || error.response?.data?.code;
          const errorMessage = error.response?.data?.message || error.message || '';
          
          // 检查是否是 403 错误（不允许重考）
          if (errorCode === 403 || errorMessage.includes('没有权限') || errorMessage.includes('不允许') || errorMessage.includes('已参加')) {
            // 查询用户已有的考试记录
            try {
              const userAttempts = await getUserAttempts(examId);
              
              // 找到已完成的考试记录（status === 1）
              const completedAttempt = userAttempts.find(a => a.status === 1);
              
              if (completedAttempt) {
                // 加载已完成的考试记录
                const loadedAttempt = await getExamAttempt(completedAttempt.id);
                setExamAttempt(loadedAttempt);
                setExamFinished(true);
                setIsRetakeNotAllowed(true); // 标记为不允许重考
                
                // 从questionsSnapshot中解析题目
                if (loadedAttempt.questionsSnapshot) {
                  try {
                    const snapshotStr = loadedAttempt.questionsSnapshot.trim();
                    if (snapshotStr && snapshotStr !== '{}' && snapshotStr !== 'null' && snapshotStr !== '') {
                      const snapshot = JSON.parse(snapshotStr);
                      if (snapshot && snapshot.questions && Array.isArray(snapshot.questions) && snapshot.questions.length > 0) {
                        setQuestions(snapshot.questions);
                        const scores: Record<number, number> = {};
                        snapshot.questions.forEach((q: Question) => {
                          scores[q.id] = q.scoreDefault || 1;
                        });
                        setQuestionScores(scores);
                      }
                    }
                  } catch (e) {
                    // 解析题目快照失败
                  }
                }
                
                // 恢复用户答案
                if (loadedAttempt.userAnswers) {
                  try {
                    const savedAnswers = JSON.parse(loadedAttempt.userAnswers);
                    setUserAnswers(savedAnswers);
                  } catch (e) {
                    // 解析用户答案失败
                  }
                }
                
                // 不显示错误通知，直接显示考试结果
                setLoading(false);
                return;
              } else {
                // 没有已完成的考试记录，显示错误
                throw new Error('您已有考试记录，但未找到已完成的考试记录');
              }
            } catch (queryError: any) {
              // 查询考试记录失败，显示原始错误
              throw error;
            }
          } else {
            // 其他错误，直接抛出
            throw error;
          }
        }
        
        // 如果是随机题目模式，从 questionsSnapshot 中解析题目
        if (examData.examMode !== 0 && attempt.questionsSnapshot) {
          try {
            const snapshotStr = attempt.questionsSnapshot.trim();
            
            if (snapshotStr === '{}' || snapshotStr === 'null' || snapshotStr === '' || snapshotStr === 'null') {
              // 如果快照为空，尝试从试卷规则或题库加载题目（备用方案）
              if (examData.sections && examData.sections.length > 0) {
                // 尝试从 sections[].rules 加载
                const questionIds: number[] = [];
                const scores: Record<number, number> = {};
                
                for (const section of examData.sections) {
                  if (section.rules) {
                    for (const rule of section.rules) {
                      if (rule.ruleType === 0 && rule.questionId) {
                        questionIds.push(rule.questionId);
                        scores[rule.questionId] = rule.scorePerQuestion;
                      }
                    }
                  }
                }
                
                if (questionIds.length > 0) {
                  // 批量获取题目详情
                  const questionPromises = questionIds.map(id => getQuestion(id));
                  const questionResults = await Promise.allSettled(questionPromises);
                  const loadedQuestions: Question[] = [];
                  const failedQuestions: number[] = [];
                  
                  questionResults.forEach((result, index) => {
                    if (result.status === 'fulfilled') {
                      loadedQuestions.push(result.value);
                    } else {
                      failedQuestions.push(questionIds[index]);
                    }
                  });
                  
                  if (loadedQuestions.length > 0) {
                    // 只设置成功加载的题目的分值
                    const validScores: Record<number, number> = {};
                    loadedQuestions.forEach(q => {
                      if (scores[q.id]) {
                        validScores[q.id] = scores[q.id];
                      }
                    });
                    setQuestions(loadedQuestions);
                    setQuestionScores(validScores);
                    questionsLoaded = true; // 标记题目已成功加载
                    
                    if (failedQuestions.length > 0) {
                      notifications.show({
                        title: '警告',
                        message: `题目快照为空，已从试卷规则加载${loadedQuestions.length}个题目，${failedQuestions.length}个题目加载失败（ID: ${failedQuestions.join(', ')}）`,
                        color: 'yellow',
                      });
                    } else {
                      notifications.show({
                        title: '提示',
                        message: '题目快照为空，已从试卷规则加载题目',
                        color: 'yellow',
                      });
                    }
                  } else {
                    throw new Error(`无法从试卷规则加载题目。失败的题目ID: ${failedQuestions.join(', ')}，请检查题目是否存在或联系管理员`);
                  }
                } else {
                  throw new Error('题目快照为空，且试卷规则中没有固定题，请联系管理员配置题目');
                }
              } else {
                throw new Error('题目快照为空，且试卷没有配置规则，请联系管理员配置题目');
              }
            } else {
              // 正常解析快照
              const snapshot = JSON.parse(snapshotStr);
              
              if (snapshot && snapshot.questions && Array.isArray(snapshot.questions) && snapshot.questions.length > 0) {
                setQuestions(snapshot.questions);
                // 设置题目分值（从快照中获取或使用默认值）
                const scores: Record<number, number> = {};
                snapshot.questions.forEach((q: Question) => {
                  scores[q.id] = q.scoreDefault || 1;
                });
                setQuestionScores(scores);
                questionsLoaded = true; // 标记题目已成功加载
              } else {
                // 如果快照中没有题目，尝试从试卷规则加载（备用方案）
                if (examData.sections && examData.sections.length > 0) {
                  const questionIds: number[] = [];
                  const scores: Record<number, number> = {};
                  
                  for (const section of examData.sections) {
                    if (section.rules) {
                      for (const rule of section.rules) {
                        if (rule.ruleType === 0 && rule.questionId) {
                          questionIds.push(rule.questionId);
                          scores[rule.questionId] = rule.scorePerQuestion;
                        }
                      }
                    }
                  }
                  
                  if (questionIds.length > 0) {
                    const questionPromises = questionIds.map(id => getQuestion(id));
                    const questionResults = await Promise.allSettled(questionPromises);
                    const loadedQuestions: Question[] = [];
                    const failedQuestions: number[] = [];
                    
                    questionResults.forEach((result, index) => {
                      if (result.status === 'fulfilled') {
                        loadedQuestions.push(result.value);
                      } else {
                        failedQuestions.push(questionIds[index]);
                      }
                    });
                    
                    if (loadedQuestions.length > 0) {
                      // 只设置成功加载的题目的分值
                      const validScores: Record<number, number> = {};
                      loadedQuestions.forEach(q => {
                        if (scores[q.id]) {
                          validScores[q.id] = scores[q.id];
                        }
                      });
                      setQuestions(loadedQuestions);
                      setQuestionScores(validScores);
                      questionsLoaded = true; // 标记题目已成功加载
                      
                      if (failedQuestions.length > 0) {
                        notifications.show({
                          title: '警告',
                          message: `题目快照中没有题目，已从试卷规则加载${loadedQuestions.length}个题目，${failedQuestions.length}个题目加载失败（ID: ${failedQuestions.join(', ')}）`,
                          color: 'yellow',
                        });
                      } else {
                        notifications.show({
                          title: '提示',
                          message: '题目快照中没有题目，已从试卷规则加载题目',
                          color: 'yellow',
                        });
                      }
                    } else {
                      throw new Error(`题目快照中没有题目，且无法从试卷规则加载题目。失败的题目ID: ${failedQuestions.join(', ')}，请联系管理员`);
                    }
                  } else {
                    throw new Error('题目快照中没有题目，且试卷规则中没有固定题，请联系管理员配置题目');
                  }
                } else {
                  throw new Error('题目快照中没有题目，请联系管理员检查试卷配置');
                }
              }
            }
          } catch (error) {
            throw new Error('解析题目快照失败: ' + (error instanceof Error ? error.message : String(error)));
          }
        }
        
        // ✅ 修复：使用局部变量检查题目是否加载成功，而不是依赖状态变量
        // 因为 React 状态更新是异步的，检查状态变量可能得到旧值
        if (!viewResult && !questionsLoaded) {
          throw new Error('未能加载任何题目，请检查试卷配置或联系管理员');
        }
        
        // 如果有已保存的答案，恢复答案
        if (attempt.userAnswers) {
          try {
            const savedAnswers = JSON.parse(attempt.userAnswers);
            setUserAnswers(savedAnswers);
          } catch (error) {
            // 解析已保存答案失败
          }
        }
        
        // ✅ 修复：前端倒计时管理 - 从用户进入页面时开始倒计时
        // 不依赖 questions.length，只要有 examData 和 attempt 就初始化倒计时
        if (examData && attempt && !viewResult && !examFinished) {
          // 检查 localStorage 中是否有旧记录，如果有则清除（重新开始）
          const storageKey = `exam_start_time_${attempt.id}`;
          const existingStartTime = localStorage.getItem(storageKey);
          if (existingStartTime) {
            localStorage.removeItem(storageKey);
          }
          
          // 记录当前时间戳（用户进入页面的时间）
          localStorage.setItem(storageKey, Date.now().toString());
          
          // 初始化倒计时为考试总时长（秒）
          // 确保 examData.durationMinutes 存在，如果不存在则使用默认值 60 分钟
          const durationMinutes = examData.durationMinutes ?? 60;
          const durationSeconds = durationMinutes * 60;
          
          // 确保 durationSeconds 是有效数字
          if (durationSeconds > 0 && !isNaN(durationSeconds)) {
            setTimeRemaining(durationSeconds);
            timeInitializedRef.current = true; // 标记倒计时已初始化
            console.log('✅ 倒计时初始化成功:', { 
              durationMinutes, 
              durationSeconds, 
              examId: examData.id,
              attemptId: attempt.id 
            });
          } else {
            console.error('❌ 倒计时初始化失败: durationMinutes 无效', { 
              durationMinutes, 
              examData 
            });
            // 使用默认值 60 分钟
            setTimeRemaining(60 * 60);
            timeInitializedRef.current = true; // 标记倒计时已初始化
          }
        } else {
          console.warn('⚠️ 倒计时未初始化:', { 
            hasExamData: !!examData, 
            hasAttempt: !!attempt, 
            viewResult, 
            examFinished 
          });
        }
      } catch (error: any) {
        notifications.show({
          title: '错误',
          message: error.message || '初始化考试失败',
          color: 'red',
        });
        // 不自动跳转，显示错误信息
      } finally {
        setLoading(false);
      }
    };
    
    initExam();
    // 注意：不依赖 userId 和 userEmail，因为在 initExam 内部会重新获取
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examId, viewResult, attemptIdParam, isRetake, registrationRecordId]);


  // ✅ 修复：交卷 - 只有在有题目时才允许交卷
  const handleSubmitExam = useCallback(async () => {
    if (!examAttempt || isSubmitting) return;
    
    // 如果没有题目，不允许交卷
    if (questions.length === 0) {
      notifications.show({
        title: '错误',
        message: '没有题目，无法交卷',
        color: 'red',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // 交卷前，确保所有答案都已保存（清除防抖定时器并立即保存）
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      
      // 如果有未保存的答案，立即保存所有答案
      if (Object.keys(userAnswers).length > 0) {
        try {
          await submitAnswer(examAttempt.id, userAnswers);
        } catch (error) {
          // 即使保存失败，也继续交卷流程
        }
      }
      
      const result = await submitExam(examAttempt.id);
      setExamAttempt(result);
      setExamFinished(true);
      setShowSubmitModal(false);
      
      // 考试完成后，立即显示结果页面，不立即调用回调
      // 如果需要支付，会在结果页面显示"下一步"按钮，点击后再调用回调
    } catch (error: any) {
      notifications.show({
        title: '错误',
        message: error.message || '交卷失败',
        color: 'red',
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [examAttempt, isSubmitting, questions.length, userAnswers]);


  // ✅ 前端倒计时管理 - 从用户进入页面时开始倒计时
  useEffect(() => {
    // 如果考试已完成，不启动倒计时
    if (examFinished) {
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
      return;
    }
    
    // ✅ 修复：只有在倒计时已初始化后，才检查时间是否到
    // 如果倒计时还未初始化（timeRemaining === 0 且 timeInitializedRef.current === false），等待初始化
    if (timeRemaining === 0 && !timeInitializedRef.current) {
      return;
    }
    
    // 如果时间已到且倒计时已初始化，自动交卷
    if (timeRemaining <= 0 && timeInitializedRef.current) {
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
      // 时间到自动交卷，检查考试状态避免重复提交
      // 允许临时状态（status=5）和进行中状态（status=0）自动交卷
      if (examAttempt && 
          (examAttempt.status === 0 || examAttempt.status === 5) && 
          !autoSubmitRef.current) {
        autoSubmitRef.current = true;
        handleSubmitExam().catch(() => {
          // 如果交卷失败，重置标记，允许重试
          autoSubmitRef.current = false;
        });
      }
      return;
    }

    // 启动倒计时定时器，每秒减1
    countdownTimerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          // 时间到，清除定时器
          if (countdownTimerRef.current) {
            clearInterval(countdownTimerRef.current);
            countdownTimerRef.current = null;
          }
          // 时间到自动交卷
          // 允许临时状态（status=5）和进行中状态（status=0）自动交卷
          if (examAttempt && 
              (examAttempt.status === 0 || examAttempt.status === 5) && 
              !autoSubmitRef.current) {
            autoSubmitRef.current = true;
            handleSubmitExam().catch(() => {
              autoSubmitRef.current = false;
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
    };
  }, [timeRemaining, examFinished, examAttempt, handleSubmitExam]);

  // ✅ 页面卸载时清理 localStorage（重新进入时会重新开始倒计时）
  useEffect(() => {
    return () => {
      if (examAttempt) {
        const storageKey = `exam_start_time_${examAttempt.id}`;
        // 清除记录，这样重新进入时会重新开始倒计时
        localStorage.removeItem(storageKey);
      }
    };
  }, [examAttempt]);

  // 格式化时间
  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  // 保存答案（防抖）
  const saveAnswer = async (questionId: number, answer: string | string[]) => {
    if (!examAttempt) return;

    const newAnswers = { ...userAnswers, [questionId]: answer };
    setUserAnswers(newAnswers);

    // 清除之前的定时器
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }

    // 延迟保存（防抖）
    saveTimerRef.current = setTimeout(async () => {
      try {
        await submitAnswer(examAttempt.id, { [questionId]: answer });
      } catch (error) {
        // 保存答案失败
      }
    }, 1000);
  };

  // 处理答案变化
  const handleAnswerChange = (questionId: number, answer: string | string[]) => {
    saveAnswer(questionId, answer);
  };

  // 处理单选题
  const handleSingleChoice = (questionId: number, value: string) => {
    handleAnswerChange(questionId, value);
  };

  // 处理多选题
  const handleMultipleChoice = (questionId: number, option: string, checked: boolean) => {
    const currentAnswer = (userAnswers[questionId] as string[]) || [];
    let newAnswer: string[];
    if (checked) {
      newAnswer = [...currentAnswer, option];
    } else {
      newAnswer = currentAnswer.filter((a) => a !== option);
    }
    handleAnswerChange(questionId, newAnswer);
  };

  // 处理判断题
  const handleTrueFalse = (questionId: number, value: string) => {
    handleAnswerChange(questionId, value);
  };

  // 处理填空题
  const handleFillBlank = (questionId: number, value: string) => {
    // 填空题可能是多个空，用数组存储
    // 保留所有分割后的值（包括空字符串），以便用户可以继续输入
    const answers = value.split(',').map((a) => a.trim());
    handleAnswerChange(questionId, answers);
  };

  // 处理简答题
  const handleEssay = (questionId: number, value: string) => {
    handleAnswerChange(questionId, value);
  };

  // 渲染题目
  const renderQuestion = (question: Question) => {
    const currentAnswer = userAnswers[question.id];

    switch (question.type) {
      case 0: // 单选题
        // options是JSON数组，格式：[{"content":"选项内容","is_answer":0/1}, ...]
        let singleOptions: string[] = [];
        if (Array.isArray(question.options)) {
          singleOptions = question.options.map((opt: any) => 
            typeof opt === 'string' ? opt : (opt.content || String(opt))
          );
        } else if (typeof question.options === 'string') {
          try {
            const parsed = JSON.parse(question.options);
            if (Array.isArray(parsed)) {
              singleOptions = parsed.map((opt: any) => 
                typeof opt === 'string' ? opt : (opt.content || String(opt))
              );
            }
          } catch (e) {
            // 解析单选题选项失败
          }
        }
        
        return (
          <Radio.Group
            value={currentAnswer as string}
            onChange={(value) => handleSingleChoice(question.id, value)}
          >
            <Stack gap="sm">
              {singleOptions.map((option, optIndex) => (
                <Radio key={optIndex} value={option} label={option} />
              ))}
            </Stack>
          </Radio.Group>
        );

      case 1: // 多选题
        const multiAnswer = (currentAnswer as string[]) || [];
        let multiOptions: string[] = [];
        if (Array.isArray(question.options)) {
          multiOptions = question.options.map((opt: any) => 
            typeof opt === 'string' ? opt : (opt.content || String(opt))
          );
        } else if (typeof question.options === 'string') {
          try {
            const parsed = JSON.parse(question.options);
            if (Array.isArray(parsed)) {
              multiOptions = parsed.map((opt: any) => 
                typeof opt === 'string' ? opt : (opt.content || String(opt))
              );
            }
          } catch (e) {
            // 解析多选题选项失败
          }
        }
        
        return (
          <Stack gap="sm">
            {multiOptions.map((option, optIndex) => (
              <Checkbox
                key={optIndex}
                value={option}
                label={option}
                checked={multiAnswer.includes(option)}
                onChange={(e) => handleMultipleChoice(question.id, option, e.currentTarget.checked)}
              />
            ))}
          </Stack>
        );

      case 2: // 判断题
        return (
          <Radio.Group
            value={currentAnswer as string}
            onChange={(value) => handleTrueFalse(question.id, value)}
          >
            <Stack gap="sm">
              <Radio value="正确" label="正确" />
              <Radio value="错误" label="错误" />
            </Stack>
          </Radio.Group>
        );

      case 3: // 填空题
        // 填空题显示：如果是数组，用逗号连接；如果是字符串，直接显示
        const fillAnswer = Array.isArray(currentAnswer) 
          ? currentAnswer.join(',') 
          : (currentAnswer as string) || '';
        return (
          <TextInput
            value={fillAnswer}
            onChange={(e) => handleFillBlank(question.id, e.target.value)}
            placeholder="请输入答案，多个答案用逗号分隔"
          />
        );

      case 4: // 简答题
        return (
          <Textarea
            value={(currentAnswer as string) || ''}
            onChange={(e) => handleEssay(question.id, e.target.value)}
            placeholder="请输入答案"
            rows={6}
          />
        );

      default:
        return <Text>不支持的题型</Text>;
    }
  };

  // 提取正确答案
  const extractCorrectAnswer = (question: Question): string | null => {
    // 如果题目快照中已经有 correctAnswer 字段，直接使用
    if ((question as any).correctAnswer) {
      return (question as any).correctAnswer;
    }
    
    // 否则从选项中提取正确答案
    if (!question.options) return null;
    
    try {
      let options: any;
      if (typeof question.options === 'string') {
        options = JSON.parse(question.options);
      } else {
        options = question.options;
      }
      
      switch (question.type) {
        case 0: // 单选题
        case 2: // 判断题
          if (Array.isArray(options)) {
            const correct = options.find((opt: any) => {
              if (typeof opt === 'object' && opt !== null) {
                return opt.is_answer === 1 || opt.is_answer === true;
              }
              return false;
            });
            return correct ? correct.content : null;
          }
          break;
        case 1: // 多选题
          if (Array.isArray(options)) {
            const corrects = options
              .filter((opt: any) => {
                if (typeof opt === 'object' && opt !== null) {
                  return opt.is_answer === 1 || opt.is_answer === true;
                }
                return false;
              })
              .map((opt: any) => opt.content);
            return corrects.length > 0 ? corrects.join(', ') : null;
          }
          break;
        case 3: // 填空题
          if (typeof options === 'object' && options !== null && !Array.isArray(options)) {
            if (options.blanks && Array.isArray(options.blanks)) {
              return options.blanks.join(', ');
            }
          }
          break;
        case 4: // 简答题
          return null; // 简答题没有标准答案
      }
    } catch (e) {
      // 提取正确答案失败
    }
    
    return null;
  };

  // 格式化用户答案显示
  const formatUserAnswer = (userAnswer: string | string[] | undefined): string => {
    if (userAnswer === undefined || userAnswer === null) {
      return '未作答';
    }
    
    if (Array.isArray(userAnswer)) {
      return userAnswer.join(', ');
    }
    
    return String(userAnswer);
  };

  // 判断答案是否正确
  const checkAnswerCorrect = (
    userAnswer: string | string[] | undefined,
    correctAnswer: string | null,
    questionType: number
  ): boolean => {
    if (!correctAnswer || userAnswer === undefined || userAnswer === null) {
      return false;
    }
    
    const userAnswerStr = Array.isArray(userAnswer) 
      ? userAnswer.sort().join(', ')
      : String(userAnswer).trim();
    const correctAnswerStr = correctAnswer.trim();
    
    // 对于多选题，需要比较排序后的答案
    if (questionType === 1) {
      const userParts = userAnswerStr.split(',').map(s => s.trim()).sort();
      const correctParts = correctAnswerStr.split(',').map(s => s.trim()).sort();
      return userParts.length === correctParts.length &&
             userParts.every((val, idx) => val === correctParts[idx]);
    }
    
    return userAnswerStr === correctAnswerStr;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white">
        <Loader size="lg" />
        <Text className="mt-4 text-gray-600">加载中...</Text>
      </div>
    );
  }

  // 如果是查看结果模式或考试已完成，显示结果页面
  // 注意：只有 status === 1 且 examFinished === true 时才显示结果（确保是用户主动交卷）
  const isViewingResult = (viewResult && examAttempt && examAttempt.status === 1) || 
                          (examFinished && examAttempt && examAttempt.status === 1 && examAttempt.finishedAt);
  
  // 检查是否需要支付（考试后需要支付的情况）
  const needsPaymentAfterExam = isPaid && processOrder && 
                                processOrder.indexOf('exam') >= 0 && 
                                processOrder.indexOf('payment') > processOrder.indexOf('exam');
  
  if (!examAttempt || !exam) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white p-4">
        <Text className="mb-4 text-red-600" size="lg" fw={600}>未找到考试信息</Text>
        <Card className="max-w-2xl w-full" padding="md" withBorder>
          <Stack gap="sm">
            <Text size="sm" c="dimmed">调试信息：</Text>
            <Text size="xs" c="dimmed">考试ID: {examId || '未提供'}</Text>
            <Text size="xs" c="dimmed">试卷信息: {exam ? '已加载' : '未加载'}</Text>
            <Text size="xs" c="dimmed">考试记录: {examAttempt ? '已加载' : '未加载'}</Text>
            <Text size="xs" c="dimmed">报名记录ID: {registrationRecordId || '未提供'}</Text>
            <Text size="xs" c="dimmed">用户ID: {userId || '未获取'}</Text>
            <Text size="xs" c="dimmed">用户邮箱: {userEmail || '未获取'}</Text>
            {exam && (
              <Text size="xs" c="dimmed">试卷标题: {exam.title}</Text>
            )}
            {examAttempt && (
              <Text size="xs" c="dimmed">考试记录ID: {examAttempt.id}</Text>
            )}
          </Stack>
        </Card>
        <Button className="mt-4" onClick={() => navigate(-1)}>返回</Button>
      </div>
    );
  }

  // 如果不是查看结果模式，必须有题目
  if (!isViewingResult && questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white p-4">
        <Text className="mb-4 text-red-600" size="lg" fw={600}>未找到考试题目</Text>
        <Card className="max-w-2xl w-full" padding="md" withBorder>
          <Stack gap="sm">
            <Text size="sm" c="dimmed">调试信息：</Text>
            <Text size="xs" c="dimmed">考试ID: {examId || '未提供'}</Text>
            <Text size="xs" c="dimmed">试卷信息: {exam ? '已加载' : '未加载'}</Text>
            <Text size="xs" c="dimmed">考试记录: {examAttempt ? '已加载' : '未加载'}</Text>
            <Text size="xs" c="dimmed">题目数量: {questions.length}</Text>
            {exam && exam.sections && (
              <Text size="xs" c="dimmed">试卷模块数: {exam.sections.length}</Text>
            )}
            {examAttempt && examAttempt.questionsSnapshot && (
              <Text size="xs" c="dimmed">题目快照: {examAttempt.questionsSnapshot.substring(0, 100)}...</Text>
            )}
          </Stack>
        </Card>
        <Button className="mt-4" onClick={() => navigate(-1)}>返回</Button>
      </div>
    );
  }

  const currentQuestion = questions.length > 0 ? questions[currentQuestionIndex] : null;

  // 如果正在查看结果，显示结果页面
  if (isViewingResult) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-6xl mx-auto px-6 py-6">
          {/* 结果头部 */}
          <Card shadow="sm" padding="md" radius="md" withBorder className="mb-4">
            <div className="flex items-center justify-between mb-6">
              <Button
                variant="subtle"
                onClick={() => {
                  navigate(-1);
                }}
                leftSection={<ArrowLeft className="w-4 h-4" />}
              >
                返回
              </Button>
            </div>
            
            <div className="text-center mb-4">
              <Text size="xl" fw={600} className="mb-3">考试结果</Text>
              {/* ✅ 显示不允许重考的说明 */}
              {isRetakeNotAllowed && (
                <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                  <Text size="sm" c="orange" fw={500}>
                    提示：您已完成此考试，系统不允许重考
                  </Text>
                </div>
              )}
              <div className="flex items-center justify-center gap-6 mb-3">
                <div>
                  <Text size="sm" c="dimmed">得分</Text>
                  <Text size="2xl" fw={700} c={examAttempt.isPassed ? 'green' : 'red'}>
                    {examAttempt.totalScore?.toFixed(2) || '0'} 分
                  </Text>
                </div>
                <div>
                  <Text size="sm" c="dimmed">总分</Text>
                  <Text size="2xl" fw={700}>
                    {exam?.totalScore || 100} 分
                  </Text>
                </div>
                <div>
                  <Text size="sm" c="dimmed">及格分</Text>
                  <Text size="2xl" fw={700}>
                    {exam?.passingScore || 60} 分
                  </Text>
                </div>
              </div>
              <div className="flex items-center justify-center gap-2">
                {examAttempt.isPassed ? (
                  <>
                    <CheckCircle className="w-6 h-6 text-green-500" />
                    <Text size="lg" fw={500} c="green">考试通过</Text>
                  </>
                ) : (
                  <>
                    <XCircle className="w-6 h-6 text-red-500" />
                    <Text size="lg" fw={500} c="red">考试未通过</Text>
                  </>
                )}
              </div>
              {examAttempt.finishedAt && (
                <Text size="sm" c="dimmed" className="mt-2">
                  完成时间: {new Date(examAttempt.finishedAt).toLocaleString('zh-CN')}
                </Text>
              )}
            </div>
          </Card>

          {/* 查看试卷按钮或下一步按钮 */}
          {!showQuestions && (
            <Card shadow="sm" padding="md" radius="md" withBorder className="mb-4">
              <div className="text-center py-6">
                {questions.length > 0 && (
                  <>
                    <Text size="md" fw={500} className="mb-3">查看试卷详情</Text>
                    <Button
                      size="md"
                      onClick={() => setShowQuestions(true)}
                      className="mb-3"
                    >
                      查看试卷
                    </Button>
                  </>
                )}
                {/* 如果需要支付，显示下一步按钮 */}
                {needsPaymentAfterExam && (
                  <div className="mt-4">
                    <Button
                      size="lg"
                      color="blue"
                      onClick={() => {
                        if (onExamComplete) {
                          onExamComplete();
                        }
                      }}
                    >
                      下一步：前往支付
                    </Button>
                  </div>
                )}
                {/* 如果不需要支付，显示完成按钮 */}
                {!needsPaymentAfterExam && (
                  <div className="mt-4">
                    <Button
                      size="lg"
                      variant="light"
                      onClick={() => {
                        if (onExamComplete) {
                          onExamComplete();
                        }
                      }}
                    >
                      完成
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* 题目列表 */}
          {showQuestions && questions.length > 0 && (
            <Card shadow="sm" padding="md" radius="md" withBorder>
              <div className="max-h-[calc(100vh-400px)] overflow-y-auto pr-2">
                <div className="space-y-3">
                  {questions.map((question, index) => {
                    const userAnswer = userAnswers[question.id];
                    const score = questionScores[question.id] || question.scoreDefault || 1;
                    // 提取正确答案（从题目快照或题目选项中提取）
                    const correctAnswer = extractCorrectAnswer(question);
                    // 判断答案是否正确
                    const isCorrect = checkAnswerCorrect(userAnswer, correctAnswer, question.type);
                    
                    return (
                      <div key={question.id} className="pb-3 border-b border-gray-200 last:border-b-0">
                        <Stack gap="sm">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge size="md" variant="light">
                              第 {index + 1} 题
                            </Badge>
                            <Badge size="md" color="blue" variant="light">
                              {question.type === 0 && '单选题'}
                              {question.type === 1 && '多选题'}
                              {question.type === 2 && '判断题'}
                              {question.type === 3 && '填空题'}
                              {question.type === 4 && '简答题'}
                            </Badge>
                            <Badge size="md" color="gray" variant="light">
                              {score} 分
                            </Badge>
                            {correctAnswer !== null && (
                              <Badge size="md" color={isCorrect ? 'green' : 'red'} variant="light">
                                {isCorrect ? '✓ 正确' : '✗ 错误'}
                              </Badge>
                            )}
                          </div>
                          <Text size="md" fw={500}>
                            {question.stem}
                          </Text>
                          <div className="mt-2">
                            {renderQuestion(question)}
                          </div>
                          {/* 显示用户答案和正确答案 */}
                          <div className="mt-2 space-y-1.5">
                            <div className="p-2 bg-gray-50 rounded">
                              <Text size="xs" fw={500} className="mb-0.5">您的答案：</Text>
                              <Text size="xs" c={isCorrect ? 'green' : 'red'}>
                                {formatUserAnswer(userAnswer)}
                              </Text>
                            </div>
                            {correctAnswer !== null && (
                              <div className="p-2 bg-green-50 rounded">
                                <Text size="xs" fw={500} className="mb-0.5">正确答案：</Text>
                                <Text size="xs" c="green">
                                  {correctAnswer}
                                </Text>
                              </div>
                            )}
                          </div>
                          {question.answerExplanation && (
                            <div className="mt-2 p-2 bg-blue-50 rounded">
                              <Text size="xs" fw={500} className="mb-1">答案解析：</Text>
                              <Text size="xs">{question.answerExplanation}</Text>
                            </div>
                          )}
                        </Stack>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Card>
          )}
          
          {showQuestions && questions.length === 0 && (
            <Card shadow="sm" padding="lg" radius="md" withBorder>
              <Text c="dimmed" className="text-center py-8">
                暂无题目详情
              </Text>
            </Card>
          )}
          
          {/* 查看试卷详情时，底部也显示下一步按钮 */}
          {showQuestions && needsPaymentAfterExam && (
            <Card shadow="sm" padding="md" radius="md" withBorder className="mt-4">
              <div className="text-center py-4">
                <Button
                  size="lg"
                  color="blue"
                  onClick={() => {
                    if (onExamComplete) {
                      onExamComplete();
                    }
                  }}
                >
                  下一步：前往支付
                </Button>
              </div>
            </Card>
          )}
          {showQuestions && !needsPaymentAfterExam && (
            <Card shadow="sm" padding="md" radius="md" withBorder className="mt-4">
              <div className="text-center py-4">
                <Button
                  size="lg"
                  variant="light"
                  onClick={() => {
                    if (onExamComplete) {
                      onExamComplete();
                    }
                  }}
                >
                  完成
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-8 py-8">
        {/* 头部 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="subtle"
                onClick={() => navigate(-1)}
                leftSection={<ArrowLeft className="w-4 h-4" />}
              >
                返回
              </Button>
              <div>
                <Text fw={500} size="lg">考试进行中</Text>
                <Text size="sm" c="dimmed">
                  第 {currentQuestionIndex + 1} / {questions.length} 题
                </Text>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Group gap="xs">
                <Clock className="w-5 h-5 text-red-500" />
                <Text fw={600} size="lg" c={timeRemaining < 300 ? 'red' : 'dark'}>
                  {formatTime(timeRemaining)}
                </Text>
              </Group>
              <Button
                color="red"
                onClick={() => setShowSubmitModal(true)}
                disabled={isSubmitting}
              >
                交卷
              </Button>
            </div>
          </div>
        </div>

        {/* 题目卡片 */}
        {currentQuestion && (
        <Card shadow="sm" padding="lg" radius="md" withBorder className="mb-6">
          <Stack gap="md">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-4">
                  <Badge size="lg" variant="light">
                    第 {currentQuestionIndex + 1} 题
                  </Badge>
                  <Badge size="lg" color="blue" variant="light">
                    {currentQuestion.type === 0 && '单选题'}
                    {currentQuestion.type === 1 && '多选题'}
                    {currentQuestion.type === 2 && '判断题'}
                    {currentQuestion.type === 3 && '填空题'}
                    {currentQuestion.type === 4 && '简答题'}
                  </Badge>
                  <Badge size="lg" color="gray" variant="light">
                    {questionScores[currentQuestion.id] || currentQuestion.scoreDefault || 1} 分
                  </Badge>
                </div>
                <Text size="lg" fw={500} className="mb-4">
                  {currentQuestion.stem}
                </Text>
              </div>
            </div>

            <div className="mt-4">
              {renderQuestion(currentQuestion)}
            </div>
          </Stack>
        </Card>
        )}

        {/* 导航按钮 */}
        <div className="flex items-center justify-between bg-white rounded-lg shadow-sm p-4">
          <Button
            variant="light"
            onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
            disabled={currentQuestionIndex === 0}
          >
            上一题
          </Button>
          
          <div className="flex gap-2">
            {questions.map((_, index) => (
              <Button
                key={index}
                variant={index === currentQuestionIndex ? 'filled' : 'light'}
                size="xs"
                onClick={() => setCurrentQuestionIndex(index)}
              >
                {index + 1}
              </Button>
            ))}
          </div>

          <Button
            variant="light"
            onClick={() => setCurrentQuestionIndex((prev) => Math.min(questions.length - 1, prev + 1))}
            disabled={currentQuestionIndex === questions.length - 1}
          >
            下一题
          </Button>
        </div>

        {/* 交卷确认弹窗 */}
        <Modal
          opened={showSubmitModal}
          onClose={() => setShowSubmitModal(false)}
          title="确认交卷"
          centered
        >
          <Stack gap="md">
            <Text>确定要交卷吗？交卷后将无法继续答题。</Text>
            <Group justify="flex-end">
              <Button variant="light" onClick={() => setShowSubmitModal(false)}>
                取消
              </Button>
              <Button color="red" onClick={handleSubmitExam} loading={isSubmitting}>
                确认交卷
              </Button>
            </Group>
          </Stack>
        </Modal>
      </div>
    </div>
  );
}

