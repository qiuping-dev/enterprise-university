import { useEffect, useState, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Paper, Stack, Text, Title, Button, Badge, Loader, Center } from '@mantine/core';
import { XCircle, House, ArrowClockwise, PaperPlaneTilt } from '@phosphor-icons/react';
import { useAuth } from '../../auth/AuthContext';
import { getMyTeacherApplications, type TeacherInfo } from '../../api/teacherInfo';
import { notifications } from '@mantine/notifications';

export default function Rejected() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [application, setApplication] = useState<TeacherInfo | null>(null);
  
  // 使用 useRef 防止重复请求
  const fetchingRef = useRef(false);
  const hasFetchedRef = useRef(false);
  
  // 使用 useMemo 稳定 userId，避免 user 对象变化导致重复调用
  const userId = useMemo(() => {
    return user?.userId || (user as any)?.id || localStorage.getItem('user_userId');
  }, [user?.userId, (user as any)?.id]);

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
        
        // 获取当前用户的申请列表，筛选被驳回状态
        // 后端接口会自动从token中获取用户信息
        const response = await getMyTeacherApplications('', '', 1, 10, 2);
        
        // 查找最新的被驳回申请
        const rejectedApp = response.list.find(app => app.status === 2);
        
        if (rejectedApp) {
          setApplication(rejectedApp);
        } else {
          // 如果没有被驳回的申请，跳转到申请页面
          notifications.show({
            title: '未找到申请',
            message: '未找到被驳回的申请',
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

  const handleGoHome = () => {
    navigate('/');
  };

  const handleReapply = () => {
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
                未找到被驳回的申请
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
            <div className="w-32 h-32 rounded-full bg-red-50 flex items-center justify-center">
              <XCircle size={64} weight="fill" className="text-red-500" />
            </div>

            {/* 标题和状态标签 */}
            <Stack align="center" gap="md">
              <Title order={2} size="2rem" fw={700} className="text-gray-800 text-center">
                申请未通过
              </Title>
              <Badge size="lg" color="red" variant="light" className="px-4 py-2">
                未通过
              </Badge>
              <Text size="sm" c="dimmed" className="text-center text-gray-600">
                很抱歉，您的教师入驻申请未通过审核
              </Text>
            </Stack>

            {/* 消息内容 */}
            <div className="w-full bg-gray-50 rounded-xl p-6 mt-4">
              <Text size="md" className="text-gray-700 leading-relaxed whitespace-pre-line">
                尊敬的{application.fullName}，很抱歉，您的世界企业大学职业技能教师入驻申请未通过审核。
              </Text>

              {/* 审核意见（如果有） */}
              {application.reviewComments && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <Text size="sm" fw={600} className="text-gray-800 mb-2">
                    审核意见：
                  </Text>
                  <Text size="sm" className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {application.reviewComments}
                  </Text>
                </div>
              )}
            </div>

            {/* 申请信息摘要 */}
            <div className="w-full bg-red-50 rounded-xl p-6 mt-4">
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
                <div className="flex justify-between">
                  <span className="text-gray-600">审核时间：</span>
                  <span className="font-medium">
                    {application.updatedAt ? new Date(application.updatedAt).toLocaleString('zh-CN') : '未知'}
                  </span>
                </div>
              </div>
            </div>

            {/* 操作按钮 */}
            <div className="flex flex-col sm:flex-row gap-4 w-full mt-6">
              <Button
                size="lg"
                radius="xl"
                leftSection={<PaperPlaneTilt size={20} />}
                onClick={handleReapply}
                className="flex-1 bg-[#0F4C81] hover:bg-[#0F4C81]/90 text-white"
              >
                重新申请
              </Button>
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
                leftSection={<House size={20} />}
                onClick={handleGoHome}
                className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                返回首页
              </Button>
            </div>
          </Stack>
        </Paper>
      </Container>
    </div>
  );
}

