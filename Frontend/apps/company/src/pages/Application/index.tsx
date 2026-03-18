import React, { useState, useMemo, useEffect } from 'react';
import {
  TextInput,
  Textarea,
  FileButton,
  Button,
  Title,
  Text,
  Container,
  Stack,
  Group,
  Paper,
  Collapse,
  Box,
  UnstyledButton,
  Center,
  Alert,
  Grid,
  Loader,
  Modal,
  Image,
  Checkbox,
  Radio
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { CheckCircle, CaretDown, CaretUp, UploadSimple, Trash } from '@phosphor-icons/react';
import { submitApplication, updateApplication, uploadFile, getApplicationByEnterpriseId } from '../../api/company';
import type { CompanyApplicationData, EnterpriseInfo } from '../../api/types/company';

interface FormSectionProps {
  title: string;
  isExpanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function FormSection({ title, isExpanded, onToggle, children }: FormSectionProps) {
  return (
    <Paper withBorder p="md" radius="md" mb="lg">
      <UnstyledButton onClick={onToggle} w="100%">
        <Group justify="space-between">
          <Title order={4} size="h4">{title}</Title>
          {isExpanded ? <CaretUp size={20} /> : <CaretDown size={20} />}
        </Group>
      </UnstyledButton>
      <Collapse in={isExpanded}>
        <Box pt="md">
          {children}
        </Box>
      </Collapse>
    </Paper>
  );
}

interface FilePreviewModalProps {
  opened: boolean;
  onClose: () => void;
  url: string;
  fileName?: string;
}

function FilePreviewModal({ opened, onClose, url, fileName }: FilePreviewModalProps) {
  const isImage = /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(url) || /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(fileName || '');

  // 处理预览URL：确保使用正确的域名
  const getPreviewUrl = (rawUrl: string): string => {
    if (!rawUrl) return '';
    
    let processedUrl = rawUrl.trim();
    
    // 如果URL是相对路径（以/开头），拼接正确的域名
    if (processedUrl.startsWith('/')) {
      return `https://doc.corporate-advisory.cn${processedUrl}`;
    }
    
    // 如果URL不是以http://或https://开头，添加协议和域名
    if (!processedUrl.startsWith('http://') && !processedUrl.startsWith('https://')) {
      if (!processedUrl.startsWith('/')) {
        processedUrl = '/' + processedUrl;
      }
      return `https://doc.corporate-advisory.cn${processedUrl}`;
    }
    
    return processedUrl;
  };

  const previewUrl = getPreviewUrl(url);

  return (
    <Modal opened={opened} onClose={onClose} title={fileName || '文件预览'} size="xl" zIndex={2000} centered>
      <Box h="80vh" w="100%" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', backgroundColor: '#f8f9fa' }}>
        {previewUrl ? (
          isImage ? (
            <Image src={previewUrl} fit="contain" h="100%" w="auto" style={{ maxHeight: '100%', maxWidth: '100%' }} />
          ) : (
            <iframe 
              src={previewUrl} 
              style={{ width: '100%', height: '100%', border: 'none' }} 
              title="preview"
              allow="fullscreen"
            />
          )
        ) : (
          <Text c="dimmed">无法预览：文件路径为空</Text>
        )}
      </Box>
    </Modal>
  );
}

interface UploadBoxProps {
  label?: string;
  description?: string;
  withAsterisk?: boolean;
  value: string | string[] | null;
  onChange: (payload: string | string[] | null) => void;
  onFileSelect?: (files: File | File[] | null) => void; // 新增：保存待上传的文件
  accept?: string;
  multiple?: boolean;
  error?: boolean;
  acceptTip?: string;
}

function UploadBox({
  label,
  description,
  withAsterisk,
  value,
  onChange,
  onFileSelect,
  accept,
  multiple,
  error,
  acceptTip
}: UploadBoxProps) {
  const [fileNameMap, setFileNameMap] = useState<Record<string, string>>({});
  
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewName, setPreviewName] = useState<string>('');
  const [previewOpened, setPreviewOpened] = useState(false);

  const hasValue = Array.isArray(value) ? value.length > 0 : !!value;
  
  // 计算待上传文件数量（基于 value 中的 pending_ 标识符）
  const pendingFilesCount = useMemo(() => {
    if (!value) return 0;
    const urls = Array.isArray(value) ? value : [value];
    return urls.filter(url => url && typeof url === 'string' && url.startsWith('pending_')).length;
  }, [value]);

  const handleFileChange = (payload: File | File[] | null) => {
    if (!payload) {
      onChange(null);
      if (onFileSelect) {
        onFileSelect(null);
      }
      return;
    }

    const files = Array.isArray(payload) ? payload : [payload];
    
    // 保存文件名映射（用于显示）
    const newFileNameMap: Record<string, string> = { ...fileNameMap };
    const timestamp = Date.now();
    files.forEach((file, index) => {
      // 使用临时标识符作为key，等待上传后替换为真实URL
      const tempKey = multiple 
        ? `pending_${file.name}_${timestamp}_${index}`
        : `pending_${file.name}_${timestamp}`;
      newFileNameMap[tempKey] = file.name;
    });
    setFileNameMap(newFileNameMap);
    
    // 保存待上传的文件到父组件（父组件会处理追加逻辑）
    if (onFileSelect) {
      onFileSelect(multiple ? files : files[0]);
    }
    
    // 显示待上传文件列表（使用临时标识符）
    if (multiple) {
      const existingUrls = Array.isArray(value) ? value : (value ? [value] : []);
      // 过滤掉已有的 pending_ 文件，避免重复（基于文件名判断）
      const existingPendingUrls = existingUrls.filter(url => 
        typeof url === 'string' && url.startsWith('pending_')
      );
      const existingRealUrls = existingUrls.filter(url => 
        !(typeof url === 'string' && url.startsWith('pending_'))
      );
      
      // 为新选择的文件创建临时标识符
      const tempUrls = files.map((file, index) => `pending_${file.name}_${timestamp}_${index}`);
      
      // 合并：真实URL + 新选择的待上传文件
      onChange([...existingRealUrls, ...existingPendingUrls, ...tempUrls]);
    } else {
      onChange(`pending_${files[0].name}_${timestamp}`);
    }
  };

  const getFileName = (url: string) => {
      if (!url) return '';
      // 如果是待上传文件（临时标识符）
      if (url.startsWith('pending_')) {
        const match = url.match(/^pending_(.+?)_\d+(?:_\d+)?$/);
        if (match) {
          return match[1];
        }
        return '待上传文件';
      }
      if (fileNameMap[url]) {
          return fileNameMap[url];
      }
      try {
          // 尝试获取文件名
          const name = url.substring(url.lastIndexOf('/') + 1);
          return decodeURIComponent(name);
      } catch (e) {
          return '已上传文件';
      }
  };
  
  const isPendingFile = (url: string) => {
    return url && url.startsWith('pending_');
  };

  const handlePreview = (url: string) => {
      // 文件预览功能已禁用
      const name = getFileName(url);
      setPreviewUrl(url);
      setPreviewName(name);
      setPreviewOpened(true);
  };

  const handleDelete = (urlToDelete: string, e: React.MouseEvent) => {
      e.stopPropagation();
      if (multiple) {
          // 多文件：从数组中移除
          const currentUrls = Array.isArray(value) ? value : [];
          const newUrls = currentUrls.filter(url => url !== urlToDelete);
          onChange(newUrls.length > 0 ? newUrls : null);
          // 同时删除文件名映射
          const newFileNameMap = { ...fileNameMap };
          delete newFileNameMap[urlToDelete];
          setFileNameMap(newFileNameMap);
      } else {
          // 单文件：设置为 null
          onChange(null);
          // 同时删除文件名映射
          const newFileNameMap = { ...fileNameMap };
          delete newFileNameMap[urlToDelete];
          setFileNameMap(newFileNameMap);
      }
  };

  return (
    <Box mb="md">
      <FilePreviewModal 
        opened={previewOpened} 
        onClose={() => setPreviewOpened(false)} 
        url={previewUrl || ''} 
        fileName={previewName} 
      />
      {label && (
        <Group gap={4} mb={4}>
          <Text component="label" size="sm" fw={500}>
            {label}
          </Text>
          {withAsterisk && <Text span c="red">*</Text>}
        </Group>
      )}
      {description && (
        <Text size="xs" c="dimmed" mb={8}>
          {description}
        </Text>
      )}
      <FileButton onChange={handleFileChange} accept={accept} multiple={multiple}>
        {(props) => (
          <Box
            {...props}
            style={{
              border: `1px dashed ${error ? 'var(--mantine-color-red-6)' : 'var(--mantine-color-gray-4)'}`,
              borderRadius: 'var(--mantine-radius-md)',
              padding: 'var(--mantine-spacing-xl)',
              textAlign: 'center',
              cursor: 'pointer',
              backgroundColor: 'var(--mantine-color-gray-0)',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--mantine-color-gray-1)';
              e.currentTarget.style.borderColor = error ? 'var(--mantine-color-red-6)' : 'var(--mantine-color-blue-4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--mantine-color-gray-0)';
              e.currentTarget.style.borderColor = error ? 'var(--mantine-color-red-6)' : 'var(--mantine-color-gray-4)';
            }}
          >
            <Stack align="center" gap="xs">
              <UploadSimple size={32} color="var(--mantine-color-dimmed)" />
              <Text size="sm" fw={500} c="dimmed">点击选择文件</Text>
              <Text size="xs" c="dimmed">{acceptTip || '支持格式: PDF, JPG, JPEG, PNG'}</Text>
              {pendingFilesCount > 0 && (
                <Text size="xs" c="blue" mt="xs">
                  已选择 {pendingFilesCount} 个文件，将在提交时上传
                </Text>
              )}
              
              {hasValue && (
                <Box mt="xs" p="xs" bg="white" style={{ borderRadius: 'var(--mantine-radius-sm)', width: '100%', border: '1px solid var(--mantine-color-gray-2)' }}>
                    {Array.isArray(value) ? (
                        <Stack gap={4}>
                            {value.map((url, i) => (
                                <Group key={i} justify="space-between" gap="xs" wrap="nowrap">
                                    <Text 
                                        size="sm" 
                                        c={isPendingFile(url) ? "orange" : "blue"} 
                                        style={{ cursor: isPendingFile(url) ? 'default' : 'pointer', textDecoration: isPendingFile(url) ? 'none' : 'underline', flex: 1, minWidth: 0 }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (!isPendingFile(url)) {
                                              handlePreview(url);
                                            }
                                        }}
                                        truncate="end"
                                    >
                                        {getFileName(url)}
                                        {isPendingFile(url) && <Text span c="dimmed" size="xs"> (待上传)</Text>}
                                    </Text>
                                    <UnstyledButton
                                        onClick={(e) => handleDelete(url, e)}
                                        style={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            color: 'var(--mantine-color-red-6)',
                                            padding: '4px',
                                            borderRadius: 'var(--mantine-radius-sm)',
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.backgroundColor = 'var(--mantine-color-red-0)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.backgroundColor = 'transparent';
                                        }}
                                    >
                                        <Trash size={16} />
                                    </UnstyledButton>
                                </Group>
                            ))}
                        </Stack>
                    ) : (
                        <Group justify="space-between" gap="xs" wrap="nowrap">
                            <Text 
                                size="sm" 
                                c={isPendingFile(value as string) ? "orange" : "blue"} 
                                style={{ cursor: isPendingFile(value as string) ? 'default' : 'pointer', textDecoration: isPendingFile(value as string) ? 'none' : 'underline', flex: 1, minWidth: 0 }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (!isPendingFile(value as string)) {
                                      handlePreview(value as string);
                                    }
                                }}
                                truncate="end"
                            >
                                {getFileName(value as string)}
                                {isPendingFile(value as string) && <Text span c="dimmed" size="xs"> (待上传)</Text>}
                            </Text>
                            <UnstyledButton
                                onClick={(e) => handleDelete(value as string, e)}
                                style={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    color: 'var(--mantine-color-red-6)',
                                    padding: '4px',
                                    borderRadius: 'var(--mantine-radius-sm)',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = 'var(--mantine-color-red-0)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'transparent';
                                }}
                            >
                                <Trash size={16} />
                            </UnstyledButton>
                        </Group>
                    )}
                </Box>
              )}
            </Stack>
          </Box>
        )}
      </FileButton>
    </Box>
  );
}

