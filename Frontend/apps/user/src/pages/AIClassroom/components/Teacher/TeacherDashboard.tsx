import { useState, useEffect } from 'react';
import { 
  Users, 
  Clock, 
  ChartBar,
  TrendUp
} from '@phosphor-icons/react';
import { 
  Card, 
  Text, 
  Grid, 
  Group, 
  Stack,
  SegmentedControl,
  Select,
  Loader,
  Center
} from '@mantine/core';
import { 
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
import { getTeacherDashboardStats, type TeacherDashboardStats } from '../../../../api/aiClassroom';
import { getTeacherEnterprises } from '../../../../api/teacherEnterprise';
import { formatStudyDurationFromHours } from '../../../../utils/formatDuration';

const COLORS = ['#495057', '#868e96', '#adb5bd', '#dee2e6'];

const TeacherDashboard = () => {
  const [timePeriod, setTimePeriod] = useState<'week' | 'month' | 'year'>('week');
  const [selectedEnterprise, setSelectedEnterprise] = useState<string>('all');
  const [stats, setStats] = useState<TeacherDashboardStats | null>(null);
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
    const fetchStats = async () => {
      try {
        setLoading(true);
        const enterpriseId = selectedEnterprise !== 'all' ? Number(selectedEnterprise) : undefined;
        const data = await getTeacherDashboardStats(enterpriseId, timePeriod);
        setStats(data);
      } catch (error) {
        // 获取仪表盘统计数据失败，静默处理
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [timePeriod, selectedEnterprise]);

  // 格式化学时分布数据用于图表
  const hourDistributionData = stats?.hourDistribution?.map(item => ({
    range: item.range,
    count: item.count,
    name: item.range === '0-10h' ? '0-10小时' :
          item.range === '10-50h' ? '10-50小时' :
          item.range === '50-100h' ? '50-100小时' :
          item.range === '100h+' ? '100小时以上' : item.range
  })) || [];

  // 计算总学生数（用于计算百分比）
  const totalDistributionCount = hourDistributionData.reduce((sum, item) => sum + item.count, 0);

  // 格式化趋势数据用于图表
  const trendData = stats?.trendData?.map(item => ({
    date: item.date.length > 5 ? item.date.substring(5) : item.date, // 只显示月-日
    hours: item.hours || 0
  })) || [];

  return (
    <Stack gap="md">
      {/* 统计卡片 */}
      <Grid>
        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group gap="xs" mb="xs">
              <Users size={20} weight="duotone" />
              <Text size="sm" c="dimmed">总学生数</Text>
            </Group>
            {loading ? (
              <Center h={40}>
                <Loader size="sm" />
              </Center>
            ) : (
              <Text size="xl" fw={600}>{stats?.totalStudents || 0}</Text>
            )}
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group gap="xs" mb="xs">
              <Clock size={20} weight="duotone" />
              <Text size="sm" c="dimmed">总学时</Text>
            </Group>
            {loading ? (
              <Center h={40}>
                <Loader size="sm" />
              </Center>
            ) : (
              <Text size="xl" fw={600}>{formatStudyDurationFromHours(stats?.totalHours || 0)}</Text>
            )}
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group gap="xs" mb="xs">
              <ChartBar size={20} weight="duotone" />
              <Text size="sm" c="dimmed">平均学时</Text>
            </Group>
            {loading ? (
              <Center h={40}>
                <Loader size="sm" />
              </Center>
            ) : (
              <Text size="xl" fw={600}>{formatStudyDurationFromHours(stats?.averageHours || 0)}</Text>
            )}
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group gap="xs" mb="xs">
              <TrendUp size={20} weight="duotone" />
              <Text size="sm" c="dimmed">活跃率</Text>
            </Group>
            {loading ? (
              <Center h={40}>
                <Loader size="sm" />
              </Center>
            ) : (
              <Text size="xl" fw={600}>{((stats?.activityRate || 0) * 100).toFixed(1)}%</Text>
            )}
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
          <Stack gap="xs">
            <Text size="sm" fw={500}>时间段</Text>
            <SegmentedControl
              value={timePeriod}
              onChange={(value) => setTimePeriod(value as 'week' | 'month' | 'year')}
              data={[
                { label: '本周', value: 'week' },
                { label: '本月', value: 'month' },
                { label: '本年', value: 'year' },
              ]}
            />
          </Stack>
        </Group>
      </Card>

      {/* 学时分布 */}
      <Grid>
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Text fw={500} mb="md">学生学时分布</Text>
            {loading ? (
              <Center h={300}>
                <Loader />
              </Center>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                {hourDistributionData.length > 0 ? (
                  <PieChart>
                    <Pie
                      data={hourDistributionData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {hourDistributionData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number, name: string) => {
                        const percent = totalDistributionCount > 0 
                          ? ((value / totalDistributionCount) * 100).toFixed(1) 
                          : '0.0';
                        return [`${value}人 (${percent}%)`, name];
                      }}
                    />
                    <Legend />
                  </PieChart>
                ) : (
                  <Center h={300}>
                    <Text size="sm" c="dimmed">暂无数据</Text>
                  </Center>
                )}
              </ResponsiveContainer>
            )}
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 6 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Text fw={500} mb="md">学时趋势分析</Text>
            {loading ? (
              <Center h={300}>
                <Loader />
              </Center>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                {trendData.length > 0 ? (
                  <BarChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                    <Bar dataKey="hours" fill="#495057" radius={[4, 4, 0, 0]} name="学时" />
                  </BarChart>
                ) : (
                  <Center h={300}>
                    <Text size="sm" c="dimmed">暂无数据</Text>
                  </Center>
                )}
              </ResponsiveContainer>
            )}
          </Card>
        </Grid.Col>
      </Grid>

      {/* 课程学时统计 */}
      {/* TODO: 后端暂未提供课程学时统计数据，待后续实现 */}
    </Stack>
  );
};

export default TeacherDashboard;
