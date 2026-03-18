import { useState, useEffect } from 'react';
import { 
  Pulse, 
  CheckCircle,
  Trophy,
  Lightbulb
} from '@phosphor-icons/react';
import { 
  Card, 
  Text, 
  Grid, 
  Group, 
  Stack,
  Select,
  Loader,
  Center
} from '@mantine/core';
import { 
  LineChart, 
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis, 
  YAxis, 
  ResponsiveContainer, 
  Tooltip,
  Legend
} from 'recharts';
import { getTeacherAnalytics, type TeacherAnalytics as TeacherAnalyticsData } from '../../../../api/aiClassroom';
import { getTeacherEnterprises } from '../../../../api/teacherEnterprise';

const TeacherAnalytics = () => {
  const [selectedEnterprise, setSelectedEnterprise] = useState<string>('all');
  const [timePeriod, setTimePeriod] = useState<'week' | 'month' | 'year'>('week');
  const [analytics, setAnalytics] = useState<TeacherAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [enterprises, setEnterprises] = useState<Array<{ value: string; label: string }>>([
    { value: 'all', label: '全部企业' }
  ]);

  // 获取企业列表
  useEffect(() => {
    const fetchEnterprises = async () => {
      try {
        const enterpriseList = await getTeacherEnterprises();
        // 只显示状态为通过的企业（status === 1）
        const activeEnterprises = enterpriseList
          .filter(enterprise => enterprise.status === 1 && enterprise.enterpriseId)
          .map(enterprise => ({
            value: String(enterprise.enterpriseId!),
            label: enterprise.companyName
          }));
        setEnterprises([{ value: 'all', label: '全部企业' }, ...activeEnterprises]);
      } catch (error) {
        // 获取企业列表失败，静默处理
      }
    };

    fetchEnterprises();
  }, []);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const enterpriseId = selectedEnterprise !== 'all' ? Number(selectedEnterprise) : undefined;
        const data = await getTeacherAnalytics(enterpriseId, timePeriod);
        setAnalytics(data);
      } catch (error) {
        // 获取数据分析失败，静默处理
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [timePeriod, selectedEnterprise]);

  // 格式化学识掌握度（可能是对象或数字）
  const knowledgeMasteryValue = typeof analytics?.knowledgeMastery === 'number' 
    ? analytics.knowledgeMastery 
    : Object.values(analytics?.knowledgeMastery || {}).reduce((sum, val) => sum + val, 0) / (Object.keys(analytics?.knowledgeMastery || {}).length || 1);

  // 格式化活跃度趋势数据
  const activityTrendData = analytics?.activityTrend?.map(item => ({
    date: item.date.length > 5 ? item.date.substring(5) : item.date,
    rate: ((item.rate || 0) * 100) // 后端返回0-1，这里转为百分比展示
  })) || [];

  // 检查活跃度趋势是否有数据（有rate > 0的数据）
  const hasActivityTrendData = activityTrendData.length > 0 && activityTrendData.some(item => item.rate > 0);

  // 格式化完成情况分析数据
  const completionAnalysisData = analytics?.completionAnalysis?.courses || [];

  // 检查课程完成情况是否有数据
  const hasCompletionData = completionAnalysisData.length > 0;

  // 格式化成绩分布数据
  const gradeDistributionData = (() => {
    const data = analytics?.gradeDistribution || [];
    const total = data.reduce((sum, item) => sum + (item.count || 0), 0);
    
    return data.map(item => {
      let name = item.range;
      let color = '#51cf66';
      if (item.range === '0-60' || item.range.includes('<60')) {
        name = '不及格(<60)';
        color = '#ff8787';
      } else if (item.range === '60-80' || item.range.includes('60-79')) {
        name = '及格(60-79)';
        color = '#ffd43b';
      } else if (item.range === '80-90' || item.range.includes('80-89')) {
        name = '良好(80-89)';
        color = '#74c0fc';
      } else if (item.range === '90-100' || item.range.includes('90-100')) {
        name = '优秀(90-100)';
        color = '#51cf66';
      }
      const count = item.count || 0;
      const percent = total > 0 ? count / total : 0;
      return {
        grade: item.range,
        count,
        name,
        color,
        percent
      };
    });
  })();

  // 检查成绩分布是否有数据（总count > 0）
  const hasGradeDistributionData = gradeDistributionData.some(item => item.count > 0);

  // 初始加载时显示加载状态
  if (loading && !analytics) {
    return (
      <Center py="xl">
        <Loader />
      </Center>
    );
  }

  return (
    <Stack gap="md">
      {/* 分析概览卡片 */}
      <Grid>
        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder style={{ position: 'relative' }}>
            {loading && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 10,
                borderRadius: '8px'
              }}>
                <Loader size="sm" />
              </div>
            )}
            <Group gap="xs" mb="xs">
              <Pulse size={20} weight="duotone" />
              <Text size="sm" c="dimmed">学习活跃度</Text>
            </Group>
            <Text size="xl" fw={600}>{((analytics?.activityRate || 0) * 100).toFixed(1)}%</Text>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder style={{ position: 'relative' }}>
            {loading && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 10,
                borderRadius: '8px'
              }}>
                <Loader size="sm" />
              </div>
            )}
            <Group gap="xs" mb="xs">
              <CheckCircle size={20} weight="duotone" />
              <Text size="sm" c="dimmed">平均完成率</Text>
            </Group>
            <Text size="xl" fw={600}>{((analytics?.averageCompletionRate || 0) * 100).toFixed(1)}%</Text>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder style={{ position: 'relative' }}>
            {loading && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 10,
                borderRadius: '8px'
              }}>
                <Loader size="sm" />
              </div>
            )}
            <Group gap="xs" mb="xs">
              <Trophy size={20} weight="duotone" />
              <Text size="sm" c="dimmed">平均成绩</Text>
            </Group>
            <Text size="xl" fw={600}>
              {analytics?.averageScore ? Number(analytics.averageScore).toFixed(1) : '0'}分
            </Text>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder style={{ position: 'relative' }}>
            {loading && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 10,
                borderRadius: '8px'
              }}>
                <Loader size="sm" />
              </div>
            )}
            <Group gap="xs" mb="xs">
              <Lightbulb size={20} weight="duotone" />
              <Text size="sm" c="dimmed">知识掌握度</Text>
            </Group>
            <Text size="xl" fw={600}>{knowledgeMasteryValue.toFixed(1)}%</Text>
          </Card>
        </Grid.Col>
      </Grid>

      {/* 筛选条件 */}
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Group gap="md">
          <Select
            label="企业筛选"
            placeholder="选择企业"
            data={enterprises}
            value={selectedEnterprise}
            onChange={(value) => setSelectedEnterprise(value || 'all')}
            style={{ width: 200 }}
          />
          <Select
            label="时间段"
            placeholder="选择时间段"
            data={[
              { value: 'week', label: '最近一周' },
              { value: 'month', label: '最近一月' },
              { value: 'year', label: '最近一年' },
            ]}
            value={timePeriod}
            onChange={(value) => setTimePeriod((value || 'week') as 'week' | 'month' | 'year')}
            style={{ width: 200 }}
          />
        </Group>
      </Card>

      {/* 活跃度趋势 & 课程完成情况（桌面端并排，移动端堆叠） */}
      <Grid>
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder style={{ position: 'relative' }}>
            {loading && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 10,
                borderRadius: '8px'
              }}>
                <Loader size="sm" />
              </div>
            )}
            <Text fw={500} mb="md">活跃度趋势</Text>
            <ResponsiveContainer width="100%" height={300}>
              {hasActivityTrendData ? (
                <LineChart data={activityTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="date" stroke="#868e96" fontSize={12} tickLine={false} />
                  <YAxis stroke="#868e96" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #dee2e6',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                    cursor={{ fill: '#f1f3f5' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="rate"
                    stroke="#495057"
                    strokeWidth={2}
                    name="活跃度(%)"
                  />
                </LineChart>
              ) : (
                <Center h={300}>
                  <Text size="sm" c="dimmed">暂无数据</Text>
                </Center>
              )}
            </ResponsiveContainer>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 6 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder style={{ position: 'relative' }}>
            {loading && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 10,
                borderRadius: '8px'
              }}>
                <Loader size="sm" />
              </div>
            )}
            <Text fw={500} mb="md">课程完成情况</Text>
            <ResponsiveContainer width="100%" height={300}>
              {hasCompletionData ? (
                <BarChart data={completionAnalysisData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis
                    dataKey="courseName"
                    stroke="#868e96"
                    fontSize={12}
                    tickLine={false}
                    interval={0}
                    angle={-20}
                    textAnchor="end"
                    height={50}
                  />
                  <YAxis stroke="#868e96" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #dee2e6',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                    cursor={{ fill: '#f1f3f5' }}
                  />
                  <Bar dataKey="completionRate" fill="#495057" radius={[4, 4, 0, 0]} name="完成率(%)" />
                </BarChart>
              ) : (
                <Center h={300}>
                  <Text size="sm" c="dimmed">暂无数据</Text>
                </Center>
              )}
            </ResponsiveContainer>
          </Card>
        </Grid.Col>
      </Grid>

      {/* 成绩分析 */}
      <Grid>
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder style={{ position: 'relative' }}>
            {loading && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 10,
                borderRadius: '8px'
              }}>
                <Loader size="sm" />
              </div>
            )}
            <Text fw={500} mb="md">成绩分布</Text>
            <ResponsiveContainer width="100%" height={300}>
              {hasGradeDistributionData ? (
                <PieChart>
                  <Pie
                    data={gradeDistributionData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {gradeDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const data = payload[0];
                      // 使用我们在数据格式化时计算的 percent
                      const percent = (data.payload as any)?.percent ?? 0;
                      const name = (data.payload as any)?.name ?? data.name ?? '';
                      const value = data.value ?? 0;
                      return (
                        <div style={{
                          backgroundColor: 'white',
                          border: '1px solid #dee2e6',
                          borderRadius: '8px',
                          padding: '8px 12px',
                          fontSize: '12px',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                        }}>
                          <div>{`${name}: ${value}人 (${(percent * 100).toFixed(1)}%)`}</div>
                        </div>
                      );
                    }}
                  />
                  <Legend 
                    verticalAlign="bottom"
                    height={36}
                    formatter={(_value, entry: any) => {
                      // 使用我们在数据格式化时计算的 percent
                      const percent = entry.payload?.percent ?? 0;
                      return `${entry.payload?.name || ''}: ${(percent * 100).toFixed(1)}%`;
                    }}
                  />
                </PieChart>
              ) : (
                <Center h={300}>
                  <Text size="sm" c="dimmed">暂无数据</Text>
                </Center>
              )}
            </ResponsiveContainer>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 6 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder style={{ position: 'relative' }}>
            {loading && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 10,
                borderRadius: '8px'
              }}>
                <Loader size="sm" />
              </div>
            )}
            <Text fw={500} mb="md">学习建议</Text>
            <Stack gap="md">
              {analytics?.suggestions && analytics.suggestions.length > 0 ? (
                analytics.suggestions.map((suggestion, index) => (
                  <Card key={index} padding="md" withBorder style={{ backgroundColor: '#f8f9fa' }}>
                    <Group gap="xs" mb="xs">
                      <Lightbulb size={16} weight="duotone" />
                      <Text size="sm" fw={500}>{suggestion.title}</Text>
                    </Group>
                    <Text size="sm" c="dimmed">{suggestion.content}</Text>
                  </Card>
                ))
              ) : (
                <Text size="sm" c="dimmed">暂无学习建议</Text>
              )}
            </Stack>
          </Card>
        </Grid.Col>
      </Grid>
    </Stack>
  );
};

export default TeacherAnalytics;
