import { useState, useEffect } from 'react';
import {
  Modal,
  Stack,
  Text,
  Badge,
  Group,
  Box,
  ScrollArea,
  Loader,
  Center,
  Paper,
  Button,
  Textarea,
} from '@mantine/core';
import { Clock, Target, BookOpen, Rocket } from '@phosphor-icons/react';
import { notifications } from '@mantine/notifications';
import type { Exam } from '../../../api/exam';
import type { Question } from '../../../api/question';
import { getExam, publishExam, getSelectedQuestions } from '../../../api/exam';
import { getQuestion } from '../../../api/question';
import { getQuestions } from '../../../api/question';

interface ExamSection {
  id?: number;
  title: string;
  description?: string;
  sortOrder?: number;
  rules?: ExamSectionRule[];
}

interface ExamSectionRule {
  id?: number;
  ruleType: 0 | 1; // 0=固定题, 1=随机题
  questionId?: number;
  questionBankId?: number;
  questionType?: 0 | 1 | 2 | 3 | 4;
  quantity: number;
  scorePerQuestion: number;
  sortOrder?: number;
}

interface ExamDetailDialogProps {
  opened: boolean;
  onClose: () => void;
  examId: number | null;
  onRefresh?: () => void; // 刷新回调，用于发布成功后刷新列表
}

interface QuestionWithScore extends Question {
  score?: number;
  sectionTitle?: string;
}

