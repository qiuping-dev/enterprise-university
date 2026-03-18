import { Modal, Stack, Text, Button, Box } from '@mantine/core';
import { CheckCircle } from '@phosphor-icons/react';

interface SuccessModalProps {
  opened: boolean;
  onClose: () => void;
  questionCount: number;
  totalScore: number;
}

export function SuccessModal({
  opened,
  onClose,
  questionCount,
  totalScore,
}: SuccessModalProps) {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      centered
      withCloseButton={false}
      radius="xl"
      size="md"
      styles={{
        content: {
          borderRadius: '24px',
        },
      }}
    >
      <Stack align="center" gap="md" p="md">
        <Box
          w={64}
          h={64}
          style={{
            backgroundColor: '#f0fdf4',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <CheckCircle size={32} weight="fill" color="#16a34a" />
        </Box>
        <Text fw={600} size="lg" c="gray.8">
          试卷生成成功！
        </Text>
        <Text size="sm" c="dimmed" ta="center">
          已成功生成 {questionCount} 道题目，总分 {totalScore} 分
        </Text>
        <Button
          fullWidth
          size="md"
          onClick={onClose}
          style={{
            background: 'linear-gradient(to right, #3b82f6, #2563eb)',
            borderRadius: '12px',
            marginTop: '8px',
            '&:hover': {
              boxShadow: '0 10px 15px -3px rgba(59, 130, 246, 0.3)',
            },
          }}
        >
          查看试卷
        </Button>
      </Stack>
    </Modal>
  );
}

