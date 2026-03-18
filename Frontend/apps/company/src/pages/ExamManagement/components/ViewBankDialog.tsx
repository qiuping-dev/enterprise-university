import { Modal, Stack, Button, Text, ScrollArea, Group, Box } from '@mantine/core';
import { QuestionCard } from './QuestionCard';

interface Question {
  id: string;
  title: string;
  type: string;
  answer: string;
  options?: string[];
}

interface QuestionBank {
  id: string;
  name: string; // 题库名称
  courseName: string;
  chapterName?: string;
  questions: Question[];
  questionCount: number; // 题目数量
  createTime: string;
}

interface ViewBankDialogProps {
  opened: boolean;
  onClose: () => void;
  bank: QuestionBank | null;
  onManageQuestions?: (bankId: number) => void;
}

export function ViewBankDialog({ opened, onClose, bank, onManageQuestions }: ViewBankDialogProps) {
  if (!bank) return null;

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Stack gap={4}>
          <Text size="lg" fw={500} c="gray.9">
            {bank.name}
          </Text>
          <Text size="sm" c="gray.6">
            {bank.courseName} {bank.chapterName ? `- ${bank.chapterName}` : '- 全部章节'}
          </Text>
        </Stack>
      }
      size="xl"
      centered
      styles={{
        header: {
          background: 'linear-gradient(to right, #eff6ff, #faf5ff)',
          borderBottom: '1px solid #e5e7eb',
        },
        body: {
          padding: 0,
        },
      }}
    >
      <ScrollArea h={500} p="md">
        <Stack gap={16}>
          {bank.questions.map((question, index) => (
            <QuestionCard key={question.id} question={question} index={index} />
          ))}
        </Stack>
      </ScrollArea>

      <Box p="md" style={{ borderTop: '1px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
        <Stack gap={12}>
          <Group justify="space-between">
            <Text size="sm" c="gray.6">
              创建时间：{bank.createTime}
            </Text>
            <Text size="sm" c="gray.6">
              共 {bank.questionCount} 道题目
            </Text>
          </Group>
          <Group gap="sm">
            {onManageQuestions && (
              <Button variant="light" onClick={() => onManageQuestions(Number(bank.id))} style={{ flex: 1 }}>
                管理题目
              </Button>
            )}
            <Button onClick={onClose} style={{ flex: 1 }}>
              关闭
            </Button>
          </Group>
        </Stack>
      </Box>
    </Modal>
  );
}

