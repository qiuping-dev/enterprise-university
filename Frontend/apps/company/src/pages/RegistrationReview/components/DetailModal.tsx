import { Modal } from '../../../components/Modal';
import { Button, Group, Stack, Text, Paper } from '@mantine/core';
import { 
  User, 
  MapPin, 
  Calendar, 
  X, 
  Check,
  type Icon
} from '@phosphor-icons/react';
import type { RegistrationRecord } from '../types';
import { RegistrationStatus } from '../types';

interface DetailModalProps {
  opened: boolean;
  onClose: () => void;
  item: RegistrationRecord | null;
  statusInfo: {
    label: string;
    color: string;
    bgColor: string;
    borderColor: string;
    icon: Icon;
  };
  getConfigTypeName: (type: string) => string;
  onApprove: (id: number) => void;
  onReject: () => void;
}

function DetailRow({ 
  label, 
  value, 
}: { 
  label: string; 
  value: string; 
}) {
  return (
    <Group justify="space-between" align="flex-start" gap="md">
      <Text size="sm" c="dimmed" style={{ minWidth: 80, flexShrink: 0 }}>
        {label}
      </Text>
      <Text size="sm" c="dark" style={{ textAlign: 'right', wordBreak: 'break-all' }}>
        {value}
      </Text>
    </Group>
  );
}

// 格式化时间：将时间字符串转换为中文格式 YYYY-MM-DD HH:mm:ss
const formatDateTime = (dateTimeStr?: string | null): string => {
  if (!dateTimeStr) return '-';
  try {
    const date = new Date(dateTimeStr);
    if (isNaN(date.getTime())) {
      return dateTimeStr; // 如果无法解析，返回原值
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  } catch (error) {
    return dateTimeStr; // 解析失败，返回原值
  }
};

export function DetailModal({
  opened,
  onClose,
  item,
  statusInfo,
  getConfigTypeName,
  onApprove,
  onReject,
}: DetailModalProps) {
  if (!item) return null;

  const StatusIcon = statusInfo.icon;

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="报名详情"
      size="max-w-3xl"
      footer={
        item.status === RegistrationStatus.PENDING ? (
          <Group justify="flex-end" gap="md">
            <Button
              variant="light"
              color="gray"
              leftSection={<X size={20} />}
              onClick={onReject}
            >
              拒绝申请
            </Button>
            <Button
              color="green"
              leftSection={<Check size={20} />}
              onClick={() => onApprove(item.id)}
            >
              通过审核
            </Button>
          </Group>
        ) : undefined
      }
    >
      <Stack gap="md">
        <Paper
          p="md"
          radius="lg"
          bg={
            statusInfo.bgColor.includes('amber')
              ? 'yellow.0'
              : statusInfo.bgColor.includes('emerald')
              ? 'green.0'
              : 'red.0'
          }
          style={{
            border: `1px solid ${
              statusInfo.borderColor.includes('amber')
                ? '#fde68a'
                : statusInfo.borderColor.includes('emerald')
                ? '#a7f3d0'
                : '#fecdd3'
            }`,
          }}
        >
          <Group gap="md" align="flex-start">
            <Paper
              p="sm"
              radius="md"
              bg={
                statusInfo.bgColor.includes('amber')
                  ? 'yellow.0'
                  : statusInfo.bgColor.includes('emerald')
                  ? 'green.0'
                  : 'red.0'
              }
              style={{
                border: `1px solid ${
                  statusInfo.borderColor.includes('amber')
                    ? '#fde68a'
                    : statusInfo.borderColor.includes('emerald')
                    ? '#a7f3d0'
                    : '#fecdd3'
                }`,
              }}
            >
              <StatusIcon
                size={24}
                weight="duotone"
                className={
                  statusInfo.color.includes('amber')
                    ? 'text-yellow-600'
                    : statusInfo.color.includes('emerald')
                    ? 'text-green-600'
                    : 'text-red-600'
                }
              />
            </Paper>
            <Stack gap="xs" style={{ flex: 1 }}>
              <Text
                fw={500}
                c={
                  statusInfo.color.includes('amber')
                    ? 'yellow'
                    : statusInfo.color.includes('emerald')
                    ? 'green'
                    : 'red'
                }
              >
                {statusInfo.label}
              </Text>
              {item.review_time && (
                <Text size="sm" c="dimmed">
                  审核时间：{formatDateTime(item.review_time)}
                </Text>
              )}
              {item.review_comment && (
                <Paper p="sm" radius="md" bg="white" style={{ opacity: 0.6 }}>
                  <Text size="sm">{item.review_comment}</Text>
                </Paper>
              )}
            </Stack>
          </Group>
        </Paper>

        <Paper p="md" radius="lg" bg="gray.0">
          <Group gap="xs" mb="md" pb="sm" style={{ borderBottom: '1px solid #e9ecef' }}>
            <User size={16} />
            <Text fw={500}>基本信息</Text>
          </Group>
          <Stack gap="sm">
            <DetailRow label="申请人姓名" value={item.name || '-'} />
            <DetailRow label="手机号码" value={item.phone || '-'} />
            <DetailRow label="电子邮箱" value={item.email || '-'} />
            <DetailRow label="报名类型" value={getConfigTypeName(item.config_type)} />
            {item.config_type === 'course' && item.course_name && (
              <DetailRow label="课程名称" value={item.course_name} />
            )}
            {item.config_type === 'system' && item.enterprise_name && (
              <DetailRow label="企业名称" value={item.enterprise_name} />
            )}
          </Stack>
        </Paper>

        {(item.address_full || item.address_province_id || item.address_city_id || item.address_district_id || item.address_street_id) && (
          <Paper p="md" radius="lg" bg="gray.0">
            <Group gap="xs" mb="md" pb="sm" style={{ borderBottom: '1px solid #e9ecef' }}>
              <MapPin size={16} />
              <Text fw={500}>地址信息</Text>
            </Group>
            <Stack gap="sm">
              {item.address_full && (
                <DetailRow label="完整地址" value={item.address_full} />
              )}
              {item.address_detail && (
                <DetailRow label="详细地址" value={item.address_detail} />
              )}
            </Stack>
          </Paper>
        )}

        <Paper p="md" radius="lg" bg="gray.0">
          <Group gap="xs" mb="md" pb="sm" style={{ borderBottom: '1px solid #e9ecef' }}>
            <Calendar size={16} />
            <Text fw={500}>时间记录</Text>
          </Group>
          <Stack gap="sm">
            <DetailRow label="创建时间" value={formatDateTime(item.created_at)} />
            <DetailRow label="更新时间" value={formatDateTime(item.updated_at)} />
            {item.review_time && (
              <DetailRow label="审核时间" value={formatDateTime(item.review_time)} />
            )}
          </Stack>
        </Paper>
      </Stack>
    </Modal>
  );
}