export function ExamDetailDialog({ opened, onClose, examId, onRefresh }: ExamDetailDialogProps) {
  const [exam, setExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<QuestionWithScore[]>([]);
  const [loading, setLoading] = useState(false);
  const [sections, setSections] = useState<ExamSection[]>([]);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishReason, setPublishReason] = useState('');
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    if (opened && examId) {
      loadExamDetail();
    } else {
      setExam(null);
      setQuestions([]);
      setSections([]);
    }
  }, [opened, examId]);

  const loadExamDetail = async () => {
    if (!examId) return;

    try {
      setLoading(true);
      const response = await getExam(examId);
      if (response.code === 200 && response.data) {
        const examData = response.data as any;
        setExam(examData);

        // 优先使用 sections（如果存在）
        if (examData.sections && Array.isArray(examData.sections) && examData.sections.length > 0) {
          // 确保每个 section 都有 rules
          const sectionsWithRules = examData.sections.map((section: any) => ({
            ...section,
            rules: section.rules || [],
          }));
          setSections(sectionsWithRules);
          await loadQuestions(sectionsWithRules);
        } else {
          // 如果没有 sections，尝试从 selected_questions_draft 加载题目
          try {
            const selectedQuestionsResponse = await getSelectedQuestions(examId);
            if (selectedQuestionsResponse.code === 200 && selectedQuestionsResponse.data) {
              const selectedData = selectedQuestionsResponse.data;
              if (selectedData.questionIds && selectedData.questionIds.length > 0) {
                await loadQuestionsFromSelectedIds(selectedData.questionIds, selectedData.questionScores);
                return; // 成功加载后返回
              }
            }
          } catch (error) {
            console.error('从选中题目加载失败:', error);
          }

          // 如果从选中题目加载失败，尝试从 questionBanks 加载题目
          if (examData.questionBanks && Array.isArray(examData.questionBanks) && examData.questionBanks.length > 0) {
            await loadQuestionsFromBanks(examData.questionBanks);
          } else {
            // 如果都没有，显示空状态
            setSections([]);
            setQuestions([]);
          }
        }
      }
    } catch (error: any) {
      console.error('加载试卷详情失败:', error);
      notifications.show({
        title: '错误',
        message: error.message || '加载试卷详情失败',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  // 从选中题目ID列表加载题目（当没有sections时使用）
  const loadQuestionsFromSelectedIds = async (
    questionIds: number[],
    questionScores?: Record<string, number>
  ) => {
    const allQuestions: QuestionWithScore[] = [];
    
    for (const questionId of questionIds) {
      try {
        const response = await getQuestion(questionId);
        if (response.code === 200 && response.data) {
          const question = response.data;
          const score = questionScores?.[questionId.toString()] || question.scoreDefault || 1;
          allQuestions.push({
            ...question,
            score,
          });
        }
      } catch (error) {
        console.error(`获取题目 ${questionId} 失败:`, error);
      }
    }
    
    setQuestions(allQuestions);
    setSections([]);
  };

  // 从questionBanks加载题目（当没有sections时使用）
  const loadQuestionsFromBanks = async (questionBanks: any[]) => {
    const allQuestions: QuestionWithScore[] = [];
    
    for (const bank of questionBanks) {
      try {
        const bankId = bank.questionBankId || bank.id;
        if (!bankId) continue;
        
        const response = await getQuestions({ bankId });
        if (response.code === 200 && response.data) {
          const bankQuestions = response.data;
          // 限制数量（如果配置了quantity）
          const quantity = bank.quantity || bankQuestions.length;
          const questionsToShow = bankQuestions.slice(0, quantity);
          
          questionsToShow.forEach((q: Question) => {
            allQuestions.push({
              ...q,
              score: q.scoreDefault || 1,
            });
          });
        }
      } catch (error) {
        console.error(`获取题库 ${bank.questionBankId || bank.id} 题目失败:`, error);
      }
    }
    
    setQuestions(allQuestions);
    setSections([]);
  };


  const loadQuestions = async (sectionsData: ExamSection[]) => {
    const allQuestions: QuestionWithScore[] = [];

    for (const section of sectionsData) {
      if (!section.rules || section.rules.length === 0) continue;

      for (const rule of section.rules) {
        try {
          if (rule.ruleType === 0 && rule.questionId) {
            // 固定题：直接获取题目
            const response = await getQuestion(rule.questionId);
            if (response.code === 200 && response.data) {
              allQuestions.push({
                ...response.data,
                score: rule.scorePerQuestion,
                sectionTitle: section.title,
              });
            }
          } else if (rule.ruleType === 1 && rule.questionBankId) {
            // 随机题：从题库获取题目（显示示例题目）
            const params: any = { bankId: rule.questionBankId };
            if (rule.questionType !== undefined && rule.questionType !== null) {
              params.type = rule.questionType;
            }
            const response = await getQuestions(params);
            if (response.code === 200 && response.data) {
              const bankQuestions = response.data;
              // 只取前rule.quantity个题目作为示例
              const quantity = rule.quantity || 1;
              const sampleQuestions = bankQuestions.slice(0, Math.min(quantity, bankQuestions.length));
              sampleQuestions.forEach((q) => {
                allQuestions.push({
                  ...q,
                  score: rule.scorePerQuestion,
                  sectionTitle: section.title,
                });
              });
            }
          }
        } catch (error) {
          console.error(`加载题目失败 (ruleType: ${rule.ruleType}, questionId: ${rule.questionId}, questionBankId: ${rule.questionBankId}):`, error);
        }
      }
    }

    setQuestions(allQuestions);
  };

  const getTypeName = (type: number) => {
    const typeMap: Record<number, string> = {
      0: '单选题',
      1: '多选题',
      2: '判断题',
      3: '填空题',
      4: '简答题',
    };
    return typeMap[type] || '未知';
  };

  const getTypeColor = (type: number) => {
    switch (type) {
      case 0:
        return 'blue';
      case 1:
        return 'purple';
      case 2:
        return 'green';
      case 3:
        return 'orange';
      case 4:
        return 'red';
      default:
        return 'gray';
    }
  };

  // 发布试卷
  const handlePublish = async () => {
    if (!exam || !exam.id) return;

    try {
      setPublishing(true);
      const response = await publishExam(exam.id, publishReason || '管理员发布');
      if (response.code === 200) {
        notifications.show({
          title: '成功',
          message: '试卷已发布',
          color: 'green',
        });
        setShowPublishModal(false);
        setPublishReason('');
        // 立即触发刷新回调，更新列表
        if (onRefresh) {
          onRefresh();
        }
        // 重新加载试卷详情（异步执行，不阻塞刷新）
        loadExamDetail();
      } else {
        throw new Error(response.message || '发布失败');
      }
    } catch (error: any) {
      notifications.show({
        title: '错误',
        message: error.message || '发布试卷失败',
        color: 'red',
      });
    } finally {
      setPublishing(false);
    }
  };

  const renderQuestionOptions = (question: QuestionWithScore) => {
    if (!question.options) return null;

    try {
      if (question.type === 0 || question.type === 1) {
        // 单选/多选题
        let options: any[] = [];
        
        if (Array.isArray(question.options)) {
          options = question.options;
        } else if (typeof question.options === 'string') {
          // 尝试解析 JSON 字符串
          try {
            const parsed = JSON.parse(question.options);
            options = Array.isArray(parsed) ? parsed : [];
          } catch {
            options = [];
          }
        }

        if (options.length === 0) return null;

        return (
          <Stack gap="xs" pl="xl" mt="xs">
            {options.map((option: any, idx: number) => {
              const content = typeof option === 'string' ? option : (option.content || option.text || '');
              const isAnswer = typeof option === 'object' && (option.is_answer === 1 || option.isAnswer === true);
              
              return (
                <Group key={idx} gap="xs" wrap="nowrap">
                  <Text size="sm" c="gray.7" style={{ flex: 1 }}>
                    {String.fromCharCode(65 + idx)}. {content}
                  </Text>
                  {isAnswer && (
                    <Badge size="xs" color="green" variant="light">
                      正确答案
                    </Badge>
                  )}
                </Group>
              );
            })}
          </Stack>
        );
      } else if (question.type === 2) {
        // 判断题
        let options: any[] = [];
        
        if (Array.isArray(question.options)) {
          options = question.options;
        } else if (typeof question.options === 'string') {
          try {
            const parsed = JSON.parse(question.options);
            options = Array.isArray(parsed) ? parsed : [];
          } catch {
            options = [];
          }
        }

        if (options.length === 0) return null;

        return (
          <Stack gap="xs" pl="xl" mt="xs">
            {options.map((option: any, idx: number) => {
              const content = typeof option === 'string' ? option : (option.content || option.text || '');
              const isAnswer = typeof option === 'object' && (option.is_answer === 1 || option.isAnswer === true);
              
              return (
                <Group key={idx} gap="xs" wrap="nowrap">
                  <Text size="sm" c="gray.7" style={{ flex: 1 }}>
                    {idx === 0 ? '正确' : '错误'}: {content}
                  </Text>
                  {isAnswer && (
                    <Badge size="xs" color="green" variant="light">
                      正确答案
                    </Badge>
                  )}
                </Group>
              );
            })}
          </Stack>
        );
      } else if (question.type === 3) {
        // 填空题
        let blanks: string[] = [];
        
        if (typeof question.options === 'string') {
          const optionsStr: string = question.options;
          try {
            const parsed = JSON.parse(optionsStr);
            if (parsed.blanks && Array.isArray(parsed.blanks)) {
              blanks = parsed.blanks;
            } else if (Array.isArray(parsed)) {
              blanks = parsed;
            }
          } catch {
            // 如果不是 JSON，尝试按逗号分割
            blanks = optionsStr.split(',').map((s: string) => s.trim()).filter((s: string) => s);
          }
        } else if (question.options && typeof question.options === 'object') {
          const opts = question.options as any;
          blanks = opts.blanks || (Array.isArray(opts) ? opts : []);
        }

        if (blanks.length === 0) return null;

        return (
          <Box pl="xl" mt="xs">
            <Text size="sm" c="gray.6" mb="xs" fw={500}>
              参考答案：
            </Text>
            <Group gap="xs">
              {blanks.map((blank: string, idx: number) => (
                <Badge key={idx} color="blue" variant="light" size="sm">
                  空{idx + 1}: {blank}
                </Badge>
              ))}
            </Group>
          </Box>
        );
      } else if (question.type === 4) {
        // 简答题
        let hints: string[] = [];
        
        if (Array.isArray(question.options)) {
          hints = question.options.map(h => typeof h === 'string' ? h : (typeof h === 'object' && 'content' in h ? h.content : ''));
        } else if (typeof question.options === 'string') {
          try {
            const parsed = JSON.parse(question.options);
            if (Array.isArray(parsed)) {
              hints = parsed.map(h => typeof h === 'string' ? h : (typeof h === 'object' && 'content' in h ? h.content : ''));
            }
          } catch {
            hints = [question.options];
          }
        }

        if (hints.length === 0) return null;

        return (
          <Box pl="xl" mt="xs">
            <Text size="sm" c="gray.6" mb="xs" fw={500}>
              提示信息：
            </Text>
            <Stack gap="xs">
              {hints.map((hint: string, idx: number) => (
                <Text key={idx} size="sm" c="gray.7" p="sm" style={{ backgroundColor: '#f9fafb', borderRadius: '8px' }}>
                  • {hint}
                </Text>
              ))}
            </Stack>
          </Box>
        );
      }
    } catch (error) {
      console.error('渲染题目选项失败:', error);
    }

    return null;
  };

  if (!exam && !loading) return null;

  return (
    <>
      <Modal
        opened={opened}
        onClose={onClose}
        title="试卷详情"
        size="xl"
        centered
        styles={{
          body: {
            padding: 0,
          },
        }}
      >
      {loading ? (
        <Center h={400}>
          <Loader size="lg" />
        </Center>
      ) : exam ? (
        <ScrollArea h={700}>
          <Stack gap="lg" p="xl">
            {/* 试卷头部信息 */}
            <Paper
              p="xl"
              style={{
                background: 'linear-gradient(to right, #eff6ff, #eef2ff)',
                borderRadius: '16px',
                border: '1px solid #bfdbfe',
              }}
            >
              <Stack align="center" gap="md">
                <Group justify="space-between" w="100%">
                  <Box style={{ flex: 1 }} />
                  <Text fw={700} size="xl" c="blue.9" style={{ flex: 1, textAlign: 'center' }}>
                    {exam.title}
                  </Text>
                  <Group justify="flex-end" style={{ flex: 1 }}>
                    {exam.status === 0 && (
                      <Button
                        leftSection={<Rocket size={18} />}
                        onClick={() => setShowPublishModal(true)}
                        color="green"
                        size="sm"
                        style={{
                          background: 'linear-gradient(to right, #10b981, #059669)',
                          borderRadius: '8px',
                        }}
                      >
                        发布试卷
                      </Button>
                    )}
                  </Group>
                </Group>
                {exam.description && (
                  <Text size="sm" c="gray.6" ta="center">
                    {exam.description}
                  </Text>
                )}
                <Group gap="lg" justify="center" wrap="wrap">
                  <Badge
                    leftSection={<Clock size={14} />}
                    variant="light"
                    color="blue"
                    size="lg"
                  >
                    时长：{exam.durationMinutes || 0}分钟
                  </Badge>
                  <Badge variant="light" color="blue" size="lg">
                    总分：{exam.totalScore || 0}分
                  </Badge>
                  <Badge
                    leftSection={<Target size={14} />}
                    variant="light"
                    color={exam.passingScore && exam.totalScore && exam.passingScore <= exam.totalScore * 0.6 ? 'green' : exam.passingScore && exam.totalScore && exam.passingScore <= exam.totalScore * 0.8 ? 'yellow' : 'red'}
                    size="lg"
                  >
                    合格分：{exam.passingScore || 0}分
                  </Badge>
                </Group>
                <Group gap="md" justify="center" wrap="wrap" mt="xs">
                  <Badge variant="outline" size="sm">
                    考试模式：{exam.examMode === 0 ? '固定题' : exam.examMode === 1 ? '随机题目' : '随机选项'}
                  </Badge>
                  <Badge variant="outline" size="sm">
                    状态：{exam.status === 0 ? '草稿' : exam.status === 1 ? '已发布' : exam.status === 2 ? '已下架' : '已过期'}
                  </Badge>
                </Group>
              </Stack>
            </Paper>

            {/* 题目列表 */}
            {questions.length > 0 ? (
              <Stack gap="xl">
                {sections.length > 0
                  ? sections.map((section, sectionIndex) => {
                      const sectionQuestions = questions.filter((q) => q.sectionTitle === section.title);
                      if (sectionQuestions.length === 0) return null;

                      const chineseNumbers = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
                      const chineseNumber = chineseNumbers[sectionIndex] || `${sectionIndex + 1}`;

                      return (
                        <Stack key={section.id || sectionIndex} gap="md">
                          <Group gap="md">
                            <Text fw={500} c="gray.8" size="lg">
                              {chineseNumber}、{section.title}
                            </Text>
                            {section.description && (
                              <Text size="sm" c="dimmed">
                                {section.description}
                              </Text>
                            )}
                          </Group>
                          <Stack gap="lg" pl="md">
                            {sectionQuestions.map((question, index) => {
                              // 检查是否是随机题（通过检查是否有 sectionTitle 但没有具体的 questionId）
                              const section = sections.find(s => s.title === question.sectionTitle);
                              const isRandomQuestion = section?.rules?.some(
                                rule => rule.ruleType === 1 && rule.questionBankId && !rule.questionId
                              );

                              return (
                                <Box key={question.id || `question-${index}`} p="md" style={{ border: '1px solid #e5e7eb', borderRadius: '8px' }}>
                                  <Group gap="xs" mb="xs">
                                    <Badge color={getTypeColor(question.type)} variant="light" size="sm">
                                      {getTypeName(question.type)}
                                    </Badge>
                                    {question.score && (
                                      <Badge variant="outline" size="sm">
                                        {question.score}分
                                      </Badge>
                                    )}
                                    {isRandomQuestion && (
                                      <Badge color="orange" variant="light" size="sm">
                                        随机题示例
                                      </Badge>
                                    )}
                                  </Group>
                                  <Text c="gray.7" mt="xs">
                                    <Text component="span" c="blue.6" fw={500} mr="xs">
                                      {index + 1}.
                                    </Text>
                                    {question.stem}
                                  </Text>
                                  {renderQuestionOptions(question)}
                                  {question.answerExplanation && (
                                    <Box
                                      mt="md"
                                      p="sm"
                                      style={{
                                        backgroundColor: '#f0fdf4',
                                        borderRadius: '8px',
                                        border: '1px solid #bbf7d0',
                                      }}
                                    >
                                      <Text size="sm" fw={500} mb="xs" c="green.7">
                                        答案解析：
                                      </Text>
                                      <Text size="sm" c="gray.7" style={{ lineHeight: 1.6 }}>
                                        {question.answerExplanation}
                                      </Text>
                                    </Box>
                                  )}
                                </Box>
                              );
                            })}
                          </Stack>
                        </Stack>
                      );
                    })
                  : questions.map((question, index) => (
                      <Box key={question.id || `question-${index}`} p="md" style={{ border: '1px solid #e5e7eb', borderRadius: '8px' }}>
                        <Group gap="xs" mb="xs">
                          <Badge color={getTypeColor(question.type)} variant="light" size="sm">
                            {getTypeName(question.type)}
                          </Badge>
                          {question.score && (
                            <Badge variant="outline" size="sm">
                              {question.score}分
                            </Badge>
                          )}
                        </Group>
                        <Text c="gray.7" mt="xs">
                          <Text component="span" c="blue.6" fw={500} mr="xs">
                            {index + 1}.
                          </Text>
                          {question.stem}
                        </Text>
                        {renderQuestionOptions(question)}
                        {question.answerExplanation && (
                          <Box
                            mt="md"
                            p="sm"
                            style={{
                              backgroundColor: '#f0fdf4',
                              borderRadius: '8px',
                              border: '1px solid #bbf7d0',
                            }}
                          >
                            <Text size="sm" fw={500} mb="xs" c="green.7">
                              答案解析：
                            </Text>
                            <Text size="sm" c="gray.7" style={{ lineHeight: 1.6 }}>
                              {question.answerExplanation}
                            </Text>
                          </Box>
                        )}
                      </Box>
                    ))}
              </Stack>
            ) : (
              <Center py="xl">
                <Stack align="center" gap="md">
                  <BookOpen size={48} color="#9ca3af" />
                  <Text c="dimmed" size="lg">
                    暂无题目
                  </Text>
                  <Text c="dimmed" size="sm">
                    该试卷尚未配置题目
                  </Text>
                </Stack>
              </Center>
            )}
          </Stack>
        </ScrollArea>
      ) : null}
    </Modal>

    {/* 发布确认对话框 */}
    <Modal
      opened={showPublishModal}
      onClose={() => {
        setShowPublishModal(false);
        setPublishReason('');
      }}
      title="发布试卷"
      centered
    >
      <Stack gap="md">
        <Text>
          确定要发布试卷 <Text component="span" fw={600}>{exam?.title}</Text> 吗？
        </Text>
        <Text size="sm" c="dimmed">
          发布后试卷将对考生可见，请确认试卷配置完整无误。
        </Text>
        <Textarea
          label="发布原因（可选）"
          placeholder="请输入发布原因"
          value={publishReason}
          onChange={(e) => setPublishReason(e.target.value)}
          minRows={3}
        />
        <Group justify="flex-end" mt="md">
          <Button
            variant="subtle"
            onClick={() => {
              setShowPublishModal(false);
              setPublishReason('');
            }}
            disabled={publishing}
          >
            取消
          </Button>
          <Button
            color="green"
            onClick={handlePublish}
            loading={publishing}
            leftSection={<Rocket size={18} />}
          >
            确认发布
          </Button>
        </Group>
      </Stack>
    </Modal>
    </>
  );
}

