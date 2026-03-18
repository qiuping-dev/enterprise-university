import { useState, useMemo, useEffect, useCallback } from 'react';
import { Table, Badge, ActionIcon, Text, Box, Stack, TextInput, Pagination, Select, Group } from '@mantine/core';
import { Eye, Trash, Book, Stack as StackIcon, MagnifyingGlass } from '@phosphor-icons/react';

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

interface QuestionBankTableProps {
  banks: QuestionBank[];
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onView: (bank: QuestionBank) => void;
  onDelete: (id: string) => void;
}

export function QuestionBankTable({
  banks,
  searchTerm,
  onSearchChange,
  onView,
  onDelete,
}: QuestionBankTableProps) {
  const [hoveredRowId, setHoveredRowId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  
  // 使用 useCallback 优化搜索处理函数，避免每次渲染都创建新函数
  const handleSearchChange = useCallback((value: string) => {
    onSearchChange(value);
  }, [onSearchChange]);
  
  // 后端已经根据搜索词过滤了数据，直接使用传入的 banks
  // 分页后的数据
  const paginatedBanks = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return banks.slice(startIndex, endIndex);
  }, [banks, currentPage, pageSize]);

  // 总页数
  const totalPages = Math.ceil(banks.length / pageSize);

  // 当数据变化时，重置到第一页
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(1);
    }
  }, [banks.length, totalPages, currentPage]);

  // 当每页条数变化时，重置到第一页
  const handlePageSizeChange = (value: string | null) => {
    if (value) {
      setPageSize(Number(value));
      setCurrentPage(1);
    }
  };

  return (
    <Box
      style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
        border: '1px solid #e5e7eb',
        overflow: 'hidden',
      }}
    >
      <Box style={{ padding: '24px', borderBottom: '1px solid #e5e7eb' }}>
        <Box style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text size="lg" fw={500} c="gray.9">
            已创建的题库
          </Text>

          <TextInput
            key="search-input"
            placeholder="搜索课程或章节..."
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            leftSection={<MagnifyingGlass size={16} />}
            style={{ width: '256px' }}
            size="sm"
            autoComplete="off"
          />
        </Box>
      </Box>

      <Box style={{ maxHeight: '600px', overflowY: 'auto', overflowX: 'auto' }}>
        <Table>
          <Table.Thead style={{ position: 'sticky', top: 0, zIndex: 10, backgroundColor: '#f9fafb' }}>
            <Table.Tr style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
              <Table.Th style={{ padding: '12px 24px', fontSize: '12px', color: '#4b5563' }}>
                题库名称
              </Table.Th>
              <Table.Th style={{ padding: '12px 24px', fontSize: '12px', color: '#4b5563' }}>
                课程名称
              </Table.Th>
              <Table.Th style={{ padding: '12px 24px', fontSize: '12px', color: '#4b5563' }}>
                章节名称
              </Table.Th>
              <Table.Th style={{ padding: '12px 24px', fontSize: '12px', color: '#4b5563' }}>
                题目数量
              </Table.Th>
              <Table.Th style={{ padding: '12px 24px', fontSize: '12px', color: '#4b5563' }}>
                创建时间
              </Table.Th>
              <Table.Th style={{ padding: '12px 24px', fontSize: '12px', color: '#4b5563', textAlign: 'center' }}>
                操作
              </Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {banks.length === 0 ? (
              <Table.Tr>
                <Table.Td colSpan={6} style={{ padding: '64px 24px', textAlign: 'center' }}>
                  <Stack align="center" gap={12}>
                    <Book size={48} color="#d1d5db" />
                    <Text size="sm" c="gray.5">
                      暂无题库
                    </Text>
                    <Text size="xs" c="gray.4">
                      请在上方创建新的题库
                    </Text>
                  </Stack>
                </Table.Td>
              </Table.Tr>
            ) : (
              paginatedBanks.map((bank) => (
                <Table.Tr
                  key={bank.id}
                  style={{
                    transition: 'background-color 0.2s',
                    backgroundColor: hoveredRowId === bank.id ? '#f9fafb' : 'transparent',
                  }}
                  onMouseEnter={() => setHoveredRowId(bank.id)}
                  onMouseLeave={() => setHoveredRowId(null)}
                >
                  <Table.Td style={{ padding: '16px 24px' }}>
                    <Text size="sm" c="gray.9" fw={500}>
                      {bank.name}
                    </Text>
                  </Table.Td>
                  <Table.Td style={{ padding: '16px 24px' }}>
                    <Box style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <Box
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '12px',
                          backgroundColor: '#dbeafe',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Book size={20} color="#2563eb" weight="fill" />
                      </Box>
                      <Text size="sm" c="gray.9">
                        {bank.courseName}
                      </Text>
                    </Box>
                  </Table.Td>
                  <Table.Td style={{ padding: '16px 24px' }}>
                    {bank.chapterName ? (
                      <Text size="sm" c="gray.6">
                        {bank.chapterName}
                      </Text>
                    ) : (
                      <Badge
                        variant="light"
                        color="indigo"
                        leftSection={<StackIcon size={12} />}
                        size="sm"
                      >
                        全部章节
                      </Badge>
                    )}
                  </Table.Td>
                  <Table.Td style={{ padding: '16px 24px' }}>
                    <Badge variant="light" color="purple" size="sm">
                      {bank.questionCount} 道题
                    </Badge>
                  </Table.Td>
                  <Table.Td style={{ padding: '16px 24px' }}>
                    <Text size="sm" c="gray.5">
                      {bank.createTime}
                    </Text>
                  </Table.Td>
                  <Table.Td style={{ padding: '16px 24px' }}>
                    <Box style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                      <ActionIcon
                        variant="subtle"
                        color="blue"
                        onClick={() => onView(bank)}
                        title="查看详情"
                      >
                        <Eye size={16} />
                      </ActionIcon>
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        onClick={() => onDelete(bank.id)}
                        title="删除"
                      >
                        <Trash size={16} />
                      </ActionIcon>
                    </Box>
                  </Table.Td>
                </Table.Tr>
              ))
            )}
          </Table.Tbody>
        </Table>
      </Box>

      {banks.length > 0 && (
        <Box
          style={{
            padding: '16px 24px',
            paddingBottom: '24px',
            backgroundColor: '#f9fafb',
            borderTop: '1px solid #e5e7eb',
          }}
        >
          <Group justify="space-between" wrap="wrap" gap="md">
            <Group gap="md" wrap="wrap">
              <Group gap="xs">
                <Text size="sm" c="gray.6">
                  共 {banks.length} 个题库
                </Text>
                <Text size="sm" c="gray.6">
                  总计 {banks.reduce((sum: number, bank: QuestionBank) => sum + bank.questionCount, 0)} 道题目
                </Text>
              </Group>
              
              <Group gap="xs" wrap="nowrap">
                <Text size="sm" c="gray.6">
                  每页显示：
                </Text>
                <Select
                  value={String(pageSize)}
                  onChange={handlePageSizeChange}
                  data={[
                    { value: '10', label: '10条' },
                    { value: '20', label: '20条' },
                    { value: '50', label: '50条' },
                    { value: '100', label: '100条' },
                  ]}
                  size="sm"
                  w={100}
                  styles={{
                    input: {
                      borderRadius: '8px',
                      border: '1px solid #e5e7eb',
                      backgroundColor: 'white',
                    },
                  }}
                />
                <Text size="sm" c="gray.6" ml="md" style={{ whiteSpace: 'nowrap' }}>
                  共 {banks.length} 条
                  {totalPages > 0 && `，第 ${currentPage} / ${totalPages} 页`}
                </Text>
              </Group>
            </Group>
            
            <Box style={{ marginLeft: 'auto', marginTop: '8px' }}>
              <Pagination
                value={currentPage}
                onChange={setCurrentPage}
                total={totalPages || 1}
                size="sm"
                styles={{
                  control: {
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                    '&:hover': {
                      backgroundColor: '#f9fafb',
                    },
                  },
                  root: {
                    display: 'flex',
                    gap: '4px',
                  },
                }}
              />
            </Box>
          </Group>
        </Box>
      )}
    </Box>
  );
}

