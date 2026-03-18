import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Buildings,
  User,
  Phone,
  Envelope,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
} from '@phosphor-icons/react';
import {
  Button,
  Group,
  Title,
  Text,
  Paper,
  Grid,
  Badge,
  ThemeIcon,
  Stack,
  Modal,
  Textarea,
  Timeline,
  List,
  Box,
  Loader,
  Center,
  Image,
  Alert,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { getApplicationDetail, reviewApplication } from '../../api/application';
import type { ApplicationRaw } from '../../api/types/application';
import {
  getAccreditationCertByAppId,
  regenerateAccreditationPdf,
  type AccreditationCertificateDTO,
} from '../../api/accreditationCertificate';

// 文件预览组件 - 直接展示，不需要弹框
interface FilePreviewProps {
  url: string;
  fileName?: string;
  label?: string;
}

function FilePreview({ url, fileName, label }: FilePreviewProps) {
  if (!url) return null;

  // 清理URL，处理双斜杠等问题，并添加前缀
  // 先分割协议和路径部分，然后清理路径中的双斜杠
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
        const path = pathParts.join('://'); // 处理路径中可能包含://的情况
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

  // 构建PDF预览URL，使用iframe方式（对跨域支持更好）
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

// 多文件预览组件
interface MultipleFilePreviewProps {
  urls: string[];
  label?: string;
}

function MultipleFilePreview({ urls, label }: MultipleFilePreviewProps) {
  if (!urls || urls.length === 0) return null;

  return (
    <Box mt="md">
      {label && (
        <Text size="sm" fw={500} mb="xs">
          {label}
        </Text>
      )}
      <Stack gap="md">
        {urls.map((url, index) => (
          <FilePreview key={index} url={url} label={index === 0 ? undefined : `文件 ${index + 1}`} />
        ))}
      </Stack>
    </Box>
  );
}

export function ApplicationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [application, setApplication] = useState<ApplicationRaw | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [approving, setApproving] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [isApproved, setIsApproved] = useState(false);
  const [isRejected, setIsRejected] = useState(false);
  const [accCert, setAccCert] = useState<AccreditationCertificateDTO | null>(null);

  // 解析 JSON 字符串字段
  const parseJsonField = (field: string | null | undefined): string[] => {
    if (!field) return [];
    try {
      const parsed = JSON.parse(field);
      return Array.isArray(parsed) ? parsed : [parsed];
    } catch (e) {
      return field ? [field] : [];
    }
  };

  // 获取申请详情
  useEffect(() => {
    const loadApplication = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        const response = await getApplicationDetail(id);
        if (response.code === 200 && response.data) {
          setApplication(response.data);
          // 初始化状态
          const status = response.data.status;
          setIsPending(status === 0);
          setIsApproved(status === 1);
          setIsRejected(status === 2);
          // 审核通过时，加载认证证书
          if (status === 1 && response.data.id) {
            try {
              const certRes = await getAccreditationCertByAppId(response.data.id);
              if (certRes.data) {
                setAccCert(certRes.data as unknown as AccreditationCertificateDTO);
              }
            } catch {
              // 证书可能尚未生成，忽略
            }
          }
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

  // 审核通过
  const handleApprove = async () => {
    if (!id) {
      notifications.show({
        title: '错误',
        message: '申请ID不存在',
        color: 'red',
      });
      return;
    }

    setApproving(true);
    try {
      const response = await reviewApplication({
        id,
        action: 'approve',
      });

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
          const detailResponse = await getApplicationDetail(id);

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
      setApproving(false);
    }
  };

  // 审核驳回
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

    setRejecting(true);
    try {
      const response = await reviewApplication({
        id,
        action: 'reject',
        comment: rejectReason.trim(),
      });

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
          const detailResponse = await getApplicationDetail(id);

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
      setRejecting(false);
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
        <Button onClick={() => navigate(-1)}>返回列表</Button>
      </Stack>
    );
  }

  // 解析数据
  const certifications = parseJsonField(application.certifications ?? undefined);
  const intellectualPropertyUrls = parseJsonField(application.intellectualPropertyUrl ?? undefined);
  const legalRepIdCardUrls = parseJsonField(application.legalRepIdCardUrl ?? undefined);
  // 使用状态变量来确定显示的状态
  const status = isApproved ? '已通过' : isRejected ? '已驳回' : '待审核';
  const submittedDate = application.createdAt ? application.createdAt.split('T')[0] : '';

  return (
    <Stack gap="lg" p="md" style={{ height: '100%', overflow: 'auto' }}>
      {/* 顶部导航 */}
      <Box>
        <Button
          variant="subtle"
          color="gray"
          leftSection={<ArrowLeft size={16} />}
          onClick={() => navigate(-1)}
          mb="sm"
          pl={0}
        >
          返回列表
        </Button>
        <Group justify="space-between" align="flex-start">
          <div>
            <Title order={2} mb={4}>入驻申请审核</Title>
          </div>
          {/* 只有待审核状态才显示审核按钮 */}
          {isPending && !isApproved && !isRejected && (
            <Group>
              <Button
                variant="outline"
                color="red"
                leftSection={<XCircle size={16} />}
                onClick={() => setShowRejectModal(true)}
                loading={rejecting}
                disabled={approving || rejecting}
              >
                驳回
              </Button>
              <Button
                color="green"
                leftSection={<CheckCircle size={16} />}
                onClick={handleApprove}
                loading={approving}
                disabled={approving || rejecting}
              >
                通过
              </Button>
            </Group>
          )}
        </Group>
      </Box>

      <Grid>
        {/* 主要信息 */}
        <Grid.Col span={8}>
          <Stack gap="lg">
            {/* 企业基本信息 */}
            <Paper p="xl" radius="md" withBorder>
              <Group mb="md">
                <Buildings size={24} color="var(--mantine-color-blue-6)" weight="duotone" />
                <Title order={3} size="h4">企业基本信息</Title>
              </Group>
              
              <Grid gutter="md">
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed" mb={4}>企业名称</Text>
                  <Text fw={500}>{application.companyName}</Text>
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
                  <Text size="sm" c="dimmed" mb={4}>提交日期</Text>
                  <Text>{submittedDate}</Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed" mb={4}>统一社会信用代码</Text>
                  <Text>{application.registrationNumber}</Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed" mb={4}>企业地址</Text>
                  <Text>{application.address}</Text>
                </Grid.Col>
                {application.registrationCountry && (
                  <Grid.Col span={6}>
                    <Text size="sm" c="dimmed" mb={4}>注册国家</Text>
                    <Text>{application.registrationCountry}</Text>
                  </Grid.Col>
                )}
                {application.companyIntro && (
                  <Grid.Col span={12}>
                    <Text size="sm" c="dimmed" mb={4}>企业简介</Text>
                    <Text size="sm" style={{ lineHeight: 1.6 }}>{application.companyIntro}</Text>
                  </Grid.Col>
                )}
                {application.universityName && (
                  <Grid.Col span={12}>
                    <Text size="sm" c="dimmed" mb={4}>企业大学名称</Text>
                    <Text fw={500}>{application.universityName}</Text>
                  </Grid.Col>
                )}
                {application.universityGoals && (
                  <Grid.Col span={12}>
                    <Text size="sm" c="dimmed" mb={4}>企业大学建设目标</Text>
                    <Text size="sm" style={{ lineHeight: 1.6 }}>{application.universityGoals}</Text>
                  </Grid.Col>
                )}
                {application.courseField && (
                  <Grid.Col span={12}>
                    <Text size="sm" c="dimmed" mb={4}>涉及领域</Text>
                    <Text size="sm" style={{ lineHeight: 1.6 }}>{application.courseField}</Text>
                  </Grid.Col>
                )}
                {application.courseIntro && (
                  <Grid.Col span={12}>
                    <Text size="sm" c="dimmed" mb={4}>课程简介</Text>
                    <Text size="sm" style={{ lineHeight: 1.6 }}>{application.courseIntro}</Text>
                  </Grid.Col>
                )}
                {application.joinReason && (
                  <Grid.Col span={12}>
                    <Text size="sm" c="dimmed" mb={4}>希望加入世界企业大学的原因</Text>
                    <Text size="sm" style={{ lineHeight: 1.6 }}>{application.joinReason}</Text>
                  </Grid.Col>
                )}
              </Grid>
            </Paper>

            {/* 联系人信息 */}
            <Paper p="xl" radius="md" withBorder>
              <Group mb="md">
                <User size={24} color="var(--mantine-color-blue-6)" weight="duotone" />
                <Title order={3} size="h4">联系人信息</Title>
              </Group>
              
              <Grid gutter="md">
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed" mb={4}>联系人姓名</Text>
                  <Text fw={500}>{application.contactPerson}</Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed" mb={4}>联系电话</Text>
                  <Group gap={8}>
                    <Phone size={16} color="gray" />
                    <Text>{application.contactPhone}</Text>
                  </Group>
                </Grid.Col>
                <Grid.Col span={12}>
                  <Text size="sm" c="dimmed" mb={4}>电子邮箱</Text>
                  <Group gap={8}>
                    <Envelope size={16} color="gray" />
                    <Text>{application.contactEmail}</Text>
                  </Group>
                </Grid.Col>
              </Grid>
            </Paper>

            {/* 课程信息 */}
            {(application.hasAudienceRequirement !== undefined || application.audienceRequirement || application.thirdPartyCertStatus) && (
              <Paper p="xl" radius="md" withBorder>
                <Group mb="md">
                  <FileText size={24} color="var(--mantine-color-blue-6)" weight="duotone" />
                  <Title order={3} size="h4">课程相关信息</Title>
                </Group>
                
                <Grid gutter="md">
                  {application.hasAudienceRequirement !== undefined && (
                    <Grid.Col span={12}>
                      <Text size="sm" c="dimmed" mb={4}>是否有受众群体要求</Text>
                      <Text>{application.hasAudienceRequirement ? '是' : '否'}</Text>
                    </Grid.Col>
                  )}
                  {application.audienceRequirement && (
                    <Grid.Col span={12}>
                      <Text size="sm" c="dimmed" mb={4}>受众群体要求内容</Text>
                      <Text size="sm" style={{ lineHeight: 1.6 }}>{application.audienceRequirement}</Text>
                    </Grid.Col>
                  )}
                  {application.thirdPartyCertStatus && (
                    <Grid.Col span={12}>
                      <Text size="sm" c="dimmed" mb={4}>第三方认证状态</Text>
                      <Text>
                        {application.thirdPartyCertStatus === 'yes' ? '是' : 
                         application.thirdPartyCertStatus === 'no' ? '否' : '无'}
                      </Text>
                    </Grid.Col>
                  )}
                  {application.thirdPartyCertName && (
                    <Grid.Col span={12}>
                      <Text size="sm" c="dimmed" mb={4}>第三方机构名称</Text>
                      <Text>{application.thirdPartyCertName}</Text>
                    </Grid.Col>
                  )}
                </Grid>
              </Paper>
            )}

            {/* 承诺声明 */}
            {application.confirmStatement !== undefined && (
              <Paper p="xl" radius="md" withBorder>
                <Group mb="md">
                  <CheckCircle size={24} color="var(--mantine-color-blue-6)" weight="duotone" />
                  <Title order={3} size="h4">承诺声明</Title>
                </Group>
                <Text size="sm" style={{ lineHeight: 1.6 }}>
                  {application.confirmStatement ? (
                    <Text c="green" fw={500}>✓ 申请人已确认承诺以上信息真实、准确、完整</Text>
                  ) : (
                    <Text c="red" fw={500}>✗ 未确认承诺声明</Text>
                  )}
                </Text>
              </Paper>
            )}

            {/* 资质文件审核 */}
            <Paper p="xl" radius="md" withBorder>
              <Group mb="md">
                <FileText size={24} color="var(--mantine-color-blue-6)" weight="duotone" />
                <Title order={3} size="h4">资质文件审核</Title>
              </Group>
              
              <Stack gap="lg">
                {/* 企业认证书 */}
                {certifications.length > 0 && (
                  <MultipleFilePreview 
                    urls={certifications} 
                    label="企业认证书"
                  />
                )}

                {/* 知识产权证书 */}
                {intellectualPropertyUrls.length > 0 && (
                  <MultipleFilePreview 
                    urls={intellectualPropertyUrls} 
                    label="知识产权证书"
                  />
                )}

                {/* 法定代表人身份证（合并正反面） */}
                {legalRepIdCardUrls.length > 0 && (
                  <MultipleFilePreview 
                    urls={legalRepIdCardUrls} 
                    label="法定代表人身份证（正反面，需盖章）"
                  />
                )}

                {/* 企业信用信息报告 */}
                {application.creditReportUrl && (
                  <FilePreview 
                    url={application.creditReportUrl} 
                    label="企业信用信息报告"
                  />
                )}

                {/* 合作声明 */}
                {application.cooperationAgreementUrl && (
                  <FilePreview 
                    url={application.cooperationAgreementUrl} 
                    label="合作声明"
                  />
                )}

                {/* 保密协议书 */}
                {application.confidentialityAgreementUrl && (
                  <FilePreview 
                    url={application.confidentialityAgreementUrl} 
                    label="保密协议书"
                  />
                )}

                {/* 承诺书 */}
                {application.commitmentLetterUrl && (
                  <FilePreview 
                    url={application.commitmentLetterUrl} 
                    label="承诺书"
                  />
                )}
              </Stack>
            </Paper>
          </Stack>
        </Grid.Col>

        {/* 侧边栏 */}
        <Grid.Col span={4}>
          <Stack gap="lg">
            {/* 审批流程 */}
            <Paper p="lg" radius="md" withBorder>
              <Title order={3} size="h4" mb="lg">审批流程</Title>
              <Timeline 
                active={status === '待审核' ? 1 : status === '已通过' ? 2 : 2} 
                bulletSize={24} 
                lineWidth={2}
              >
                <Timeline.Item bullet={<CheckCircle size={12} />} title="提交申请">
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

            {/* 审核历史 */}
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
                <List.Item>仔细核对企业资质文件</List.Item>
                <List.Item>确认联系信息准确性</List.Item>
                <List.Item>查验营业执照真实性</List.Item>
                <List.Item>驳回需说明详细理由</List.Item>
              </List>
            </Paper>
          </Stack>
        </Grid.Col>
      </Grid>

      {/* 认证证书信息（审核通过后显示） */}
      {isApproved && accCert && (
        <Paper shadow="sm" radius="md" p="lg" withBorder>
          <Stack gap="md">
            <Title order={5}>认证证书 Certificate of Accreditation</Title>
            <Grid>
              <Grid.Col span={6}>
                <Text size="sm" c="dimmed">证书编号</Text>
                <Text size="sm" fw={500}>{accCert.certificateNumber}</Text>
              </Grid.Col>
              <Grid.Col span={6}>
                <Text size="sm" c="dimmed">企业大学</Text>
                <Text size="sm" fw={500}>{accCert.universityName}</Text>
              </Grid.Col>
              <Grid.Col span={6}>
                <Text size="sm" c="dimmed">颁发日期</Text>
                <Text size="sm" fw={500}>{new Date(accCert.issuedAt).toLocaleDateString('zh-CN')}</Text>
              </Grid.Col>
              <Grid.Col span={6}>
                <Text size="sm" c="dimmed">有效期至</Text>
                <Text size="sm" fw={500}>{accCert.expiresAt ? new Date(accCert.expiresAt).toLocaleDateString('zh-CN') : '永久有效'}</Text>
              </Grid.Col>
              <Grid.Col span={6}>
                <Text size="sm" c="dimmed">PDF状态</Text>
                <Badge
                  color={accCert.pdfGenerationStatus === 2 ? 'green' : accCert.pdfGenerationStatus === 3 ? 'red' : 'yellow'}
                  variant="light"
                >
                  {accCert.pdfGenerationStatus === 0 ? '待生成' : accCert.pdfGenerationStatus === 1 ? '生成中' : accCert.pdfGenerationStatus === 2 ? '已生成' : '生成失败'}
                </Badge>
              </Grid.Col>
              <Grid.Col span={6}>
                <Text size="sm" c="dimmed">操作</Text>
                <Group gap="xs">
                  {accCert.pdfGenerationStatus === 2 && accCert.certificateUrl && (
                    <Button
                      component="a"
                      href={accCert.certificateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      size="xs"
                      variant="light"
                    >
                      下载PDF
                    </Button>
                  )}
                  {(accCert.pdfGenerationStatus === 3 || accCert.pdfGenerationStatus === 2) && (
                    <Button
                      size="xs"
                      variant="light"
                      color="orange"
                      onClick={async () => {
                        try {
                          await regenerateAccreditationPdf(accCert.id);
                          notifications.show({ title: '已提交', message: 'PDF重新生成中', color: 'blue' });
                        } catch {
                          notifications.show({ title: '失败', message: '重新生成失败', color: 'red' });
                        }
                      }}
                    >
                      重新生成
                    </Button>
                  )}
                </Group>
              </Grid.Col>
            </Grid>
          </Stack>
        </Paper>
      )}

      {/* 驳回弹窗 */}
      <Modal
        opened={showRejectModal}
        onClose={() => {
          setShowRejectModal(false);
          setRejectReason('');
        }}
        title="驳回申请"
        centered
      >
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            请填写驳回理由，这将帮助企业了解审核未通过的原因。
          </Text>
          <Textarea
            placeholder="请输入驳回理由..."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.currentTarget.value)}
            minRows={4}
            autosize
          />
          <Group justify="flex-end">
            <Button
              variant="subtle"
              onClick={() => {
                setShowRejectModal(false);
                setRejectReason('');
              }}
            >
              取消
            </Button>
            <Button
              color="red"
              onClick={handleReject}
              loading={rejecting}
              disabled={rejecting}
            >
              确认驳回
            </Button>
          </Group>
        </Stack>
      </Modal>

    </Stack>
  );
}
