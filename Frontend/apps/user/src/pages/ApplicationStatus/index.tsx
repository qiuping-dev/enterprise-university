import { useEffect, useState, useRef, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Container, Paper, Stack, Text, Title, Button, Badge, Loader, Center } from '@mantine/core';
import {
  Clock,
  XCircle,
  CheckCircle,
  ArrowLeft,
  House,
} from '@phosphor-icons/react';
import { useAuth } from '../../auth/AuthContext';
import { getMyTeacherApplications, type TeacherInfo } from '../../api/teacherInfo';
import { notifications } from '@mantine/notifications';

interface LocationState {
  status?: number; // 0-待审核, 1-通过, 2-驳回
  reviewComments?: string;
  fullName?: string;
}

export default function ApplicationStatus() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const state = (location.state as LocationState) || {};
  const [loading, setLoading] = useState(!state.status);
  const [application, setApplication] = useState<TeacherInfo | null>(null);
  
  // 使用 useRef 防止重复请求
  const fetchingRef = useRef(false);
  const hasFetchedRef = useRef(false);
  
  // 使用 useMemo 稳定 userId，避免 user 对象变化导致重复调用
  const userId = useMemo(() => {
    return user?.userId || (user as any)?.id || localStorage.getItem('user_userId');
  }, [user?.userId, (user as any)?.id]);

  // 如果没有状态信息，从后端获取
  useEffect(() => {
    // 如果已经有状态信息，直接使用
    if (state.status !== undefined) {
      setLoading(false);
      return;
    }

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
        
        // 获取当前用户的申请列表
        // 后端接口会自动从token中获取用户信息
        const response = await getMyTeacherApplications('', '', 1, 10);
        
        // 查找最新的申请（优先查找待审核或已通过的）
        const latestApp = response.list.find(app => app.status === 0 || app.status === 1) || response.list[0];
        
        if (latestApp) {
          setApplication(latestApp);
          // 根据状态跳转到对应页面
          if (latestApp.status === 0) {
            navigate('/pending-review');
            return;
          } else if (latestApp.status === 2) {
            navigate('/rejected');
            return;
          } else if (latestApp.status === 1) {
            navigate('/');
            return;
          }
        } else {
          // 如果没有申请，跳转到申请页面
          notifications.show({
            title: '未找到申请',
            message: '未找到申请记录，请先提交申请',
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
        navigate('/application');
      } finally {
        setLoading(false);
        fetchingRef.current = false;
      }
    };

    fetchApplication();
    // 只依赖 userId 和 state.status，而不是整个 user 对象
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.status, userId]);

  const status = application?.status ?? state.status ?? 0;
  const reviewComments = application?.reviewComments ?? state.reviewComments;
  const fullName = application?.fullName ?? state.fullName ?? '您';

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

  const getStatusConfig = () => {
    switch (status) {
      case 0: // 待审核
        return {
          icon: <Clock size={64} weight="duotone" className="text-blue-500" />,
          title: '申请已提交',
          description: '您的教师入驻申请已成功提交',
          statusText: '待审核',
          statusColor: 'blue',
          message: `尊敬的${fullName}，您的世界企业大学职业技能教师入驻申请已提交成功。我们将在3个工作日内完成审核，审核结果将通过您填写的邮箱或手机短信通知您，请耐心等待。`,
          showReviewComments: false,
        };
      case 1: // 已通过
        return {
          icon: <CheckCircle size={64} weight="fill" className="text-green-500" />,
          title: '申请已通过',
          description: '恭喜！您的教师入驻申请已通过审核',
          statusText: '已通过',
          statusColor: 'green',
          message: `尊敬的${fullName}，恭喜您！您的世界企业大学职业技能教师入驻申请已通过审核。您现在可以开始使用教师功能，为学生提供专业的职业技能教学服务。`,
          showReviewComments: false,
        };
      case 2: // 不通过
        return {
          icon: <XCircle size={64} weight="fill" className="text-red-500" />,
          title: '申请未通过',
          description: '很抱歉，您的教师入驻申请未通过审核',
          statusText: '未通过',
          statusColor: 'red',
          message: `尊敬的${fullName}，很抱歉，您的世界企业大学职业技能教师入驻申请未通过审核。`,
          showReviewComments: true,
        };
      default:
        return {
          icon: <Clock size={64} weight="duotone" className="text-blue-500" />,
          title: '申请已提交',
          description: '您的教师入驻申请已成功提交',
          statusText: '待审核',
          statusColor: 'blue',
          message: `尊敬的${fullName}，您的世界企业大学职业技能教师入驻申请已提交成功。我们将在3个工作日内完成审核，审核结果将通过您填写的邮箱或手机短信通知您，请耐心等待。`,
          showReviewComments: false,
        };
    }
  };

  const config = getStatusConfig();

  const handleGoHome = () => {
    navigate('/');
  };

  const handleGoBack = () => {
    if (status === 0) {
      navigate('/pending-review');
    } else if (status === 2) {
      navigate('/rejected');
    } else {
      navigate('/application');
    }
  };

  return (
    <div className="bg-[#F5F7FA] min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <Container size="md" className="max-w-2xl mx-auto">
        <Paper shadow="lg" radius="xl" p={{ base: 24, sm: 32, md: 40 }} className="bg-white">
          <Stack align="center" gap="xl">
            {/* 状态图标 */}
            <div className="w-32 h-32 rounded-full bg-gray-50 flex items-center justify-center">
              {config.icon}
            </div>

            {/* 标题和状态标签 */}
            <Stack align="center" gap="md">
              <Title order={2} size="2rem" fw={700} className="text-gray-800 text-center">
                {config.title}
              </Title>
              <Badge
                size="lg"
                color={config.statusColor}
                variant="light"
                className="px-4 py-2"
              >
                {config.statusText}
              </Badge>
              <Text size="sm" c="dimmed" className="text-center text-gray-600">
                {config.description}
              </Text>
            </Stack>

            {/* 消息内容 */}
            <div className="w-full bg-gray-50 rounded-xl p-6 mt-4">
              <Text size="md" className="text-gray-700 leading-relaxed whitespace-pre-line">
                {config.message}
              </Text>

              {/* 审核意见（仅在不通过时显示） */}
              {config.showReviewComments && reviewComments && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <Text size="sm" fw={600} className="text-gray-800 mb-2">
                    审核意见：
                  </Text>
                  <Text size="sm" className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {reviewComments}
                  </Text>
                </div>
              )}
            </div>

            {/* 操作按钮 */}
            <div className="flex flex-col sm:flex-row gap-4 w-full mt-6">
              {status === 1 ? (
                // 已通过：只显示返回首页按钮
                <Button
                  size="lg"
                  radius="xl"
                  leftSection={<House size={20} />}
                  onClick={handleGoHome}
                  className="flex-1 bg-[#0F4C81] hover:bg-[#0F4C81]/90 text-white"
                >
                  返回首页
                </Button>
              ) : (
                // 待审核或不通过：显示返回申请页面和返回首页按钮
                <>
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
                  <Button
                    size="lg"
                    radius="xl"
                    leftSection={<House size={20} />}
                    onClick={handleGoHome}
                    className="flex-1 bg-[#0F4C81] hover:bg-[#0F4C81]/90 text-white"
                  >
                    返回首页
                  </Button>
                </>
              )}
            </div>
          </Stack>
        </Paper>
      </Container>
    </div>
  );
}

