import { useState, useMemo, useEffect } from 'react';
import {
  Modal,
  Stack,
  Group,
  Text,
  TextInput,
  SegmentedControl,
  Checkbox,
  Button,
  ScrollArea,
  Paper,
  Badge,
  Divider,
  Loader,
  Alert,
  Center,
} from '@mantine/core';
import { MagnifyingGlass, CheckCircle } from '@phosphor-icons/react';
import { getExams, type Exam as ApiExam } from '../api/exam';

// 试卷类型
export type ExamType = 'course' | 'random';

// 试卷接口（组件内部使用）
export interface Exam {
  id: number;
  title: string;
  type: ExamType;
  description?: string;
  questionCount: number;
  duration: number; // 考试时长（分钟）
  totalScore: number; // 总分
  passingScore: number; // 合格分数
  courseChapterId?: number; // 保留原始 courseChapterId，用于过滤
}

interface ExamSelectionModalProps {
  opened: boolean;
  onClose: () => void;
  onConfirm: (examType: ExamType, selectedExamIds: number[]) => void;
  initialExamType?: ExamType;
  initialSelectedIds?: number[];
  enterpriseId?: number; // 企业ID，用于获取试卷列表
  courseChapterId?: number; // 课程章节ID，用于过滤课程试卷
}

// 将后端 Exam 接口转换为组件需要的 Exam 接口
const transformApiExamToComponentExam = (apiExam: ApiExam): Exam => {
  // 根据 courseChapterId 判断试卷类型
  // courseChapterId > 0 表示课程试卷，= 0 表示随机试卷
  const type: ExamType = apiExam.courseChapterId && apiExam.courseChapterId > 0 ? 'course' : 'random';
  
  // 计算题目数量：从 sections -> rules -> quantity 累加
  let questionCount = 0;
  if (apiExam.sections && Array.isArray(apiExam.sections)) {
    apiExam.sections.forEach(section => {
      if (section.rules && Array.isArray(section.rules)) {
        section.rules.forEach(rule => {
          questionCount += rule.quantity || 0;
        });
      }
    });
  }
  
  // 如果没有 sections 数据，尝试从 questionBanks 计算（兼容旧数据）
  if (questionCount === 0 && apiExam.questionBanks && Array.isArray(apiExam.questionBanks)) {
    questionCount = apiExam.questionBanks.reduce((sum, bank) => sum + (bank.quantity || 0), 0);
  }
  
  return {
    id: apiExam.id || 0,
    title: apiExam.title || '未命名试卷',
    type,
    description: apiExam.description,
    questionCount,
    duration: apiExam.durationMinutes || 60,
    totalScore: apiExam.totalScore || 100,
    passingScore: apiExam.passingScore || 60,
    courseChapterId: apiExam.courseChapterId, // 保留原始 courseChapterId
  };
};

