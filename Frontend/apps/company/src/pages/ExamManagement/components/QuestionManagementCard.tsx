import { Box, Badge, Stack, Text, Group, ActionIcon, Tooltip } from '@mantine/core';
import { Pencil, Trash } from '@phosphor-icons/react';
import type { Question, QuestionOption, FillBlankOptions } from '../../../api/question';

interface QuestionManagementCardProps {
  question: Question;
  onEdit: () => void;
  onDelete: () => void;
}

export function QuestionManagementCard({ question, onEdit, onDelete }: QuestionManagementCardProps) {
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
        <Box
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            marginTop: '12px',
            backgroundColor: '#f9fafb',
            borderRadius: '8px',
            padding: '12px',
          }}
        >
          {options.map((option, idx) => (
            <Group key={idx} gap="xs">
              <Box
                style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  backgroundColor: option.is_answer === 1 ? '#10b981' : 'white',
                  border: `1px solid ${option.is_answer === 1 ? '#10b981' : '#d1d5db'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: 500,
                  color: option.is_answer === 1 ? 'white' : '#6b7280',
                }}
              >
                {String.fromCharCode(65 + idx)}
              </Box>
              <Text size="sm" c={option.is_answer === 1 ? 'green.7' : 'gray.7'}>
                {option.content}
              </Text>
              {option.is_answer === 1 && (
                <Badge size="xs" color="green" variant="light">
                  正确答案
                </Badge>
              )}
            </Group>
          ))}
        </Box>
      );
    } else if (question.type === 3) {
      // 填空题
      const blanks = (question.options as FillBlankOptions)?.blanks || [];
      if (blanks.length === 0) return null;

      return (
        <Box
          style={{
            marginTop: '12px',
            backgroundColor: '#f9fafb',
            borderRadius: '8px',
            padding: '12px',
          }}
        >
          <Text size="sm" fw={500} mb="xs">
            参考答案：
          </Text>
          <Group gap="xs">
            {blanks.map((blank, idx) => (
              <Badge key={idx} color="blue" variant="light">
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
        <Box
          style={{
            marginTop: '12px',
            backgroundColor: '#f9fafb',
            borderRadius: '8px',
            padding: '12px',
          }}
        >
          <Text size="sm" fw={500} mb="xs">
            提示信息：
          </Text>
          <Stack gap="xs">
            {hints.map((hint, idx) => {
              const hintText = typeof hint === 'string' ? hint : (typeof hint === 'object' && 'content' in hint ? hint.content : '');
              return (
                <Text key={idx} size="sm" c="gray.7">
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
          marginTop: '12px',
          backgroundColor: '#f0fdf4',
          borderRadius: '8px',
          padding: '12px',
          border: '1px solid #bbf7d0',
        }}
      >
        <Text size="sm" fw={500} mb="xs" c="green.7">
          答案解析：
        </Text>
        <Text size="sm" c="gray.7">
          {question.answerExplanation}
        </Text>
      </Box>
    );
  };

  // 渲染标签
  const renderTags = () => {
    if (!question.tags || question.tags.length === 0) return null;

    return (
      <Group gap="xs" mt="xs">
        {question.tags.map((tag, idx) => (
          <Badge key={idx} size="xs" variant="dot" color="gray">
            {tag}
          </Badge>
        ))}
      </Group>
    );
  };

  return (
    <Box
      style={{
        border: '1px solid #e5e7eb',
        borderRadius: '12px',
        padding: '20px',
        backgroundColor: 'white',
        transition: 'all 0.2s',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = '#93c5fd';
        e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = '#e5e7eb';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <Stack gap={12}>
        {/* 头部：题型、难度、分值、操作按钮 */}
        <Group justify="space-between" align="flex-start">
          <Group gap="xs">
            <Badge color={getTypeColor(question.type)} variant="light" size="sm">
              {getTypeName(question.type)}
            </Badge>
            <Badge color={getDifficultyColor(question.difficulty)} variant="light" size="sm">
              {getDifficultyName(question.difficulty)}
            </Badge>
            <Badge variant="outline" size="sm">
              {question.scoreDefault}分
            </Badge>
          </Group>
          <Group gap="xs">
            <Tooltip label="编辑">
              <ActionIcon variant="subtle" color="blue" onClick={onEdit}>
                <Pencil size={18} />
              </ActionIcon>
            </Tooltip>
            <Tooltip label="删除">
              <ActionIcon variant="subtle" color="red" onClick={onDelete}>
                <Trash size={18} />
              </ActionIcon>
            </Tooltip>
          </Group>
        </Group>

        {/* 题干 */}
        <Text size="sm" fw={500} style={{ lineHeight: 1.6 }}>
          {question.stem}
        </Text>

        {/* 选项 */}
        {renderOptions()}

        {/* 答案解析 */}
        {renderAnswerExplanation()}

        {/* 标签 */}
        {renderTags()}
      </Stack>
    </Box>
  );
}


