import { useState, useMemo } from 'react';
import {
  Paper,
  Text,
  Stack,
  ScrollArea,
  Button,
  Badge,
  Group,
  Box,
  TextInput,
  Select,
  ActionIcon,
  NumberInput,
  SegmentedControl,
  Card,
} from '@mantine/core';
import { CheckCircle, MagnifyingGlass, X, Shuffle } from '@phosphor-icons/react';
import type { Question, SelectedQuestion } from '../types';

interface QuestionListProps {
  questions: Question[];
  selectedQuestions: SelectedQuestion[];
  courseName: string;
  chapterName: string;
  selectionMode: 'fixed' | 'random';
  randomCounts: Record<string, number>;
  onAddQuestion: (question: Question) => void;
  onRemoveQuestion: (questionId: number) => void;
  onSelectionModeChange: (mode: 'fixed' | 'random') => void;
  onRandomCountsChange: (counts: Record<string, number>) => void;
  onRandomSelect: () => void;
}

export function QuestionList({
  questions,
  selectedQuestions,
  courseName,
  chapterName,
  selectionMode,
  randomCounts,
  onAddQuestion,
  onRemoveQuestion,
  onSelectionModeChange,
  onRandomCountsChange,
  onRandomSelect,
}: QuestionListProps) {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedType, setSelectedType] = useState<string>('');

  const getTotalScore = () => {
    return selectedQuestions.reduce((sum, q) => sum + (q.customScore || q.score), 0);
  };

  // 获取所有题型选项
  const typeOptions = useMemo(() => {
    const types = Array.from(new Set(questions.map((q) => q.type)));
    return [
      { value: '', label: '全部题型' },
      ...types.map((type) => ({ value: type, label: type })),
    ];
  }, [questions]);

  // 筛选题目：按关键字和题型
  const filteredQuestions = useMemo(() => {
    let filtered = questions;

    // 按关键字筛选
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.trim().toLowerCase();
      filtered = filtered.filter((q) =>
        q.content.toLowerCase().includes(keyword)
      );
    }

    // 按题型筛选
    if (selectedType && selectedType !== '') {
      filtered = filtered.filter((q) => q.type === selectedType);
    }

    return filtered;
  }, [questions, searchKeyword, selectedType]);

  // 按题型分组
  const groupedQuestions = useMemo(() => {
    return filteredQuestions.reduce(
      (acc, question) => {
        if (!acc[question.type]) {
          acc[question.type] = [];
        }
        acc[question.type].push(question);
        return acc;
      },
      {} as Record<string, Question[]>
    );
  }, [filteredQuestions]);

  // 获取所有题型（用于随机模式的数量设置）
  const allQuestionTypes = useMemo(() => {
    return Array.from(new Set(questions.map((q) => q.type)));
  }, [questions]);

  // 按题型分组所有题目（用于随机模式的数量显示）
  const allQuestionsByType = useMemo(() => {
    return questions.reduce(
      (acc, question) => {
        if (!acc[question.type]) {
          acc[question.type] = [];
        }
        acc[question.type].push(question);
        return acc;
      },
      {} as Record<string, Question[]>
    );
  }, [questions]);

  // 更新随机模式下的题型数量
  const handleRandomCountChange = (type: string, value: number | string) => {
    const numValue = typeof value === 'string' ? parseInt(value) || 0 : value;
    onRandomCountsChange({
      ...randomCounts,
      [type]: Math.max(0, numValue),
    });
  };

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

  return (
    <div className="h-full flex flex-col overflow-hidden bg-white/90 backdrop-blur-xl rounded-3xl shadow-lg shadow-blue-100/50 border border-white/50">
      <div className="px-6 py-4 border-b border-gray-100 flex-shrink-0">
        <Group gap="xs" mb="xs" wrap="nowrap">
          <Text fw={600} c="gray.8">
            {courseName}
          </Text>
          <Text c="dimmed" size="sm">
            /
          </Text>
          <Text c="gray.6" size="sm">
            {chapterName}
          </Text>
        </Group>
        <Text size="sm" c="dimmed" mb="md">
          已选 {selectedQuestions.length} 道题，总分 {getTotalScore()} 分
        </Text>

        {/* 选择模式切换 */}
        <Box mb="md">
          <Group gap="xs" mb="xs">
            <Text size="sm" fw={500} c="gray.7">
              选择模式：
            </Text>
          </Group>
          <SegmentedControl
            value={selectionMode}
            onChange={(value) => onSelectionModeChange(value as 'fixed' | 'random')}
            data={[
              { value: 'fixed', label: '固定模式（手动添加）' },
              { value: 'random', label: '随机模式（按数量抽取）' },
            ]}
            fullWidth
            radius="xl"
            styles={{
              root: {
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
              },
              indicator: {
                background: 'linear-gradient(to right, #3b82f6, #2563eb)',
                borderRadius: '12px',
                boxShadow: '0 2px 4px -1px rgba(0, 0, 0, 0.1)',
              },
              label: {
                padding: '8px 16px',
                fontSize: '13px',
              },
            }}
          />
        </Box>

        {/* 随机模式下的题型数量设置 */}
        {selectionMode === 'random' && (
          <Card
            p="md"
            mb="md"
            style={{
              backgroundColor: '#f0f9ff',
              border: '1px solid #bae6fd',
              borderRadius: '12px',
            }}
          >
            <Group gap="xs" mb="sm">
              <Shuffle size={18} color="#3b82f6" />
              <Text fw={500} size="sm" c="gray.8">
                设置各题型数量
              </Text>
            </Group>
            <Group gap="md" wrap="wrap">
              {allQuestionTypes.map((type) => {
                const availableCount = allQuestionsByType[type]?.length || 0;
                const currentCount = randomCounts[type] || 0;
                return (
                  <Group key={type} gap="xs" wrap="nowrap">
                    <Text size="sm" c="gray.7" style={{ minWidth: 60 }}>
                      {type}:
                    </Text>
                    <NumberInput
                      value={currentCount}
                      onChange={(value) => handleRandomCountChange(type, value)}
                      min={0}
                      max={availableCount}
                      placeholder="0"
                      style={{ width: 100 }}
                      styles={{
                        input: {
                          backgroundColor: 'white',
                          border: '1px solid #cbd5e1',
                          borderRadius: '8px',
                          fontSize: '14px',
                          '&:focus': {
                            borderColor: '#3b82f6',
                          },
                        },
                      }}
                    />
                    <Text size="xs" c="dimmed">
                      / {availableCount}道
                    </Text>
                  </Group>
                );
              })}
            </Group>
            <Button
              leftSection={<Shuffle size={16} />}
              onClick={onRandomSelect}
              mt="sm"
              size="sm"
              style={{
                background: 'linear-gradient(to right, #3b82f6, #2563eb)',
                borderRadius: '8px',
              }}
            >
              随机抽取题目
            </Button>
          </Card>
        )}

        {/* 搜索和筛选栏 */}
        <Group gap="sm" wrap="nowrap">
          <TextInput
            placeholder="搜索题目内容..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            leftSection={<MagnifyingGlass size={16} />}
            rightSection={
              searchKeyword ? (
                <ActionIcon
                  variant="subtle"
                  size="sm"
                  onClick={() => setSearchKeyword('')}
                >
                  <X size={16} />
                </ActionIcon>
              ) : null
            }
            style={{ flex: 1 }}
            styles={{
              input: {
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                fontSize: '14px',
                '&:focus': {
                  backgroundColor: 'white',
                  borderColor: '#93c5fd',
                },
              },
            }}
          />
          <Select
            placeholder="选择题型"
            value={selectedType}
            onChange={(value) => setSelectedType(value || '')}
            data={typeOptions}
            clearable
            style={{ width: 150 }}
            styles={{
              input: {
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                fontSize: '14px',
                '&:focus': {
                  backgroundColor: 'white',
                  borderColor: '#93c5fd',
                },
              },
            }}
          />
        </Group>
        {filteredQuestions.length !== questions.length && (
          <Text size="xs" c="dimmed" mt="xs">
            已筛选出 {filteredQuestions.length} 道题目（共 {questions.length} 道）
          </Text>
        )}
      </div>

      <ScrollArea className="flex-1 min-h-0" p="md">
        {Object.keys(groupedQuestions).length === 0 ? (
          <Stack align="center" gap="md" py="xl">
            <Text size="sm" c="dimmed">
              {searchKeyword || selectedType
                ? '未找到符合条件的题目'
                : '暂无题目'}
            </Text>
          </Stack>
        ) : (
          <Stack gap="xl">
            {Object.entries(groupedQuestions).map(([type, typeQuestions]) => (
            <Stack key={type} gap="sm">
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
                <Text size="sm" c="dimmed">
                  ({typeQuestions.length}道)
                </Text>
              </Group>
              <Stack gap="sm">
                {typeQuestions.map((question) => {
                  const isSelected = selectedQuestions.find((q) => q.id === question.id);
                  const difficultyColors = getDifficultyColor(question.difficulty);

                  return (
                    <Paper
                      key={question.id}
                      p="md"
                      style={{
                        backgroundColor: isSelected ? '#eff6ff' : 'rgba(248, 250, 252, 0.5)',
                        border: `1px solid ${isSelected ? '#bfdbfe' : '#f1f5f9'}`,
                        borderRadius: '16px',
                        transition: 'all 0.2s',
                        '&:hover': {
                          borderColor: '#bfdbfe',
                          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
                        },
                      }}
                    >
                      <Group justify="space-between" align="flex-start" gap="md" wrap="nowrap">
                        <Box flex={1}>
                          <Text size="sm" c="gray.7" mb="xs">
                            {question.content}
                          </Text>
                          <Group gap="xs">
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
                            <Text size="xs" c="dimmed">
                              {question.score}分
                            </Text>
                          </Group>
                        </Box>
                        {selectionMode === 'fixed' && (
                          <Button
                            size="sm"
                            variant={isSelected ? 'light' : 'filled'}
                            color={isSelected ? 'gray' : 'blue'}
                            leftSection={isSelected ? <CheckCircle size={16} /> : null}
                            onClick={() =>
                              isSelected
                                ? onRemoveQuestion(question.id)
                                : onAddQuestion(question)
                            }
                            style={{
                              whiteSpace: 'nowrap',
                              borderRadius: '12px',
                              ...(isSelected
                                ? {
                                    backgroundColor: '#e5e7eb',
                                    color: '#4b5563',
                                    '&:hover': {
                                      backgroundColor: '#d1d5db',
                                    },
                                  }
                                : {
                                    background: 'linear-gradient(to right, #3b82f6, #2563eb)',
                                    '&:hover': {
                                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                                      transform: 'scale(1.05)',
                                    },
                                  }),
                            }}
                          >
                            {isSelected ? '已添加' : '添加'}
                          </Button>
                        )}
                        {selectionMode === 'random' && (
                          <>
                            {isSelected ? (
                              <Button
                                size="sm"
                                variant="light"
                                color="red"
                                onClick={() => onRemoveQuestion(question.id)}
                                style={{
                                  whiteSpace: 'nowrap',
                                  borderRadius: '12px',
                                }}
                              >
                                移除
                              </Button>
                            ) : (
                              <Badge
                                color="gray"
                                variant="light"
                                size="lg"
                                style={{
                                  borderRadius: '8px',
                                  padding: '6px 12px',
                                }}
                              >
                                未选中
                              </Badge>
                            )}
                          </>
                        )}
                      </Group>
                    </Paper>
                  );
                })}
              </Stack>
            </Stack>
          ))}
          </Stack>
        )}
      </ScrollArea>
    </div>
  );
}