// 内部表单数据类型（使用数组便于表单操作）
interface CompanyFormData {
  // 企业信息
  companyName: string;
  registrationNumber: string;
  registrationCountry: string; // 注册国家
  address: string;
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  companyIntro: string; // 企业简介（文本）
  universityGoals: string; // 企业大学建设目标
  // 企业资质信用
  certifications: string[]; // 表单中使用数组
  intellectualPropertyUrl: string[]; // 知识产权证书（表单中使用数组）
  legalRepIdCardUrl: string[] | null; // 法定代表人身份证（合并正反面，表单中使用数组）
  creditReportUrl: string | null;
  // 拟认证的课程情况
  courseField: string; // 涉及领域
  courseIntro: string; // 课程简介
  hasAudienceRequirement: boolean; // 是否有受众群体要求
  audienceRequirement: string; // 受众群体要求内容
  // 第三方认证
  thirdPartyCertStatus: string; // 认证状态：none/yes/no
  thirdPartyCertName: string; // 第三方机构名称
  // 动机
  joinReason: string; // 希望加入世界企业大学的原因
  // 流程文件
  cooperationAgreementUrl: string | null;
  confidentialityAgreementUrl: string | null;
  commitmentLetterUrl: string | null;
  // 承诺声明
  confirmStatement: boolean; // 承诺声明确认
  // 待上传的文件列表
  pendingFiles: {
    certifications?: File[];
    intellectualPropertyUrl?: File[];
    legalRepIdCardUrl?: File[];
    creditReportUrl?: File;
    cooperationAgreementUrl?: File;
    confidentialityAgreementUrl?: File;
    commitmentLetterUrl?: File;
  };
}

interface EnterpriseOnboardingProps {
  shouldLoadData?: boolean;
}

