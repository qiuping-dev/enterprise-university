import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Stack,
  Text,
  Title,
  Group,
  Avatar,
  Divider,
  Badge,
  Button,
  Loader,
  Center,
  Tabs,
} from '@mantine/core';
import {
  User,
  Phone,
  Envelope,
  UserCircle,
  ArrowLeft,
  Certificate,
  ShoppingCart,
  ArrowCounterClockwise,
} from '@phosphor-icons/react';
import { useAuth } from '../../auth/AuthContext';
import { getTeacherInfoByUserId, type TeacherInfo } from '../../api/teacherInfo';
import MyOrders from './MyOrders';
import MyRefunds from './MyRefunds';

export default function Profile() {
  const navigate = useNavigate();
  const { user, checkAuth } = useAuth();
  const [loading, setLoading] = useState(true);
  const [teacherInfo, setTeacherInfo] = useState<TeacherInfo | null>(null);
  const hasUpdatedUserTypeRef = useRef<Set<string>>(new Set()); // 记录已更新用户类型的 userId:status 组合，防止重复调用 checkAuth

  useEffect(() => {
    const fetchUserData = async () => {
      if (user) {
        try {
          setLoading(true);

          // 获取userId
          const storedUserId = localStorage.getItem('user_userId');
          const userIdFromUser = user.userId || (user as any).id;
          const userIdValue = userIdFromUser || storedUserId;

          // 如果有userId，尝试获取教师申请信息
          if (userIdValue) {
            try {
              const application = await getTeacherInfoByUserId(String(userIdValue));
              if (application) {
                setTeacherInfo(application);

                // 如果申请状态为1（已通过）但用户类型还不是teacher，刷新用户信息
                if (application.status === 1) {
                  const updateKey = `${userIdValue}:1`;
                  if (!hasUpdatedUserTypeRef.current.has(updateKey)) {
                    const currentUserType = user?.userType || localStorage.getItem('user_type_db');
                    if (currentUserType !== 'teacher') {
                      hasUpdatedUserTypeRef.current.add(updateKey);
                      // 调用 checkAuth 刷新用户信息，后端会返回最新的 userType
                      await checkAuth().catch(() => {
                        // 刷新用户信息失败，静默处理
                      });
                    } else {
                      // 如果已经是 teacher，也记录检查标志，避免重复检查
                      hasUpdatedUserTypeRef.current.add(updateKey);
                    }
                  }
                }
              }
            } catch (error) {
            }
          }
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user, checkAuth]);

  const getUserDisplayName = () => {
    if (user?.username) return user.username;
    if (user?.name) return user.name;
    return '用户';
  };

  const getUserInitials = () => {
    const name = getUserDisplayName();
    if (name && name.length > 0) {
      return name.charAt(0).toUpperCase();
    }
    return 'U';
  };

  const getUserTypeLabel = () => {
    const userType = user?.userType || (user as any)?.userType;
    if (userType === 'teacher') return '教师';
    if (userType === 'scholar') return '学者';
    if (userType === 'enterprise') return '企业用户';
    return '用户';
  };

  const getStatusLabel = (status: number) => {
    switch (status) {
      case 0:
        return { label: '待审核', color: 'blue' };
      case 1:
        return { label: '已通过', color: 'green' };
      case 2:
        return { label: '已驳回', color: 'red' };
      default:
        return { label: '未知', color: 'gray' };
    }
  };

  const getEducationLabel = (education: string) => {
    const map: Record<string, string> = {
      highSchool: '高中及以下',
      juniorCollege: '大专',
      bachelor: '本科',
      master: '硕士',
      doctor: '博士',
    };
    return map[education] || education;
  };

  const getGenderLabel = (gender: number) => {
    switch (gender) {
      case 1:
        return '男';
      case 2:
        return '女';
      default:
        return '未知';
    }
  };

  if (loading) {
    return (
      <div className="bg-[#F5F7FA] min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <Container size="md" className="max-w-3xl mx-auto">
          <Paper shadow="lg" radius="xl" p={{ base: 24, sm: 32, md: 40 }} className="bg-white">
            <Center>
              <Loader size="lg" />
            </Center>
          </Paper>
        </Container>
      </div>
    );
  }

  return (
    <div className="bg-[#F5F7FA] min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <Container size="md" className="max-w-3xl mx-auto">
        {/* 返回按钮 */}
        <Button
          variant="subtle"
          leftSection={<ArrowLeft size={16} />}
          onClick={() => navigate(-1)}
          className="mb-4 text-gray-600 hover:text-gray-900"
        >
          返回
        </Button>

        <Paper shadow="lg" radius="xl" p={{ base: 24, sm: 32, md: 40 }} className="bg-white">
          <Stack gap="xl">
            {/* 头部信息 */}
            <div className="text-center">
              <div className="flex justify-center mb-4">
                <Avatar
                  size={100}
                  radius="xl"
                  color="indigo"
                  style={{
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                    border: '4px solid white',
                  }}
                >
                  {getUserInitials()}
                </Avatar>
              </div>
              <Title order={2} size="2rem" fw={700} className="text-gray-800 mb-2">
                {getUserDisplayName()}
              </Title>
              <Badge size="lg" color="indigo" variant="light" className="px-4 py-2">
                {getUserTypeLabel()}
              </Badge>
            </div>

            <Divider />

            {/* Tab 切换 */}
            <Tabs defaultValue="profile" variant="outline">
              <Tabs.List grow>
                <Tabs.Tab value="profile" leftSection={<UserCircle size={16} />}>
                  个人信息
                </Tabs.Tab>
                <Tabs.Tab value="orders" leftSection={<ShoppingCart size={16} />}>
                  我的订单
                </Tabs.Tab>
                <Tabs.Tab value="refunds" leftSection={<ArrowCounterClockwise size={16} />}>
                  我的退款
                </Tabs.Tab>
              </Tabs.List>

              {/* 个人信息 Tab */}
              <Tabs.Panel value="profile" pt="md">
                <Stack gap="lg">
                  {/* 基本信息 */}
                  <div>
                    <Title order={3} size="1.25rem" fw={600} className="text-gray-800 mb-4 flex items-center">
                      <UserCircle size={20} className="text-[#0F4C81] mr-2" weight="bold" />
                      基本信息
                    </Title>
                    <div className="space-y-4">

                      <Group justify="space-between" className="py-2">
                        <Group gap="xs">
                          <Phone size={20} className="text-gray-500" />
                          <Text size="sm" className="text-gray-600">
                            手机号码
                          </Text>
                        </Group>
                        <Text size="sm" fw={500} className="text-gray-800">
                          {(user as any)?.phoneNumber || (user as any)?.phone || teacherInfo?.phone || '未设置'}
                        </Text>
                      </Group>

                      <Group justify="space-between" className="py-2">
                        <Group gap="xs">
                          <Envelope size={20} className="text-gray-500" />
                          <Text size="sm" className="text-gray-600">
                            电子邮箱
                          </Text>
                        </Group>
                        <Text size="sm" fw={500} className="text-gray-800">
                          {(user as any)?.email || teacherInfo?.email || '未设置'}
                        </Text>
                      </Group>

                      <Group justify="space-between" className="py-2">
                        <Group gap="xs">
                          <User size={20} className="text-gray-500" />
                          <Text size="sm" className="text-gray-600">
                            用户类型
                          </Text>
                        </Group>
                        <Badge color="indigo" variant="light">
                          {getUserTypeLabel()}
                        </Badge>
                      </Group>
                    </div>
                  </div>

                  {/* 教师申请信息（如果有） */}
                  {teacherInfo && (
                    <>
                      <Divider />
                      <div>
                        <Title order={3} size="1.25rem" fw={600} className="text-gray-800 mb-4 flex items-center">
                          <Certificate size={20} className="text-[#0F4C81] mr-2" weight="bold" />
                          教师申请信息
                        </Title>
                        <div className="space-y-4">
                          <Group justify="space-between" className="py-2">
                            <Text size="sm" className="text-gray-600">
                              申请状态
                            </Text>
                            <Badge
                              size="lg"
                              color={getStatusLabel(teacherInfo.status).color}
                              variant="light"
                            >
                              {getStatusLabel(teacherInfo.status).label}
                            </Badge>
                          </Group>

                          <Group justify="space-between" className="py-2">
                            <Text size="sm" className="text-gray-600">
                              姓名
                            </Text>
                            <Text size="sm" fw={500} className="text-gray-800">
                              {teacherInfo.fullName}
                            </Text>
                          </Group>

                          <Group justify="space-between" className="py-2">
                            <Text size="sm" className="text-gray-600">
                              性别
                            </Text>
                            <Text size="sm" fw={500} className="text-gray-800">
                              {getGenderLabel(teacherInfo.gender)}
                            </Text>
                          </Group>

                          <Group justify="space-between" className="py-2">
                            <Text size="sm" className="text-gray-600">
                              年龄
                            </Text>
                            <Text size="sm" fw={500} className="text-gray-800">
                              {teacherInfo.age} 岁
                            </Text>
                          </Group>

                          <Group justify="space-between" className="py-2">
                            <Text size="sm" className="text-gray-600">
                              授课方向
                            </Text>
                            <Text size="sm" fw={500} className="text-gray-800">
                              {teacherInfo.subject}
                            </Text>
                          </Group>

                          <Group justify="space-between" className="py-2">
                            <Text size="sm" className="text-gray-600">
                              从业年限
                            </Text>
                            <Text size="sm" fw={500} className="text-gray-800">
                              {teacherInfo.teachingYears}
                            </Text>
                          </Group>

                          <Group justify="space-between" className="py-2">
                            <Text size="sm" className="text-gray-600">
                              最高学历
                            </Text>
                            <Text size="sm" fw={500} className="text-gray-800">
                              {getEducationLabel(teacherInfo.education)}
                            </Text>
                          </Group>

                          <Group justify="space-between" className="py-2">
                            <Text size="sm" className="text-gray-600">
                              毕业院校
                            </Text>
                            <Text size="sm" fw={500} className="text-gray-800">
                              {teacherInfo.school}
                            </Text>
                          </Group>

                          {teacherInfo.introduction && (
                            <div className="py-2">
                              <Text size="sm" className="text-gray-600 mb-2">
                                个人简介
                              </Text>
                              <Text size="sm" className="text-gray-800 bg-gray-50 p-3 rounded-lg">
                                {teacherInfo.introduction}
                              </Text>
                            </div>
                          )}

                          {teacherInfo.reviewComments && (
                            <div className="py-2">
                              <Text size="sm" className="text-gray-600 mb-2">
                                审核意见
                              </Text>
                              <Text size="sm" className="text-gray-800 bg-blue-50 p-3 rounded-lg border border-blue-200">
                                {teacherInfo.reviewComments}
                              </Text>
                            </div>
                          )}

                          {teacherInfo.createdAt && (
                            <Group justify="space-between" className="py-2">
                              <Text size="sm" className="text-gray-600">
                                申请时间
                              </Text>
                              <Text size="sm" fw={500} className="text-gray-800">
                                {new Date(teacherInfo.createdAt).toLocaleString('zh-CN')}
                              </Text>
                            </Group>
                          )}

                          {teacherInfo.status === 2 && (
                            <div className="mt-4">
                              <Button
                                fullWidth
                                variant="light"
                                leftSection={<Certificate size={16} />}
                                onClick={() => navigate('/application')}
                                className="bg-blue-50 text-blue-600 hover:bg-blue-100"
                              >
                                重新申请
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  )}

                  {/* 操作按钮 */}
                  <Divider />
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Button
                      fullWidth
                      variant="outline"
                      leftSection={<Certificate size={16} />}
                      onClick={() => navigate('/application')}
                      className="border-gray-300 text-gray-700 hover:bg-gray-50"
                    >
                      申请教师
                    </Button>
                  </div>
                </Stack>
              </Tabs.Panel>

              {/* 我的订单 Tab */}
              <Tabs.Panel value="orders" pt="md">
                <MyOrders />
              </Tabs.Panel>

              {/* 我的退款 Tab */}
              <Tabs.Panel value="refunds" pt="md">
                <MyRefunds />
              </Tabs.Panel>
            </Tabs>
          </Stack>
        </Paper>
      </Container>
    </div>
  );
}
