import { Box, Badge, Stack, Text } from '@mantine/core';

interface Question {
  id: string;
  title: string;
  type: string;
  answer: string;
  options?: string[];
}

interface QuestionCardProps {
  question: Question;
  index: number;
}

export function QuestionCard({ question, index }: QuestionCardProps) {
  const getTypeColor = (type: string) => {
    switch (type) {
      case '单选':
        return 'blue';
      case '多选':
        return 'purple';
      case '判断':
        return 'green';
      default:
        return 'orange';
    }
  };

  return (
    <Box
      style={{
        border: '1px solid #e5e7eb',
        borderRadius: '12px',
        padding: '20px',
        transition: 'border-color 0.2s',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = '#93c5fd';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = '#e5e7eb';
      }}
    >
      <Stack gap={12}>
        <Box style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
          <Box
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: '#3b82f6',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '14px',
              flexShrink: 0,
            }}
          >
            {index + 1}
          </Box>
          <Box style={{ flex: 1 }}>
            <Box style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <Badge color={getTypeColor(question.type)} variant="light" size="sm">
                {question.type}
              </Badge>
            </Box>
            <Text size="sm" fw={500} style={{ marginBottom: '12px', lineHeight: 1.6 }}>
              {question.title}
            </Text>

            {question.options && (
              <Box
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  marginBottom: '12px',
                  backgroundColor: '#f9fafb',
                  borderRadius: '8px',
                  padding: '12px',
                }}
              >
                {question.options.map((option, idx) => (
                  <Box key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Box
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        backgroundColor: 'white',
                        border: '1px solid #d1d5db',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '12px',
                        fontWeight: 500,
                      }}
                    >
                      {String.fromCharCode(65 + idx)}
                    </Box>
                    <Text size="sm" c="gray.7">
                      {option}
                    </Text>
                  </Box>
                ))}
              </Box>
            )}

            <Box
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#f0fdf4',
                borderRadius: '8px',
                padding: '8px 12px',
                border: '1px solid #bbf7d0',
              }}
            >
              <Text size="sm" c="gray.6">
                正确答案：
              </Text>
              <Text size="sm" fw={500} c="green.7">
                {question.answer}
              </Text>
            </Box>
          </Box>
        </Box>
      </Stack>
    </Box>
  );
}

