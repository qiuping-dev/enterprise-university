import { Paper, Group, Text, Badge, Stack } from '@mantine/core';
import { 
  User, 
  Phone, 
  Envelope, 
  MapPin, 
  Tag, 
  Calendar, 
  CaretRight,
  type Icon
} from '@phosphor-icons/react';
import { RegistrationStatus } from '../types';

interface RegistrationCardProps {
  item: {
    id: number;
    name: string | null;
    phone: string | null;
    email: string | null;
    address_full: string | null;
    config_type: string;
    created_at: string;
    status: RegistrationStatus;
    course_name?: string | null;
    enterprise_name?: string | null;
  };
  statusInfo: {
    label: string;
    color: string;
    bgColor: string;
    borderColor: string;
    icon: Icon;
  };
  getConfigTypeName: (type: string) => string;
  onClick: () => void;
}

export function RegistrationCard({
  item,
  statusInfo,
  getConfigTypeName,
  onClick,
}: RegistrationCardProps) {
  const StatusIcon = statusInfo.icon;

  return (
    <Paper
      shadow="sm"
      p="md"
      radius="lg"
      className="cursor-pointer hover:shadow-xl transition-all active:scale-[0.99]"
      onClick={onClick}
    >
      <Group justify="space-between" align="flex-start" gap="md">
        <Stack gap="sm" style={{ flex: 1, minWidth: 0 }}>
          <Group gap="md" align="center">
            <Group gap="xs">
              <User size={16} weight="duotone" className="text-slate-400" />
              <Text fw={500} c="dark">
                {item.name || '未填写'}
              </Text>
            </Group>
            <Badge
              color={
                statusInfo.color.includes('amber')
                  ? 'yellow'
                  : statusInfo.color.includes('emerald')
                  ? 'green'
                  : 'red'
              }
              variant="light"
              leftSection={<StatusIcon size={14} />}
            >
              {statusInfo.label}
            </Badge>
          </Group>

          <Stack gap="xs">
            <Group gap="md" wrap="wrap">
              {item.phone && (
                <Group gap={4}>
                  <Phone size={14} weight="duotone" className="text-slate-400" />
                  <Text size="sm" c="dimmed">
                    {item.phone}
                  </Text>
                </Group>
              )}
              {item.email && (
                <Group gap={4}>
                  <Envelope size={14} weight="duotone" className="text-slate-400" />
                  <Text size="sm" c="dimmed" className="truncate max-w-[200px]">
                    {item.email}
                  </Text>
                </Group>
              )}
            </Group>

            {item.address_full && (
              <Group gap={4} align="flex-start">
                <MapPin size={14} weight="duotone" className="text-slate-400 mt-0.5 shrink-0" />
                <Text size="sm" c="dimmed" lineClamp={1}>
                  {item.address_full}
                </Text>
              </Group>
            )}

            <Group gap="md" c="dimmed">
              <Group gap={4}>
                <Tag size={14} weight="duotone" />
                <Text size="sm">{getConfigTypeName(item.config_type)}</Text>
              </Group>
              {item.config_type === 'course' && item.course_name && (
                <Group gap={4}>
                  <Text size="sm" fw={500}>课程：{item.course_name}</Text>
                </Group>
              )}
              {item.config_type === 'system' && item.enterprise_name && (
                <Group gap={4}>
                  <Text size="sm" fw={500}>企业：{item.enterprise_name}</Text>
                </Group>
              )}
              <Group gap={4}>
                <Calendar size={14} weight="duotone" />
                <Text size="sm">{item.created_at}</Text>
              </Group>
            </Group>
          </Stack>
        </Stack>

        <CaretRight size={20} weight="bold" className="text-slate-300 shrink-0 mt-1" />
      </Group>
    </Paper>
  );
}

