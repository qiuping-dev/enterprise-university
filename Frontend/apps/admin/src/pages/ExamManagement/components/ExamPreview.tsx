import { useState } from 'react';
import {
  Paper,
  TextInput,
  NumberInput,
  Text,
  Stack,
  ScrollArea,
  Button,
  Badge,
  Group,
  Box,
  Grid,
  SegmentedControl,
  Textarea,
  Switch,
  Divider,
  Collapse,
} from '@mantine/core';
import { FileText, Trash, Clock, Target, Repeat, CreditCard, Info } from '@phosphor-icons/react';
import type { SelectedQuestion } from '../types';

// 题目项组件
interface QuestionItemProps {
  question: SelectedQuestion;
  index: number;
  onRemove: (questionId: number) => void;
  onScoreChange?: (questionId: number, score: number | null) => void;
  getDifficultyColor: (difficulty: string) => { bg: string; color: string };
}

function QuestionItem({ question, index, onRemove, onScoreChange, getDifficultyColor }: QuestionItemProps) {
  const [isHovered, setIsHovered] = useState(false);
  const difficultyColors = getDifficultyColor(question.difficulty);

  return (
    <Paper
      p="md"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        backgroundColor: 'rgba(248, 250, 252, 0.8)',
        border: '1px solid #f1f5f9',
        borderRadius: '16px',
        transition: 'all 0.2s',
      }}
      styles={{
        root: {
          '&:hover': {
            borderColor: '#bfdbfe',
          },
        },
      }}
    >
      <Group justify="space-between" align="flex-start" gap="md" wrap="nowrap">
        <Box flex={1}>
          <Text size="sm" c="gray.7" mb="xs">
            <Text component="span" c="dimmed" mr="xs">
              {index + 1}.
            </Text>
            {question.content}
          </Text>
          <Group gap="xs" align="center">
            <Badge
              size="xs"
              style={{
                backgroundColor: difficultyColors.bg,
                color: difficultyColors.color,
                borderRadius: '8px',
                padding: '4px 8px',
              }}
            >
              {question.difficulty}
            </Badge>
            {onScoreChange ? (
              <Group gap={4} align="center">
                <Text size="xs" c="dimmed">
                  分数：
                </Text>
                <NumberInput
                  value={question.customScore ?? question.score}
                  onChange={(value) => {
                    const numValue = typeof value === 'number' ? value : (typeof value === 'string' ? parseFloat(value) || null : null);
                    // 如果设置为原始分数，则清除 customScore
                    if (numValue === question.score) {
                      onScoreChange(question.id, null);
                    } else {
                      onScoreChange(question.id, numValue);
                    }
                  }}
                  min={0.1}
                  step={0.5}
                  decimalScale={1}
                  size="xs"
                  w={80}
                  styles={{
                    input: {
                      fontSize: '12px',
                      padding: '4px 8px',
                      height: '24px',
                      minHeight: '24px',
                    },
                  }}
                />
                <Text size="xs" c="dimmed">
                  分
                </Text>
                {question.customScore !== undefined && question.customScore !== question.score && (
                  <Text
                    size="xs"
                    c="blue"
                    style={{ cursor: 'pointer' }}
                    onClick={() => onScoreChange(question.id, null)}
                    title="恢复原始分数"
                  >
                    (原始: {question.score}分)
                  </Text>
                )}
              </Group>
            ) : (
              <Text size="xs" c="dimmed">
                {question.customScore || question.score}分
              </Text>
            )}
          </Group>
        </Box>
        <Button
          size="sm"
          variant="light"
          color="red"
          leftSection={<Trash size={16} />}
          onClick={() => onRemove(question.id)}
          style={{
            opacity: isHovered ? 1 : 0,
            transition: 'opacity 0.2s',
          }}
        >
          移除
        </Button>
      </Group>
    </Paper>
  );
}

