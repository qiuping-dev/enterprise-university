import { Modal } from '../../../components/Modal';
import { Button, Group, Textarea, Stack, Text, Center, Paper } from '@mantine/core';
import { X } from '@phosphor-icons/react';

interface RejectModalProps {
  opened: boolean;
  onClose: () => void;
  rejectComment: string;
  onCommentChange: (comment: string) => void;
  onConfirm: () => void;
}

export function RejectModal({
  opened,
  onClose,
  rejectComment,
  onCommentChange,
  onConfirm,
}: RejectModalProps) {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="拒绝申请"
      size="max-w-md"
      footer={
        <Group justify="flex-end" gap="md">
          <Button variant="light" color="gray" onClick={onClose}>
            取消
          </Button>
          <Button
            color="red"
            onClick={onConfirm}
            disabled={!rejectComment.trim()}
            leftSection={<X size={20} />}
          >
            确认拒绝
          </Button>
        </Group>
      }
    >
      <Stack gap="md">
        <Center>
          <Paper p="lg" radius="lg" bg="red.0" w={64} h={64} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <X size={32} weight="bold" className="text-red-500" />
          </Paper>
        </Center>
        <Text ta="center" fw={500} size="lg">
          拒绝申请
        </Text>
        <Text ta="center" size="sm" c="dimmed">
          请说明拒绝原因，以便申请人了解
        </Text>

        <Stack gap="xs">
          <Text size="sm" fw={500} c="dark">
            拒绝原因
          </Text>
          <Textarea
            value={rejectComment}
            onChange={(e) => onCommentChange(e.target.value)}
            placeholder="请详细说明拒绝的原因..."
            minRows={6}
            styles={{
              input: {
                borderRadius: '1rem',
              },
            }}
          />
        </Stack>
      </Stack>
    </Modal>
  );
}