export function EnterpriseOnboarding({ shouldLoadData = false }: EnterpriseOnboardingProps) {
  const [expandedSections, setExpandedSections] = useState<string[]>(['basic']);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loadingEnterpriseInfo, setLoadingEnterpriseInfo] = useState(true);
  const [loadingApplicationData, setLoadingApplicationData] = useState(false);
  const [applicationId, setApplicationId] = useState<number | null>(null); // 保存申请ID，用于更新
  
  const [formData, setFormData] = useState<CompanyFormData>({
    // 企业信息
    companyName: '',
    registrationNumber: '',
    registrationCountry: '中国', // 默认中国
    address: '',
    contactPerson: '',
    contactPhone: '',
    contactEmail: '',
    companyIntro: '', // 企业简介（文本）
    universityGoals: '', // 企业大学建设目标
    
    // 企业资质信用
    certifications: [],
    intellectualPropertyUrl: [], // 知识产权证书
    legalRepIdCardUrl: null, // 法定代表人身份证（合并正反面）
    creditReportUrl: null,
    
    // 拟认证的课程情况
    courseField: '',
    courseIntro: '',
    hasAudienceRequirement: false,
    audienceRequirement: '',
    
    // 第三方认证
    thirdPartyCertStatus: 'none', // 默认无
    thirdPartyCertName: '',
    
    // 动机
    joinReason: '',
    
    // 流程文件
    cooperationAgreementUrl: null,
    confidentialityAgreementUrl: null,
    commitmentLetterUrl: null,
    
    // 承诺声明
    confirmStatement: false,
    
    // 待上传的文件列表
    pendingFiles: {},
  });

 

  // 从数据库加载申请详情数据（状态为-1或2时）
  useEffect(() => {
    const loadApplicationData = async () => {
      // 检查是否需要加载数据：通过prop或sessionStorage标志
      const needLoadData = shouldLoadData || sessionStorage.getItem('company_load_application_data') === 'true';
      
      if (!needLoadData) {
        return;
      }

      try {
        setLoadingApplicationData(true);
        
        // 先获取本地企业信息和用户信息，用于填充基本信息
        let enterpriseInfo: EnterpriseInfo | null = null;
        const cachedInfo = localStorage.getItem('company_enterpriseInfo');
        if (cachedInfo) {
          try {
            enterpriseInfo = JSON.parse(cachedInfo);
          } catch (e) {
            // 解析本地企业信息失败，静默处理
          }
        }

        // 从 localStorage 获取用户信息（包含联系人信息）
        let contactPerson = '';
        let contactPhone = '';
        let contactEmail = '';
        
        try {
          const userData = localStorage.getItem('company_user');
          if (userData) {
            const user = JSON.parse(userData);
            // 从 username 获取联系人姓名
            contactPerson = user.username || '';
            
            // 直接从 user 对象获取 phone 和 email（登录返回的字段名是 phone 不是 phoneNumber）
            contactPhone = user.phone || '';
            contactEmail = user.email || '';
          }
        } catch (e) {
          // 解析用户信息失败，静默处理
        }

        // 从企业信息的 data 字段中提取法人身份证URL（登录返回的完整数据）
        const enterpriseData = enterpriseInfo?.data as Record<string, any> | undefined;
        let legalRepIdCardUrls: string[] | null = null;
        if (enterpriseData) {
          const frontUrl = enterpriseData.legalRepIdCardFrontUrl;
          const backUrl = enterpriseData.legalRepIdCardBackUrl;
          if (frontUrl || backUrl) {
            legalRepIdCardUrls = [frontUrl, backUrl].filter(Boolean);
          }
        }

        // 先填充基本信息（从本地存储）
        // 优先使用企业信息中的联系方式（来自营业执照/登录返回）
        setFormData(prev => ({
          ...prev,
          // 从企业信息获取（登录返回的企业数据）
          companyName: enterpriseInfo?.name || prev.companyName,
          registrationNumber: enterpriseInfo?.creditCode || enterpriseInfo?.code || prev.registrationNumber,
          address: enterpriseInfo?.address || prev.address, // 营业执照地址
          // 联系方式：优先使用企业信息中的，其次使用用户信息中的
          contactPerson: contactPerson || prev.contactPerson,
          contactPhone: enterpriseInfo?.phone || contactPhone || prev.contactPhone,
          contactEmail: enterpriseInfo?.email || contactEmail || prev.contactEmail,
          // 从登录返回的企业信息中预填充法人身份证（如果有）
          legalRepIdCardUrl: legalRepIdCardUrls && legalRepIdCardUrls.length > 0 ? legalRepIdCardUrls : prev.legalRepIdCardUrl,
        }));

        const enterpriseId = enterpriseInfo?.id;
        if (!enterpriseId) {
          setLoadingApplicationData(false);
          return;
        }

        // 从数据库获取申请详情（通过企业ID）
        try {
          const applicationData = await getApplicationByEnterpriseId(enterpriseId);
          
          // 如果没有找到申请记录，只展示基本信息（已从本地存储填充），不报错
          if (!applicationData) {
            setLoadingApplicationData(false);
            return;
          }
          
          // 解析JSON字段
          let certifications: string[] = [];
          let intellectualPropertyUrl: string[] = [];
          let legalRepIdCardUrl: string[] | null = null;
          
          try {
            if (applicationData.certifications) {
              certifications = typeof applicationData.certifications === 'string' 
                ? JSON.parse(applicationData.certifications) 
                : applicationData.certifications;
            }
          } catch (e) {
            // 解析certifications失败，静默处理
          }
          
          try {
            // 知识产权证书
            if (applicationData.intellectualPropertyUrl) {
              intellectualPropertyUrl = typeof applicationData.intellectualPropertyUrl === 'string' 
                ? JSON.parse(applicationData.intellectualPropertyUrl) 
                : applicationData.intellectualPropertyUrl;
            }
          } catch (e) {
            // 解析intellectualPropertyUrl失败，静默处理
          }
          
          try {
            // 法定代表人身份证（合并正反面）
            if (applicationData.legalRepIdCardUrl) {
              legalRepIdCardUrl = typeof applicationData.legalRepIdCardUrl === 'string' 
                ? JSON.parse(applicationData.legalRepIdCardUrl) 
                : applicationData.legalRepIdCardUrl;
            }
          } catch (e) {
            // 解析legalRepIdCardUrl失败，静默处理
          }

          // 用申请数据覆盖表单数据（包括基本信息，因为申请数据可能更新）
          setFormData(prev => ({
            ...prev,
            // 企业信息（申请数据优先，如果没有则使用本地存储的值）
            companyName: applicationData.companyName || prev.companyName,
            registrationNumber: applicationData.registrationNumber || prev.registrationNumber,
            registrationCountry: applicationData.registrationCountry || prev.registrationCountry || '中国',
            address: applicationData.address || prev.address,
            contactPerson: applicationData.contactPerson || prev.contactPerson,
            contactPhone: applicationData.contactPhone || prev.contactPhone,
            contactEmail: applicationData.contactEmail || prev.contactEmail,
            // 企业简介（文本）
            companyIntro: applicationData.companyIntro || prev.companyIntro || '',
            universityGoals: applicationData.universityGoals || prev.universityGoals || '',
            // 企业资质信用
            certifications: certifications,
            intellectualPropertyUrl: intellectualPropertyUrl,
            legalRepIdCardUrl: legalRepIdCardUrl,
            creditReportUrl: applicationData.creditReportUrl || null,
            // 拟认证的课程情况
            courseField: applicationData.courseField || prev.courseField || '',
            courseIntro: applicationData.courseIntro || prev.courseIntro || '',
            hasAudienceRequirement: applicationData.hasAudienceRequirement ?? prev.hasAudienceRequirement ?? false,
            audienceRequirement: applicationData.audienceRequirement || prev.audienceRequirement || '',
            // 第三方认证
            thirdPartyCertStatus: applicationData.thirdPartyCertStatus || prev.thirdPartyCertStatus || 'none',
            thirdPartyCertName: applicationData.thirdPartyCertName || prev.thirdPartyCertName || '',
            // 动机
            joinReason: applicationData.joinReason || prev.joinReason || '',
            // 流程文件
            cooperationAgreementUrl: applicationData.cooperationAgreementUrl || null,
            confidentialityAgreementUrl: applicationData.confidentialityAgreementUrl || null,
            commitmentLetterUrl: applicationData.commitmentLetterUrl || null,
            // 承诺声明
            confirmStatement: applicationData.confirmStatement ?? prev.confirmStatement ?? false,
          }));
          
          // 保存申请ID，用于后续更新
          if (applicationData.id) {
            setApplicationId(applicationData.id);
          }
        } catch (apiError: any) {
          // 如果API返回404或没有数据，这是正常的（可能是首次申请）
        }
        
        // 清除sessionStorage标志
        sessionStorage.removeItem('company_load_application_data');
      } catch (error: any) {
        // 即使加载失败，也清除标志，避免重复尝试
        sessionStorage.removeItem('company_load_application_data');
      } finally {
        setLoadingApplicationData(false);
      }
    };
    
    loadApplicationData();
  }, [shouldLoadData]);

  // 从本地获取企业信息并填充到基本资料（仅在不需要加载申请数据时执行）
  useEffect(() => {
    const loadEnterpriseInfo = async () => {
      // 如果 shouldLoadData 为 true，说明会从数据库加载数据，基本信息会在 loadApplicationData 中处理
      const needLoadData = shouldLoadData || sessionStorage.getItem('company_load_application_data') === 'true';
      if (needLoadData) {
        setLoadingEnterpriseInfo(false);
        return;
      }

      try {
        setLoadingEnterpriseInfo(true);
        
        // 只从 localStorage 获取企业信息（AuthContext 已经获取并保存）
        let enterpriseInfo: EnterpriseInfo | null = null;
        const cachedInfo = localStorage.getItem('company_enterpriseInfo');
        if (cachedInfo) {
          try {
            enterpriseInfo = JSON.parse(cachedInfo);
          } catch (e) {
            // 解析本地企业信息失败，静默处理
          }
        }
        
        // 从 localStorage 获取用户信息（包含联系人信息）
        let contactPerson = '';
        let contactPhone = '';
        let contactEmail = '';
        
        try {
          const userData = localStorage.getItem('company_user');
          if (userData) {
            const user = JSON.parse(userData);
            // 从 username 获取联系人姓名
            contactPerson = user.username || '';
            
            // 直接从 user 对象获取 phone 和 email（登录返回的字段名是 phone 不是 phoneNumber）
            contactPhone = user.phone || '';
            contactEmail = user.email || '';
          }
        } catch (e) {
          // 解析用户信息失败，静默处理
        }
        
        // 从企业信息的 data 字段中提取法人身份证URL（登录返回的完整数据）
        const enterpriseData = enterpriseInfo?.data as Record<string, any> | undefined;
        let legalRepIdCardUrls: string[] | null = null;
        if (enterpriseData) {
          const frontUrl = enterpriseData.legalRepIdCardFrontUrl;
          const backUrl = enterpriseData.legalRepIdCardBackUrl;
          if (frontUrl || backUrl) {
            legalRepIdCardUrls = [frontUrl, backUrl].filter(Boolean);
          }
        }

        // 填充基本资料字段
        // 优先使用企业信息中的联系方式（来自营业执照/登录返回）
        setFormData(prev => ({
          ...prev,
          // 从企业信息获取（登录返回的企业数据）
          companyName: enterpriseInfo?.name || prev.companyName,
          registrationNumber: enterpriseInfo?.creditCode || enterpriseInfo?.code || prev.registrationNumber,
          address: enterpriseInfo?.address || prev.address, // 营业执照地址
          // 联系方式：优先使用企业信息中的，其次使用用户信息中的
          contactPerson: contactPerson || prev.contactPerson,
          contactPhone: enterpriseInfo?.phone || contactPhone || prev.contactPhone,
          contactEmail: enterpriseInfo?.email || contactEmail || prev.contactEmail,
          // 从登录返回的企业信息中预填充法人身份证（如果有）
          legalRepIdCardUrl: legalRepIdCardUrls && legalRepIdCardUrls.length > 0 ? legalRepIdCardUrls : prev.legalRepIdCardUrl,
        }));
      } catch (error) {
        // 加载企业信息失败，静默处理
      } finally {
        setLoadingEnterpriseInfo(false);
      }
    };
    
    loadEnterpriseInfo();
  }, [shouldLoadData]);

  // 辅助函数：检查文件URL是否有效（包括已上传的URL或待上传的pending_标识符）
  const isValidFileUrl = (url: string | string[] | null): boolean => {
    if (url === null || url === undefined) return false;
    if (Array.isArray(url)) {
      // 数组类型：至少有一个有效项（可以是已上传的URL或pending_标识符）
      return url.length > 0 && url.some(u => {
        if (!u || typeof u !== 'string') return false;
        // 接受已上传的URL或pending_标识符
        return u.trim() !== '';
      });
    }
    // 字符串类型：不是空字符串（可以是已上传的URL或pending_标识符）
    if (typeof url !== 'string') return false;
    return url.trim() !== '';
  };

  const isFormValid = useMemo(() => {
    const {
      companyName,
      registrationNumber,
      registrationCountry,
      address,
      contactPerson,
      contactPhone,
      contactEmail,
      companyIntro,
      universityGoals,
      legalRepIdCardUrl,
      creditReportUrl,
      courseField,
      courseIntro,
      hasAudienceRequirement,
      audienceRequirement,
      thirdPartyCertStatus,
      thirdPartyCertName,
      joinReason,
      cooperationAgreementUrl,
      confidentialityAgreementUrl,
      commitmentLetterUrl,
      confirmStatement,
      pendingFiles
    } = formData;

    // 企业信息验证
    const companyInfoValid = (
      companyName.trim() !== '' &&
      registrationNumber.trim() !== '' &&
      registrationCountry.trim() !== '' &&
      address.trim() !== '' &&
      contactPerson.trim() !== '' &&
      contactPhone.trim() !== '' &&
      contactEmail.trim() !== '' &&
      companyIntro.trim() !== ''
    );

    // 企业资质信用验证
    // 法定代表人身份证：检查value中是否有文件（包括pending_）或pendingFiles中有文件
    const legalRepIdCardValid = (
      isValidFileUrl(legalRepIdCardUrl) || 
      (pendingFiles.legalRepIdCardUrl && Array.isArray(pendingFiles.legalRepIdCardUrl) && pendingFiles.legalRepIdCardUrl.length > 0)
    );
    // 公告信用信息报告：检查value或pendingFiles
    const creditReportValid = (
      isValidFileUrl(creditReportUrl) || 
      pendingFiles.creditReportUrl !== undefined
    );
    const qualificationValid = legalRepIdCardValid && creditReportValid;

    // 课程信息验证
    const courseInfoValid = (
      courseField.trim() !== '' &&
      courseIntro.trim() !== ''
    );

    // 受众群体要求验证：如果选择了"有"，必须填写要求内容
    const audienceValid = !hasAudienceRequirement || audienceRequirement.trim() !== '';

    // 第三方认证验证：如果选择了"是"，必须填写机构名称
    const thirdPartyValid = thirdPartyCertStatus !== 'yes' || thirdPartyCertName.trim() !== '';

    // 动机验证
    const motivationValid = (
      joinReason.trim() !== '' &&
      universityGoals.trim() !== ''
    );

    // 流程文件验证（必须上传，不能为空）
    // 检查value中是否有文件（包括pending_）或pendingFiles中有文件
    const cooperationAgreementValid = (
      isValidFileUrl(cooperationAgreementUrl) || 
      pendingFiles.cooperationAgreementUrl !== undefined
    );
    const confidentialityAgreementValid = (
      isValidFileUrl(confidentialityAgreementUrl) || 
      pendingFiles.confidentialityAgreementUrl !== undefined
    );
    const commitmentLetterValid = (
      isValidFileUrl(commitmentLetterUrl) || 
      pendingFiles.commitmentLetterUrl !== undefined
    );
    const agreementFilesValid = cooperationAgreementValid && confidentialityAgreementValid && commitmentLetterValid;

    // 承诺声明验证
    const statementValid = confirmStatement === true;

    const isValid = (
      companyInfoValid &&
      qualificationValid &&
      courseInfoValid &&
      audienceValid &&
      thirdPartyValid &&
      motivationValid &&
      agreementFilesValid &&
      statementValid
    );

    return isValid;
  }, [formData]);

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev: string[]) => 
      prev.includes(sectionId) 
        ? prev.filter((id: string) => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const updateFormData = (field: keyof CompanyFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };
  
  // 处理文件选择，保存到待上传文件列表
  const handleFileSelect = (fieldName: keyof CompanyFormData['pendingFiles'], files: File | File[] | null) => {
    setFormData(prev => {
      // 多文件字段：需要追加到现有数组
      const multiFileFields: Array<keyof CompanyFormData['pendingFiles']> = ['certifications', 'intellectualPropertyUrl', 'legalRepIdCardUrl'];
      
      if (multiFileFields.includes(fieldName)) {
        // 多文件字段：追加新文件到现有数组
        const existingFiles = Array.isArray(prev.pendingFiles[fieldName]) 
          ? (prev.pendingFiles[fieldName] as File[])
          : prev.pendingFiles[fieldName] 
            ? [prev.pendingFiles[fieldName] as File]
            : [];
        
        const newFiles = Array.isArray(files) ? files : (files ? [files] : []);
        
        // 合并现有文件和新文件，去重（基于文件名和大小）
        const allFiles = [...existingFiles];
        newFiles.forEach(newFile => {
          // 检查是否已存在相同文件（避免重复添加）
          const exists = allFiles.some(existingFile => 
            existingFile.name === newFile.name && existingFile.size === newFile.size
          );
          if (!exists) {
            allFiles.push(newFile);
          }
        });
        
        return {
          ...prev,
          pendingFiles: {
            ...prev.pendingFiles,
            [fieldName]: allFiles.length > 0 ? allFiles : null,
          },
        };
      } else {
        // 单文件字段：直接替换
        return {
          ...prev,
          pendingFiles: {
            ...prev.pendingFiles,
            [fieldName]: files,
          },
        };
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 前端验证：如果表单无效，阻止提交并提示用户
    if (!isFormValid) {
      const missingFields: string[] = [];
      const {
        companyName,
        registrationNumber,
        registrationCountry,
        address,
        contactPerson,
        contactPhone,
        contactEmail,
        companyIntro,
        universityGoals,
        legalRepIdCardUrl,
        creditReportUrl,
        courseField,
        courseIntro,
        hasAudienceRequirement,
        audienceRequirement,
        thirdPartyCertStatus,
        thirdPartyCertName,
        joinReason,
        cooperationAgreementUrl,
        confidentialityAgreementUrl,
        commitmentLetterUrl,
        confirmStatement,
        pendingFiles
      } = formData;

      // 检查各个必填字段
      if (companyName.trim() === '') missingFields.push('企业名称');
      if (registrationNumber.trim() === '') missingFields.push('公司注册号');
      if (registrationCountry.trim() === '') missingFields.push('注册国家');
      if (address.trim() === '') missingFields.push('联系地址');
      if (contactPerson.trim() === '') missingFields.push('联系人姓名');
      if (contactPhone.trim() === '') missingFields.push('联系电话');
      if (contactEmail.trim() === '') missingFields.push('联系电邮');
      if (companyIntro.trim() === '') missingFields.push('企业简介');
      if (universityGoals.trim() === '') missingFields.push('企业大学建设目标');
      // 检查文件字段：需要检查value（可能包含pending_标识符）或pendingFiles
      const hasLegalRepIdCard = isValidFileUrl(legalRepIdCardUrl) || 
        (pendingFiles.legalRepIdCardUrl && Array.isArray(pendingFiles.legalRepIdCardUrl) && pendingFiles.legalRepIdCardUrl.length > 0);
      if (!hasLegalRepIdCard) {
        missingFields.push('法定代表人身份证');
      }
      
      const hasCreditReport = isValidFileUrl(creditReportUrl) || pendingFiles.creditReportUrl !== undefined;
      if (!hasCreditReport) {
        missingFields.push('公告信用信息报告');
      }
      if (courseField.trim() === '') missingFields.push('涉及领域');
      if (courseIntro.trim() === '') missingFields.push('课程简介');
      if (hasAudienceRequirement && audienceRequirement.trim() === '') {
        missingFields.push('受众群体要求内容');
      }
      if (thirdPartyCertStatus === 'yes' && thirdPartyCertName.trim() === '') {
        missingFields.push('第三方机构名称');
      }
      if (joinReason.trim() === '') missingFields.push('希望加入世界企业大学的原因');
      const hasCooperationAgreement = isValidFileUrl(cooperationAgreementUrl) || pendingFiles.cooperationAgreementUrl !== undefined;
      if (!hasCooperationAgreement) {
        missingFields.push('合作声明');
      }
      
      const hasConfidentialityAgreement = isValidFileUrl(confidentialityAgreementUrl) || pendingFiles.confidentialityAgreementUrl !== undefined;
      if (!hasConfidentialityAgreement) {
        missingFields.push('保密协议书');
      }
      
      const hasCommitmentLetter = isValidFileUrl(commitmentLetterUrl) || pendingFiles.commitmentLetterUrl !== undefined;
      if (!hasCommitmentLetter) {
        missingFields.push('承诺书');
      }
      if (!confirmStatement) missingFields.push('承诺声明确认');

      notifications.show({
        title: '表单验证失败',
        message: `请填写以下必填项：${missingFields.join('、')}`,
        color: 'red',
        withCloseButton: true,
        autoClose: 5000,
      });
      return;
    }
    
    setSubmitting(true);
    
    // 显示上传提示
    const uploadNotificationId = notifications.show({
      title: '正在上传文件',
      message: '请稍候，正在上传文件...',
      color: 'blue',
      loading: true,
      autoClose: false,
      withCloseButton: false,
    });
    
    try {
      // 第一步：统一上传所有待上传的文件
      const updatedFormData = { ...formData };
      
      // 清理待上传文件中的临时标识符，替换为真实URL
      const cleanUrls = (urls: string[] | null): string[] | null => {
        if (!urls) return null;
        return urls.filter(url => !url.startsWith('pending_'));
      };
      
      // 上传单个文件
      const uploadSingleFile = async (file: File | undefined, fieldName: keyof CompanyFormData['pendingFiles']) => {
        if (file) {
          const url = await uploadFile(file);
          // 将上传后的URL设置到对应的字段（字段名与pendingFiles中的key相同）
          (updatedFormData as any)[fieldName] = url;
          delete updatedFormData.pendingFiles[fieldName];
        } else {
          // 如果没有待上传文件，清理临时标识符
          const currentValue = (updatedFormData as any)[fieldName];
          if (currentValue && typeof currentValue === 'string' && currentValue.startsWith('pending_')) {
            (updatedFormData as any)[fieldName] = null;
          }
        }
      };
      
      // 上传多个文件
      const uploadMultipleFiles = async (files: File[] | undefined, fieldName: keyof CompanyFormData['pendingFiles']) => {
        if (files && files.length > 0) {
          const urls = await Promise.all(files.map(file => uploadFile(file)));
          const existingUrls = Array.isArray((updatedFormData as any)[fieldName]) 
            ? cleanUrls((updatedFormData as any)[fieldName]) || []
            : [];
          (updatedFormData as any)[fieldName] = [...existingUrls, ...urls];
          delete updatedFormData.pendingFiles[fieldName];
        } else {
          // 如果没有待上传文件，清理临时标识符
          const currentValue = (updatedFormData as any)[fieldName];
          if (Array.isArray(currentValue)) {
            (updatedFormData as any)[fieldName] = cleanUrls(currentValue) || [];
          }
        }
      };
      
      // 上传所有待上传的文件
      await uploadMultipleFiles(updatedFormData.pendingFiles.certifications, 'certifications');
      await uploadMultipleFiles(updatedFormData.pendingFiles.intellectualPropertyUrl, 'intellectualPropertyUrl');
      await uploadMultipleFiles(updatedFormData.pendingFiles.legalRepIdCardUrl, 'legalRepIdCardUrl');
      await uploadSingleFile(updatedFormData.pendingFiles.creditReportUrl, 'creditReportUrl');
      await uploadSingleFile(updatedFormData.pendingFiles.cooperationAgreementUrl, 'cooperationAgreementUrl');
      await uploadSingleFile(updatedFormData.pendingFiles.confidentialityAgreementUrl, 'confidentialityAgreementUrl');
      await uploadSingleFile(updatedFormData.pendingFiles.commitmentLetterUrl, 'commitmentLetterUrl');
      
      // 关闭上传提示
      notifications.hide(uploadNotificationId);
      
      // 显示提交提示
      const submitNotificationId = notifications.show({
        title: '正在提交申请',
        message: '文件上传完成，正在提交申请...',
        color: 'blue',
        loading: true,
        autoClose: false,
        withCloseButton: false,
      });
      
      // 第二步：转换为 API 格式并提交申请
      // 辅助函数：确保URL字段不为null或空字符串
      const ensureUrl = (url: string | null | undefined): string | null => {
        if (!url || url.trim() === '' || url.startsWith('pending_')) {
          return null;
        }
        return url;
      };
      
      const apiData: CompanyApplicationData = {
        // 企业信息
        companyName: updatedFormData.companyName,
        registrationNumber: updatedFormData.registrationNumber,
        registrationCountry: updatedFormData.registrationCountry,
        address: updatedFormData.address,
        contactPerson: updatedFormData.contactPerson,
        contactPhone: updatedFormData.contactPhone,
        contactEmail: updatedFormData.contactEmail,
        companyIntro: updatedFormData.companyIntro,
        universityGoals: updatedFormData.universityGoals,
        // 企业资质信用
        certifications: updatedFormData.certifications.length > 0 ? JSON.stringify(updatedFormData.certifications) : undefined,
        intellectualPropertyUrl: updatedFormData.intellectualPropertyUrl.length > 0 ? JSON.stringify(updatedFormData.intellectualPropertyUrl) : undefined,
        legalRepIdCardUrl: updatedFormData.legalRepIdCardUrl && updatedFormData.legalRepIdCardUrl.length > 0 
          ? JSON.stringify(updatedFormData.legalRepIdCardUrl) 
          : undefined,
        creditReportUrl: ensureUrl(updatedFormData.creditReportUrl),
        // 拟认证的课程情况
        courseField: updatedFormData.courseField,
        courseIntro: updatedFormData.courseIntro,
        hasAudienceRequirement: updatedFormData.hasAudienceRequirement,
        audienceRequirement: updatedFormData.hasAudienceRequirement ? updatedFormData.audienceRequirement : undefined,
        // 第三方认证
        thirdPartyCertStatus: updatedFormData.thirdPartyCertStatus,
        thirdPartyCertName: updatedFormData.thirdPartyCertStatus === 'yes' ? updatedFormData.thirdPartyCertName : undefined,
        // 动机
        joinReason: updatedFormData.joinReason,
        // 流程文件（确保使用上传后的URL）
        cooperationAgreementUrl: ensureUrl(updatedFormData.cooperationAgreementUrl),
        confidentialityAgreementUrl: ensureUrl(updatedFormData.confidentialityAgreementUrl),
        commitmentLetterUrl: ensureUrl(updatedFormData.commitmentLetterUrl),
        // 承诺声明
        confirmStatement: updatedFormData.confirmStatement,
      };
      
      let response;
      
      // 如果有申请ID，使用更新接口；否则使用创建接口
      if (applicationId) {
        response = await updateApplication(applicationId, apiData);
      } else {
        // 尝试先检查是否已有申请记录
        try {
          // 获取企业信息以获取企业ID
          let enterpriseInfo: EnterpriseInfo | null = null;
          const cachedInfo = localStorage.getItem('company_enterpriseInfo');
          if (cachedInfo) {
            try {
              enterpriseInfo = JSON.parse(cachedInfo);
            } catch (e) {
              // 解析本地企业信息失败，静默处理
            }
          }
          
          const enterpriseId = enterpriseInfo?.id;
          if (enterpriseId) {
            // 尝试获取已有申请记录
            try {
              const existingApplication = await getApplicationByEnterpriseId(enterpriseId);
              if (existingApplication?.id) {
                setApplicationId(existingApplication.id);
                response = await updateApplication(existingApplication.id, apiData);
              } else {
                // 没有申请记录，使用创建接口
                response = await submitApplication(apiData);
                // 保存返回的申请ID
                if (response.data?.id) {
                  setApplicationId(response.data.id);
                }
              }
            } catch (getError: any) {
              // 如果获取失败（可能是404），使用创建接口
              if (getError?.response?.status === 404 || getError?.message?.includes('未找到')) {
                response = await submitApplication(apiData);
                // 保存返回的申请ID
                if (response.data?.id) {
                  setApplicationId(response.data.id);
                }
              } else {
                throw getError;
              }
            }
          } else {
            // 没有企业ID，使用创建接口
            response = await submitApplication(apiData);
            // 保存返回的申请ID
            if (response.data?.id) {
              setApplicationId(response.data.id);
            }
          }
        } catch (checkError: any) {
          // 检查过程中出错，使用创建接口
          response = await submitApplication(apiData);
          // 保存返回的申请ID
          if (response.data?.id) {
            setApplicationId(response.data.id);
          }
        }
      }
      
      // 关闭提交提示
      notifications.hide(submitNotificationId);
      
      // 检查返回的 code 是否为 200
      if (response.code === 200) {
        const actionText = applicationId ? '更新' : '提交';
        notifications.show({
          title: `${actionText}成功`,
          message: response.message || `您的入驻申请已成功${actionText}，我们将在3-5个工作日内完成审核并与您联系。`,
          color: 'green',
          withCloseButton: true,
          autoClose: 5000,
          icon: <CheckCircle size={20} />,
        });
        setIsSubmitted(true);
      } else {
        const actionText = applicationId ? '更新' : '提交';
        notifications.show({
          title: `${actionText}失败`,
          message: response.message || `${actionText}失败，请稍后重试`,
          color: 'red',
          withCloseButton: true,
          autoClose: 3000,
        });
      }
    } catch (error: any) {
      // 关闭所有可能的通知
      notifications.clean();
      
      // 如果是409错误（注册号已存在），尝试使用更新接口
      if (error?.response?.status === 409 || error?.response?.data?.code === 409) {
        try {
          // 获取企业信息以获取企业ID
          let enterpriseInfo: EnterpriseInfo | null = null;
          const cachedInfo = localStorage.getItem('company_enterpriseInfo');
          if (cachedInfo) {
            try {
              enterpriseInfo = JSON.parse(cachedInfo);
            } catch (e) {
              // 解析本地企业信息失败，静默处理
            }
          }
          
          const enterpriseId = enterpriseInfo?.id;
          if (enterpriseId) {
            // 获取已有申请记录
            const existingApplication = await getApplicationByEnterpriseId(enterpriseId);
            if (existingApplication?.id) {
              setApplicationId(existingApplication.id);
              
              // 转换为 API 格式
              const apiData: CompanyApplicationData = {
                companyName: formData.companyName,
                registrationNumber: formData.registrationNumber,
                registrationCountry: formData.registrationCountry,
                address: formData.address,
                contactPerson: formData.contactPerson,
                contactPhone: formData.contactPhone,
                contactEmail: formData.contactEmail,
                companyIntro: formData.companyIntro,
                certifications: formData.certifications.length > 0 ? JSON.stringify(formData.certifications) : undefined,
                intellectualPropertyUrl: formData.intellectualPropertyUrl.length > 0 ? JSON.stringify(formData.intellectualPropertyUrl) : undefined,
                legalRepIdCardUrl: formData.legalRepIdCardUrl && formData.legalRepIdCardUrl.length > 0 
                  ? JSON.stringify(formData.legalRepIdCardUrl) 
                  : undefined,
                creditReportUrl: formData.creditReportUrl,
                courseField: formData.courseField,
                courseIntro: formData.courseIntro,
                hasAudienceRequirement: formData.hasAudienceRequirement,
                audienceRequirement: formData.hasAudienceRequirement ? formData.audienceRequirement : undefined,
                thirdPartyCertStatus: formData.thirdPartyCertStatus,
                thirdPartyCertName: formData.thirdPartyCertStatus === 'yes' ? formData.thirdPartyCertName : undefined,
                joinReason: formData.joinReason,
                universityGoals: formData.universityGoals,
                cooperationAgreementUrl: formData.cooperationAgreementUrl,
                confidentialityAgreementUrl: formData.confidentialityAgreementUrl,
                commitmentLetterUrl: formData.commitmentLetterUrl,
                confirmStatement: formData.confirmStatement,
              };
              
              const updateResponse = await updateApplication(existingApplication.id, apiData);
              if (updateResponse.code === 200) {
                notifications.show({
                  title: '更新成功',
                  message: updateResponse.message || '您的入驻申请已成功更新，我们将在3-5个工作日内完成审核并与您联系。',
                  color: 'green',
                  withCloseButton: true,
                  autoClose: 5000,
                  icon: <CheckCircle size={20} />,
                });
                setIsSubmitted(true);
                return;
              }
            }
          }
        } catch (updateError: any) {
          // 尝试更新时出错，静默处理
        }
      }
      
      notifications.show({
        title: '提交失败',
        message: error?.response?.data?.message || error?.message || '提交失败，请稍后重试',
        color: 'red',
        withCloseButton: true,
        autoClose: 3000,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadTemplate = (templateName: string) => {
    alert(`下载${templateName}模板`);
  };

  if (isSubmitted) {
    return (
      <Container size="sm" py={80}>
        <Paper shadow="sm" radius="md" p={48} withBorder>
          <Center mb="md">
            <Box
              bg="green.0"
              w={64}
              h={64}
              style={{ borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <CheckCircle size={40} color="var(--mantine-color-green-6)" weight="fill" />
            </Box>
          </Center>
          <Title order={2} ta="center" mb="xs">提交成功</Title>
          <Text c="dimmed" ta="center" mb="xl">
            您的入驻申请已成功提交，我们将在3-5个工作日内完成审核并与您联系。
          </Text>
          <Button
            fullWidth
            color="dark"
            onClick={() => {
              setIsSubmitted(false);
              window.location.reload();
            }}
          >
            返回首页
          </Button>
        </Paper>
      </Container>
    );
  }

  return (
    <Container size="lg" py="xl">
      <Box mb="xl">
        <Title order={1} mb="xs">企业入驻申请</Title>
        <Text c="dimmed">请完整填写以下信息，所有带 * 的项目为必填项</Text>
      </Box>

      <form onSubmit={handleSubmit}>
        {/* 企业信息 */}
        <FormSection
          title="企业信息"
          isExpanded={expandedSections.includes('basic')}
          onToggle={() => toggleSection('basic')}
        >
          {(loadingEnterpriseInfo || loadingApplicationData) ? (
            <Center py="xl">
              <Loader size="md" />
            </Center>
          ) : (
            <Grid gutter="md">
              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput
                  label="企业名称"
                  withAsterisk
                  placeholder="请输入企业名称"
                  value={formData.companyName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFormData('companyName', e.target.value)}
                  disabled
                  styles={{
                    input: {
                      backgroundColor: 'var(--mantine-color-gray-1)',
                      color: 'var(--mantine-color-gray-7)',
                      cursor: 'not-allowed',
                    },
                  }}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput
                  label="公司注册号"
                  withAsterisk
                  placeholder="请输入公司注册号"
                  value={formData.registrationNumber}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFormData('registrationNumber', e.target.value)}
                  disabled
                  styles={{
                    input: {
                      backgroundColor: 'var(--mantine-color-gray-1)',
                      color: 'var(--mantine-color-gray-7)',
                      cursor: 'not-allowed',
                    },
                  }}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput
                  label="注册国家"
                  withAsterisk
                  placeholder="请输入注册国家"
                  value={formData.registrationCountry}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFormData('registrationCountry', e.target.value)}
                  disabled
                  styles={{
                    input: {
                      backgroundColor: 'var(--mantine-color-gray-1)',
                      color: 'var(--mantine-color-gray-7)',
                      cursor: 'not-allowed',
                    },
                  }}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput
                  label="联系人姓名"
                  withAsterisk
                  placeholder="请输入联系人姓名"
                  value={formData.contactPerson}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFormData('contactPerson', e.target.value)}
                  disabled
                  styles={{
                    input: {
                      backgroundColor: 'var(--mantine-color-gray-1)',
                      color: 'var(--mantine-color-gray-7)',
                      cursor: 'not-allowed',
                    },
                  }}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput
                  label="联系电话"
                  withAsterisk
                  placeholder="请输入联系电话"
                  value={formData.contactPhone}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFormData('contactPhone', e.target.value)}
                  disabled
                  styles={{
                    input: {
                      backgroundColor: 'var(--mantine-color-gray-1)',
                      color: 'var(--mantine-color-gray-7)',
                      cursor: 'not-allowed',
                    },
                  }}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput
                  label="联系电邮"
                  withAsterisk
                  type="email"
                  placeholder="请输入联系电邮"
                  value={formData.contactEmail}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFormData('contactEmail', e.target.value)}
                  disabled
                  styles={{
                    input: {
                      backgroundColor: 'var(--mantine-color-gray-1)',
                      color: 'var(--mantine-color-gray-7)',
                      cursor: 'not-allowed',
                    },
                  }}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12 }}>
                <TextInput
                  label="联系地址"
                  withAsterisk
                  placeholder="请输入联系地址"
                  value={formData.address}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFormData('address', e.target.value)}
                  disabled
                  styles={{
                    input: {
                      backgroundColor: 'var(--mantine-color-gray-1)',
                      color: 'var(--mantine-color-gray-7)',
                      cursor: 'not-allowed',
                    },
                  }}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12 }}>
                <Textarea
                  label="企业简介"
                  withAsterisk
                  placeholder="请详细描述企业的业务范围、核心产品/服务以及战略目标等信息"
                  rows={5}
                  value={formData.companyIntro}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => updateFormData('companyIntro', e.target.value)}
                  description="请以文本形式描述企业情况"
                />
              </Grid.Col>
            </Grid>
          )}
        </FormSection>

        {/* 企业资质信用 */}
        <FormSection
          title="企业资质信用"
          isExpanded={expandedSections.includes('certification')}
          onToggle={() => toggleSection('certification')}
        >
          <Stack gap="md">
            <UploadBox
              label="法定代表人身份证"
              withAsterisk
              description="请上传法定代表人身份证复印件（正反面），并加盖企业公章"
              accept=".pdf,.jpg,.jpeg,.png"
              acceptTip="支持格式: PDF, JPG, JPEG, PNG"
              multiple
              value={formData.legalRepIdCardUrl}
              onChange={(files) => updateFormData('legalRepIdCardUrl', files)}
              onFileSelect={(files) => handleFileSelect('legalRepIdCardUrl', files)}
            />
            <UploadBox
              label="公告信用信息报告"
              withAsterisk
              description="请提供企业近三年内的信用报告（信用中国），确保无重大违纪违法记录，文件需盖章上传"
              accept=".pdf,.jpg,.jpeg,.png"
              acceptTip="支持格式: PDF, JPG, JPEG, PNG"
              value={formData.creditReportUrl}
              onChange={(file) => updateFormData('creditReportUrl', file)}
              onFileSelect={(files) => handleFileSelect('creditReportUrl', files)}
            />
            <UploadBox
              label="资质认证书"
              description="如ISO认证、行业资质证书等，用于展示企业能力和声誉（可选，复印件盖章上传）"
              accept=".pdf,.jpg,.jpeg,.png"
              acceptTip="支持格式: PDF, JPG, JPEG, PNG"
              multiple
              value={formData.certifications}
              onChange={(files) => updateFormData('certifications', files)}
              onFileSelect={(files) => handleFileSelect('certifications', files)}
            />
            <UploadBox
              label="知识产权证书"
              description="上传知识产权证书，复印件盖章上传（可选）"
              accept=".pdf,.jpg,.jpeg,.png"
              acceptTip="支持格式: PDF, JPG, JPEG, PNG"
              multiple
              value={formData.intellectualPropertyUrl}
              onChange={(files) => updateFormData('intellectualPropertyUrl', files)}
              onFileSelect={(files) => handleFileSelect('intellectualPropertyUrl', files)}
            />
          </Stack>
        </FormSection>

        {/* 拟认证的课程情况 */}
        <FormSection
          title="拟认证的课程情况"
          isExpanded={expandedSections.includes('course')}
          onToggle={() => toggleSection('course')}
        >
          <Stack gap="md">
            <TextInput
              label="涉及领域"
              withAsterisk
              placeholder="请输入课程涉及的领域"
              value={formData.courseField}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFormData('courseField', e.target.value)}
              description="请描述课程涉及的专业领域"
            />
            <Textarea
              label="课程简介"
              withAsterisk
              placeholder="请详细描述课程内容、教学目标、适用对象等信息"
              rows={5}
              value={formData.courseIntro}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => updateFormData('courseIntro', e.target.value)}
              description="请详细描述课程情况"
            />
            <Box>
              <Text size="sm" fw={500} mb="xs">受众群体要求</Text>
              <Radio.Group
                value={formData.hasAudienceRequirement ? 'yes' : 'no'}
                onChange={(value) => {
                  const hasRequirement = value === 'yes';
                  updateFormData('hasAudienceRequirement', hasRequirement);
                  if (!hasRequirement) {
                    updateFormData('audienceRequirement', '');
                  }
                }}
              >
                <Stack gap="xs" mt="xs">
                  <Radio value="yes" label="有，要求为：" />
                  {formData.hasAudienceRequirement && (
                    <TextInput
                      placeholder="请输入受众群体要求"
                      value={formData.audienceRequirement}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFormData('audienceRequirement', e.target.value)}
                      ml="xl"
                    />
                  )}
                  <Radio value="no" label="无" />
                </Stack>
              </Radio.Group>
            </Box>
          </Stack>
        </FormSection>

        {/* 第三方认证 */}
        <FormSection
          title="课程是否已通过其他第三方认证"
          isExpanded={expandedSections.includes('thirdParty')}
          onToggle={() => toggleSection('thirdParty')}
        >
          <Radio.Group
            value={formData.thirdPartyCertStatus}
            onChange={(value) => {
              updateFormData('thirdPartyCertStatus', value);
              if (value !== 'yes') {
                updateFormData('thirdPartyCertName', '');
              }
            }}
          >
            <Stack gap="xs">
              <Radio value="none" label="无" />
              <Radio value="yes" label="是，第三方机构名称：" />
              {formData.thirdPartyCertStatus === 'yes' && (
                <TextInput
                  placeholder="请输入第三方机构名称"
                  value={formData.thirdPartyCertName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFormData('thirdPartyCertName', e.target.value)}
                  ml="xl"
                />
              )}
              <Radio value="no" label="否" />
            </Stack>
          </Radio.Group>
        </FormSection>

        {/* 动机 */}
        <FormSection
          title="动机"
          isExpanded={expandedSections.includes('motivation')}
          onToggle={() => toggleSection('motivation')}
        >
          <Stack gap="md">
            <Textarea
              label="希望加入世界企业大学的原因"
              withAsterisk
              placeholder="请详细描述贵公司希望加入世界企业大学的原因和期望"
              rows={5}
              value={formData.joinReason}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => updateFormData('joinReason', e.target.value)}
              description="请说明加入的动机和期望"
            />
            <Textarea
              label="企业大学建设目标"
              withAsterisk
              placeholder="请描述贵公司建设企业大学的目标、预期成果及时间规划"
              rows={5}
              value={formData.universityGoals}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => updateFormData('universityGoals', e.target.value)}
              description="请描述企业大学建设目标"
            />
          </Stack>
        </FormSection>

        {/* 协议签署 */}
        <FormSection
          title="协议签署"
          isExpanded={expandedSections.includes('agreements')}
          onToggle={() => toggleSection('agreements')}
        >
          <Alert variant="light" color="blue" title="提示" mb="md">
            请先下载对应模板，打印后签字盖章，再上传已签署的文件
          </Alert>
          
          <Stack gap="lg">
            <Box>
              <Group justify="space-between" mb={4}>
                <Group gap={4}>
                    <Text size="sm" fw={500}>合作声明</Text>
                    <Text span c="red">*</Text>
                </Group>
                <Button
                  variant="subtle"
                  size="compact-sm"
                  onClick={() => handleDownloadTemplate('合作声明')}
                >
                  下载模板
                </Button>
              </Group>
              <UploadBox
                accept=".pdf,.jpg,.jpeg,.png"
                value={formData.cooperationAgreementUrl}
                onChange={(file) => updateFormData('cooperationAgreementUrl', file)}
                onFileSelect={(files) => handleFileSelect('cooperationAgreementUrl', files)}
              />
            </Box>

            <Box>
              <Group justify="space-between" mb={4}>
                <Group gap={4}>
                    <Text size="sm" fw={500}>保密协议书</Text>
                    <Text span c="red">*</Text>
                </Group>
                <Button
                  variant="subtle"
                  size="compact-sm"
                  onClick={() => handleDownloadTemplate('保密协议书')}
                >
                  下载模板
                </Button>
              </Group>
              <UploadBox
                accept=".pdf,.jpg,.jpeg,.png"
                value={formData.confidentialityAgreementUrl}
                onChange={(file) => updateFormData('confidentialityAgreementUrl', file)}
                onFileSelect={(files) => handleFileSelect('confidentialityAgreementUrl', files)}
              />
            </Box>

            <Box>
              <Group justify="space-between" mb={4}>
                <Group gap={4}>
                    <Text size="sm" fw={500}>承诺书</Text>
                    <Text span c="red">*</Text>
                </Group>
                <Button
                  variant="subtle"
                  size="compact-sm"
                  onClick={() => handleDownloadTemplate('承诺书')}
                >
                  下载模板
                </Button>
              </Group>
              <UploadBox
                accept=".pdf,.jpg,.jpeg,.png"
                value={formData.commitmentLetterUrl}
                onChange={(file) => updateFormData('commitmentLetterUrl', file)}
                onFileSelect={(files) => handleFileSelect('commitmentLetterUrl', files)}
              />
            </Box>
          </Stack>
        </FormSection>

        {/* 承诺声明 */}
        <Paper withBorder p="md" radius="md" mb="lg">
          <Title order={4} size="h4" mb="md">承诺声明</Title>
          <Checkbox
            checked={formData.confirmStatement}
            onChange={(e) => updateFormData('confirmStatement', e.currentTarget.checked)}
            label={
              <Text size="sm" c={!formData.confirmStatement ? 'red' : undefined}>
                我方承诺以上信息真实、准确、完整，如有虚假，愿意承担相应法律责任。
                <Text span c="red">*</Text>
              </Text>
            }
            error={!formData.confirmStatement ? '必须确认承诺声明才能提交' : undefined}
          />
        </Paper>

        {/* 提交按钮 */}
        <Group justify="flex-end" mt="xl">
          {!isFormValid && (
            <Alert color="yellow" title="提示" mb="md" style={{ width: '100%' }}>
              <Text size="sm">请填写所有必填项（带 * 标记的字段）后才能提交申请</Text>
            </Alert>
          )}
          <Button
            type="submit"
            size="lg"
            color="dark"
            px={48}
            loading={submitting}
            disabled={!isFormValid || submitting}
            title={!isFormValid ? "请填写所有必填项后提交" : "提交申请"}
          >
            提交申请
          </Button>
        </Group>
      </form>
    </Container>
  );
}
