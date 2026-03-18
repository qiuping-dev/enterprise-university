import { useState, useEffect } from 'react';
import { 
  Pulse, 
  TrendUp, 
  Target, 
  Brain 
} from '@phosphor-icons/react';
import { 
  Card, 
  Text, 
  Grid, 
  Stack,
  Box,
  Loader,
  Alert
} from '@mantine/core';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  ResponsiveContainer, 
  Tooltip,
} from 'recharts';
import { getAnalyticsOverview, getGrades, getSuggestions } from '../../../api/aiClassroom';
import type { AnalyticsOverview, Grade, Suggestion } from '../../../api/aiClassroom';

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [gradeData, setGradeData] = useState<Grade[]>([]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const [overviewData, gradesData, suggestionsData] = await Promise.all([
          getAnalyticsOverview(),
          getGrades(),
          getSuggestions(),
        ]);
        
        setOverview(overviewData);
        setGradeData(gradesData);
        setSuggestions(suggestionsData);
      } catch (err) {
        setError('获取数据失败，请稍后重试');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <Stack align="center" justify="center" style={{ minHeight: '400px' }}>
        <Loader size="lg" />
        <Text c="dimmed">加载中...</Text>
      </Stack>
    );
  }

  if (error) {
    return (
      <Alert color="red" title="错误">
        {error}
      </Alert>
    );
  }

  const activityRate = overview?.activityRate ?? 0;
  const avgScore = overview?.avgScore ?? 0;
  const targetCompletionRate = overview?.targetCompletionRate ?? 0;
  const knowledgeMastery = overview?.knowledgeMastery ?? 0;

  return (
    <Stack gap="md">
      <Grid>
        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Box mb="xs">
              <Pulse size={20} weight="duotone" />
            </Box>
            <Text size="sm" c="dimmed" mb={4}>学习活跃度</Text>
            <Text size="xl" fw={600}>{activityRate}%</Text>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Box mb="xs">
              <TrendUp size={20} weight="duotone" />
            </Box>
            <Text size="sm" c="dimmed" mb={4}>平均成绩</Text>
            <Text size="xl" fw={600}>{avgScore}</Text>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Box mb="xs">
              <Target size={20} weight="duotone" />
            </Box>
            <Text size="sm" c="dimmed" mb={4}>目标达成率</Text>
            <Text size="xl" fw={600}>{targetCompletionRate}%</Text>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Box mb="xs">
              <Brain size={20} weight="duotone" />
            </Box>
            <Text size="sm" c="dimmed" mb={4}>知识掌握度</Text>
            <Text size="xl" fw={600}>{knowledgeMastery.toFixed(1)}%</Text>
          </Card>
        </Grid.Col>
      </Grid>

      <Grid>
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Text fw={500} mb="md">各科成绩</Text>
            {gradeData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={gradeData} layout="vertical" margin={{ top: 5, right: 20, left: 60, bottom: 5 }}>
                  <XAxis type="number" domain={[0, 100]} stroke="#868e96" fontSize={12} tickLine={false} />
                  <YAxis dataKey="subject" type="category" stroke="#868e96" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #dee2e6',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="score" fill="#495057" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Box style={{ height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Text c="dimmed">暂无成绩数据</Text>
              </Box>
            )}
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 6 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Text fw={500} mb="md">学习建议</Text>
            {suggestions.length > 0 ? (
              <Stack gap="xs">
                {suggestions.map((suggestion, index) => (
                  <Card 
                    key={index} 
                    padding="md" 
                    bg={suggestion.type === 'strength' ? 'green.0' : 'orange.0'} 
                    radius="md"
                  >
                    <Text size="sm">
                      <Text span fw={600} c={suggestion.type === 'strength' ? 'green.7' : 'orange.7'}>
                        {suggestion.title}
                      </Text>
                      {' - '}
                      {suggestion.content}
                    </Text>
                  </Card>
                ))}
              </Stack>
            ) : (
              <Box style={{ minHeight: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Text c="dimmed">暂无学习建议</Text>
              </Box>
            )}
          </Card>
        </Grid.Col>
      </Grid>
    </Stack>
  );
};

export default Analytics;
