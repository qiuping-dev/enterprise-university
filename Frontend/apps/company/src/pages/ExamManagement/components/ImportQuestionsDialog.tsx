import { Modal, Stack, Button, Text, ScrollArea, Group } from '@mantine/core';
import { QuestionCard } from './QuestionCard';

interface Question {
  id: string;
  title: string;
  type: string;
  answer: string;
  options?: string[];
}

interface ImportQuestionsDialogProps {
  opened: boolean;
  onClose: () => void;
  questions: Question[];
  onCreateBank: () => void;
  canCreate: boolean;
}

export function ImportQuestionsDialog({
  opened,
  onClose,
  questions,
  onCreateBank,
  canCreate,
}: ImportQuestionsDialogProps) {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Stack gap={4}>
          <Text size="lg" fw={500} c="gray.9">
            导入的题目列表
          </Text>
          <Text size="sm" c="gray.5">
            共 {questions.length} 道题目
          </Text>
        </Stack>
      }
      size="xl"
      centered
      styles={{
        header: {
          backgroundColor: '#f9fafb',
          borderBottom: '1px solid #e5e7eb',
        },
        body: {
          padding: 0,
        },
      }}
    >
      <ScrollArea h={500} p="md">
        <Stack gap={16}>
          {questions.map((question, index) => (
            <QuestionCard key={question.id} question={question} index={index} />
          ))}
        </Stack>
      </ScrollArea>

      <Group justify="flex-end" p="md" style={{ borderTop: '1px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
        <Button variant="subtle" onClick={onClose}>
          关闭
        </Button>
        <Button onClick={onCreateBank} disabled={!canCreate}>
          确认创建题库
        </Button>
      </Group>
    </Modal>
  );
}

