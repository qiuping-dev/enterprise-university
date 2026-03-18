import { useEffect, useState, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Paper, Stack, Text, Title, Button, Badge, Loader, Center } from '@mantine/core';
import { Clock, ArrowLeft, ArrowClockwise } from '@phosphor-icons/react';
import { useAuth } from '../../auth/AuthContext';
import { getMyTeacherApplications, type TeacherInfo } from '../../api/teacherInfo';
import { notifications } from '@mantine/notifications';

export default function PendingReview() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [application, setApplication] = useState<TeacherInfo | null>(null);
  
  // 使用 useRef 防止重复请求
  const fetchingRef = useRef(false);
  const hasFetchedRef = useRef(false);
  
  // 使用 useMemo 稳定 userId，避免 user 对象变化导致重复调用
  const userId = useMemo(() => {
    const id = user?.userId || (user as any)?.id || localStorage.getItem('user_userId');
    return id;
  }, [user?.userId, (user as any)?.id]);

  // 组件挂载/卸载追踪
  useEffect(() => {
    return () => {
      // 组件卸载时重置标志
      fetchingRef.current = false;
      hasFetchedRef.current = false;
    };
  }, []);

  useEffect(() => {
    // 如果正在请求中，直接返回
    if (fetchingRef.current) {
      return;
    }
    
    // 如果没有用户ID，跳转到申请页面
    if (!userId) {
      if (!hasFetchedRef.current) {
        hasFetchedRef.current = true;
        navigate('/application');
      }
      return;
    }

    // 如果已经获取过数据，不再重复获取
    if (hasFetchedRef.current) {
      return;
    }

    const fetchApplication = async () => {
      // 防止并发请求
      if (fetchingRef.current) {
        return;
      }

      try {
        fetchingRef.current = true;
        hasFetchedRef.current = true;
        setLoading(true);
        
        // 获取当前用户的申请列表（不限制状态，获取所有申请）
        // 后端接口会自动从token中获取用户信息
        const response = await getMyTeacherApplications('', '', 1, 10);
        
        // 确保 response.list 存在且是数组
        const applicationList = Array.isArray(response.list) ? response.list : [];
        
        // 查找最新的待审核申请（状态为0）
        const pendingApp = applicationList.find(app => app.status === 0);
        
        // 查找已通过的申请（状态为1）
        const approvedApp = applicationList.find(app => app.status === 1);
        
        if (pendingApp) {
          // 如果有待审核的申请，显示待审核页面
          setApplication(pendingApp);
        } else if (approvedApp) {
          // 如果有已通过的申请，跳转到首页
          notifications.show({
            title: '申请已通过',
            message: '您的教师入驻申请已通过审核',
            color: 'green',
          });
          navigate('/');
        } else {
          // 如果没有待审核或已通过的申请，跳转到申请页面
          notifications.show({
            title: '未找到申请',
            message: '未找到待审核的申请，请先提交申请',
            color: 'blue',
          });
          navigate('/application');
        }
      } catch (error: any) {
        notifications.show({
          title: '获取失败',
          message: error?.message || '获取申请信息失败，请稍后重试',
          color: 'red',
        });
        // 请求失败时重置标志，允许重试
        hasFetchedRef.current = false;
      } finally {
        setLoading(false);
        fetchingRef.current = false;
      }
    };

    fetchApplication();
    // 只依赖 userId，而不是整个 user 对象
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const handleRefresh = () => {
    window.location.reload();
  };

  const handleGoBack = () => {
    navigate('/application');
  };

  if (loading) {
    return (
      <div className="bg-[#F5F7FA] min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <Container size="md" className="max-w-2xl mx-auto">
          <Paper shadow="lg" radius="xl" p={{ base: 24, sm: 32, md: 40 }} className="bg-white">
            <Center>
              <Loader size="lg" />
            </Center>
          </Paper>
        </Container>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="bg-[#F5F7FA] min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <Container size="md" className="max-w-2xl mx-auto">
          <Paper shadow="lg" radius="xl" p={{ base: 24, sm: 32, md: 40 }} className="bg-white">
            <Stack align="center" gap="xl">
              <Text size="lg" className="text-gray-700">
                未找到待审核的申请
              </Text>
              <Button onClick={handleGoBack} className="bg-[#0F4C81] hover:bg-[#0F4C81]/90 text-white">
                前往申请页面
              </Button>
            </Stack>
          </Paper>
        </Container>
      </div>
    );
  }

  return (
    <div className="bg-[#F5F7FA] min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <Container size="md" className="max-w-2xl mx-auto">
        <Paper shadow="lg" radius="xl" p={{ base: 24, sm: 32, md: 40 }} className="bg-white">
          <Stack align="center" gap="xl">
            {/* 状态图标 */}
            <div className="w-32 h-32 rounded-full bg-blue-50 flex items-center justify-center">
              <Clock size={64} weight="duotone" className="text-blue-500" />
            </div>

            {/* 标题和状态标签 */}
            <Stack align="center" gap="md">
              <Title order={2} size="2rem" fw={700} className="text-gray-800 text-center">
                申请已提交
              </Title>
              <Badge size="lg" color="blue" variant="light" className="px-4 py-2">
                待审核
              </Badge>
              <Text size="sm" c="dimmed" className="text-center text-gray-600">
                您的教师入驻申请已成功提交
              </Text>
            </Stack>

            {/* 消息内容 */}
            <div className="w-full bg-gray-50 rounded-xl p-6 mt-4">
              <Text size="md" className="text-gray-700 leading-relaxed whitespace-pre-line">
                尊敬的{application.fullName}，您的世界企业大学职业技能教师入驻申请已提交成功。我们将在3个工作日内完成审核，审核结果将通过您填写的邮箱（{application.email}）或手机短信（{application.phone}）通知您，请耐心等待。
              </Text>
            </div>

            {/* 申请信息摘要 */}
            <div className="w-full bg-blue-50 rounded-xl p-6 mt-4">
              <Text size="sm" fw={600} className="text-gray-800 mb-3">
                申请信息摘要：
              </Text>
              <div className="space-y-2 text-sm text-gray-700">
                <div className="flex justify-between">
                  <span className="text-gray-600">姓名：</span>
                  <span className="font-medium">{application.fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">授课方向：</span>
                  <span className="font-medium">{application.subject}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">提交时间：</span>
                  <span className="font-medium">
                    {application.createdAt ? new Date(application.createdAt).toLocaleString('zh-CN') : '未知'}
                  </span>
                </div>
              </div>
            </div>

            {/* 操作按钮 */}
            <div className="flex flex-col sm:flex-row gap-4 w-full mt-6">
              <Button
                size="lg"
                radius="xl"
                variant="outline"
                leftSection={<ArrowClockwise size={20} />}
                onClick={handleRefresh}
                className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                刷新状态
              </Button>
              <Button
                size="lg"
                radius="xl"
                variant="outline"
                leftSection={<ArrowLeft size={20} />}
                onClick={handleGoBack}
                className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                返回申请页面
              </Button>
            </div>
          </Stack>
        </Paper>
      </Container>
    </div>
  );
}

