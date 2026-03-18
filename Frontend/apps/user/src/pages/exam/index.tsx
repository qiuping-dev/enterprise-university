import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Button, Text, Card, Loader, Radio, Checkbox, Textarea, TextInput, Stack, Group, Badge, Modal } from '@mantine/core';
import { Clock, CheckCircle, XCircle, ArrowLeft } from '@phosphor-icons/react';
import { Notifications } from '@mantine/notifications';
import { registerExam, startExam, submitAnswer, submitExam, getExamAttempt, getExam, getQuestion, getUserIdByEmail, type ExamAttempt, type Exam, type Question } from '../../api/exam';

interface UserAnswers {
  [questionId: number]: string | string[];
}

export function ExamPage() {
  const { examId: examIdParam } = useParams<{ examId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const examId = examIdParam ? parseInt(examIdParam) : (location.state as any)?.examId;
  const courseId = (location.state as any)?.courseId;
  const viewResult = (location.state as any)?.viewResult; // 是否查看结果
  const attemptId = (location.state as any)?.attemptId; // 要查看的考试记录ID
  const isRetake = (location.state as any)?.retake; // 是否重考
  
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
  
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userAnswersRef = useRef<UserAnswers>({}); // 使用ref保存最新答案，避免状态更新时序问题

  // 获取用户ID（根据邮箱）
  const getUserId = async (): Promise<number | null> => {
    try {
      // 优先从localStorage获取已保存的用户ID
      const storedUserId = localStorage.getItem('user_userId');
      if (storedUserId) {
        const userId = parseInt(storedUserId, 10);
        if (!isNaN(userId)) {
          return userId;
        }
      }

      // 从localStorage获取用户信息（包含邮箱）
      const storedUser = localStorage.getItem('user_user');
      if (storedUser) {
        const user = JSON.parse(storedUser);
        const email = user.email || user.emailAddress;
        
        if (email) {
          // 根据邮箱查询用户ID
          const userId = await getUserIdByEmail(email);
          // 保存到localStorage，下次直接使用
          localStorage.setItem('user_userId', String(userId));
          return userId;
        }
      }

      // 无法获取用户邮箱，无法查询用户ID
      return null;
    } catch (error: any) {
      // 获取用户ID失败，静默处理
      // 如果查询失败，尝试使用localStorage中的userId（可能是之前保存的）
      const storedUserId = localStorage.getItem('user_userId');
      if (storedUserId) {
        const userId = parseInt(storedUserId, 10);
        if (!isNaN(userId)) {
          return userId;
        }
      }
      return null;
    }
  };

  // 初始化考试
  useEffect(() => {
    const initExam = async () => {
      if (!examId) {
        Notifications.show({
          title: '错误',
          message: '缺少考试ID',
          color: 'red',
        });
        navigate(-1);
        return;
      }

      try {
        setLoading(true);
        
        // 获取用户ID
        const userId = await getUserId();
        if (!userId) {
          Notifications.show({
            title: '错误',
            message: '无法获取用户ID，请先登录',
            color: 'red',
          });
          navigate(-1);
          return;
        }
        
        // 将用户ID保存到localStorage，确保后续请求可以获取
        localStorage.setItem('user_userId', String(userId));
        
        // 获取试卷详情
        const examData = await getExam(examId);
        setExam(examData);
        
        // 如果是查看结果模式，加载已完成的考试记录
        if (viewResult && attemptId) {
          const completedAttempt = await getExamAttempt(attemptId);
          setExamAttempt(completedAttempt);
          setExamFinished(true);
          
          // 从questionsSnapshot中解析题目
          let questionsLoaded = false;
          if (completedAttempt.questionsSnapshot) {
            try {
              const snapshotStr = completedAttempt.questionsSnapshot.trim();
              // 题目快照原始数据
              
              // 检查是否是空对象
              if (snapshotStr === '{}' || snapshotStr === 'null' || snapshotStr === '') {
                // 题目快照为空对象
              } else {
                const snapshot = JSON.parse(snapshotStr);
                // 解析后的题目快照
                
                if (snapshot && snapshot.questions && Array.isArray(snapshot.questions) && snapshot.questions.length > 0) {
                setQuestions(snapshot.questions);
                // 设置题目分值
                const scores: Record<number, number> = {};
                snapshot.questions.forEach((q: Question) => {
                  scores[q.id] = q.scoreDefault || 1;
                });
                setQuestionScores(scores);
                  questionsLoaded = true;
                  // 成功加载题目数量
                } else {
                  // 题目快照中没有题目数组或数组为空
                }
              }
            } catch (error) {
              // 解析题目快照失败，静默处理
            }
          } else {
            // 题目快照字段为空
          }
          
          // 如果题目快照中没有题目，尝试从试卷规则中获取题目
          if (!questionsLoaded) {
            // 尝试从试卷规则加载题目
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
              
              // 从试卷规则找到题目ID
              
              if (questionIds.length > 0) {
                // 批量获取题目详情
                const questionPromises = questionIds.map(id => getQuestion(id));
                const questionResults = await Promise.allSettled(questionPromises);
                const loadedQuestions: Question[] = [];
                
                questionResults.forEach((result) => {
                  if (result.status === 'fulfilled') {
                    loadedQuestions.push(result.value);
                  } else {
                    // 获取题目失败，静默处理
                  }
                });
                
                if (loadedQuestions.length > 0) {
                  setQuestions(loadedQuestions);
                  setQuestionScores(scores);
                  // 成功从试卷规则加载题目
                } else {
                  // 未能加载任何题目
                }
              } else {
                // 试卷规则中没有找到题目ID
              }
            } catch (error) {
              // 从试卷规则加载题目失败，静默处理
            }
          }
          
          // 恢复用户答案（查看结果模式，需要显示答案）
          if (completedAttempt.userAnswers) {
            try {
              const savedAnswers = JSON.parse(completedAttempt.userAnswers);
              setUserAnswers(savedAnswers);
              userAnswersRef.current = savedAnswers; // 同步更新ref
              // 用户答案
            } catch (error) {
              // 解析已保存答案失败，静默处理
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
            const errorMessage = error.response?.data?.message || error.message || '';
            const isDuplicateError = errorCode === 409 || 
                                     errorMessage.includes('Duplicate entry') || 
                                     errorMessage.includes('uk_user_exam');
            
            if (!isDuplicateError) {
              // 报名失败，静默处理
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
            const errorMessage = error.response?.data?.message || error.message || '';
            const isDuplicateError = errorCode === 409 || 
                                     errorMessage.includes('Duplicate entry') || 
                                     errorMessage.includes('uk_user_exam');
            
            if (!isDuplicateError) {
              // 如果不是重复报名错误，可能是其他错误（如需要付费），继续抛出
              // 报名失败，静默处理
              throw error;
            }
            // 如果是重复报名错误，忽略，继续执行（用户已经报名了）
          }
        }
        
        // 从试卷详情中提取固定题的题目ID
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
          throw new Error('试卷中未找到固定题，目前只支持固定题模式');
        }
        
        // 批量获取题目详情
        const questionPromises = questionIds.map(id => getQuestion(id));
        const questionResults = await Promise.allSettled(questionPromises);
        const loadedQuestions: Question[] = [];
        
        questionResults.forEach((result) => {
          if (result.status === 'fulfilled') {
            loadedQuestions.push(result.value);
          } else {
            // 获取题目失败，静默处理
          }
        });
        
        if (loadedQuestions.length === 0) {
          throw new Error('未能加载任何题目');
        }
        
        setQuestions(loadedQuestions);
        setQuestionScores(scores);
        
        // 开始考试（内部会检查是否可以参加考试）
        const attempt = await startExam(examId);
        setExamAttempt(attempt);
        
        // ✅ 修复问题1：严格判断是否应该恢复答案
        // 策略：只有在明确是继续之前的考试时才恢复答案
        // 1. 如果是重考，不恢复答案
        // 2. 如果userAnswers为空或空对象，不恢复答案
        // 3. 如果考试刚开始（startedAt在30秒内），不恢复答案（可能是新考试或误恢复）
        // 4. 只有满足以上条件才恢复答案
        
        let shouldRestoreAnswers = false;
        
        if (!isRetake && attempt.userAnswers && attempt.status === 0) {
          try {
            const savedAnswers = JSON.parse(attempt.userAnswers);
            const hasAnswers = savedAnswers && typeof savedAnswers === 'object' && Object.keys(savedAnswers).length > 0;
            
            if (hasAnswers) {
              // 检查是否是刚开始的考试
              const startedAt = attempt.startedAt ? new Date(attempt.startedAt).getTime() : Date.now();
              const timeSinceStart = Date.now() - startedAt;
              const isNewAttempt = timeSinceStart < 30000; // 30秒内认为是新考试，不恢复答案
              
              // 只有当不是新考试时才恢复答案
              if (!isNewAttempt) {
                shouldRestoreAnswers = true;
                setUserAnswers(savedAnswers);
                userAnswersRef.current = savedAnswers;
                // 恢复已保存的答案（继续之前的考试）
              } else {
                // 新考试（30秒内），清空答案，不恢复
              }
            } else {
              // 没有已保存的答案，初始化为空
            }
          } catch (error) {
            // 解析已保存答案失败，静默处理
          }
        } else {
          if (isRetake) {
            // 重考模式，清空答案
          } else if (!attempt.userAnswers) {
            // 考试记录中没有答案，初始化为空
          }
        }
        
        // 如果不恢复答案，确保初始化为空
        if (!shouldRestoreAnswers) {
          setUserAnswers({});
          userAnswersRef.current = {};
        }
        
        // 计算剩余时间（从试卷信息中获取durationMinutes）
        const examDurationMinutes = examData.durationMinutes || 60;
        const startedAt = attempt.startedAt ? new Date(attempt.startedAt).getTime() : Date.now();
        const elapsedSeconds = Math.floor((Date.now() - startedAt) / 1000);
        const totalSeconds = examDurationMinutes * 60;
        const remaining = Math.max(0, totalSeconds - elapsedSeconds);
        setTimeRemaining(remaining);
      } catch (error: any) {
        // 初始化考试失败，静默处理
        Notifications.show({
          title: '错误',
          message: error.response?.data?.message || '初始化考试失败',
          color: 'red',
        });
        navigate(-1);
      } finally {
        setLoading(false);
      }
    };

    initExam();
  }, [examId, navigate, viewResult, attemptId, isRetake]);

  // 倒计时
  useEffect(() => {
    if (timeRemaining <= 0 || examFinished) {
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
      }
      if (timeRemaining <= 0 && examAttempt && !examFinished) {
        // 时间到，自动交卷
        handleSubmitExam();
      }
      return;
    }

    countdownTimerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          if (countdownTimerRef.current) {
            clearInterval(countdownTimerRef.current);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
      }
    };
  }, [timeRemaining, examFinished, examAttempt]);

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

  // ✅ 修复问题2：保存答案（优化防抖机制，缩短延迟时间）
  const saveAnswer = async (questionId: number, answer: string | string[]) => {
    if (!examAttempt) return;

    // 使用ref保存最新答案，避免状态更新时序问题
    const newAnswers = { ...userAnswersRef.current, [questionId]: answer };
    userAnswersRef.current = newAnswers; // 立即更新ref
    setUserAnswers(newAnswers); // 更新状态用于UI显示

    // 清除之前的定时器
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }

    // ✅ 缩短防抖时间从1000ms到500ms，确保答案更快保存
    saveTimerRef.current = setTimeout(async () => {
      try {
        // 使用ref中的最新答案，确保数据是最新的
        const latestAnswer = userAnswersRef.current[questionId];
        if (latestAnswer !== undefined) {
          await submitAnswer(examAttempt.id, { [questionId]: latestAnswer });
        }
      } catch (error) {
        // 保存答案失败，静默处理
        Notifications.show({
          title: '警告',
          message: '保存答案失败，请检查网络连接',
          color: 'yellow',
        });
      }
    }, 500); // 从1000ms缩短到500ms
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
    // ✅ 修复：确保每个题目的答案完全独立
    // 使用ref获取当前题目的最新答案，避免状态更新时序问题
    const currentAnswer = userAnswersRef.current[questionId];
    const currentAnswerArray = Array.isArray(currentAnswer) ? currentAnswer : [];
    
    let newAnswer: string[];
    if (checked) {
      // 如果选项不在当前答案中，才添加
      if (!currentAnswerArray.includes(option)) {
        newAnswer = [...currentAnswerArray, option];
      } else {
        // 已经存在，不重复添加
        newAnswer = currentAnswerArray;
      }
    } else {
      // 移除选项
      newAnswer = currentAnswerArray.filter((a) => a !== option);
    }
    
    // 确保只更新当前题目的答案
    handleAnswerChange(questionId, newAnswer);
  };

  // 处理判断题
  const handleTrueFalse = (questionId: number, value: string) => {
    handleAnswerChange(questionId, value);
  };

  // 处理填空题
  const handleFillBlank = (questionId: number, value: string) => {
    // 填空题可能是多个空，用数组存储
    const answers = value.split(',').map((a) => a.trim()).filter((a) => a);
    handleAnswerChange(questionId, answers);
  };

  // 处理简答题
  const handleEssay = (questionId: number, value: string) => {
    handleAnswerChange(questionId, value);
  };

  // 渲染题目
  const renderQuestion = (question: Question) => {
    // ✅ 修复：确保答案值始终是受控的，不能是 undefined
    // 如果答案不存在，使用空字符串（单选题/判断题）或空数组（多选题），避免受控/非受控切换错误
    // ✅ 修复：确保每个题目的答案完全独立，使用当前题目的ID获取答案
    const currentAnswer = userAnswers[question.id];
    
    // 调试日志（开发环境）
    if (import.meta.env.DEV) {
      // 题目答案
    }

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
            // 解析单选题选项失败，静默处理
          }
        }
        
        // ✅ 修复：确保 value 始终是字符串，不能是 undefined，避免受控/非受控切换错误
        return (
          <Radio.Group
            value={currentAnswer !== undefined ? (currentAnswer as string) : ''}
            onChange={(value) => handleSingleChoice(question.id, value)}
          >
            <Stack gap="sm">
              {singleOptions.map((option, optIndex) => (
                <Radio key={`q${question.id}-opt${optIndex}`} value={option} label={option} />
              ))}
            </Stack>
          </Radio.Group>
        );

      case 1: // 多选题
        // ✅ 修复：确保每个题目的答案独立，使用当前题目的答案
        const multiAnswer = currentAnswer !== undefined ? (currentAnswer as string[]) : [];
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
            // 解析多选题选项失败，静默处理
          }
        }
        
        // ✅ 修复：使用 question.id + optIndex 作为key，确保每个题目的选项都是独立的
        // 同时确保 checked 状态只基于当前题目的答案
        return (
          <Stack gap="sm">
            {multiOptions.map((option, optIndex) => {
              // 确保只检查当前题目的答案
              const isChecked = multiAnswer.includes(option);
              return (
                <Checkbox
                  key={`q${question.id}-opt${optIndex}`} // 使用题目ID+选项索引作为唯一key
                  value={option}
                  label={option}
                  checked={isChecked}
                  onChange={(e) => handleMultipleChoice(question.id, option, e.currentTarget.checked)}
                />
              );
            })}
          </Stack>
        );

      case 2: // 判断题
        // ✅ 修复：确保 value 始终是字符串，不能是 undefined
        return (
          <Radio.Group
            value={currentAnswer !== undefined ? (currentAnswer as string) : ''}
            onChange={(value) => handleTrueFalse(question.id, value)}
          >
            <Stack gap="sm">
              <Radio value="正确" label="正确" />
              <Radio value="错误" label="错误" />
            </Stack>
          </Radio.Group>
        );

      case 3: // 填空题
        // ✅ 修复：确保 value 始终是字符串，不能是 undefined
        const fillAnswer = currentAnswer !== undefined 
          ? (Array.isArray(currentAnswer) ? currentAnswer.join(', ') : (currentAnswer as string))
          : '';
        return (
          <TextInput
            value={fillAnswer}
            onChange={(e) => handleFillBlank(question.id, e.target.value)}
            placeholder="请输入答案，多个答案用逗号分隔"
          />
        );

      case 4: // 简答题
        // ✅ 修复：确保 value 始终是字符串，不能是 undefined
        return (
          <Textarea
            value={currentAnswer !== undefined ? (currentAnswer as string) : ''}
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
      // 提取正确答案失败，静默处理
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

  // ✅ 修复问题2：交卷（改进保存逻辑，确保所有答案都保存）
  const handleSubmitExam = async () => {
    if (!examAttempt || isSubmitting) return;

    setIsSubmitting(true);
    try {
      // 交卷前，确保所有答案都已保存（清除防抖定时器并立即保存）
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      
      // ✅ 使用ref中的最新答案，确保获取到所有已答题的答案
      const latestAnswers = userAnswersRef.current;
      
      // 如果有未保存的答案，立即保存所有答案
      if (Object.keys(latestAnswers).length > 0) {
        try {
          // 等待一小段时间，确保之前的保存请求完成
          await new Promise(resolve => setTimeout(resolve, 100));
          
          // 保存所有答案到接口
          await submitAnswer(examAttempt.id, latestAnswers);
          // 交卷前保存所有答案
          
          // 再次等待，确保保存完成
          await new Promise(resolve => setTimeout(resolve, 200));
        } catch (error) {
          // 保存答案失败，静默处理
          // 即使保存失败，也继续交卷流程（后端交卷时会使用已保存的答案）
        }
      }
      
      const result = await submitExam(examAttempt.id);
      setExamAttempt(result);
      setExamFinished(true);
      setShowSubmitModal(false);
      
      Notifications.show({
        title: '提交成功',
        message: '考试已提交，正在计算成绩...',
        color: 'green',
      });
      
      // 等待一下后跳转到结果页面或返回
      setTimeout(() => {
        if (courseId) {
          navigate(`/course/${courseId}`);
        } else {
          navigate(-1);
        }
      }, 2000);
    } catch (error: any) {
      // 交卷失败，静默处理
      Notifications.show({
        title: '错误',
        message: error.response?.data?.message || '交卷失败',
        color: 'red',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white">
        <Loader size="lg" />
        <Text className="mt-4 text-gray-600">加载中...</Text>
      </div>
    );
  }

  // 如果是查看结果模式，即使没有题目也允许显示（至少显示得分）
  const isViewingResult = viewResult && examAttempt && examAttempt.status === 1;
  
  if (!examAttempt || !exam) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white">
        <Text className="mb-4 text-gray-600">未找到考试信息</Text>
        <Button onClick={() => navigate(-1)}>返回</Button>
      </div>
    );
  }

  // 如果不是查看结果模式，必须有题目
  if (!isViewingResult && questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white">
        <Text className="mb-4 text-gray-600">未找到考试信息</Text>
        <Button onClick={() => navigate(-1)}>返回</Button>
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
                  if (courseId) {
                    navigate(`/course/${courseId}`);
                  } else {
                    navigate(-1);
                  }
                }}
                leftSection={<ArrowLeft className="w-4 h-4" />}
              >
                返回
              </Button>
              <div className="flex items-center gap-4">
                {exam && exam.allowRetake && (
                  <Button
                    variant="light"
                    color="orange"
                    onClick={() => {
                      navigate(`/exam/${examId}`, {
                        state: { courseId, retake: true }
                      });
                    }}
                  >
                    重考
                  </Button>
                )}
              </div>
            </div>
            
            <div className="text-center mb-4">
              <Text size="xl" fw={600} className="mb-3">考试结果</Text>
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
              {examAttempt.isPassed && (
                <div className="mt-4 p-3 rounded-lg" style={{ backgroundColor: '#e6f9e6' }}>
                  <Text size="sm" fw={500} c="green" ta="center">
                    恭喜通过考试！证书已自动生成，请前往"我的证书"查看
                  </Text>
                </div>
              )}
            </div>
          </Card>

          {/* 查看试卷按钮 */}
          {!showQuestions && questions.length > 0 && (
            <Card shadow="sm" padding="md" radius="md" withBorder className="mb-4">
              <div className="text-center py-6">
                <Text size="md" fw={500} className="mb-3">查看试卷详情</Text>
                <Button
                  size="md"
                  onClick={() => setShowQuestions(true)}
                >
                  查看试卷
                </Button>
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

