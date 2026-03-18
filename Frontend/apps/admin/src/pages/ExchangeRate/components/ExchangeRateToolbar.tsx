import { TextInput, Select, Button, Group } from '@mantine/core';
import { MagnifyingGlass, Funnel, Plus, Check } from '@phosphor-icons/react';

interface ExchangeRateToolbarProps {
  searchCode: string;
  onSearchChange: (value: string) => void;
  statusFilter: 'all' | 'enabled' | 'disabled';
  onStatusFilterChange: (value: 'all' | 'enabled' | 'disabled') => void;
  selectedCount: number;
  onBatchEnable: () => void;
  onBatchDisable: () => void;
  onAdd: () => void;
}

export function ExchangeRateToolbar({
  searchCode,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  selectedCount,
  onBatchEnable,
  onBatchDisable,
  onAdd,
}: ExchangeRateToolbarProps) {
  return (
    <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-sm border border-gray-200/50 p-6 mb-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* 搜索和筛选 */}
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          {/* 搜索框 */}
          <TextInput
            placeholder="搜索币种代码..."
            value={searchCode}
            onChange={(e) => onSearchChange(e.target.value)}
            leftSection={<MagnifyingGlass className="w-5 h-5 text-gray-400" />}
            className="flex-1 max-w-xs"
            classNames={{
              input: 'pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all',
            }}
          />

          {/* 状态筛选 */}
          <Select
            value={statusFilter}
            onChange={(value) => onStatusFilterChange(value as 'all' | 'enabled' | 'disabled')}
            data={[
              { value: 'all', label: '全部状态' },
              { value: 'enabled', label: '启用' },
              { value: 'disabled', label: '禁用' },
            ]}
            leftSection={<Funnel className="w-5 h-5 text-gray-400" />}
            classNames={{
              input: 'pl-12 pr-8 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all',
            }}
          />
        </div>

        {/* 操作按钮 */}
        <Group gap="sm">
          {selectedCount > 0 && (
            <Group gap="xs">
              <Button
                onClick={onBatchEnable}
                leftSection={<Check className="w-4 h-4" />}
                className="px-4 py-3 bg-green-50 text-green-600 rounded-2xl hover:bg-green-100 transition-all"
                variant="subtle"
                color="green"
              >
                批量启用
              </Button>
              <Button
                onClick={onBatchDisable}
                className="px-4 py-3 bg-gray-100 text-gray-600 rounded-2xl hover:bg-gray-200 transition-all"
                variant="subtle"
              >
                批量禁用
              </Button>
            </Group>
          )}
          <Button
            onClick={onAdd}
            leftSection={<Plus className="w-5 h-5" />}
            className="px-6 py-3 bg-blue-500 text-white rounded-2xl hover:bg-blue-600 transition-all shadow-lg shadow-blue-500/25"
          >
            新增汇率
          </Button>
        </Group>
      </div>
    </div>
  );
}

