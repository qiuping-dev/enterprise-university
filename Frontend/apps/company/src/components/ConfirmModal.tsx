import { Button, Group, Text, Stack } from '@mantine/core';
import { Modal } from './Modal';

interface ConfirmModalProps {
  opened: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message: string | React.ReactNode;
  warningMessage?: string; // 警告消息（可选）
  confirmText?: string;
  cancelText?: string;
  confirmColor?: string;
  loading?: boolean;
}

export function ConfirmModal({
  opened,
  onClose,
  onConfirm,
  title = '确认操作',
  message,
  warningMessage,
  confirmText = '确定',
  cancelText = '取消',
  confirmColor = 'blue',
  loading = false,
}: ConfirmModalProps) {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={title}
      size="md"
    >
      <>
        <style>{`
          .confirm-modal-content span {
            display: inline !important;
            font-weight: 600;
          }
        `}</style>
        <Stack gap="sm" className="confirm-modal-content">
          <Text 
            style={{ 
              wordBreak: 'break-word', 
              lineHeight: 1.6, 
              whiteSpace: 'normal',
              display: 'block'
            }}
          >
            {typeof message === 'string' ? message : message}
          </Text>
          {warningMessage && (
            <Text size="sm" c="dimmed" style={{ lineHeight: 1.5 }}>
              {warningMessage}
            </Text>
          )}
          <Group justify="flex-end" gap="sm" mt="xs">
            <Button
              variant="subtle"
              onClick={onClose}
              disabled={loading}
            >
              {cancelText}
            </Button>
            <Button
              color={confirmColor}
              onClick={onConfirm}
              loading={loading}
            >
              {confirmText}
            </Button>
          </Group>
        </Stack>
      </>
    </Modal>
  );
}

