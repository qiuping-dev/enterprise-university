import { Modal, Button, Group, Text, Stack, Loader } from '@mantine/core';

interface DeleteConfirmModalProps {
  opened: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  itemName: string;
  loading?: boolean;
  disabled?: boolean;
}

export function DeleteConfirmModal({
  opened,
  onClose,
  onConfirm,
  title = '确认删除',
  itemName,
  loading = false,
  disabled = false,
}: DeleteConfirmModalProps) {
  const canClose = !loading && !disabled;

  // 根据标题提取删除类型
  const getDeleteType = () => {
    if (title.includes('章节')) return '章节';
    if (title.includes('视频')) return '视频';
    if (title.includes('题库')) return '题库';
    return '';
  };

  const deleteType = getDeleteType();

  return (
    <Modal
      opened={opened}
      onClose={() => canClose && onClose()}
      title={title}
      centered
      closeOnClickOutside={canClose}
      closeOnEscape={canClose}
    >
      <Stack gap="md">
        <Text size="sm">
          {deleteType ? (
            <>
              确定要删除{deleteType} <Text span fw={600}>"{itemName}"</Text> 吗？
            </>
          ) : (
            <>
              确定要删除 <Text span fw={600}>"{itemName}"</Text> 吗？
            </>
          )}
        </Text>
        <Text size="sm" c="dimmed">
          此操作不可恢复。
        </Text>
        <Group justify="flex-end" gap="sm">
          <Button
            variant="default"
            onClick={onClose}
            disabled={loading || disabled}
          >
            取消
          </Button>
          <Button
            color="red"
            onClick={onConfirm}
            disabled={loading || disabled}
            leftSection={loading ? <Loader size="sm" /> : null}
          >
            {loading ? '删除中...' : '确认删除'}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

