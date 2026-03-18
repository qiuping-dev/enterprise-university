import { useState, useEffect } from 'react';
import { Modal, Stack, TextInput, Textarea, Button, Group, Text, Alert } from '@mantine/core';
import { WarningCircle } from '@phosphor-icons/react';

interface CreateBankDialogProps {
  opened: boolean;
  onClose: () => void;
  onConfirm: (data: { name: string; description?: string }) => void;
  courseName: string;
  chapterName?: string;
  questionCount: number;
}

export function CreateBankDialog({
  opened,
  onClose,
  onConfirm,
  courseName,
  chapterName,
  questionCount,
}: CreateBankDialogProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  // 当弹框打开时，初始化默认名称
  useEffect(() => {
    if (opened) {
      const defaultName = chapterName ? `${courseName} - ${chapterName}` : courseName;
      setName(defaultName);
      setDescription(questionCount > 0 ? `包含 ${questionCount} 道题目` : '');
    }
  }, [opened, courseName, chapterName, questionCount]);

  const handleConfirm = () => {
    if (!name.trim()) {
      return;
    }
    onConfirm({ name: name.trim(), description: description.trim() || undefined });
    // 重置表单
    setName('');
    setDescription('');
  };

  const handleClose = () => {
    setName('');
    setDescription('');
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title="创建题库"
      size="md"
      centered
      styles={{
        header: {
          backgroundColor: '#f9fafb',
          borderBottom: '1px solid #e5e7eb',
        },
      }}
    >
      <Stack gap="md">
        <Alert icon={<WarningCircle size={16} />} color="blue" variant="light">
          <Text size="sm">
            课程：{courseName}
            {chapterName && ` / ${chapterName}`}
          </Text>
          {questionCount > 0 && (
            <Text size="sm" mt={4}>
              已导入 {questionCount} 道题目
            </Text>
          )}
        </Alert>

        <TextInput
          label="题库名称"
          placeholder="请输入题库名称"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          withAsterisk
        />

        <Textarea
          label="题库描述"
          placeholder="请输入题库描述（可选）"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          minRows={3}
        />

        <Group justify="flex-end" mt="md">
          <Button variant="subtle" onClick={handleClose}>
            取消
          </Button>
          <Button onClick={handleConfirm} disabled={!name.trim()}>
            确认创建
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

