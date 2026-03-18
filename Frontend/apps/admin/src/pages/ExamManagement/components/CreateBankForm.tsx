import {
  Paper,
  Stack,
  Select,
  Button,
  Text,
  Box,
} from '@mantine/core';
import { Plus } from '@phosphor-icons/react';

interface Course {
  id: string;
  name: string;
  chapters: Chapter[];
}

interface Chapter {
  id: string;
  name: string;
}

interface Enterprise {
  id: number;
  enterpriseId: number;
  name: string;
}

interface CreateBankFormProps {
  enterprises: Enterprise[];
  selectedEnterpriseId: number | null;
  courses: Course[];
  selectedCourseId: string;
  selectedChapterId: string;
  onEnterpriseChange: (enterpriseId: number | null) => void;
  onCourseChange: (courseId: string) => void;
  onChapterChange: (chapterId: string) => void;
  onCreateBank: () => void;
}

export function CreateBankForm({
  enterprises,
  selectedEnterpriseId,
  courses,
  selectedCourseId,
  selectedChapterId,
  onEnterpriseChange,
  onCourseChange,
  onChapterChange,
  onCreateBank,
}: CreateBankFormProps) {

  return (
    <Paper
      shadow="xs"
      p="xl"
      radius="lg"
      style={{
        border: '1px solid #e5e7eb',
        marginBottom: '24px',
      }}
    >
      <Stack gap={20}>
        <Text size="lg" fw={500} c="gray.9">
          创建新题库
        </Text>

        <Box style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '16px', alignItems: 'end' }}>
          <Box style={{ gridColumn: 'span 3' }}>
            <Text size="sm" c="gray.7" mb={8}>
              选择企业 <Text span c="red.5">*</Text>
            </Text>
            <Select
              placeholder="请先选择企业"
              value={selectedEnterpriseId?.toString() || null}
              onChange={(value) => {
                onEnterpriseChange(value ? Number(value) : null);
              }}
              data={enterprises.map((enterprise) => ({ 
                value: enterprise.enterpriseId.toString(), 
                label: enterprise.name 
              }))}
              searchable
              styles={{
                input: {
                  backgroundColor: '#f9fafb',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                },
              }}
            />
          </Box>

          <Box style={{ gridColumn: 'span 3' }}>
            <Text size="sm" c="gray.7" mb={8}>
              选择课程 <Text span c="red.5">*</Text>
            </Text>
            <Select
              placeholder="请选择课程"
              value={selectedCourseId}
              onChange={(value) => {
                onCourseChange(value || '');
              }}
              disabled={!selectedEnterpriseId}
              data={courses.map((course) => ({ value: course.id, label: course.name }))}
              searchable
              styles={{
                input: {
                  backgroundColor: '#f9fafb',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                },
              }}
            />
          </Box>

          <Box style={{ gridColumn: 'span 3' }}>
            <Text size="sm" c="gray.7" mb={8}>
              选择章节 <Text span c="gray.4" size="xs">(可选)</Text>
            </Text>
            <Select
              placeholder="全部章节"
              value={selectedChapterId}
              onChange={(value) => onChapterChange(value || '')}
              disabled={!selectedCourseId}
              data={
                courses.find((c) => c.id === selectedCourseId)?.chapters.map((chapter) => ({
                  value: chapter.id,
                  label: chapter.name,
                })) || []
              }
              searchable
              styles={{
                input: {
                  backgroundColor: '#f9fafb',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                },
              }}
            />
          </Box>

          <Box style={{ gridColumn: 'span 3' }}>
            <Button
              onClick={onCreateBank}
              disabled={!selectedEnterpriseId || !selectedCourseId}
              leftSection={<Plus size={16} />}
              fullWidth
            >
              创建题库
            </Button>
          </Box>
        </Box>
      </Stack>
    </Paper>
  );
}

