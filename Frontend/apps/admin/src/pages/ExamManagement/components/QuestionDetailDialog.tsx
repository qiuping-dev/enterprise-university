import { Modal, Stack, Text, Badge, Group, Box, ScrollArea, Divider } from '@mantine/core';
import type { Question, QuestionOption, FillBlankOptions } from '../../../api/question';

interface QuestionDetailDialogProps {
  opened: boolean;
  onClose: () => void;
  question: Question | null;
}

export function QuestionDetailDialog({ opened, onClose, question }: QuestionDetailDialogProps) {
  if (!question) return null;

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

  const getDifficultyColor = (difficulty: number) => {
    switch (difficulty) {
      case 0:
        return 'green';
      case 1:
        return 'yellow';
      case 2:
        return 'red';
      default:
        return 'gray';
    }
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

  const getDifficultyName = (difficulty: number) => {
    const difficultyMap: Record<number, string> = {
      0: '简单',
      1: '中等',
      2: '困难',
    };
    return difficultyMap[difficulty] || '未知';
  };

  // 渲染选项
  const renderOptions = () => {
    if (!question.options) return null;

    if (question.type === 0 || question.type === 1 || question.type === 2) {
      // 单选/多选/判断题
      const options = question.options as QuestionOption[];
      if (!Array.isArray(options) || options.length === 0) return null;

      return (
        <Box>
          <Text size="sm" fw={500} mb="md">
            选项：
          </Text>
          <Stack gap="sm">
            {options.map((option, idx) => (
              <Group key={idx} gap="xs" p="sm" style={{ backgroundColor: '#f9fafb', borderRadius: '8px' }}>
                <Box
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    backgroundColor: option.is_answer === 1 ? '#10b981' : 'white',
                    border: `2px solid ${option.is_answer === 1 ? '#10b981' : '#d1d5db'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: option.is_answer === 1 ? 'white' : '#6b7280',
                    flexShrink: 0,
                  }}
                >
                  {String.fromCharCode(65 + idx)}
                </Box>
                <Text size="sm" style={{ flex: 1 }} c={option.is_answer === 1 ? 'green.7' : 'gray.7'}>
                  {option.content}
                </Text>
                {option.is_answer === 1 && (
                  <Badge size="sm" color="green" variant="light">
                    正确答案
                  </Badge>
                )}
              </Group>
            ))}
          </Stack>
        </Box>
      );
    } else if (question.type === 3) {
      // 填空题
      const blanks = (question.options as FillBlankOptions)?.blanks || [];
      if (blanks.length === 0) return null;

      return (
        <Box>
          <Text size="sm" fw={500} mb="md">
            参考答案：
          </Text>
          <Group gap="xs">
            {blanks.map((blank, idx) => (
              <Badge key={idx} color="blue" variant="light" size="lg">
                空{idx + 1}: {blank}
              </Badge>
            ))}
          </Group>
        </Box>
      );
    } else if (question.type === 4) {
      // 简答题
      const hints = Array.isArray(question.options) ? question.options : null;
      if (!hints || hints.length === 0) return null;

      return (
        <Box>
          <Text size="sm" fw={500} mb="md">
            提示信息：
          </Text>
          <Stack gap="xs">
            {hints.map((hint, idx) => {
              const hintText = typeof hint === 'string' ? hint : (typeof hint === 'object' && 'content' in hint ? hint.content : '');
              return (
                <Text key={idx} size="sm" c="gray.7" p="sm" style={{ backgroundColor: '#f9fafb', borderRadius: '8px' }}>
                  • {hintText}
                </Text>
              );
            })}
          </Stack>
        </Box>
      );
    }

    return null;
  };

  // 渲染答案解析
  const renderAnswerExplanation = () => {
    if (!question.answerExplanation) return null;

    return (
      <Box
        style={{
          backgroundColor: '#f0fdf4',
          borderRadius: '8px',
          padding: '16px',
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
    );
  };

  // 渲染标签
  const renderTags = () => {
    if (!question.tags || question.tags.length === 0) return null;

    return (
      <Box>
        <Text size="sm" fw={500} mb="xs">
          标签：
        </Text>
        <Group gap="xs">
          {question.tags.map((tag, idx) => (
            <Badge key={idx} size="sm" variant="dot" color="gray">
              {tag}
            </Badge>
          ))}
        </Group>
      </Box>
    );
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="题目详情"
      size="xl"
      centered
      styles={{
        body: {
          padding: 0,
        },
      }}
    >
      <ScrollArea h={600} p="xl">
        <Stack gap="lg">
          {/* 头部信息 */}
          <Group justify="space-between" align="flex-start">
            <Group gap="xs">
              <Badge color={getTypeColor(question.type)} variant="light" size="lg">
                {getTypeName(question.type)}
              </Badge>
              <Badge color={getDifficultyColor(question.difficulty)} variant="light" size="lg">
                {getDifficultyName(question.difficulty)}
              </Badge>
              <Badge variant="outline" size="lg">
                {question.scoreDefault}分
              </Badge>
            </Group>
          </Group>

          <Divider />

          {/* 题干 */}
          <Box>
            <Text size="sm" fw={500} mb="md" c="gray.7">
              题干：
            </Text>
            <Text size="md" style={{ lineHeight: 1.8 }}>
              {question.stem}
            </Text>
          </Box>

          {/* 选项 */}
          {renderOptions() && (
            <>
              <Divider />
              {renderOptions()}
            </>
          )}

          {/* 答案解析 */}
          {renderAnswerExplanation() && (
            <>
              <Divider />
              {renderAnswerExplanation()}
            </>
          )}

          {/* 标签 */}
          {renderTags() && (
            <>
              <Divider />
              {renderTags()}
            </>
          )}
        </Stack>
      </ScrollArea>
    </Modal>
  );
}


