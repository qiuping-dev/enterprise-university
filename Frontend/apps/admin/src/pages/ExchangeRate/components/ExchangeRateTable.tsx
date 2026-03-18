import { Table, Checkbox, Badge, ActionIcon, Group, Pagination, Text, Select } from '@mantine/core';
import { Pencil, Trash } from '@phosphor-icons/react';

export interface ExchangeRate {
  id: string;
  currencyName: string;
  currencyCode: string;
  rate: number;
  status: 'enabled' | 'disabled';
  createdAt: string;
  updatedAt: string;
}

interface ExchangeRateTableProps {
  data: ExchangeRate[];
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  onEdit: (item: ExchangeRate) => void;
  onDelete: (item: ExchangeRate) => void;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: string) => void;
}

export function ExchangeRateTable({
  data,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onEdit,
  onDelete,
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: ExchangeRateTableProps) {
  const allSelected = data.length > 0 && selectedIds.length === data.length;

  return (
    <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-sm border border-gray-200/50 overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <Table.Thead>
            <Table.Tr className="bg-gray-50/50 border-b border-gray-200">
              <Table.Th className="p-4">
                <Checkbox
                  checked={allSelected}
                  onChange={onToggleSelectAll}
                  className="w-5 h-5 rounded-lg border-gray-300 text-blue-500 focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                />
              </Table.Th>
              <Table.Th className="px-6 py-4 text-left text-gray-600">币种名称</Table.Th>
              <Table.Th className="px-6 py-4 text-left text-gray-600">币种代码</Table.Th>
              <Table.Th className="px-6 py-4 text-left text-gray-600">汇率</Table.Th>
              <Table.Th className="px-6 py-4 text-left text-gray-600">状态</Table.Th>
              <Table.Th className="px-6 py-4 text-left text-gray-600">创建时间</Table.Th>
              <Table.Th className="px-6 py-4 text-left text-gray-600">更新时间</Table.Th>
              <Table.Th className="px-6 py-4 text-right text-gray-600">操作</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {data.map((item) => (
              <Table.Tr
                key={item.id}
                className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors"
              >
                <Table.Td className="p-4">
                  <Checkbox
                    checked={selectedIds.includes(item.id)}
                    onChange={() => onToggleSelect(item.id)}
                    className="w-5 h-5 rounded-lg border-gray-300 text-blue-500 focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                  />
                </Table.Td>
                <Table.Td className="px-6 py-4 text-gray-900">{item.currencyName || '-'}</Table.Td>
                <Table.Td className="px-6 py-4">
                  {item.currencyCode ? (
                    <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm font-mono">
                      {item.currencyCode}
                    </span>
                  ) : (
                    <span className="text-gray-400">-</span>
                  )}
                </Table.Td>
                <Table.Td className="px-6 py-4 text-gray-900 font-mono">
                  {item.rate.toFixed(6)}
                </Table.Td>
                <Table.Td className="px-6 py-4">
                  <Badge
                    color={item.status === 'enabled' ? 'green' : 'gray'}
                    variant="light"
                    className={`px-3 py-1 rounded-full text-sm ${
                      item.status === 'enabled'
                        ? 'bg-green-50 text-green-600'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {item.status === 'enabled' ? '启用' : '禁用'}
                  </Badge>
                </Table.Td>
                <Table.Td className="px-6 py-4 text-gray-500 text-sm">{item.createdAt}</Table.Td>
                <Table.Td className="px-6 py-4 text-gray-500 text-sm">{item.updatedAt}</Table.Td>
                <Table.Td className="px-6 py-4">
                  <Group gap="xs" justify="flex-end">
                    <ActionIcon
                      onClick={() => onEdit(item)}
                      variant="subtle"
                      color="orange"
                      className="p-2 text-orange-500 hover:bg-orange-50 rounded-xl transition-all"
                      title="编辑"
                    >
                      <Pencil className="w-4 h-4" />
                    </ActionIcon>
                    <ActionIcon
                      onClick={() => onDelete(item)}
                      variant="subtle"
                      color="red"
                      className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-all"
                      title="删除"
                    >
                      <Trash className="w-4 h-4" />
                    </ActionIcon>
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>

        {data.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <Text c="dimmed">暂无数据</Text>
          </div>
        )}
      </div>

      {/* 分页 */}
      {totalItems > 0 && (
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
          <Group gap="xs">
            <Text size="sm" c="dimmed">每页显示：</Text>
            <Select
              value={String(pageSize)}
              onChange={(value) => value && onPageSizeChange(value)}
              data={[
                { value: '5', label: '5条' },
                { value: '10', label: '10条' },
                { value: '20', label: '20条' },
                { value: '50', label: '50条' },
                { value: '100', label: '100条' },
              ]}
              size="sm"
              w={100}
              classNames={{
                input: 'px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm',
              }}
            />
            <Text size="sm" c="dimmed" ml="md">
              共 {totalItems} 条，第 {currentPage} / {totalPages} 页
            </Text>
          </Group>
          <Pagination
            value={currentPage}
            onChange={onPageChange}
            total={totalPages}
            classNames={{
              control: 'p-2 rounded-xl border border-gray-200 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all',
              root: 'flex gap-2',
            }}
          />
        </div>
      )}
    </div>
  );
}