interface ExamPreviewProps {
  selectedQuestions: SelectedQuestion[];
  examTitle: string;
  examDuration: number | '';
  passingScore: number | '';
  totalScore: number;
  onTitleChange: (title: string) => void;
  onExamDurationChange: (duration: number | '') => void;
  onPassingScoreChange: (score: number | '') => void;
  onRemoveQuestion: (questionId: number) => void;
  onQuestionScoreChange?: (questionId: number, score: number | null) => void;
  onGenerateExam: () => void;
  savingDraft?: boolean;
  publishing?: boolean;
  examId?: number | null;
  examStatus?: 0 | 1 | 2 | 3 | null;
  onPublishExam?: () => void;
  // 第二阶段新增字段
  examModeType?: 0 | 1 | 2;
  onExamModeTypeChange?: (mode: 0 | 1 | 2) => void;
  description?: string;
  onDescriptionChange?: (description: string) => void;
  allowRetake?: boolean;
  onAllowRetakeChange?: (allow: boolean) => void;
  maxRetakes?: number;
  onMaxRetakesChange?: (max: number) => void;
  isPaid?: boolean;
  onIsPaidChange?: (paid: boolean) => void;
  feeAmount?: number | null;
  onFeeAmountChange?: (amount: number | null) => void;
  validDays?: number;
  onValidDaysChange?: (days: number) => void;
}

