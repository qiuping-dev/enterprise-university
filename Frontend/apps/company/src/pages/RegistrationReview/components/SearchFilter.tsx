import { TextInput, Group, Select, Button } from '@mantine/core';
import { MagnifyingGlass, Download } from '@phosphor-icons/react';
import type { FilterStatus, FilterConfigType } from '../types';

interface SearchFilterProps {
  searchQuery: string;
  filterStatus: FilterStatus;
  filterConfigType: FilterConfigType;
  onSearchChange: (query: string) => void;
  onFilterChange: (status: FilterStatus) => void;
  onConfigTypeChange: (configType: FilterConfigType) => void;
  onExport?: () => void;
}

export function SearchFilter({
  searchQuery,
  filterStatus,
  filterConfigType,
  onSearchChange,
  onFilterChange,
  onConfigTypeChange,
  onExport,
}: SearchFilterProps) {
  const statusOptions = [
    { value: 'all', label: '全部状态' },
    { value: '0', label: '待审核' },
    { value: '1', label: '已通过' },
    { value: '2', label: '已拒绝' },
  ];

  const configTypeOptions = [
    { value: 'all', label: '全部类型' },
    { value: 'system', label: '系统报名' },
    { value: 'course', label: '课程报名' },
  ];

  return (
    <div className="mb-6 space-y-3">
      <Group justify="space-between" align="center" gap="md">
        <TextInput
          placeholder="搜索姓名、手机号、邮箱或地址..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          leftSection={<MagnifyingGlass size={20} />}
          style={{ flex: 1 }}
          styles={{
            input: {
              borderRadius: '1rem',
              border: '1px solid rgb(226 232 240 / 0.6)',
              backgroundColor: 'rgba(255, 255, 255, 0.8)',
              backdropFilter: 'blur(8px)',
            },
          }}
        />
        {onExport && (
          <Button
            leftSection={<Download size={18} />}
            onClick={onExport}
            variant="light"
            color="blue"
            style={{
              borderRadius: '1rem',
              flexShrink: 0,
            }}
          >
            导出Excel
          </Button>
        )}
      </Group>

      <Group gap="md" grow>
        <Select
          placeholder="选择报名类型"
          value={String(filterConfigType)}
          onChange={(value) => {
            if (value === 'all') {
              onConfigTypeChange('all');
            } else if (value === 'system' || value === 'course') {
              onConfigTypeChange(value);
            }
          }}
          data={configTypeOptions}
          styles={{
            root: {
              flex: 1,
            },
            input: {
              borderRadius: '1rem',
              border: '1px solid rgb(226 232 240 / 0.6)',
              backgroundColor: 'rgba(255, 255, 255, 0.8)',
              backdropFilter: 'blur(8px)',
            },
          }}
        />
        <Select
          placeholder="选择状态"
          value={String(filterStatus)}
          onChange={(value) => {
            if (value === 'all') {
              onFilterChange('all');
            } else if (value === '0' || value === '1' || value === '2') {
              onFilterChange(Number(value) as FilterStatus);
            }
          }}
          data={statusOptions}
          styles={{
            root: {
              flex: 1,
            },
            input: {
              borderRadius: '1rem',
              border: '1px solid rgb(226 232 240 / 0.6)',
              backgroundColor: 'rgba(255, 255, 255, 0.8)',
              backdropFilter: 'blur(8px)',
            },
          }}
        />
      </Group>
    </div>
  );
}

