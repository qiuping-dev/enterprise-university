import { useState, useEffect } from 'react';
import { 
  Clock, 
  BookOpen, 
  Trophy 
} from '@phosphor-icons/react';
import { 
  Card, 
  Text, 
  Progress, 
  Grid, 
  Group, 
  Stack,
  Select,
  SegmentedControl,
  Loader,
  Center
} from '@mantine/core';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  ResponsiveContainer, 
  Tooltip 
} from 'recharts';
import { 
  getDashboardStats, 
  getCourseProgressList, 
  getStudyHours,
  type DashboardStats,
  type CourseProgress,
  type StudyHours
} from '../../../api/aiClassroom';
import { formatStudyDurationFromHours } from '../../../utils/formatDuration';

const formatStudyDuration = formatStudyDurationFromHours;

const Dashboard = () => {
  const [timePeriod, setTimePeriod] = useState<string>('week');
  const [courseStatus, setCourseStatus] = useState<string>('all');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [courseProgress, setCourseProgress] = useState<CourseProgress[]>([]);
  const [studyHoursData, setStudyHoursData] = useState<StudyHours | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 加载统计数据
  useEffect(() => {
    loadDashboardData();
  }, []);

  // 当时间段改变时，重新加载学习时长数据
  useEffect(() => {
    loadStudyHours();
  }, [timePeriod]);

  // 当课程状态改变时，重新加载课程列表
  useEffect(() => {
    if (!loading) {
      loadCourseProgress();
    }
  }, [courseStatus]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [statsData] = await Promise.all([
        getDashboardStats(),
        loadCourseProgress(),
        loadStudyHours()
      ]);
      setStats(statsData);
    } catch (err: any) {
      setError(err.message || '加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const loadCourseProgress = async () => {
    try {
      const response = await getCourseProgressList(1, 100, courseStatus as 'all' | 'in-progress' | 'completed');
      setCourseProgress(response.list || []);
    } catch (err: any) {
      // 静默处理错误
    }
  };

  const loadStudyHours = async () => {
    try {
      const data = await getStudyHours(undefined, undefined, timePeriod as 'week' | 'month' | 'year');
      setStudyHoursData(data);
    } catch (err: any) {
      // 静默处理错误
    }
  };

  if (loading) {
    return (
      <Center h={400}>
        <Loader size="lg" />
      </Center>
    );
  }

  if (error) {
    return (
      <Center h={400}>
        <Text c="red">{error}</Text>
      </Center>
    );
  }

  const currentData = studyHoursData?.dailyData || [];
  const totalHours = studyHoursData?.totalHours || 0;

  return (
    <Stack gap="md">
      <Grid>
        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group gap="xs" mb="xs">
              <Clock size={20} weight="duotone" />
              <Text size="sm" c="dimmed">累计学时</Text>
            </Group>
            <Text size="xl" fw={600}>{formatStudyDuration(stats?.totalHours || 0)}</Text>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group gap="xs" mb="xs">
              <BookOpen size={20} weight="duotone" />
              <Text size="sm" c="dimmed">已完成课程</Text>
            </Group>
            <Text size="xl" fw={600}>{stats?.coursesCompleted || 0}</Text>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group gap="xs" mb="xs">
              <BookOpen size={20} weight="duotone" />
              <Text size="sm" c="dimmed">进行中课程</Text>
            </Group>
            <Text size="xl" fw={600}>{stats?.coursesInProgress || 0}</Text>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group gap="xs" mb="xs">
              <Trophy size={20} weight="duotone" />
              <Text size="sm" c="dimmed">成就徽章</Text>
            </Group>
            <Text size="xl" fw={600}>{stats?.achievements || 0}</Text>
          </Card>
        </Grid.Col>
      </Grid>

      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Group justify="space-between" mb="md">
          <Text fw={500}>学习时长统计</Text>
          <SegmentedControl
            value={timePeriod}
            onChange={setTimePeriod}
            data={[
              { label: '本周', value: 'week' },
              { label: '本月', value: 'month' },
              { label: '本年', value: 'year' },
            ]}
            size="sm"
          />
        </Group>
        <Group mb="md">
          <Text size="sm" c="dimmed">总时长：</Text>
          <Text size="lg" fw={600}>{formatStudyDuration(totalHours)}</Text>
        </Group>
        {currentData.length > 0 ? (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={currentData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="day" stroke="#868e96" fontSize={12} tickLine={false} />
              <YAxis stroke="#868e96" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #dee2e6',
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
                cursor={{ fill: '#f1f3f5' }}
                formatter={(value: number) => [formatStudyDuration(value), '学习时长']}
              />
              <Bar dataKey="hours" fill="#495057" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <Text size="sm" c="dimmed" ta="center" py="xl">暂无学习时长数据</Text>
        )}
      </Card>

      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Group justify="space-between" mb="md">
          <Text fw={500}>课程进度</Text>
          <Select
            value={courseStatus}
            onChange={(value) => setCourseStatus(value || 'all')}
            data={[
              { label: '全部', value: 'all' },
              { label: '进行中', value: 'in-progress' },
              { label: '已完成', value: 'completed' },
            ]}
            size="sm"
            style={{ width: 120 }}
          />
        </Group>
        <Stack gap="md">
          {courseProgress.length === 0 ? (
            <Text size="sm" c="dimmed" ta="center" py="xl">暂无课程数据</Text>
          ) : (
            courseProgress.map((course) => (
              <div key={course.courseId}>
                <Group justify="space-between" mb="xs">
                  <Text size="sm" fw={500}>{course.courseName}</Text>
                  <Group gap="xs">
                    <Text size="sm" c="dimmed">{course.progress}%</Text>
                    {course.status === 'completed' && (
                      <Text size="xs" c="green">已完成</Text>
                    )}
                    {course.status === 'in-progress' && (
                      <Text size="xs" c="blue">进行中</Text>
                    )}
                  </Group>
                </Group>
                <Progress value={course.progress} color="dark" size="sm" radius="xl" />
                <Group justify="flex-end" mt={4}>
                  <Text size="xs" c="dimmed">{formatStudyDuration(course.hours)}</Text>
                </Group>
              </div>
            ))
          )}
        </Stack>
      </Card>
    </Stack>
  );
};

export default Dashboard;