export function ExamSelectionModal({
  opened,
  onClose,
  onConfirm,
  initialExamType = 'course',
  initialSelectedIds = [],
  enterpriseId,
  courseChapterId,
}: ExamSelectionModalProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [examType, setExamType] = useState<ExamType>(initialExamType);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(
    new Set(initialSelectedIds)
  );
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 存储所有试卷数据（未过滤）
  const [allExams, setAllExams] = useState<Exam[]>([]);

  // 获取试卷列表
  useEffect(() => {
    if (opened && enterpriseId) {
      const fetchExams = async () => {
        try {
          setLoading(true);
          setError(null);
          const response = await getExams(enterpriseId);
          if (response.code === 200 && response.data) {
            // 只获取已发布的试卷（status = 1）
            const publishedExams = response.data.filter(exam => exam.status === 1);
            const transformedExams = publishedExams.map(transformApiExamToComponentExam);
            setAllExams(transformedExams);
          } else {
            setError(response.message || '获取试卷列表失败');
            setAllExams([]);
          }
        } catch (err: any) {
          setError(err.message || '获取试卷列表失败');
          setAllExams([]);
        } finally {
          setLoading(false);
        }
      };
      fetchExams();
    } else if (opened && !enterpriseId) {
      setError('缺少企业ID，无法获取试卷列表');
      setAllExams([]);
      setLoading(false);
    } else if (!opened) {
      // 关闭模态框时重置状态
      setAllExams([]);
      setExams([]);
      setError(null);
      setLoading(false);
    }
  }, [opened, enterpriseId]);

  // 根据试卷类型和 courseChapterId 过滤试卷
  useEffect(() => {
    if (allExams.length > 0) {
      let filtered = allExams;
      
      // 如果 courseChapterId 为 undefined，强制只显示随机试卷（不挂靠课程的试卷）
      if (courseChapterId === undefined) {
        filtered = filtered.filter(exam => 
          !exam.courseChapterId || exam.courseChapterId === 0
        );
      } else {
        // 如果传入了 courseChapterId，按类型过滤
        filtered = filtered.filter(exam => exam.type === examType);
        
        // 如果选择的是课程试卷类型，且传入了 courseChapterId，则只显示挂靠该课程的试卷
        if (examType === 'course' && courseChapterId) {
          filtered = filtered.filter(exam => 
            exam.courseChapterId === courseChapterId
          );
        }
      }
      
      setExams(filtered);
    } else {
      setExams([]);
    }
  }, [allExams, examType, courseChapterId]);

  // 当 courseChapterId 为 undefined 时，强制设置为随机试卷类型
  useEffect(() => {
    if (courseChapterId === undefined && examType !== 'random') {
      setExamType('random');
    }
  }, [courseChapterId, examType]);

  // 当模态框打开时，同步初始选中的试卷和试卷类型
  useEffect(() => {
    if (opened) {
      setExamType(initialExamType);
      setSelectedIds(new Set(initialSelectedIds));
      setSearchTerm('');
    }
  }, [opened, initialExamType, initialSelectedIds]);

  // 过滤试卷：根据类型和搜索关键词
  const filteredExams = useMemo(() => {
    return exams.filter((exam) => {
      const matchesType = exam.type === examType;
      const matchesSearch =
        !searchTerm.trim() ||
        exam.title.toLowerCase().includes(searchTerm.toLowerCase().trim()) ||
        exam.description?.toLowerCase().includes(searchTerm.toLowerCase().trim());
      return matchesType && matchesSearch;
    });
  }, [exams, examType, searchTerm]);

  const handleToggleExam = (examId: number) => {
    setSelectedIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(examId)) {
        newSet.delete(examId);
      } else {
        newSet.add(examId);
      }
      return newSet;
    });
  };

  const handleConfirm = () => {
    onConfirm(examType, Array.from(selectedIds));
    onClose();
  };

  const handleCancel = () => {
    setSelectedIds(new Set(initialSelectedIds));
    setSearchTerm('');
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={handleCancel}
      title="选择试卷"
      size="lg"
      centered
    >
      <Stack gap="md">
        {/* 试卷类型选择 - 如果 courseChapterId 为 undefined，则隐藏类型选择，只显示随机试卷 */}
        {courseChapterId !== undefined && (
          <Group gap="sm" align="center">
            <Text size="sm" fw={500}>试卷类型：</Text>
            <SegmentedControl
              value={examType}
              onChange={(value) => {
                setExamType(value as ExamType);
                setSelectedIds(new Set()); // 切换类型时清空已选择的试卷
              }}
              data={[
                { label: '课程试卷', value: 'course' },
                { label: '随机试卷', value: 'random' },
              ]}
              size="sm"
            />
          </Group>
        )}

        {/* 搜索框 */}
        <TextInput
          placeholder="搜索试卷名称或描述..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          leftSection={<MagnifyingGlass size={16} />}
        />

        {/* 提示信息 */}
        <Text size="sm" c="dimmed">
          {selectedIds.size === 0
            ? '请至少选择一个试卷'
            : selectedIds.size === 1
            ? '已选择 1 个试卷，将使用该试卷'
            : `已选择 ${selectedIds.size} 个试卷，将随机抽取其中一个`}
        </Text>

        {/* 试卷列表 */}
        <ScrollArea h={400}>
          <Stack gap="xs">
            {loading ? (
              <Center p="xl">
                <Stack align="center" gap="md">
                  <Loader size="md" />
                  <Text size="sm" c="dimmed">
                    加载试卷列表中...
                  </Text>
                </Stack>
              </Center>
            ) : error ? (
              <Alert color="red" title="加载失败">
                {error}
              </Alert>
            ) : filteredExams.length === 0 ? (
              <Paper p="xl" withBorder>
                <Text size="sm" c="dimmed" ta="center">
                  {exams.length === 0
                    ? '暂无可用试卷'
                    : '未找到相关试卷'}
                </Text>
              </Paper>
            ) : (
              filteredExams.map((exam) => {
                const isSelected = selectedIds.has(exam.id);
                return (
                  <Paper
                    key={exam.id}
                    p="md"
                    withBorder
                    style={{
                      cursor: 'pointer',
                      backgroundColor: isSelected ? '#f0f9ff' : 'white',
                      borderColor: isSelected ? '#3b82f6' : '#e9ecef',
                      transition: 'all 0.2s ease',
                    }}
                    onClick={() => handleToggleExam(exam.id)}
                    onMouseEnter={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.backgroundColor = '#f8f9fa';
                        e.currentTarget.style.borderColor = '#dee2e6';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.backgroundColor = 'white';
                        e.currentTarget.style.borderColor = '#e9ecef';
                      }
                    }}
                  >
                    <Group align="flex-start" gap="md" wrap="nowrap">
                      <Checkbox
                        checked={isSelected}
                        onChange={() => handleToggleExam(exam.id)}
                        onClick={(e) => e.stopPropagation()}
                        mt={4}
                      />
                      <Stack gap={4} style={{ flex: 1, minWidth: 0 }}>
                        <Group gap="xs" align="center" wrap="nowrap">
                          <Text fw={600} size="sm" c="gray.9" lineClamp={1}>
                            {exam.title}
                          </Text>
                          {isSelected && (
                            <Badge size="xs" color="blue" variant="light">
                              已选择
                            </Badge>
                          )}
                        </Group>
                        {exam.description && (
                          <Text size="xs" c="dimmed" lineClamp={2}>
                            {exam.description}
                          </Text>
                        )}
                        <Group gap="md" mt={4}>
                          <Text size="xs" c="dimmed">
                            {exam.duration} 分钟
                          </Text>
                          <Text size="xs" c="dimmed">
                            总分: {exam.totalScore}
                          </Text>
                          <Text size="xs" c="dimmed">
                            合格分: {exam.passingScore}
                          </Text>
                        </Group>
                      </Stack>
                    </Group>
                  </Paper>
                );
              })
            )}
          </Stack>
        </ScrollArea>

        {/* 操作按钮 */}
        <Divider />
        <Group justify="flex-end" gap="sm">
          <Button variant="subtle" onClick={handleCancel}>
            取消
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={selectedIds.size === 0}
            leftSection={<CheckCircle size={16} />}
          >
            确认选择 ({selectedIds.size})
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}




