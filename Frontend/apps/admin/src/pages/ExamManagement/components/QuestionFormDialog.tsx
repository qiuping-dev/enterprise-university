import { useState, useEffect } from 'react';
import {
  Modal,
  Stack,
  TextInput,
  Textarea,
  Button,
  Group,
  Select,
  NumberInput,
  Box,
  Text,
  ActionIcon,
  Badge,
  Alert,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { Plus, X, WarningCircle } from '@phosphor-icons/react';
import type { Question, QuestionOption, FillBlankOptions } from '../../../api/question';

interface QuestionFormDialogProps {
  opened: boolean;
  onClose: () => void;
  onSave: (data: {
    id?: number;
    bankId: number;
    type: number;
    stem: string;
    options?: string;
    answerExplanation?: string;
    difficulty?: number;
    scoreDefault?: number;
    tags?: string;
  }) => void;
  bankId: number;
  question?: Question | null;
}

export function QuestionFormDialog({
  opened,
  onClose,
  onSave,
  bankId,
  question,
}: QuestionFormDialogProps) {
  const isEdit = !!question;

  // 表单状态
  const [type, setType] = useState<number>(0);
  const [stem, setStem] = useState('');
  const [options, setOptions] = useState<QuestionOption[]>([]);
  const [fillBlanks, setFillBlanks] = useState<string[]>([]);
  const [hints, setHints] = useState<string[]>([]);
  const [answerExplanation, setAnswerExplanation] = useState('');
  const [difficulty, setDifficulty] = useState<number>(1);
  const [scoreDefault, setScoreDefault] = useState<number>(1);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');

  // 题型选项
  const typeOptions = [
    { value: '0', label: '单选题' },
    { value: '1', label: '多选题' },
    { value: '2', label: '判断题' },
    { value: '3', label: '填空题' },
    { value: '4', label: '简答题' },
  ];

  // 难度选项
  const difficultyOptions = [
    { value: '0', label: '简单' },
    { value: '1', label: '中等' },
    { value: '2', label: '困难' },
  ];

  // 初始化表单数据
  useEffect(() => {
    if (opened) {
      if (question) {
        // 编辑模式：加载题目数据
        setType(question.type);
        setStem(question.stem || '');
        setAnswerExplanation(question.answerExplanation || '');
        setDifficulty(question.difficulty ?? 1);
        setScoreDefault(question.scoreDefault ?? 1);
        setTags(question.tags || []);

        // 根据题型加载选项
        if (question.type === 0 || question.type === 1 || question.type === 2) {
          // 单选/多选/判断题
          const opts = question.options as QuestionOption[];
          setOptions(Array.isArray(opts) ? opts : []);
          setFillBlanks([]);
          setHints([]);
        } else if (question.type === 3) {
          // 填空题
          const blanks = (question.options as FillBlankOptions)?.blanks || [];
          setFillBlanks(blanks);
          setOptions([]);
          setHints([]);
        } else if (question.type === 4) {
          // 简答题
          const hintArray = Array.isArray(question.options) 
            ? question.options.map(h => typeof h === 'string' ? h : (typeof h === 'object' && 'content' in h ? h.content : ''))
            : [];
          setHints(hintArray);
          setOptions([]);
          setFillBlanks([]);
        }
      } else {
        // 新建模式：重置表单
        setType(0);
        setStem('');
        setOptions([
          { content: '', is_answer: 0 },
          { content: '', is_answer: 0 },
        ]);
        setFillBlanks(['']);
        setHints([]);
        setAnswerExplanation('');
        setDifficulty(1);
        setScoreDefault(1);
        setTags([]);
        setTagInput('');
      }
    }
  }, [opened, question]);

  // 添加选项（单选/多选/判断题）
  const handleAddOption = () => {
    setOptions([...options, { content: '', is_answer: 0 }]);
  };

  // 删除选项
  const handleRemoveOption = (index: number) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  // 更新选项内容
  const handleUpdateOption = (index: number, field: 'content' | 'is_answer', value: string | number) => {
    const newOptions = [...options];
    newOptions[index] = { ...newOptions[index], [field]: value };
    setOptions(newOptions);
  };

  // 添加填空（填空题）
  const handleAddBlank = () => {
    setFillBlanks([...fillBlanks, '']);
  };

  // 删除填空
  const handleRemoveBlank = (index: number) => {
    setFillBlanks(fillBlanks.filter((_, i) => i !== index));
  };

  // 更新填空内容
  const handleUpdateBlank = (index: number, value: string) => {
    const newBlanks = [...fillBlanks];
    newBlanks[index] = value;
    setFillBlanks(newBlanks);
  };

  // 添加提示（简答题）
  const handleAddHint = () => {
    setHints([...hints, '']);
  };

  // 删除提示
  const handleRemoveHint = (index: number) => {
    setHints(hints.filter((_, i) => i !== index));
  };

  // 更新提示内容
  const handleUpdateHint = (index: number, value: string) => {
    const newHints = [...hints];
    newHints[index] = value;
    setHints(newHints);
  };

  // 添加标签
  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  // 删除标签
  const handleRemoveTag = (index: number) => {
    setTags(tags.filter((_, i) => i !== index));
  };

  // 验证表单
  const validateForm = () => {
    if (!stem.trim()) {
      return '请输入题干';
    }

    if (type === 0 || type === 1 || type === 2) {
      // 单选/多选/判断题
      if (options.length < 2) {
        return '至少需要2个选项';
      }
      const hasContent = options.every((opt) => opt.content.trim());
      if (!hasContent) {
        return '请填写所有选项内容';
      }
      const correctCount = options.filter((opt) => opt.is_answer === 1).length;
      if (correctCount === 0) {
        return '请至少设置一个正确答案';
      }
      if (type === 0 && correctCount > 1) {
        return '单选题只能有一个正确答案';
      }
    } else if (type === 3) {
      // 填空题
      if (fillBlanks.length === 0) {
        return '至少需要一个填空';
      }
      const hasContent = fillBlanks.every((blank) => blank.trim());
      if (!hasContent) {
        return '请填写所有填空的答案';
      }
    }

    return null;
  };

  // 提交表单
  const handleSubmit = () => {
    const error = validateForm();
    if (error) {
      notifications.show({
        title: '验证失败',
        message: error,
        color: 'red',
      });
      return;
    }

    let optionsJson: string | undefined;

    if (type === 0 || type === 1 || type === 2) {
      // 单选/多选/判断题：转换为JSON字符串
      optionsJson = JSON.stringify(options);
    } else if (type === 3) {
      // 填空题：转换为JSON字符串
      optionsJson = JSON.stringify({ blanks: fillBlanks });
    } else if (type === 4) {
      // 简答题：如果有提示，转换为JSON字符串
      if (hints.length > 0) {
        optionsJson = JSON.stringify(hints);
      }
    }

    const tagsJson = tags.length > 0 ? JSON.stringify(tags) : undefined;

    onSave({
      id: question?.id,
      bankId,
      type,
      stem: stem.trim(),
      options: optionsJson,
      answerExplanation: answerExplanation.trim() || undefined,
      difficulty,
      scoreDefault,
      tags: tagsJson,
    });
  };

  // 关闭对话框
  const handleClose = () => {
    setTagInput('');
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={isEdit ? '编辑题目' : '创建题目'}
      size="lg"
      centered
      styles={{
        header: {
          backgroundColor: '#f9fafb',
          borderBottom: '1px solid #e5e7eb',
        },
      }}
    >
      <Stack gap="md">
        {/* 题型选择 */}
        <Select
          label="题型"
          placeholder="选择题型"
          data={typeOptions}
          value={type.toString()}
          onChange={(value) => {
            const newType = Number(value);
            setType(newType);
            // 切换题型时重置选项
            if (newType === 0 || newType === 1 || newType === 2) {
              setOptions([
                { content: '', is_answer: 0 },
                { content: '', is_answer: 0 },
              ]);
            } else if (newType === 3) {
              setFillBlanks(['']);
            } else if (newType === 4) {
              setHints([]);
            }
          }}
          required
          withAsterisk
        />

        {/* 题干 */}
        <Textarea
          label="题干"
          placeholder="请输入题干"
          value={stem}
          onChange={(e) => setStem(e.target.value)}
          required
          withAsterisk
          minRows={3}
        />

        {/* 选项（单选/多选/判断题） */}
        {(type === 0 || type === 1 || type === 2) && (
          <Box>
            <Group justify="space-between" mb="xs">
              <Text size="sm" fw={500}>
                选项
              </Text>
              <Button size="xs" variant="light" leftSection={<Plus size={14} />} onClick={handleAddOption}>
                添加选项
              </Button>
            </Group>
            <Stack gap="xs">
              {options.map((option, index) => (
                <Group key={index} gap="xs" align="flex-start">
                  <Badge size="lg" variant="outline" style={{ minWidth: '32px' }}>
                    {String.fromCharCode(65 + index)}
                  </Badge>
                  <TextInput
                    placeholder="请输入选项内容"
                    value={option.content}
                    onChange={(e) => handleUpdateOption(index, 'content', e.target.value)}
                    style={{ flex: 1 }}
                  />
                  <Select
                    placeholder="是否答案"
                    data={[
                      { value: '0', label: '错误' },
                      { value: '1', label: '正确' },
                    ]}
                    value={option.is_answer.toString()}
                    onChange={(value) => handleUpdateOption(index, 'is_answer', Number(value || 0))}
                    style={{ width: '100px' }}
                  />
                  {options.length > 2 && (
                    <ActionIcon color="red" variant="subtle" onClick={() => handleRemoveOption(index)}>
                      <X size={16} />
                    </ActionIcon>
                  )}
                </Group>
              ))}
            </Stack>
            {type === 0 && (
              <Alert icon={<WarningCircle size={16} />} color="blue" variant="light" mt="xs">
                单选题只能有一个正确答案
              </Alert>
            )}
          </Box>
        )}

        {/* 填空（填空题） */}
        {type === 3 && (
          <Box>
            <Group justify="space-between" mb="xs">
              <Text size="sm" fw={500}>
                填空答案
              </Text>
              <Button size="xs" variant="light" leftSection={<Plus size={14} />} onClick={handleAddBlank}>
                添加填空
              </Button>
            </Group>
            <Stack gap="xs">
              {fillBlanks.map((blank, index) => (
                <Group key={index} gap="xs">
                  <Badge size="lg" variant="outline" style={{ minWidth: '60px' }}>
                    空{index + 1}
                  </Badge>
                  <TextInput
                    placeholder="请输入答案"
                    value={blank}
                    onChange={(e) => handleUpdateBlank(index, e.target.value)}
                    style={{ flex: 1 }}
                  />
                  {fillBlanks.length > 1 && (
                    <ActionIcon color="red" variant="subtle" onClick={() => handleRemoveBlank(index)}>
                      <X size={16} />
                    </ActionIcon>
                  )}
                </Group>
              ))}
            </Stack>
          </Box>
        )}

        {/* 提示（简答题） */}
        {type === 4 && (
          <Box>
            <Group justify="space-between" mb="xs">
              <Text size="sm" fw={500}>
                提示信息（可选）
              </Text>
              <Button size="xs" variant="light" leftSection={<Plus size={14} />} onClick={handleAddHint}>
                添加提示
              </Button>
            </Group>
            <Stack gap="xs">
              {hints.map((hint, index) => (
                <Group key={index} gap="xs">
                  <TextInput
                    placeholder="请输入提示信息"
                    value={hint}
                    onChange={(e) => handleUpdateHint(index, e.target.value)}
                    style={{ flex: 1 }}
                  />
                  <ActionIcon color="red" variant="subtle" onClick={() => handleRemoveHint(index)}>
                    <X size={16} />
                  </ActionIcon>
                </Group>
              ))}
              {hints.length === 0 && (
                <Text size="sm" c="dimmed" style={{ fontStyle: 'italic' }}>
                  可以不填写提示信息
                </Text>
              )}
            </Stack>
          </Box>
        )}

        {/* 答案解析 */}
        <Textarea
          label="答案解析（可选）"
          placeholder="请输入答案解析"
          value={answerExplanation}
          onChange={(e) => setAnswerExplanation(e.target.value)}
          minRows={2}
        />

        {/* 难度和分值 */}
        <Group grow>
          <Select
            label="难度"
            placeholder="选择难度"
            data={difficultyOptions}
            value={difficulty.toString()}
            onChange={(value) => setDifficulty(Number(value || 1))}
            required
            withAsterisk
          />
          <NumberInput
            label="默认分值"
            placeholder="请输入分值"
            value={scoreDefault}
            onChange={(value) => setScoreDefault(Number(value) || 1)}
            min={1}
            required
            withAsterisk
          />
        </Group>

        {/* 标签 */}
        <Box>
          <Text size="sm" fw={500} mb="xs">
            标签（可选）
          </Text>
          <Group gap="xs" mb="xs">
            <TextInput
              placeholder="输入标签后按回车添加"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
              style={{ flex: 1 }}
            />
            <Button variant="light" onClick={handleAddTag}>
              添加
            </Button>
          </Group>
          {tags.length > 0 && (
            <Group gap="xs">
              {tags.map((tag, index) => (
                <Badge
                  key={index}
                  variant="light"
                  rightSection={
                    <ActionIcon
                      size="xs"
                      color="blue"
                      radius="xl"
                      variant="transparent"
                      onClick={() => handleRemoveTag(index)}
                    >
                      <X size={12} />
                    </ActionIcon>
                  }
                >
                  {tag}
                </Badge>
              ))}
            </Group>
          )}
        </Box>

        {/* 操作按钮 */}
        <Group justify="flex-end" mt="md">
          <Button variant="subtle" onClick={handleClose}>
            取消
          </Button>
          <Button onClick={handleSubmit}>
            {isEdit ? '保存' : '创建'}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

