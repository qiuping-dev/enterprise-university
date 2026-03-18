import { Group, Select, TextInput, Text, Button } from '@mantine/core';
import { 
  CaretDoubleLeft, 
  CaretLeft, 
  CaretRight, 
  CaretDoubleRight 
} from '@phosphor-icons/react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function Pagination({
  currentPage,
  totalPages,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const generatePageNumbers = () => {
    const pages: (number | string)[] = [];
    const showPages = 5;

    if (totalPages <= showPages + 2) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= showPages; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - showPages + 1; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      }
    }

    return pages;
  };

  if (totalPages === 0) return null;

  return (
    <div className="mt-6">
      <Group justify="space-between" align="center" wrap="wrap" gap="md">
        <Group gap="xs" align="center">
          <Text size="sm" c="dimmed">每页显示</Text>
          <Select
            value={String(pageSize)}
            onChange={(value) => onPageSizeChange(Number(value))}
            data={[
              { value: '5', label: '5条' },
              { value: '10', label: '10条' },
              { value: '20', label: '20条' },
              { value: '50', label: '50条' },
            ]}
            w={100}
            size="sm"
          />
          <Button
            variant="light"
            size="sm"
            onClick={() => onPageChange(1)}
            disabled={currentPage === 1}
            leftSection={<CaretDoubleLeft size={16} />}
          >
            首页
          </Button>
          <Button
            variant="light"
            size="sm"
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            leftSection={<CaretLeft size={16} />}
          >
            上一页
          </Button>

          {generatePageNumbers().map((page, index) =>
            page === '...' ? (
              <Text key={`ellipsis-${index}`} size="sm" c="dimmed" px="xs">
                ...
              </Text>
            ) : (
              <Button
                key={page}
                variant={currentPage === page ? 'filled' : 'light'}
                color={currentPage === page ? 'blue' : 'gray'}
                size="sm"
                onClick={() => onPageChange(page as number)}
              >
                {page}
              </Button>
            )
          )}

          <Button
            variant="light"
            size="sm"
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            rightSection={<CaretRight size={16} />}
          >
            下一页
          </Button>
          <Button
            variant="light"
            size="sm"
            onClick={() => onPageChange(totalPages)}
            disabled={currentPage === totalPages}
            rightSection={<CaretDoubleRight size={16} />}
          >
            末页
          </Button>
        </Group>

        <Group gap="xs" align="center">
          <Text size="sm" c="dimmed">跳转至</Text>
          <TextInput
            type="number"
            min={1}
            max={totalPages}
            value={String(currentPage)}
            onChange={(e) => {
              const page = Number(e.target.value);
              if (page >= 1 && page <= totalPages) {
                onPageChange(page);
              }
            }}
            w={80}
            size="sm"
          />
          <Text size="sm" c="dimmed">页</Text>
        </Group>
      </Group>
    </div>
  );
}