export function ExamPreview({
  selectedQuestions,
  examTitle,
  examDuration,
  passingScore,
  totalScore,
  onTitleChange,
  onExamDurationChange,
  onPassingScoreChange,
  onRemoveQuestion,
  onQuestionScoreChange,
  onGenerateExam,
  savingDraft = false,
  publishing = false,
  examId = null,
  examStatus = null,
  onPublishExam,
  // 第二阶段新增字段
  examModeType = 0,
  onExamModeTypeChange,
  description = '',
  onDescriptionChange,
  allowRetake = false,
  onAllowRetakeChange,
  maxRetakes = -1,
  onMaxRetakesChange,
  isPaid = false,
  onIsPaidChange,
  feeAmount = null,
  onFeeAmountChange,
  validDays = 7,
  onValidDaysChange,
}: ExamPreviewProps) {
  const getTotalScore = () => {
    return selectedQuestions.reduce((sum, q) => sum + (q.customScore || q.score), 0);
  };

  const getQuestionsByType = (type: string) => {
    return selectedQuestions.filter((q) => q.type === type);
  };

  const groupedQuestions = selectedQuestions.reduce(
    (acc, question) => {
      if (!acc[question.type]) {
        acc[question.type] = [];
      }
      acc[question.type].push(question);
      return acc;
    },
    {} as Record<string, SelectedQuestion[]>
  );

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case '简单':
        return { bg: '#f0fdf4', color: '#16a34a' };
      case '中等':
        return { bg: '#fefce8', color: '#ca8a04' };
      case '困难':
        return { bg: '#fef2f2', color: '#dc2626' };
      default:
        return { bg: '#f1f5f9', color: '#64748b' };
    }
  };

  if (selectedQuestions.length === 0) {
    return (
      <div className="h-full flex flex-col overflow-hidden bg-white/90 backdrop-blur-xl rounded-3xl shadow-lg shadow-blue-100/50 border border-white/50">
        <div className="px-6 py-4 border-b border-gray-100 shrink-0">
          <TextInput
            placeholder="请输入试卷标题，例如：2024年高等数学期末考试"
            value={examTitle}
            onChange={(e) => onTitleChange(e.target.value)}
            variant="unstyled"
            styles={{
              input: {
                color: '#1e293b',
                fontSize: '16px',
                '&::placeholder': {
                  color: '#94a3b8',
                },
              },
            }}
          />
        </div>
        <ScrollArea className="flex-1 min-h-0" p="md">
          <Stack gap="md">
            {/* 考试设置 */}
            <Paper
              p="lg"
              style={{
                backgroundColor: '#f8fafc',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
              }}
            >
              <Stack gap="md">
                <Text fw={500} c="gray.7" size="sm">
                  考试设置
                </Text>
                <Grid>
                  <Grid.Col span={6}>
                    <Stack gap="xs">
                      <Group gap="xs">
                        <Clock size={18} color="#3b82f6" />
                        <Text size="sm" fw={500} c="gray.7">
                          考试时长 <Text component="span" c="red">*</Text>
                        </Text>
                      </Group>
                      <NumberInput
                        placeholder="请输入考试时长（分钟）"
                        value={examDuration}
                        onChange={(value) => onExamDurationChange(typeof value === 'number' ? value : (typeof value === 'string' ? parseFloat(value) || '' : ''))}
                        min={1}
                        max={10080}
                        required
                        leftSection={<Clock size={16} />}
                        styles={{
                          input: {
                            backgroundColor: 'white',
                            border: '1px solid #cbd5e1',
                            borderRadius: '12px',
                            fontSize: '14px',
                            '&:focus': {
                              borderColor: '#3b82f6',
                            },
                          },
                        }}
                      />
                    </Stack>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Stack gap="xs">
                      <Group gap="xs">
                        <Target size={18} color="#3b82f6" />
                        <Text size="sm" fw={500} c="gray.7">
                          合格分数 <Text component="span" c="red">*</Text>
                        </Text>
                      </Group>
                      <NumberInput
                        placeholder="请输入合格分数"
                        value={passingScore}
                        onChange={(value) => onPassingScoreChange(typeof value === 'number' ? value : (typeof value === 'string' ? parseFloat(value) || '' : ''))}
                        min={1}
                        required
                        leftSection={<Target size={16} />}
                        styles={{
                          input: {
                            backgroundColor: 'white',
                            border: '1px solid #cbd5e1',
                            borderRadius: '12px',
                            fontSize: '14px',
                            '&:focus': {
                              borderColor: '#3b82f6',
                            },
                          },
                        }}
                      />
                    </Stack>
                  </Grid.Col>
                </Grid>

                {/* 考试模式选择 */}
                {onExamModeTypeChange && (
                  <>
                    <Divider my="sm" />
                    <Stack gap="xs">
                      <Text size="sm" fw={500} c="gray.7">
                        考试模式
                      </Text>
                      <SegmentedControl
                        value={examModeType.toString()}
                        onChange={(value) => onExamModeTypeChange(parseInt(value) as 0 | 1 | 2)}
                        data={[
                          { label: '固定题', value: '0' },
                          { label: '随机题目', value: '1' },
                          { label: '随机选项', value: '2' },
                        ]}
                        fullWidth
                        radius="md"
                        styles={{
                          root: {
                            backgroundColor: 'white',
                          },
                          indicator: {
                            background: 'linear-gradient(to right, #3b82f6, #2563eb)',
                          },
                        }}
                      />
                      <Text size="xs" c="dimmed">
                        {examModeType === 0
                          ? '固定题：每次考试题目相同'
                          : examModeType === 1
                          ? '随机题目：每次考试从题库中随机抽取题目'
                          : '随机选项：题目固定，但选项顺序随机打乱'}
                      </Text>
                    </Stack>
                  </>
                )}

                {/* 考试说明 */}
                {onDescriptionChange && (
                  <>
                    <Divider my="sm" />
                    <Stack gap="xs">
                      <Group gap="xs">
                        <Info size={18} color="#3b82f6" />
                        <Text size="sm" fw={500} c="gray.7">
                          考试说明
                        </Text>
                      </Group>
                      <Textarea
                        placeholder="请输入考试说明（可选）"
                        value={description}
                        onChange={(e) => onDescriptionChange(e.target.value)}
                        minRows={3}
                        maxRows={6}
                        styles={{
                          input: {
                            backgroundColor: 'white',
                            border: '1px solid #cbd5e1',
                            borderRadius: '12px',
                            fontSize: '14px',
                            '&:focus': {
                              borderColor: '#3b82f6',
                            },
                          },
                        }}
                      />
                    </Stack>
                  </>
                )}
              </Stack>
            </Paper>

            {/* 重考设置 */}
            {onAllowRetakeChange && (
              <Paper
                p="lg"
                style={{
                  backgroundColor: '#f8fafc',
                  borderRadius: '16px',
                  border: '1px solid #e2e8f0',
                }}
              >
                <Stack gap="md">
                  <Group justify="space-between">
                    <Group gap="xs">
                      <Repeat size={18} color="#3b82f6" />
                      <Text fw={500} c="gray.7" size="sm">
                        重考设置
                      </Text>
                    </Group>
                    <Switch
                      checked={allowRetake}
                      onChange={(e) => onAllowRetakeChange(e.currentTarget.checked)}
                      label={allowRetake ? '不允许重考' : '允许重考'}
                    />
                  </Group>
                  {allowRetake && (
                    <Stack gap="xs">
                      <Text size="sm" c="gray.7">
                        最大重考次数
                      </Text>
                      <NumberInput
                        placeholder="请输入最大重考次数（-1表示无限次）"
                        value={maxRetakes}
                        onChange={(value) => onMaxRetakesChange?.(typeof value === 'number' ? value : (typeof value === 'string' ? parseInt(value) || -1 : -1))}
                        min={-1}
                        leftSection={<Repeat size={16} />}
                        styles={{
                          input: {
                            backgroundColor: 'white',
                            border: '1px solid #cbd5e1',
                            borderRadius: '12px',
                            fontSize: '14px',
                            '&:focus': {
                              borderColor: '#3b82f6',
                            },
                          },
                        }}
                      />
                      <Text size="xs" c="dimmed">
                        {maxRetakes === -1 ? '无限次重考' : `最多可重考 ${maxRetakes} 次`}
                      </Text>
                    </Stack>
                  )}
                </Stack>
              </Paper>
            )}

            {/* 付费设置 */}
            {onIsPaidChange && (
              <Paper
                p="lg"
                style={{
                  backgroundColor: '#f8fafc',
                  borderRadius: '16px',
                  border: '1px solid #e2e8f0',
                }}
              >
                <Stack gap="md">
                  <Group justify="space-between">
                    <Group gap="xs">
                      <CreditCard size={18} color="#3b82f6" />
                      <Text fw={500} c="gray.7" size="sm">
                        付费设置
                      </Text>
                    </Group>
                    <Switch
                      checked={isPaid}
                      onChange={(e) => onIsPaidChange(e.currentTarget.checked)}
                      label={isPaid ? '免费考试' : '付费考试'}
                    />
                  </Group>
                  {isPaid && (
                    <Grid>
                      <Grid.Col span={6}>
                        <Stack gap="xs">
                          <Text size="sm" c="gray.7">
                            费用金额 <Text component="span" c="red">*</Text>
                          </Text>
                          <NumberInput
                            placeholder="请输入费用金额"
                            value={feeAmount ?? ''}
                            onChange={(value) => onFeeAmountChange?.(typeof value === 'number' ? value : (typeof value === 'string' ? parseFloat(value) || null : null))}
                            min={0.01}
                            decimalScale={2}
                            leftSection={<CreditCard size={16} />}
                            styles={{
                              input: {
                                backgroundColor: 'white',
                                border: '1px solid #cbd5e1',
                                borderRadius: '12px',
                                fontSize: '14px',
                                '&:focus': {
                                  borderColor: '#3b82f6',
                                },
                              },
                            }}
                          />
                        </Stack>
                      </Grid.Col>
                      <Grid.Col span={6}>
                        <Stack gap="xs">
                          <Text size="sm" c="gray.7">
                            有效天数
                          </Text>
                          <NumberInput
                            placeholder="请输入有效天数"
                            value={validDays}
                            onChange={(value) => onValidDaysChange?.(typeof value === 'number' ? value : (typeof value === 'string' ? parseInt(value) || 7 : 7))}
                            min={1}
                            max={365}
                            leftSection={<Clock size={16} />}
                            styles={{
                              input: {
                                backgroundColor: 'white',
                                border: '1px solid #cbd5e1',
                                borderRadius: '12px',
                                fontSize: '14px',
                                '&:focus': {
                                  borderColor: '#3b82f6',
                                },
                              },
                            }}
                          />
                          <Text size="xs" c="dimmed">
                            付费后 {validDays} 天内有效
                          </Text>
                        </Stack>
                      </Grid.Col>
                    </Grid>
                  )}
                </Stack>
              </Paper>
            )}

            <div className="flex-1 flex items-center justify-center">
              <Stack align="center" gap="md">
                <FileText size={96} weight="duotone" style={{ opacity: 0.3 }} />
                <Text c="dimmed">暂无试题，请先选择题目</Text>
              </Stack>
            </div>
          </Stack>
        </ScrollArea>
      </div>
    );
  }

  const [settingsExpanded, setSettingsExpanded] = useState(false);

  return (
    <div className="h-full flex flex-col overflow-hidden bg-white/90 backdrop-blur-xl rounded-3xl shadow-lg shadow-blue-100/50 border border-white/50">
      {/* 顶部标题和统计信息 */}
      <div className="px-4 py-3 border-b border-gray-100 shrink-0">
        <div className="flex items-center justify-between gap-4">
          <TextInput
            placeholder="请输入试卷标题"
            value={examTitle}
            onChange={(e) => onTitleChange(e.target.value)}
            variant="unstyled"
            styles={{
              input: {
                color: '#1e293b',
                fontSize: '16px',
                fontWeight: 500,
                '&::placeholder': {
                  color: '#94a3b8',
                },
              },
            }}
            style={{ flex: 1 }}
          />
          <Group gap="md" style={{ flexShrink: 0 }}>
            <Group gap={4}>
              <Text size="xs" c="dimmed">题目:</Text>
              <Text size="sm" fw={600} c="blue.6">{selectedQuestions.length}</Text>
            </Group>
            <Group gap={4}>
              <Text size="xs" c="dimmed">总分:</Text>
              <Text size="sm" fw={600} c="blue.6">{getTotalScore()}</Text>
            </Group>
            <Group gap={4}>
              <Text size="xs" c="dimmed">类型:</Text>
              <Text size="sm" fw={600} c="blue.6">{Object.keys(groupedQuestions).length}</Text>
            </Group>
          </Group>
        </div>
      </div>

      <ScrollArea className="flex-1 min-h-0" p="md">
        <Stack gap="md">
          {/* 考试设置 - 折叠面板 */}
          <Paper
            p="md"
            style={{
              backgroundColor: '#f8fafc',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
            }}
          >
            <Group justify="space-between" mb={settingsExpanded ? 'md' : 0}>
              <Group gap="xs">
                <Box
                  w={3}
                  h={16}
                  style={{
                    background: 'linear-gradient(to bottom, #3b82f6, #2563eb)',
                    borderRadius: '2px',
                  }}
                />
                <Text size="sm" fw={500} c="gray.7">
                  考试设置
                </Text>
              </Group>
              <Button
                variant="subtle"
                size="xs"
                onClick={() => setSettingsExpanded(!settingsExpanded)}
                styles={{
                  root: {
                    padding: '4px 12px',
                    height: 'auto',
                    fontSize: '12px',
                  },
                }}
              >
                {settingsExpanded ? '收起 ▲' : '展开 ▼'}
              </Button>
            </Group>
            <Collapse in={settingsExpanded}>
              <Stack gap="md">
                <Grid>
                  <Grid.Col span={6}>
                    <Group gap="xs" align="center">
                      <Clock size={16} color="#3b82f6" />
                      <Text size="xs" c="gray.7" style={{ whiteSpace: 'nowrap', minWidth: '60px' }}>考试时长:</Text>
                      <NumberInput
                        placeholder="分钟"
                        value={examDuration}
                        onChange={(value) => onExamDurationChange(typeof value === 'number' ? value : (typeof value === 'string' ? parseFloat(value) || '' : ''))}
                        min={1}
                        max={10080}
                        required
                        size="sm"
                        style={{ flex: 1 }}
                        styles={{
                          input: {
                            fontSize: '13px',
                            height: '32px',
                            minHeight: '32px',
                          },
                        }}
                      />
                    </Group>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Group gap="xs" align="center">
                      <Target size={16} color="#3b82f6" />
                      <Text size="xs" c="gray.7" style={{ whiteSpace: 'nowrap', minWidth: '60px' }}>合格分数:</Text>
                      <NumberInput
                        placeholder="分"
                        value={passingScore}
                        onChange={(value) => onPassingScoreChange(typeof value === 'number' ? value : (typeof value === 'string' ? parseFloat(value) || '' : ''))}
                        min={1}
                        max={totalScore > 0 ? totalScore : undefined}
                        required
                        size="sm"
                        style={{ flex: 1 }}
                        styles={{
                          input: {
                            fontSize: '13px',
                            height: '32px',
                            minHeight: '32px',
                          },
                        }}
                      />
                    </Group>
                  </Grid.Col>
                </Grid>

                {onExamModeTypeChange && (
                  <Group gap="xs" align="center">
                    <Text size="xs" c="gray.7" style={{ whiteSpace: 'nowrap', minWidth: '60px' }}>考试模式:</Text>
                    <SegmentedControl
                      value={examModeType.toString()}
                      onChange={(value) => onExamModeTypeChange(parseInt(value) as 0 | 1 | 2)}
                      data={[
                        { label: '固定题', value: '0' },
                        { label: '随机题目', value: '1' },
                        { label: '随机选项', value: '2' },
                      ]}
                      size="xs"
                      style={{ flex: 1 }}
                    />
                  </Group>
                )}

                {onDescriptionChange && (
                  <Group gap="xs" align="flex-start">
                    <Info size={16} color="#3b82f6" style={{ marginTop: '4px' }} />
                    <Stack gap={4} style={{ flex: 1 }}>
                      <Text size="xs" c="gray.7">考试说明:</Text>
                      <Textarea
                        placeholder="请输入考试说明（可选）"
                        value={description}
                        onChange={(e) => onDescriptionChange(e.target.value)}
                        minRows={2}
                        maxRows={3}
                        size="sm"
                        styles={{
                          input: {
                            fontSize: '13px',
                          },
                        }}
                      />
                    </Stack>
                  </Group>
                )}

                {/* 重考和付费设置 - 紧凑布局 */}
                <Grid>
                  {onAllowRetakeChange && (
                    <Grid.Col span={6}>
                      <Group justify="space-between" align="center" mb={allowRetake ? 'xs' : 0}>
                        <Group gap={4}>
                          <Repeat size={14} color="#3b82f6" />
                          <Text size="xs" c="gray.7">允许重考</Text>
                        </Group>
                        <Switch
                          checked={allowRetake}
                          onChange={(e) => onAllowRetakeChange(e.currentTarget.checked)}
                          size="sm"
                        />
                      </Group>
                      {allowRetake && (
                        <Group gap="xs" align="center">
                          <Text size="xs" c="gray.6" style={{ whiteSpace: 'nowrap' }}>最大重考次数:</Text>
                          <NumberInput
                            placeholder="-1表示无限"
                            value={maxRetakes}
                            onChange={(value) => onMaxRetakesChange?.(typeof value === 'number' ? value : (typeof value === 'string' ? parseInt(value) || -1 : -1))}
                            min={-1}
                            size="xs"
                            w={120}
                            styles={{
                              input: {
                                fontSize: '12px',
                                height: '28px',
                                minHeight: '28px',
                              },
                            }}
                          />
                        </Group>
                      )}
                    </Grid.Col>
                  )}
                  {onIsPaidChange && (
                    <Grid.Col span={6}>
                      <Group justify="space-between" align="center" mb={isPaid ? 'xs' : 0}>
                        <Group gap={4}>
                          <CreditCard size={14} color="#3b82f6" />
                          <Text size="xs" c="gray.7">付费考试</Text>
                        </Group>
                        <Switch
                          checked={isPaid}
                          onChange={(e) => onIsPaidChange(e.currentTarget.checked)}
                          size="sm"
                        />
                      </Group>
                      {isPaid && (
                        <Group gap="xs" align="center" wrap="nowrap">
                          <Group gap={4} align="center">
                            <Text size="xs" c="gray.6" style={{ whiteSpace: 'nowrap' }}>费用金额:</Text>
                            <NumberInput
                              placeholder="元"
                              value={feeAmount ?? ''}
                              onChange={(value) => onFeeAmountChange?.(typeof value === 'number' ? value : (typeof value === 'string' ? parseFloat(value) || null : null))}
                              min={0.01}
                              decimalScale={2}
                              size="xs"
                              w={100}
                              styles={{
                                input: {
                                  fontSize: '12px',
                                  height: '28px',
                                  minHeight: '28px',
                                },
                              }}
                            />
                          </Group>
                          <Group gap={4} align="center">
                            <Text size="xs" c="gray.6" style={{ whiteSpace: 'nowrap' }}>有效天数:</Text>
                            <NumberInput
                              placeholder="天"
                              value={validDays}
                              onChange={(value) => onValidDaysChange?.(typeof value === 'number' ? value : (typeof value === 'string' ? parseInt(value) || 7 : 7))}
                              min={1}
                              max={365}
                              size="xs"
                              w={80}
                              styles={{
                                input: {
                                  fontSize: '12px',
                                  height: '28px',
                                  minHeight: '28px',
                                },
                              }}
                            />
                          </Group>
                        </Group>
                      )}
                    </Grid.Col>
                  )}
                </Grid>
              </Stack>
            </Collapse>
          </Paper>


          {/* 按题型分组显示 */}
          {['选择题', '填空题', '判断题', '问答题'].map((type) => {
            const typeQuestions = getQuestionsByType(type);
            if (typeQuestions.length === 0) return null;

            return (
              <Stack key={type} gap="sm">
                <Group justify="space-between">
                  <Group gap="xs">
                    <Box
                      w={4}
                      h={24}
                      style={{
                        background: 'linear-gradient(to bottom, #3b82f6, #2563eb)',
                        borderRadius: '9999px',
                      }}
                    />
                    <Text fw={500} c="gray.7">
                      {type}
                    </Text>
                  </Group>
                  <Text size="sm" c="dimmed">
                    {typeQuestions.length}道 ·{' '}
                    {typeQuestions.reduce((sum, q) => sum + (q.customScore || q.score), 0)}分
                  </Text>
                </Group>
                <Stack gap="sm">
                  {typeQuestions.map((question, index) => (
                    <QuestionItem
                      key={question.id}
                      question={question}
                      index={index}
                      onRemove={onRemoveQuestion}
                      onScoreChange={onQuestionScoreChange}
                      getDifficultyColor={getDifficultyColor}
                    />
                  ))}
                </Stack>
              </Stack>
            );
          })}

          {/* 操作按钮 - 固定在底部 */}
          <Box pt="md" style={{ position: 'sticky', bottom: 0, backgroundColor: 'white', zIndex: 10, marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid #e2e8f0' }}>
            <Group gap="md">
              <Button
                flex={1}
                size="md"
                onClick={onGenerateExam}
                loading={savingDraft}
                disabled={savingDraft || publishing}
                variant="light"
                style={{
                  borderRadius: '12px',
                }}
              >
                {examId ? '保存草稿' : '保存为草稿'}
              </Button>
              <Button
                flex={1}
                size="md"
                onClick={onPublishExam || (() => {})}
                loading={publishing}
                disabled={publishing || savingDraft || !onPublishExam}
                color="green"
                style={{
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgba(34, 197, 94, 0.2)',
                }}
              >
                发布试卷
              </Button>
            </Group>
            {examStatus !== null && (
              <Text size="xs" c="dimmed" mt="xs" ta="center">
                状态：{examStatus === 0 ? '草稿' : examStatus === 1 ? '已发布' : examStatus === 2 ? '已下架' : '已过期'}
              </Text>
            )}
          </Box>
        </Stack>
      </ScrollArea>
    </div>
  );
}

