import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Button,
  Group,
  Paper,
  Title,
  Text,
  Badge,
  Grid,
  Modal,
  Textarea,
  Stack,
  Timeline,
  Avatar,
  List,
  Box,
  Loader,
  Center,
  Image,
  Alert,
  ThemeIcon,
  Radio
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  ArrowLeft,
  User,
  Phone,
  Envelope,
  Medal,
  Briefcase,
  CheckCircle,
  XCircle,
  FileText,
  Clock
} from '@phosphor-icons/react';
import { getTeacherInfoById, reviewTeacherInfo } from '../../api/teacherInfo';
import type { TeacherInfo } from '../../api/teacherInfo';

// 状态码映射：0=待审核，1=已通过，2=已驳回
const STATUS_MAP: Record<number, '待审核' | '已通过' | '已驳回'> = {
  0: '待审核',
  1: '已通过',
  2: '已驳回',
};

// 文件预览组件 - 直接展示，不需要弹框
interface FilePreviewProps {
  url: string;
  fileName?: string;
  label?: string;
}

function FilePreview({ url, fileName, label }: FilePreviewProps) {
  if (!url) return null;

  // 清理URL，处理双斜杠等问题，并添加前缀
  const cleanUrl = (() => {
    try {
      let processedUrl = url.trim();
      
      // 如果URL不是以http://或https://开头，添加前缀
      if (!processedUrl.startsWith('http://') && !processedUrl.startsWith('https://')) {
        // 确保路径以/开头
        if (!processedUrl.startsWith('/')) {
          processedUrl = '/' + processedUrl;
        }
        processedUrl = 'https://doc.corporate-advisory.cn' + processedUrl;
      }
      
      // 如果URL包含协议（http://或https://）
      if (processedUrl.includes('://')) {
        const [protocol, ...pathParts] = processedUrl.split('://');
        const path = pathParts.join('://');
        // 清理路径中的连续斜杠，但保留协议后的单斜杠
        const cleanedPath = path.replace(/\/+/g, '/');
        return `${protocol}://${cleanedPath}`;
      } else {
        // 没有协议的情况，直接清理连续斜杠
        return processedUrl.replace(/\/+/g, '/');
      }
    } catch (e) {
      // 如果处理失败，使用简单的替换
      let processedUrl = url.trim();
      if (!processedUrl.startsWith('http://') && !processedUrl.startsWith('https://')) {
        if (!processedUrl.startsWith('/')) {
          processedUrl = '/' + processedUrl;
        }
        processedUrl = 'https://doc.corporate-advisory.cn' + processedUrl;
      }
      return processedUrl.replace(/\/+/g, '/');
    }
  })();

  const isImage = /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(url) || 
                  (fileName && /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(fileName));
  
  const isPdf = /\.pdf$/i.test(url) || 
                (fileName && /\.pdf$/i.test(fileName));

  const getFileName = (url: string) => {
    if (fileName) return fileName;
    try {
      const name = url.substring(url.lastIndexOf('/') + 1);
      // 移除URL参数
      const nameWithoutParams = name.split('?')[0];
      return decodeURIComponent(nameWithoutParams);
    } catch (e) {
      return '文件';
    }
  };

  const fileNameDisplay = getFileName(url);

  // 构建PDF预览URL
  const pdfPreviewUrl = isPdf ? `${cleanUrl}#toolbar=1&navpanes=1&scrollbar=1` : cleanUrl;

  return (
    <Box mt="md">
      {label && (
        <Text size="sm" fw={500} mb="xs">
          {label}
        </Text>
      )}
      <Paper p="md" withBorder radius="md" bg="var(--mantine-color-gray-0)">
        {isImage ? (
          <Box style={{ maxWidth: '100%', overflow: 'hidden' }}>
            <Image 
              src={cleanUrl} 
              fit="contain" 
              style={{ maxHeight: '500px', maxWidth: '100%', width: 'auto' }} 
              alt={fileNameDisplay}
            />
          </Box>
        ) : isPdf ? (
          <Box>
            <Box 
              h="600px" 
              w="100%" 
              style={{ 
                border: '1px solid var(--mantine-color-gray-3)', 
                borderRadius: '4px',
                overflow: 'hidden',
                position: 'relative'
              }}
            >
              <iframe 
                src={pdfPreviewUrl}
                style={{ 
                  width: '100%', 
                  height: '100%', 
                  border: 'none',
                  display: 'block'
                }} 
                title={fileNameDisplay}
                allow="fullscreen"
              />
            </Box>
            <Group gap="xs" mt="xs">
              <Button
                component="a"
                href={cleanUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="subtle"
                size="xs"
                leftSection={<FileText size={14} />}
              >
                在新窗口打开
              </Button>
              <Button
                component="a"
                href={cleanUrl}
                download={fileNameDisplay}
                variant="subtle"
                size="xs"
                leftSection={<FileText size={14} />}
              >
                下载文件
              </Button>
            </Group>
          </Box>
        ) : (
          <Box>
            <Box 
              h="600px" 
              w="100%" 
              style={{ 
                border: '1px solid var(--mantine-color-gray-3)', 
                borderRadius: '4px',
                overflow: 'hidden'
              }}
            >
              <iframe 
                src={cleanUrl} 
                style={{ 
                  width: '100%', 
                  height: '100%', 
                  border: 'none',
                  display: 'block'
                }} 
                title={fileNameDisplay}
                sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-downloads"
              />
            </Box>
            <Group gap="xs" mt="xs">
              <Button
                component="a"
                href={cleanUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="subtle"
                size="xs"
                leftSection={<FileText size={14} />}
              >
                在新窗口打开
              </Button>
              <Button
                component="a"
                href={cleanUrl}
                download={fileNameDisplay}
                variant="subtle"
                size="xs"
                leftSection={<FileText size={14} />}
              >
                下载文件
              </Button>
            </Group>
          </Box>
        )}
      </Paper>
    </Box>
  );
}

export function InstructorApplicationDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [application, setApplication] = useState<TeacherInfo | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showExemptionModal, setShowExemptionModal] = useState(false);
  const [exemptionStatus, setExemptionStatus] = useState<number | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [isApproved, setIsApproved] = useState(false);
  const [isRejected, setIsRejected] = useState(false);

  // 获取申请详情
  useEffect(() => {
    const loadApplication = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        const response = await getTeacherInfoById(Number(id));
        if (response.code === 200 && response.data) {
          setApplication(response.data);
          // 初始化状态
          const status = response.data.status;
          setIsPending(status === 0);
          setIsApproved(status === 1);
          setIsRejected(status === 2);
        } else {
          notifications.show({
            title: '加载失败',
            message: response.message || '获取申请详情失败',
            color: 'red',
          });
        }
      } catch (error: any) {
        notifications.show({
          title: '加载失败',
          message: error?.message || '获取申请详情失败',
          color: 'red',
        });
      } finally {
        setLoading(false);
      }
    };

    loadApplication();
  }, [id]);

  // 同步 application.status 变化到状态
  useEffect(() => {
    if (application) {
      const status = application.status;
      setIsPending(status === 0);
      setIsApproved(status === 1);
      setIsRejected(status === 2);
    }
  }, [application?.status]);

  const handleApprove = async () => {
    if (!id) {
      notifications.show({
        title: '错误',
        message: '申请ID不存在',
        color: 'red',
      });
      return;
    }
    
    setSubmitting(true);
    try {
      // 调用审核接口，status=1 表示通过
      const response = await reviewTeacherInfo(Number(id), 1);
      
      // 检查响应状态码（后端返回200表示成功）
      if (response.code === 200 || response.code === 0) {
        // 如果审核接口返回了数据，优先使用审核接口的数据
        if (response.data) {
          setApplication({
            ...response.data,
            status: 1,
          });
        }
        
        // 立即更新状态
        setIsPending(false);
        setIsApproved(true);
        setIsRejected(false);

        notifications.show({
          title: '审核成功',
          message: '申请已通过审核',
          color: 'green',
        });

        // 立即重新加载完整数据以确保状态和UI同步更新
        try {
          const detailResponse = await getTeacherInfoById(Number(id));

          if (detailResponse.code === 200 || detailResponse.code === 0) {
            if (detailResponse.data) {
              const detailStatus = detailResponse.data.status;
              // 如果详情接口返回的状态是1（已通过），使用详情接口的数据
              if (detailStatus === 1) {
                setApplication(detailResponse.data);
                setIsPending(false);
                setIsApproved(true);
                setIsRejected(false);
              } else {
                // 如果详情接口返回的状态还不是1，说明后端可能还没更新，保持已通过状态
                if (response.data) {
                  setApplication({
                    ...response.data,
                    status: 1,
                  });
                } else {
                  setApplication({
                    ...detailResponse.data,
                    status: 1,
                  });
                }
                setIsPending(false);
                setIsApproved(true);
                setIsRejected(false);
              }
            } else if (response.data) {
              setApplication({
                ...response.data,
                status: 1,
              });
            } else if (application) {
              setApplication({
                ...application,
                status: 1,
              });
            }
          } else if (response.data) {
            setApplication({
              ...response.data,
              status: 1,
            });
          } else if (application) {
            setApplication({
              ...application,
              status: 1,
            });
          }
        } catch (error) {
          // 如果重新加载失败，使用审核接口返回的数据或本地更新
          if (response.data) {
            setApplication({
              ...response.data,
              status: 1,
            });
          } else if (application) {
            setApplication({
              ...application,
              status: 1,
            });
          }
        }
      } else {
        notifications.show({
          title: '审核失败',
          message: response.message || '审核失败，请稍后重试',
          color: 'red',
        });
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || '审核失败，请稍后重试';
      notifications.show({
        title: '审核失败',
        message: errorMessage,
        color: 'red',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!id) {
      notifications.show({
        title: '错误',
        message: '申请ID不存在',
        color: 'red',
      });
      return;
    }
    
    if (!rejectReason.trim()) {
      notifications.show({
        title: '提示',
        message: '请填写驳回理由',
        color: 'yellow',
      });
      return;
    }
    
    setSubmitting(true);
    try {
      // 调用审核接口，status=2 表示驳回，reviewComments 为驳回理由
      const response = await reviewTeacherInfo(Number(id), 2, rejectReason.trim());
      
      // 检查响应状态码（后端返回200表示成功）
      if (response.code === 200 || response.code === 0) {
        // 如果审核接口返回了数据，优先使用审核接口的数据
        if (response.data) {
          setApplication({
            ...response.data,
            status: 2,
          });
        }
        
        // 立即更新状态
        setIsPending(false);
        setIsApproved(false);
        setIsRejected(true);

        notifications.show({
          title: '审核成功',
          message: '申请已驳回',
          color: 'green',
        });
        setShowRejectModal(false);
        setRejectReason('');

        // 立即重新加载完整数据以确保状态和UI同步更新
        try {
          const detailResponse = await getTeacherInfoById(Number(id));

          if (detailResponse.code === 200 || detailResponse.code === 0) {
            if (detailResponse.data) {
              const detailStatus = detailResponse.data.status;
              // 如果详情接口返回的状态是2（已驳回），使用详情接口的数据
              if (detailStatus === 2) {
                setApplication(detailResponse.data);
                setIsPending(false);
                setIsApproved(false);
                setIsRejected(true);
              } else {
                // 如果详情接口返回的状态还不是2，说明后端可能还没更新，保持已驳回状态
                if (response.data) {
                  setApplication({
                    ...response.data,
                    status: 2,
                  });
                } else {
                  setApplication({
                    ...detailResponse.data,
                    status: 2,
                  });
                }
                setIsPending(false);
                setIsApproved(false);
                setIsRejected(true);
              }
            } else if (response.data) {
              setApplication({
                ...response.data,
                status: 2,
              });
            } else if (application) {
              setApplication({
                ...application,
                status: 2,
              });
            }
          } else if (response.data) {
            setApplication({
              ...response.data,
              status: 2,
            });
          } else if (application) {
            setApplication({
              ...application,
              status: 2,
            });
          }
        } catch (error) {
          // 如果重新加载失败，使用审核接口返回的数据或本地更新
          if (response.data) {
            setApplication({
              ...response.data,
              status: 2,
            });
          } else if (application) {
            setApplication({
              ...application,
              status: 2,
            });
          }
        }
      } else {
        notifications.show({
          title: '审核失败',
          message: response.message || '审核失败，请稍后重试',
          color: 'red',
        });
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || '审核失败，请稍后重试';
      notifications.show({
        title: '审核失败',
        message: errorMessage,
        color: 'red',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleExemption = async () => {
    if (!id) {
      notifications.show({
        title: '错误',
        message: '申请ID不存在',
        color: 'red',
      });
      return;
    }
    
    if (exemptionStatus === null) {
      notifications.show({
        title: '提示',
        message: '请选择豁免状态',
        color: 'yellow',
      });
      return;
    }
    
    setSubmitting(true);
    try {
      // 调用审核接口，保持当前状态不变，只更新豁免状态
      // 如果当前状态是待审核(0)，保持为0；如果已通过(1)或已驳回(2)，保持原状态
      const currentStatus = application?.status ?? 0;
      const response = await reviewTeacherInfo(Number(id), currentStatus, undefined, exemptionStatus);
      
      // 检查响应状态码（后端返回200表示成功）
      if (response.code === 200 || response.code === 0) {
        // 如果审核接口返回了数据，优先使用审核接口的数据
        if (response.data) {
          setApplication(response.data);
        }

        notifications.show({
          title: '审核成功',
          message: exemptionStatus === 1 ? '已设置为豁免' : '已设置为不豁免',
          color: 'green',
        });
        setShowExemptionModal(false);
        setExemptionStatus(null);

        // 立即重新加载完整数据以确保状态和UI同步更新
        try {
          const detailResponse = await getTeacherInfoById(Number(id));

          if (detailResponse.code === 200 || detailResponse.code === 0) {
            if (detailResponse.data) {
              setApplication(detailResponse.data);
            } else if (response.data) {
              setApplication(response.data);
            }
          } else if (response.data) {
            setApplication(response.data);
          }
        } catch (error) {
          // 如果重新加载失败，使用审核接口返回的数据或本地更新
          if (response.data) {
            setApplication(response.data);
          }
        }
      } else {
        notifications.show({
          title: '审核失败',
          message: response.message || '审核失败，请稍后重试',
          color: 'red',
        });
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || '审核失败，请稍后重试';
      notifications.show({
        title: '审核失败',
        message: errorMessage,
        color: 'red',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Center h="80vh">
        <Loader size="lg" />
      </Center>
    );
  }

  if (!application) {
    return (
      <Stack gap="lg" p="md">
        <Alert color="red" title="错误">
          未找到申请信息
        </Alert>
        <Button onClick={() => navigate('/instructor/application')}>返回列表</Button>
      </Stack>
    );
  }

  // 解析数据
  const status = STATUS_MAP[application.status] || '待审核';
  const submittedDate = application.createdAt ? application.createdAt.split('T')[0] : '';
  const specialization = application.subject ? application.subject.split(/[,，、]/).map(s => s.trim()).filter(Boolean) : [];
  
  // 性别显示
  const genderText = application.gender === 1 ? '男' : application.gender === 2 ? '女' : '未知';
  
  // 学历显示
  const educationMap: Record<string, string> = {
    highSchool: '高中及以下',
    juniorCollege: '大专',
    bachelor: '本科',
    master: '硕士',
    doctor: '博士',
  };
  const educationText = educationMap[application.education] || application.education;
  
  // 豁免状态显示
  const exemptionMap: Record<number, { label: string; color: string }> = {
    0: { label: '未审核', color: 'gray' },
    1: { label: '豁免', color: 'green' },
    2: { label: '不豁免', color: 'orange' },
  };
  const exemptionInfo = exemptionMap[application.exemption ?? 0] || exemptionMap[0];

  return (
    <Box
      style={{
        height: '100%',
        overflowY: 'auto',
        overflowX: 'hidden',
      }}
    >
      <Stack gap="lg" p="md">
        {/* 顶部导航 */}
        <Box>
        <Button
          variant="subtle"
          color="gray"
          leftSection={<ArrowLeft size={16} />}
          onClick={() => navigate('/instructor/application')}
          mb="sm"
          pl={0}
        >
          返回列表
        </Button>
        <Group justify="space-between" align="flex-start">
          <Group gap="sm">
            <Avatar size="lg" radius="xl" color="blue">
              {application.fullName.charAt(0)}
            </Avatar>
            <div>
              <Title order={2} mb={4}>{application.fullName}</Title>
              <Text size="sm" c="dimmed">申请编号: {application.id}</Text>
            </div>
          </Group>
          {isPending && !isApproved && !isRejected && (
            <Group>
              <Button
                variant="outline"
                color="blue"
                onClick={() => {
                  setExemptionStatus(application.exemption ?? 0);
                  setShowExemptionModal(true);
                }}
                disabled={submitting}
              >
                豁免审核
              </Button>
              <Button
                variant="outline"
                color="red"
                leftSection={<XCircle size={16} />}
                onClick={() => setShowRejectModal(true)}
                disabled={submitting}
              >
                驳回
              </Button>
              <Button
                color="green"
                leftSection={<CheckCircle size={16} />}
                onClick={handleApprove}
                disabled={submitting}
                loading={submitting}
              >
                通过
              </Button>
            </Group>
          )}
        </Group>
      </Box>

      <Grid gutter="md">
        {/* 左侧主要内容 */}
        <Grid.Col span={{ base: 12, md: 8 }}>
          <Stack gap="md">
            {/* 基本信息 */}
            <Paper p="xl" radius="md" withBorder>
              <Group mb="md">
                <User size={24} color="var(--mantine-color-blue-6)" weight="duotone" />
                <Title order={3} size="h4">基本信息</Title>
              </Group>
              <Grid gutter="md">
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed" mb={4}>姓名</Text>
                  <Text fw={500}>{application.fullName}</Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed" mb={4}>当前状态</Text>
                  <Badge 
                    color={status === '已通过' ? 'green' : status === '已驳回' ? 'red' : 'orange'} 
                    variant="light" 
                    size="lg" 
                    leftSection={<Clock size={14} />}
                  >
                    {status}
                  </Badge>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed" mb={4}>性别</Text>
                  <Text>{genderText}</Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed" mb={4}>年龄</Text>
                  <Text>{application.age} 岁</Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed" mb={4}>联系电话</Text>
                  <Group gap={8}>
                    <Phone size={16} color="gray" />
                    <Text>{application.phone}</Text>
                  </Group>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed" mb={4}>电子邮箱</Text>
                  <Group gap={8}>
                    <Envelope size={16} color="gray" />
                    <Text>{application.email}</Text>
                  </Group>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed" mb={4}>教学经验</Text>
                  <Text>{application.teachingYears}</Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed" mb={4}>最高学历</Text>
                  <Text>{educationText}</Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed" mb={4}>毕业院校</Text>
                  <Text>{application.school}</Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed" mb={4}>提交日期</Text>
                  <Text>{submittedDate}</Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed" mb={4}>豁免状态</Text>
                  <Badge 
                    color={exemptionInfo.color} 
                    variant="light" 
                    size="lg"
                  >
                    {exemptionInfo.label}
                  </Badge>
                </Grid.Col>
                <Grid.Col span={12}>
                  <Text size="sm" c="dimmed" mb={4}>个人简介</Text>
                  <Text 
                    size="sm" 
                    className="leading-[1.6] wrap-break-word whitespace-pre-wrap"
                  >
                    {application.introduction}
                  </Text>
                </Grid.Col>
              </Grid>
            </Paper>

            {/* 专业领域 */}
            <Paper p="xl" radius="md" withBorder>
              <Group mb="md">
                <Briefcase size={24} color="var(--mantine-color-blue-6)" weight="duotone" />
                <Title order={3} size="h4">专业领域与教学方向</Title>
              </Group>
              <Group gap="xs">
                {specialization.length > 0 ? (
                  specialization.map((spec, index) => (
                    <Badge key={index} variant="light" color="violet" size="lg">{spec}</Badge>
                  ))
                ) : (
                  <Text c="dimmed">未指定</Text>
                )}
              </Group>
            </Paper>

            {/* 资质证书审核 */}
            <Paper p="xl" radius="md" withBorder>
              <Group mb="md">
                <Medal size={24} color="var(--mantine-color-blue-6)" weight="duotone" />
                <Title order={3} size="h4">资质证书审核</Title>
              </Group>
              <Stack gap="lg">
                {/* 教师资格证 */}
                {application.teacherCertUrl && (
                  <FilePreview 
                    url={application.teacherCertUrl} 
                    label="教师资格证"
                  />
                )}

                {/* 学历证书 */}
                {application.eduCertUrl && (
                  <FilePreview 
                    url={application.eduCertUrl} 
                    label="学历/学位证书"
                  />
                )}

                {/* 行业职业资格证书 */}
                {application.profCertUrl && (
                  <FilePreview 
                    url={application.profCertUrl} 
                    label="行业职业资格证书"
                  />
                )}

                {/* 教学成果证明 */}
                {application.achievementCertUrl && (
                  <FilePreview 
                    url={application.achievementCertUrl} 
                    label="教学/项目成果证明"
                  />
                )}
              </Stack>
            </Paper>
          </Stack>
        </Grid.Col>

        {/* 右侧侧边栏 */}
        <Grid.Col span={{ base: 12, md: 4 }}>
          <Stack gap="lg">
            {/* 审批流程 */}
            <Paper p="lg" radius="md" withBorder>
              <Title order={3} size="h4" mb="lg">审批流程</Title>
              <Timeline 
                active={status === '待审核' ? 1 : status === '已通过' ? 2 : 2} 
                bulletSize={24} 
                lineWidth={2}
              >
                <Timeline.Item bullet={<FileText size={12} />} title="提交申请">
                  <Text c="dimmed" size="xs">{submittedDate}</Text>
                </Timeline.Item>

                <Timeline.Item 
                  bullet={status === '待审核' ? <Clock size={12} /> : <CheckCircle size={12} />} 
                  title="待审核"
                >
                  <Text c="dimmed" size="xs">
                    {status === '待审核' ? '等待管理员审核' : '已完成审核'}
                  </Text>
                </Timeline.Item>

                <Timeline.Item 
                  title="审核结果" 
                  lineVariant={status === '待审核' ? 'dashed' : undefined}
                  bullet={
                    status === '已通过' ? <CheckCircle size={12} /> : 
                    status === '已驳回' ? <XCircle size={12} /> : 
                    <Clock size={12} />
                  }
                >
                  <Text c="dimmed" size="xs">
                    {status === '待审核' ? '等待审批' : status}
                  </Text>
                </Timeline.Item>
              </Timeline>
            </Paper>

            {/* 审核意见 */}
            {application.reviewComments && (
              <Paper p="lg" radius="md" withBorder>
                <Title order={3} size="h4" mb="md">审核意见</Title>
                <Paper p="md" bg="gray.1" radius="md">
                  <Text size="sm">{application.reviewComments}</Text>
                  {application.updatedAt && (
                    <Text size="xs" c="dimmed" mt="xs">
                      {application.updatedAt.split('T')[0]} {application.updatedAt.split('T')[1]?.split('.')[0]}
                    </Text>
                  )}
                </Paper>
              </Paper>
            )}

            {/* 快速操作指南 */}
            <Paper p="lg" radius="md" bg="blue.0">
              <Title order={4} size="sm" c="blue.9" mb="xs">审核指南</Title>
              <List
                size="xs"
                c="blue.7"
                spacing={4}
                center
                icon={
                  <ThemeIcon color="blue" size={6} radius="xl">
                    <div />
                  </ThemeIcon>
                }
              >
                <List.Item>仔细核实教师资格证真实性</List.Item>
                <List.Item>验证学历证书有效性</List.Item>
                <List.Item>审查行业认证证书</List.Item>
                <List.Item>评估专业领域匹配度</List.Item>
                <List.Item>驳回需说明详细理由</List.Item>
              </List>
            </Paper>
          </Stack>
        </Grid.Col>
      </Grid>

      {/* 驳回弹窗 */}
      <Modal opened={showRejectModal} onClose={() => setShowRejectModal(false)} title="驳回申请">
        <Stack>
          <Textarea
            label="驳回理由"
            required
            placeholder="请详细说明驳回理由..."
            minRows={4}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.currentTarget.value)}
          />
          <Group justify="flex-end">
            <Button variant="default" onClick={() => setShowRejectModal(false)} disabled={submitting}>取消</Button>
            <Button color="red" onClick={handleReject} loading={submitting}>确认驳回</Button>
          </Group>
        </Stack>
      </Modal>

      {/* 豁免审核弹窗 */}
      <Modal opened={showExemptionModal} onClose={() => {
        setShowExemptionModal(false);
        setExemptionStatus(null);
      }} title="豁免审核">
        <Stack>
          <Text size="sm" c="dimmed" mb="md">
            请选择豁免状态：
          </Text>
          <Radio.Group
            value={exemptionStatus !== null ? String(exemptionStatus) : undefined}
            onChange={(value) => setExemptionStatus(Number(value))}
          >
            <Stack gap="xs">
              <Radio value="0" label="未审核" />
              <Radio value="1" label="豁免" />
              <Radio value="2" label="不豁免" />
            </Stack>
          </Radio.Group>
          <Group justify="flex-end" mt="md">
            <Button 
              variant="default" 
              onClick={() => {
                setShowExemptionModal(false);
                setExemptionStatus(null);
              }} 
              disabled={submitting}
            >
              取消
            </Button>
            <Button 
              color="blue" 
              onClick={handleExemption} 
              loading={submitting}
            >
              确认
            </Button>
          </Group>
        </Stack>
      </Modal>
      </Stack>
    </Box>
  );
}
