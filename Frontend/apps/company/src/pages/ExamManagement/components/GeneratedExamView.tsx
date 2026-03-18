import {
  Paper,
  Text,
  Stack,
  ScrollArea,
  Button,
  Group,
  Box,
  Grid,
  Badge,
} from '@mantine/core';
import { Download, Clock, Target } from '@phosphor-icons/react';
import type { GeneratedExam } from '../types';

interface GeneratedExamViewProps {
  exam: GeneratedExam;
  onDownload: () => void;
  onNewExam: () => void;
}

export function GeneratedExamView({
  exam,
  onDownload,
  onNewExam,
}: GeneratedExamViewProps) {
  return (
    <div className="h-full flex flex-col overflow-hidden bg-white/90 backdrop-blur-xl rounded-3xl shadow-lg shadow-blue-100/50 border border-white/50">
      <div className="px-6 py-4 border-b border-gray-100 flex-shrink-0">
        <Group justify="space-between" align="flex-start" wrap="nowrap">
          <Box>
            <Text fw={600} c="gray.8" size="lg">
              {exam.title}
            </Text>
            <Text size="sm" c="dimmed" mt="xs">
              课程：{exam.courseName} · 生成时间：{exam.createTime}
            </Text>
          </Box>
          <Group gap="xs">
            <Button
              leftSection={<Download size={18} />}
              variant="light"
              color="green"
              onClick={onDownload}
              style={{
                backgroundColor: '#f0fdf4',
                color: '#16a34a',
                '&:hover': {
                  backgroundColor: '#dcfce7',
                },
              }}
            >
              下载试卷
            </Button>
            <Button
              variant="light"
              color="blue"
              onClick={onNewExam}
              style={{
                backgroundColor: '#eff6ff',
                color: '#2563eb',
                '&:hover': {
                  backgroundColor: '#dbeafe',
                },
              }}
            >
              重新组卷
            </Button>
          </Group>
        </Group>
      </div>

      <ScrollArea className="flex-1 min-h-0" p="md">
        <Box maw={896} mx="auto">
          <Stack gap="xl">
            {/* 试卷头部信息 */}
            <Paper
              p="xl"
              style={{
                background: 'linear-gradient(to right, #eff6ff, #eef2ff)',
                borderRadius: '16px',
                border: '1px solid #bfdbfe',
              }}
            >
              <Stack align="center" gap="md">
                <Text fw={700} size="xl" c="blue.9">
                  {exam.title}
                </Text>
                <Group gap="lg" justify="center" wrap="wrap">
                  <Text size="sm" c="gray.6">
                    课程：{exam.courseName}
                  </Text>
                  <Text size="sm" c="gray.6">
                    总分：{exam.totalScore}分
                  </Text>
                  <Text size="sm" c="gray.6">
                    题量：{exam.questions.length}道
                  </Text>
                </Group>
                <Group gap="md" justify="center" wrap="wrap" mt="xs">
                  <Badge
                    leftSection={<Clock size={14} />}
                    variant="light"
                    color="blue"
                    size="lg"
                    style={{
                      padding: '6px 12px',
                      borderRadius: '8px',
                    }}
                  >
                    考试时长：{exam.examDuration}分钟
                  </Badge>
                  <Badge
                    leftSection={<Target size={14} />}
                    variant="light"
                    color={exam.passingScore <= exam.totalScore * 0.6 ? 'green' : exam.passingScore <= exam.totalScore * 0.8 ? 'yellow' : 'red'}
                    size="lg"
                    style={{
                      padding: '6px 12px',
                      borderRadius: '8px',
                    }}
                  >
                    合格分数：{exam.passingScore}分
                  </Badge>
                </Group>
                <Box
                  w="100%"
                  pt="md"
                  mt="md"
                  style={{ borderTop: '1px solid #bfdbfe' }}
                >
                  <Grid>
                    {['选择题', '填空题', '判断题', '问答题'].map((type) => {
                      const typeQuestions = exam.questions.filter((q) => q.type === type);
                      if (typeQuestions.length === 0) return null;
                      return (
                        <Grid.Col key={type} span={3}>
                          <Stack align="center" gap="xs">
                            <Text size="xs" c="dimmed">
                              {type}
                            </Text>
                            <Text fw={600} c="blue.6">
                              {typeQuestions.length}道
                            </Text>
                          </Stack>
                        </Grid.Col>
                      );
                    })}
                  </Grid>
                </Box>
              </Stack>
            </Paper>

            {/* 试卷内容 */}
            {['选择题', '填空题', '判断题', '问答题']
              .filter((type) => exam.questions.some((q) => q.type === type))
              .map((type, sectionIndex) => {
                const typeQuestions = exam.questions.filter((q) => q.type === type);
                const chineseNumbers = ['一', '二', '三', '四'];
                const chineseNumber = chineseNumbers[sectionIndex];

                return (
                  <Stack key={type} gap="md">
                    <Group gap="md">
                      <Text fw={500} c="gray.8" size="lg">
                        {chineseNumber}、{type}
                      </Text>
                      <Text size="sm" c="dimmed">
                        （共{typeQuestions.length}题，每题{typeQuestions[0].score}分）
                      </Text>
                    </Group>
                  <Stack gap="xl" pl="md">
                    {typeQuestions.map((question, index) => (
                      <Stack key={question.id} gap="xs">
                        <Text c="gray.7">
                          <Text component="span" c="blue.6" fw={500} mr="xs">
                            {index + 1}.
                          </Text>
                          {question.content}
                        </Text>
                        {type === '选择题' && (
                          <Stack gap="xs" pl="xl">
                            <Text size="sm" c="gray.6">
                              A. 选项A
                            </Text>
                            <Text size="sm" c="gray.6">
                              B. 选项B
                            </Text>
                            <Text size="sm" c="gray.6">
                              C. 选项C
                            </Text>
                            <Text size="sm" c="gray.6">
                              D. 选项D
                            </Text>
                          </Stack>
                        )}
                        {(type === '填空题' || type === '问答题') && (
                          <Box
                            pl="xl"
                            py="xl"
                            style={{
                              borderBottom: '1px dashed #cbd5e1',
                            }}
                          />
                        )}
                      </Stack>
                    ))}
                  </Stack>
                </Stack>
              );
            })}
          </Stack>
        </Box>
      </ScrollArea>
    </div>
  );
}

