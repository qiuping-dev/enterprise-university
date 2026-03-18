import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Stack,
  Title,
  Button,
  Group,
  Text,
  Badge,
  Loader,
  Center,
  Modal,
  TextInput,
  ScrollArea,
  Checkbox,
  Divider,
  Card,
  ActionIcon,
  Tooltip,
} from '@mantine/core';
import {
  ArrowLeft,
  Plus,
  Buildings,
  Eye,
  X,
  Calendar,
  Video,
} from '@phosphor-icons/react';
import { notifications } from '@mantine/notifications';
import {
  getTeacherEnterprises,
  removeTeacherEnterprise,
  getAvailableEnterprises,
  addTeacherEnterprises,
  getEnterpriseDetail,
  type TeacherEnterprise,
  type EnterpriseDetail,
} from '../../api/teacherEnterprise';

export default function TeacherEnterprises() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [enterprises, setEnterprises] = useState<TeacherEnterprise[]>([]);
  const [addModalOpened, setAddModalOpened] = useState(false);
  const [detailModalOpened, setDetailModalOpened] = useState(false);
  const [removeModalOpened, setRemoveModalOpened] = useState(false);
  const [selectedEnterprise, setSelectedEnterprise] = useState<EnterpriseDetail | null>(null);
  const [removingEnterprise, setRemovingEnterprise] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const [removing, setRemoving] = useState(false);
  const [availableEnterprises, setAvailableEnterprises] = useState<Array<{
    id: number;
    companyName: string;
    registrationCountry: string;
  }>>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [searching, setSearching] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadEnterprises();
  }, []);

  const loadEnterprises = async () => {
    try {
      setLoading(true);
      const data = await getTeacherEnterprises();
      setEnterprises(data);
    } catch (error: any) {
      notifications.show({
        title: '加载失败',
        message: error.message || '加载企业列表失败，请稍后重试',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddClick = async () => {
    setAddModalOpened(true);
    setSelectedIds([]);
    setSearchKeyword('');
    await searchAvailableEnterprises();
  };

  const searchAvailableEnterprises = async () => {
    try {
      setSearching(true);
      const data = await getAvailableEnterprises(searchKeyword || undefined);
      // 过滤掉已关联的企业
      const associatedIds = enterprises.map(e => e.enterpriseApplicationId);
      const filtered = data.filter(e => !associatedIds.includes(e.id));
      setAvailableEnterprises(filtered);
    } catch (error: any) {
      notifications.show({
        title: '搜索失败',
        message: error.message || '搜索企业失败，请稍后重试',
        color: 'red',
      });
    } finally {
      setSearching(false);
    }
  };

  const handleSearch = () => {
    searchAvailableEnterprises();
  };

  const handleToggleSelect = (id: number) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleAddEnterprises = async () => {
    if (selectedIds.length === 0) {
      notifications.show({
        title: '请选择企业',
        message: '请至少选择一个要关联的企业',
        color: 'yellow',
      });
      return;
    }

    try {
      setSubmitting(true);
      await addTeacherEnterprises(selectedIds);
      notifications.show({
        title: '添加成功',
        message: '企业关联已添加',
        color: 'green',
      });
      setAddModalOpened(false);
      setSelectedIds([]);
      loadEnterprises();
    } catch (error: any) {
      notifications.show({
        title: '添加失败',
        message: error.message || '添加企业关联失败，请稍后重试',
        color: 'red',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = (enterpriseApplicationId: number, companyName: string) => {
    setRemovingEnterprise({
      id: enterpriseApplicationId,
      name: companyName,
    });
    setRemoveModalOpened(true);
  };

  const handleConfirmRemove = async () => {
    if (!removingEnterprise) return;

    try {
      setRemoving(true);
      await removeTeacherEnterprise(removingEnterprise.id);
      notifications.show({
        title: '移除成功',
        message: '企业关联已移除',
        color: 'green',
      });
      setRemoveModalOpened(false);
      setRemovingEnterprise(null);
      loadEnterprises();
    } catch (error: any) {
      notifications.show({
        title: '移除失败',
        message: error.message || '移除企业关联失败，请稍后重试',
        color: 'red',
      });
    } finally {
      setRemoving(false);
    }
  };

  const handleViewDetail = async (enterpriseApplicationId: number) => {
    try {
      const detail = await getEnterpriseDetail(enterpriseApplicationId);
      setSelectedEnterprise(detail);
      setDetailModalOpened(true);
    } catch (error: any) {
      notifications.show({
        title: '加载失败',
        message: error.message || '加载企业详情失败，请稍后重试',
        color: 'red',
      });
    }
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

  if (loading) {
    return (
      <div className="bg-[#F5F7FA] min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <Container size="xl" className="max-w-7xl mx-auto">
          <Center h={400}>
            <Loader size="lg" />
          </Center>
        </Container>
      </div>
    );
  }

  return (
    <div className="bg-[#F5F7FA] min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <Container size="xl" className="max-w-7xl mx-auto">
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
            {/* 头部 */}
            <Group justify="space-between" align="center">
              <div>
                <Title order={2} size="2rem" fw={700} className="text-gray-800 mb-2 flex items-center gap-3">
                  <Buildings size={32} weight="bold" className="text-indigo-600" />
                  企业关联管理
                </Title>
                <Text size="sm" c="dimmed">
                  管理您关联的企业，查看企业信息和在该企业下上传的视频
                </Text>
              </div>
              <Button
                leftSection={<Plus size={16} />}
                onClick={handleAddClick}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                添加企业
              </Button>
            </Group>

            <Divider />

            {/* 企业列表 */}
            {enterprises.length === 0 ? (
              <Center h={300}>
                <Stack align="center" gap="md">
                  <Buildings size={64} weight="light" className="text-gray-400" />
                  <Text size="lg" c="dimmed">暂无关联企业</Text>
                  <Text size="sm" c="dimmed">点击"添加企业"开始关联您的第一个企业</Text>
                </Stack>
              </Center>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {enterprises.map((enterprise) => {
                  const status = getStatusLabel(enterprise.status);
                  return (
                    <Card
                      key={enterprise.id}
                      shadow="sm"
                      padding="lg"
                      radius="md"
                      withBorder
                      className="hover:shadow-md transition-shadow"
                    >
                      <Stack gap="md">
                        <Group justify="space-between" align="flex-start">
                          <div className="flex-1">
                            <Title order={4} size="1.1rem" fw={600} className="text-gray-800 mb-2">
                              {enterprise.companyName}
                            </Title>
                            <Badge color={status.color} variant="light" size="sm">
                              {status.label}
                            </Badge>
                          </div>
                          <Group gap="xs">
                            <Tooltip label="查看详情">
                              <ActionIcon
                                variant="subtle"
                                color="blue"
                                onClick={() => handleViewDetail(enterprise.enterpriseApplicationId)}
                              >
                                <Eye size={18} />
                              </ActionIcon>
                            </Tooltip>
                            <Tooltip label="移除关联">
                              <ActionIcon
                                variant="subtle"
                                color="red"
                                onClick={() => handleRemove(enterprise.enterpriseApplicationId, enterprise.companyName)}
                              >
                                <X size={18} />
                              </ActionIcon>
                            </Tooltip>
                          </Group>
                        </Group>

                        <Divider />

                        <Stack gap="xs">
                          <Group gap="xs">
                            <Calendar size={16} className="text-gray-500" />
                            <Text size="sm" c="dimmed">
                              关联时间：{new Date(enterprise.associatedAt).toLocaleDateString('zh-CN')}
                            </Text>
                          </Group>
                          {enterprise.videoCount !== undefined && (
                            <Group gap="xs">
                              <Video size={16} className="text-gray-500" />
                              <Text size="sm" c="dimmed">
                                视频数量：{enterprise.videoCount} 个
                              </Text>
                            </Group>
                          )}
                        </Stack>
                      </Stack>
                    </Card>
                  );
                })}
              </div>
            )}
          </Stack>
        </Paper>
      </Container>

      {/* 添加企业弹窗 */}
      <Modal
        opened={addModalOpened}
        onClose={() => setAddModalOpened(false)}
        title="添加企业关联"
        size="lg"
      >
        <Stack gap="md">
          <Group>
            <TextInput
              placeholder="搜索企业名称"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              style={{ flex: 1 }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSearch();
                }
              }}
            />
            <Button onClick={handleSearch} loading={searching}>
              搜索
            </Button>
          </Group>

          <ScrollArea h={400}>
            {searching ? (
              <Center h={200}>
                <Loader size="sm" />
              </Center>
            ) : availableEnterprises.length === 0 ? (
              <Center h={200}>
                <Text c="dimmed">暂无可用企业</Text>
              </Center>
            ) : (
              <Stack gap="xs">
                {availableEnterprises.map((enterprise) => (
                  <Card
                    key={enterprise.id}
                    padding="md"
                    radius="md"
                    withBorder
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleToggleSelect(enterprise.id)}
                    className={selectedIds.includes(enterprise.id) ? 'border-indigo-500 bg-indigo-50' : ''}
                  >
                    <Group>
                      <Checkbox
                        checked={selectedIds.includes(enterprise.id)}
                        onChange={(e) => {
                          e.stopPropagation();
                          handleToggleSelect(enterprise.id);
                        }}
                        onClick={(e) => e.stopPropagation()}
                      />
                      <div className="flex-1">
                        <Text fw={500}>{enterprise.companyName}</Text>
                        <Text size="sm" c="dimmed">
                          {enterprise.registrationCountry}
                        </Text>
                      </div>
                    </Group>
                  </Card>
                ))}
              </Stack>
            )}
          </ScrollArea>

          {selectedIds.length > 0 && (
            <div>
              <Text size="sm" fw={500} mb="xs">
                已选择 {selectedIds.length} 个企业
              </Text>
            </div>
          )}

          <Group justify="flex-end">
            <Button variant="subtle" onClick={() => setAddModalOpened(false)}>
              取消
            </Button>
            <Button
              onClick={handleAddEnterprises}
              loading={submitting}
              disabled={selectedIds.length === 0}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              确认添加
            </Button>
          </Group>
        </Stack>
      </Modal>

      {/* 移除确认弹窗 */}
      <Modal
        opened={removeModalOpened}
        onClose={() => {
          if (!removing) {
            setRemoveModalOpened(false);
            setRemovingEnterprise(null);
          }
        }}
        title="确认移除"
        size="md"
        centered
        closeOnClickOutside={!removing}
        closeOnEscape={!removing}
        withCloseButton={!removing}
      >
        <Stack gap="md">
          <Text size="sm">
            确定要移除与 <Text component="span" fw={600} c="indigo">{removingEnterprise?.name}</Text> 的关联吗？
          </Text>
          <Text size="xs" c="dimmed">
            移除后，您将无法在该企业下上传视频，但已上传的视频不会受到影响。
          </Text>
          <Group justify="flex-end" mt="md">
            <Button
              variant="subtle"
              onClick={() => {
                setRemoveModalOpened(false);
                setRemovingEnterprise(null);
              }}
              disabled={removing}
            >
              取消
            </Button>
            <Button
              color="red"
              onClick={handleConfirmRemove}
              loading={removing}
            >
              确认移除
            </Button>
          </Group>
        </Stack>
      </Modal>

      {/* 企业详情弹窗 */}
      <Modal
        opened={detailModalOpened}
        onClose={() => {
          setDetailModalOpened(false);
          setSelectedEnterprise(null);
        }}
        title={selectedEnterprise?.companyName || '企业详情'}
        size="lg"
      >
        {selectedEnterprise && (
          <Stack gap="md">
            <div>
              <Text size="sm" fw={500} mb="xs">企业名称</Text>
              <Text size="sm" c="dimmed">{selectedEnterprise.companyName}</Text>
            </div>
            <div>
              <Text size="sm" fw={500} mb="xs">注册号</Text>
              <Text size="sm" c="dimmed">{selectedEnterprise.registrationNumber}</Text>
            </div>
            <div>
              <Text size="sm" fw={500} mb="xs">注册国家</Text>
              <Text size="sm" c="dimmed">{selectedEnterprise.registrationCountry}</Text>
            </div>
            <div>
              <Text size="sm" fw={500} mb="xs">地址</Text>
              <Text size="sm" c="dimmed">{selectedEnterprise.address}</Text>
            </div>
            <div>
              <Text size="sm" fw={500} mb="xs">联系人</Text>
              <Text size="sm" c="dimmed">{selectedEnterprise.contactPerson}</Text>
            </div>
            <div>
              <Text size="sm" fw={500} mb="xs">联系电话</Text>
              <Text size="sm" c="dimmed">{selectedEnterprise.contactPhone}</Text>
            </div>
            <div>
              <Text size="sm" fw={500} mb="xs">联系邮箱</Text>
              <Text size="sm" c="dimmed">{selectedEnterprise.contactEmail}</Text>
            </div>
            {selectedEnterprise.companyIntro && (
              <div>
                <Text size="sm" fw={500} mb="xs">企业简介</Text>
                <Text size="sm" c="dimmed">{selectedEnterprise.companyIntro}</Text>
              </div>
            )}
            {selectedEnterprise.courses && selectedEnterprise.courses.length > 0 && (
              <div>
                <Text size="sm" fw={500} mb="xs">课程列表</Text>
                <Stack gap="xs">
                  {selectedEnterprise.courses.map((course) => (
                    <Card key={course.id} padding="xs" radius="sm" withBorder>
                      <Text size="sm">{course.courseName}</Text>
                      {course.description && (
                        <Text size="xs" c="dimmed">{course.description}</Text>
                      )}
                    </Card>
                  ))}
                </Stack>
              </div>
            )}
            {selectedEnterprise.videos && selectedEnterprise.videos.length > 0 && (
              <div>
                <Text size="sm" fw={500} mb="xs">视频列表</Text>
                <Stack gap="xs">
                  {selectedEnterprise.videos.map((video) => (
                    <Card key={video.id} padding="xs" radius="sm" withBorder>
                      <Text size="sm">{video.videoName}</Text>
                      <Text size="xs" c="dimmed">
                        {video.videoType} · {new Date(video.createdAt).toLocaleDateString('zh-CN')}
                      </Text>
                    </Card>
                  ))}
                </Stack>
              </div>
            )}
          </Stack>
        )}
      </Modal>
    </div>
  );
}
