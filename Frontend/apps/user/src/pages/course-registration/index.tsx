import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { Button, Card, Loader, Alert } from '@mantine/core';
import { ArrowLeft, CheckCircle, XCircle, Clock } from '@phosphor-icons/react';
import { Notifications } from '@mantine/notifications';
import { getPublicRegistrationConfigById, createRegistrationRecord, getRegistrationRecordsByEmail, getRegistrationRecord, createPaymentForRecord, type FormField, type RegistrationRecordRequest, type RegistrationRecordResponse, type PayInfo } from '../../api/registration';
import { type CourseChapter, getCourseDetailById } from '../../api/course';
import { FormFieldRenderer } from './FormFieldRenderer';
import { useAuth } from '../../auth/AuthContext';
import { getRegionInfo } from '../../api/region';
import { PaymentPage } from './components/PaymentPage';
import { ExamPage } from './components/ExamPage';

export function CourseRegistration() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const { user } = useAuth();
  const courseId = params.id ? parseInt(params.id, 10) : undefined;
  
  // 从路由state获取课程信息，或从API获取
  const [course, setCourse] = useState<CourseChapter | null>(
    location.state?.course as CourseChapter | null
  );
  const universityId = location.state?.universityId as string | undefined;
  const registrationConfigId = location.state?.registrationConfigId as number | null | undefined;
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [checkingRecord, setCheckingRecord] = useState(false);
  const [config, setConfig] = useState<{
    name: string;
    fields: FormField[];
    isPaid: boolean;
    feeAmount?: number;
    isExam?: boolean;
    examId?: number;
    processOrder?: string[]; // 流程顺序数组，如：["exam", "payment"] 或 ["payment", "exam"]
    configId: number;
    backgroundImageUrl?: string; // 表单背景图URL
  } | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [submitted, setSubmitted] = useState(false);
  const [existingRecord, setExistingRecord] = useState<RegistrationRecordResponse | null>(null);
  const [registrationRecord, setRegistrationRecord] = useState<RegistrationRecordResponse | null>(null);
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [currentPaymentRecordId, setCurrentPaymentRecordId] = useState<number | null>(null);
  const pollingIntervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showExamPage, setShowExamPage] = useState(false); // 是否显示考试页面
  const [creatingPaymentForExistingRecord, setCreatingPaymentForExistingRecord] = useState<number | null>(null); // 正在为哪个记录创建支付订单

  // 监控所有状态变化
  useEffect(() => {
  }, [course, loading, config, checkingRecord, existingRecord, submitted, showExamPage, formData]);

  // 辅助函数：获取支付信息（兼容 payInfo 对象和扁平化字段）
  const getPayInfo = (record: RegistrationRecordResponse): PayInfo | null => {
    if (record.payInfo) {
      return record.payInfo;
    }
    // 兼容扁平化字段
    if (record.qrcode && record.paymentOrderId && record.outTradeNo !== undefined) {
      return {
        paymentOrderId: record.paymentOrderId,
        outTradeNo: record.outTradeNo || '',
        qrcode: record.qrcode,
        msgId: record.msgId,
        paymentStatus: record.paymentStatus ?? 0,
      };
    }
    return null;
  };

  // 辅助函数：获取支付状态（兼容 payInfo 对象和扁平化字段）
  const getPaymentStatus = (record: RegistrationRecordResponse): number | undefined => {
    if (record.payInfo) {
      return record.payInfo.paymentStatus;
    }
    return record.paymentStatus;
  };

  // 辅助函数：获取二维码（兼容 payInfo 对象和扁平化字段）
  const getQrcode = (record: RegistrationRecordResponse): string | undefined => {
    if (record.payInfo) {
      return record.payInfo.qrcode;
    }
    return record.qrcode;
  };

  // 构建完整的预览URL（参考 system-registration 的方式）
  const getPreviewUrl = (backgroundImageUrl?: string): string => {
    if (!backgroundImageUrl) return '';
    
    // 如果已经是完整URL，直接返回
    if (backgroundImageUrl.startsWith('http://') || backgroundImageUrl.startsWith('https://')) {
      return backgroundImageUrl;
    }
    
    // 如果是相对路径，拼接预览域名前缀
    const previewBaseUrl = 'https://doc.corporate-advisory.cn/';
    const normalizedBaseUrl = previewBaseUrl.endsWith('/') 
      ? previewBaseUrl.slice(0, -1) 
      : previewBaseUrl;
    
    // 规范化filePath：确保以/开头
    const normalizedPath = backgroundImageUrl.startsWith('/') 
      ? backgroundImageUrl 
      : `/${backgroundImageUrl}`;
    
    // 拼接完整URL
    return `${normalizedBaseUrl}${normalizedPath}`;
  };

  // 获取课程信息（如果路由state中没有）
  useEffect(() => {
    const fetchCourse = async () => {
      // 如果已经有课程信息，不需要重新获取
      if (course) {
        return;
      }

      // 如果没有课程ID，无法获取
      if (!courseId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        // 从API获取课程详情
        const courseData = await getCourseDetailById(courseId);
        setCourse(courseData.course);
        // 注意：不在这里设置loading为false，让获取报名配置的useEffect来处理
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || error.message || '获取课程信息失败';
        Notifications.show({
          title: '获取失败',
          message: errorMessage,
          color: 'red',
        });
        setLoading(false);
      }
    };

    fetchCourse();
  }, [courseId, course]);

  // 获取报名配置
  useEffect(() => {
    const fetchConfig = async () => {
      // 1. 确定要使用的配置ID
      // 优先使用从路由state传递过来的 registrationConfigId
      // 如果没有，等待课程信息加载后使用 course.registrationConfigId
      let configIdToUse: number | null | undefined = registrationConfigId;
      
      // 如果从state没有传递配置ID，需要等待课程信息加载
      if (!configIdToUse) {
        if (!course) {
          return;
        }
        // 使用课程数据中的 registrationConfigId
        configIdToUse = course.registrationConfigId;
      }
      
      // 2. 如果没有配置ID，说明不需要报名，直接跳转到课程详情页
      if (!configIdToUse || configIdToUse <= 0) {
        setLoading(false);
        const currentCourseId = courseId || course?.id;
        if (currentCourseId) {
          navigate(`/course/${currentCourseId}`, { 
            state: { course, universityId },
            replace: true 
          });
        } else {
          if (universityId) {
            navigate(`/courses/${universityId}`);
          } else {
            navigate('/courses');
          }
        }
        return;
      }
      
      // 3. 根据配置ID调用接口获取报名配置
      try {
        setLoading(true);
        
        const response = await getPublicRegistrationConfigById(configIdToUse);
        
        // 解析字段配置
        let fields: FormField[] = [];
        try {
          const fieldsConfig = JSON.parse(response.fieldsConfig || '[]');
          if (Array.isArray(fieldsConfig)) {
            fields = fieldsConfig;
          }
        } catch (error) {
        }

        // 如果配置没有字段，不显示报名表单，直接跳转到课程详情页
        if (fields.length === 0) {
          setLoading(false);
          const currentCourseId = courseId || course?.id;
          if (currentCourseId) {
            navigate(`/course/${currentCourseId}`, { 
              state: { course, universityId },
              replace: true 
            });
          } else {
            if (universityId) {
              navigate(`/courses/${universityId}`);
            } else {
              navigate('/courses');
            }
          }
          return;
        }

        // 解析流程顺序
        let processOrder: string[] = [];
        if (response.processOrder) {
          try {
            const parsed = JSON.parse(response.processOrder);
            if (Array.isArray(parsed)) {
              processOrder = parsed;
            }
          } catch (error) {
          }
        }

        const configData = {
          name: response.name,
          fields,
          isPaid: response.isPaid === 1,
          feeAmount: response.feeAmount ? Number(response.feeAmount) : undefined,
          isExam: response.isExam === 1,
          examId: response.examId,
          processOrder: processOrder.length > 0 ? processOrder : undefined,
          configId: response.id,
          backgroundImageUrl: response.backgroundImageUrl,
        };
        setConfig(configData);

        // 初始化表单数据，支持默认值
        const initialData: Record<string, any> = {};
        fields.forEach(field => {
          // 如果字段有默认值，使用默认值
          const fieldWithDefault = field as FormField & { defaultValue?: any };
          if (fieldWithDefault.defaultValue !== undefined && fieldWithDefault.defaultValue !== null) {
            initialData[field.id] = fieldWithDefault.defaultValue;
          } else {
            // 根据字段类型设置默认值
            switch (field.type) {
              case 'checkbox':
                initialData[field.id] = [];
                break;
              case 'country':
                // 国籍字段：如果没有默认值，默认设置为中国（743299）
                initialData[field.id] = 743299;
                break;
              case 'address':
                initialData[field.id] = {};
                break;
              case 'number':
                initialData[field.id] = 0;
                break;
              case 'select':
              case 'radio':
                // 下拉框和单选：如果有选项，默认选择第一个
                if (field.options && field.options.length > 0) {
                  initialData[field.id] = field.options[0];
                } else {
                  initialData[field.id] = '';
                }
                break;
              default:
                // 文本类型（text/textarea/email/phone/date）：默认空字符串
                initialData[field.id] = '';
                break;
            }
          }
        });
        setFormData(initialData);
        
        // 获取配置后，查询是否已有报名记录
        // 优先从用户信息中获取邮箱，如果没有则从表单数据中获取
        let emailToCheck: string | undefined;
        
        // 1. 尝试从用户信息中获取邮箱
        if (user && (user as any).email) {
          emailToCheck = (user as any).email;
        }
        
        // 2. 如果用户信息中没有邮箱，尝试从表单数据中获取
        if (!emailToCheck) {
          const emailField = fields.find(f => f.type === 'email' || f.id === 'email');
          if (emailField) {
            const email = initialData[emailField.id];
            if (email && email.trim()) {
              emailToCheck = email.trim();
            }
          }
        }
        
        // 3. 如果有邮箱，查询报名记录
        if (emailToCheck && emailToCheck.includes('@')) {
          await checkExistingRecord(response.id, emailToCheck);
        }
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || error.message || '获取报名配置失败';
        if (error.response?.data?.code === 404) {
          // 没有报名配置，直接跳转到课程详情页
          setLoading(false);
          const currentCourseId = courseId || course?.id;
          if (currentCourseId) {
            navigate(`/course/${currentCourseId}`, { 
              state: { course, universityId },
              replace: true 
            });
          } else {
            // 如果没有课程ID，返回课程列表
            if (universityId) {
              navigate(`/courses/${universityId}`);
            } else {
              navigate('/courses');
            }
          }
          return;
        } else if (error.response?.data?.code === 403) {
          // 403错误也直接跳转到课程详情页
          setLoading(false);
          const currentCourseId = courseId || course?.id;
          if (currentCourseId) {
            navigate(`/course/${currentCourseId}`, { 
              state: { course, universityId },
              replace: true 
            });
          } else {
            if (universityId) {
              navigate(`/courses/${universityId}`);
            } else {
              navigate('/courses');
            }
          }
          return;
        } else {
          Notifications.show({
            title: '错误',
            message: errorMessage,
            color: 'red',
          });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchConfig();
  }, [course, user]);

  // 当用户信息加载完成后，自动填充表单中的姓名、手机号、邮箱字段
  useEffect(() => {
    if (!user || !config || !config.fields || config.fields.length === 0) {
      return;
    }

    let hasUpdates = false;
    const updatedFormData = { ...formData };

    config.fields.forEach(field => {
      const userInfoType = isUserInfoField(field);
      if (!userInfoType) return;

      let userValue: string | undefined;
      switch (userInfoType) {
        case 'name':
          userValue = user.username || (user as any).name;
          break;
        case 'phone':
          userValue = (user as any).phoneNumber;
          break;
        case 'email':
          userValue = (user as any).email;
          break;
      }

      // 如果用户信息有值，且当前字段为空或不同，则填充
      if (userValue && userValue.trim() !== '') {
        const currentValue = formData[field.id];
        if (!currentValue || currentValue.trim() === '' || currentValue !== userValue) {
          updatedFormData[field.id] = userValue;
          hasUpdates = true;
        }
      }
    });

    if (hasUpdates) {
      setFormData(updatedFormData);

      // 填充邮箱后，检查是否已有报名记录
      const emailField = config.fields.find(f => f.type === 'email' || f.id === 'email');
      if (emailField && (user as any).email && (user as any).email.includes('@')) {
        checkExistingRecord(config.configId, (user as any).email);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, config]);

  // 查询是否已有报名记录
  const checkExistingRecord = async (configId: number, email: string) => {
    try {
      setCheckingRecord(true);
      const records = await getRegistrationRecordsByEmail(email, configId, 'course');
      
      // 获取最新的报名记录（按创建时间倒序）
      if (records && records.length > 0) {
        const latestRecord = records[0]; // 列表已按创建时间倒序
        setExistingRecord(latestRecord);
        
        // 根据状态处理
        if (latestRecord.status === 1) {
          // 已通过，跳转到课程详情页
          const currentCourseId = courseId || course?.id;
          if (currentCourseId) {
            navigate(`/course/${currentCourseId}`, { 
              state: { course, universityId },
              replace: true 
            });
            return; // 跳转后不再执行后续代码
          }
        }
      } else {
        // 没有报名记录，清除existingRecord状态
        setExistingRecord(null);
      }
    } catch (error) {
      // 查询失败不影响正常流程
    } finally {
      setCheckingRecord(false);
    }
  };

  // 处理字段变化
  const handleFieldChange = (fieldId: string, value: any) => {
    setFormData({ ...formData, [fieldId]: value });
  };

  // 验证手机号格式
  const validatePhone = (phone: string): boolean => {
    // 中国手机号：11位数字，以1开头
    const phoneRegex = /^1[3-9]\d{9}$/;
    return phoneRegex.test(phone);
  };

  // 验证邮箱格式
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // 验证表单
  const validateForm = (): boolean => {
    if (!config) return false;

    for (const field of config.fields) {
      const value = formData[field.id];
      
      // 验证必填字段不能为null、undefined或空
      if (field.required) {
        if (value === undefined || value === null || value === '' || 
            (Array.isArray(value) && value.length === 0) ||
            (typeof value === 'object' && Object.keys(value).length === 0)) {
          Notifications.show({
            title: '验证失败',
            message: `请填写${field.label}`,
            color: 'red',
          });
          return false;
        }
      }

      // 验证手机号格式
      if (field.type === 'phone' && value) {
        const phoneStr = String(value).trim();
        if (phoneStr && !validatePhone(phoneStr)) {
          Notifications.show({
            title: '验证失败',
            message: `${field.label}格式不正确，请输入11位有效的手机号码`,
            color: 'red',
          });
          return false;
        }
      }

      // 验证邮箱格式
      if (field.type === 'email' && value) {
        const emailStr = String(value).trim();
        if (emailStr && !validateEmail(emailStr)) {
          Notifications.show({
            title: '验证失败',
            message: `${field.label}格式不正确，请输入有效的邮箱地址`,
            color: 'red',
          });
          return false;
        }
      }

      // 验证地址字段（如果是必填）
      if (field.type === 'address' && field.required && value) {
        const address = value;
        // 如果选择了中国，需要验证省市区街道是否填写
        // 这里可以根据实际需求调整验证逻辑
        // 暂时只验证详细地址是否填写
        if (!address.detail || address.detail.trim() === '') {
          Notifications.show({
            title: '验证失败',
            message: `请填写${field.label}的详细地址`,
            color: 'red',
          });
          return false;
        }
      }
    }

    return true;
  };

  // 检查字段是否匹配指定模式（用于识别name、phone、email等字段）
  const matchFieldPattern = (
    field: FormField,
    directTypes: string[], // 直接匹配的类型（如 'phone', 'email'）
    textTypeIdPatterns: string[], // text类型时需要匹配的id模式
    textTypeLabelKeywords: string[] // text类型时需要匹配的label关键词
  ): boolean => {
    // 如果类型直接匹配（如 type === 'phone' 或 'email'），直接返回true
    if (directTypes.includes(field.type)) {
      return true;
    }
    // 如果是text类型，需要检查id或label
    if (field.type === 'text') {
      const fieldIdLower = field.id.toLowerCase();
      const labelLower = field.label.toLowerCase();
      return (
        textTypeIdPatterns.some(pattern => fieldIdLower === pattern) ||
        textTypeLabelKeywords.some(keyword => labelLower.includes(keyword))
      );
    }
    return false;
  };

  // 检查字段是否是用户信息字段（姓名/手机号/邮箱）
  const isUserInfoField = (field: FormField): 'name' | 'phone' | 'email' | null => {
    // 检查姓名字段
    if (matchFieldPattern(field, [], ['name'], ['姓名', '名字'])) {
      return 'name';
    }
    // 检查手机号字段
    if (matchFieldPattern(field, ['phone'], ['phone', 'mobile'], ['手机', '电话', '联系电话', '手机号', '电话号码'])) {
      return 'phone';
    }
    // 检查邮箱字段
    if (matchFieldPattern(field, ['email'], ['email', 'mail'], ['邮箱', '邮件', '电子邮箱', 'email'])) {
      return 'email';
    }
    return null;
  };

  // 检查字段是否应该被禁用（用户信息字段且有值时禁用）
  const isFieldDisabled = (field: FormField): boolean => {
    if (!user) return false;
    
    const userInfoType = isUserInfoField(field);
    if (!userInfoType) return false;
    
    // 根据字段类型检查用户信息是否有值
    switch (userInfoType) {
      case 'name':
        return !!(user.username || (user as any).name) && ((user.username || (user as any).name) as string).trim() !== '';
      case 'phone':
        return !!(user as any).phoneNumber && ((user as any).phoneNumber as string).trim() !== '';
      case 'email':
        return !!(user as any).email && ((user as any).email as string).trim() !== '';
      default:
        return false;
    }
  };

  // 提交表单
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!config || !course) {
      return;
    }

    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);

      // 构建提交数据
      const submitData: RegistrationRecordRequest = {
        configId: config.configId,
        configType: 'course',
        formData: JSON.stringify(formData),
      };

      // 提取基础字段和地址字段
      let addressFieldValue: any = null;
      
      for (const field of config.fields) {
        const fieldValue = formData[field.id];
        
        // 跳过空值
        if (fieldValue === undefined || fieldValue === null || fieldValue === '') {
          continue;
        }
        
        // 提取姓名字段（text类型，匹配id或label）
        if (!submitData.name && matchFieldPattern(field, [], ['name'], ['姓名', '名字'])) {
          submitData.name = String(fieldValue).trim();
        }
        
        // 提取手机号字段（phone类型直接匹配，或text类型匹配id/label）
        if (!submitData.phone && matchFieldPattern(
          field,
          ['phone'],
          ['phone', 'mobile'],
          ['手机', '电话', '联系电话', '手机号', '电话号码']
        )) {
          submitData.phone = String(fieldValue).trim();
        }
        
        // 提取邮箱字段（email类型直接匹配，或text类型匹配id/label）
        if (!submitData.email && matchFieldPattern(
          field,
          ['email'],
          ['email', 'mail'],
          ['邮箱', '邮件', '电子邮箱', 'email']
        )) {
          submitData.email = String(fieldValue).trim();
        }
        
        // 提取地址字段（先保存，后续统一处理）
        if (field.type === 'address' && fieldValue && typeof fieldValue === 'object') {
          addressFieldValue = fieldValue;
          // 提取地址编号
          if (addressFieldValue.provinceId != null) submitData.addressProvinceId = addressFieldValue.provinceId;
          if (addressFieldValue.cityId != null) submitData.addressCityId = addressFieldValue.cityId;
          if (addressFieldValue.districtId != null) submitData.addressDistrictId = addressFieldValue.districtId;
          if (addressFieldValue.streetId != null) submitData.addressStreetId = addressFieldValue.streetId;
          // 提取详细地址
          const detailStr = addressFieldValue.detail ? String(addressFieldValue.detail).trim() : '';
          if (detailStr) submitData.addressDetail = detailStr;
        }
      }
      
      // 拼接完整地址：国家 + 省 + 市 + 区/县 + 街道/镇 + 详细地址
      if (addressFieldValue) {
        const addressParts: string[] = [];
        const regionPromises: Promise<{ type: string; name: string }>[] = [];
        
        // 1. 获取国籍名称
        const countryField = config.fields.find(f => f.type === 'country');
        if (countryField) {
          const countryId = formData[countryField.id];
          if (countryId) {
            regionPromises.push(
              getRegionInfo(countryId)
                .then(info => ({ type: 'country', name: info?.data?.name || '' }))
                .catch(() => ({ type: 'country', name: '' }))
            );
          }
        }
        
        // 2. 收集省市区街道的异步请求
        if (addressFieldValue.provinceId) {
          regionPromises.push(
            getRegionInfo(addressFieldValue.provinceId)
              .then(info => ({ type: 'province', name: info?.data?.name || '' }))
              .catch(() => ({ type: 'province', name: '' }))
          );
        }
        
        if (addressFieldValue.cityId) {
          regionPromises.push(
            getRegionInfo(addressFieldValue.cityId)
              .then(info => ({ type: 'city', name: info?.data?.name || '' }))
              .catch(() => ({ type: 'city', name: '' }))
          );
        }
        
        if (addressFieldValue.districtId) {
          regionPromises.push(
            getRegionInfo(addressFieldValue.districtId)
              .then(info => ({ type: 'district', name: info?.data?.name || '' }))
              .catch(() => ({ type: 'district', name: '' }))
          );
        }
        
        if (addressFieldValue.streetId) {
          regionPromises.push(
            getRegionInfo(addressFieldValue.streetId)
              .then(info => ({ type: 'street', name: info?.data?.name || '' }))
              .catch(() => ({ type: 'street', name: '' }))
          );
        }
        
        // 3. 并行获取所有地区名称
        const regionResults = await Promise.all(regionPromises);
        
        // 4. 按顺序拼接地址
        const countryName = regionResults.find(r => r.type === 'country')?.name || '';
        const provinceName = regionResults.find(r => r.type === 'province')?.name || '';
        const cityName = regionResults.find(r => r.type === 'city')?.name || '';
        const districtName = regionResults.find(r => r.type === 'district')?.name || '';
        const streetName = regionResults.find(r => r.type === 'street')?.name || '';
        const detailStr = addressFieldValue.detail ? String(addressFieldValue.detail).trim() : '';
        
        // 拼接：国家 + 省 + 市 + 区/县 + 街道/镇 + 详细地址
        if (countryName) addressParts.push(countryName);
        if (provinceName) addressParts.push(provinceName);
        if (cityName) addressParts.push(cityName);
        if (districtName) addressParts.push(districtName);
        if (streetName) addressParts.push(streetName);
        if (detailStr) addressParts.push(detailStr);
        
        // 5. 拼接完整地址
        const fullAddress = addressParts.join('');
        if (fullAddress) {
          submitData.addressFull = fullAddress;
        }
      }

      // 如果需要支付，添加支付相关参数
      if (config.isPaid && config.feeAmount && config.feeAmount > 0) {
        // 支付类型：1=ICBC工行（默认）
        submitData.orderType = 1;
        // paymentMainId 可选，如果不提供则使用机构默认收款主体
        // TODO: 如果需要指定收款主体，可以从配置中获取
        // submitData.paymentMainId = xxx;
      }

      // 创建报名记录（后端会根据 processOrder 自动创建支付订单或开始考试）
      const record = await createRegistrationRecord(submitData);
      setRegistrationRecord(record);

      // 根据流程顺序决定下一步操作
      // 过滤掉 'form' 字段，只处理 'payment' 和 'exam'
      const validProcessOrder = config.processOrder 
        ? config.processOrder.filter(step => step === 'payment' || step === 'exam')
        : [];
      const firstStep = validProcessOrder.length > 0 ? validProcessOrder[0] : null;
      
      // 获取支付信息
      const payInfo = getPayInfo(record);
      const qrcode = getQrcode(record);
      
      // 检查是否需要支付
      const needsPayment = record.isPaid === 1 && record.feeAmount && record.feeAmount > 0;

      // 统一处理逻辑：根据流程顺序决定下一步（先检查流程顺序，再检查支付）
      if (firstStep === 'exam') {
        // 先考试流程：后端已自动开始考试，跳转到考试页面
        if (config.examId) {
          Notifications.show({
            title: '报名成功',
            message: '考试已开始，请开始考试',
            color: 'green',
            icon: <CheckCircle />,
          });
          setShowExamPage(true);
        } else {
          Notifications.show({
            title: '报名成功',
            message: '考试已开始',
            color: 'green',
            icon: <CheckCircle />,
          });
          setSubmitted(true);
        }
      } else if (firstStep === 'payment' && needsPayment) {
        // 先支付流程：需要支付
        if (payInfo && qrcode) {
          // 有支付信息且有二维码，显示支付页面
          setCurrentPaymentRecordId(record.id);
          setExistingRecord(record);
          
          // 开始自动轮询支付状态
          startPollingPaymentStatus(record.id);
        } else {
          // 需要支付但支付订单创建失败，主动调用创建支付订单接口
          try {
            Notifications.show({
              title: '提示',
              message: '正在创建支付订单...',
              color: 'blue',
            });
            
            const recordWithPayment = await createPaymentForRecord(
              record.id,
              submitData.orderType || 1,
              submitData.paymentMainId
            );
            
            const newPayInfo = getPayInfo(recordWithPayment);
            const newQrcode = getQrcode(recordWithPayment);
            
            if (newPayInfo && newQrcode) {
              // 支付订单创建成功，显示支付页面
              setRegistrationRecord(recordWithPayment);
              setCurrentPaymentRecordId(recordWithPayment.id);
              setExistingRecord(recordWithPayment);
              
              // 开始自动轮询支付状态
              startPollingPaymentStatus(recordWithPayment.id);
            } else {
              // 支付订单创建失败
              Notifications.show({
                title: '提示',
                message: '支付订单创建失败，请联系管理员',
                color: 'orange',
              });
              setSubmitted(true);
            }
          } catch (error: any) {
            // 创建支付订单失败
            Notifications.show({
              title: '错误',
              message: error.response?.data?.message || error.message || '创建支付订单失败，请联系管理员',
              color: 'red',
            });
            setSubmitted(true);
          }
        }
      } else {
        // 不需要支付，直接显示提交成功
        setSubmitted(true);
        Notifications.show({
          title: '提交成功',
          message: '报名信息已提交，请等待审核',
          color: 'green',
          icon: <CheckCircle />,
        });
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || '提交报名失败';
      Notifications.show({
        title: '提交失败',
        message: errorMessage,
        color: 'red',
      });
    } finally {
      setSubmitting(false);
    }
  };


  // 检查支付状态
  const checkPaymentStatus = useCallback(async () => {
    const recordId = currentPaymentRecordId;
    if (!recordId) {
      return;
    }

    try {
      setCheckingPayment(true);
      const record = await getRegistrationRecord(recordId);
      const paymentStatus = getPaymentStatus(record);
      
      if (paymentStatus === 1) {
        // 支付成功
        // 检查流程顺序，判断下一步是否需要考试
        const validProcessOrder = config?.processOrder 
          ? config.processOrder.filter(step => step === 'payment' || step === 'exam')
          : [];
        
        // 找到支付步骤的索引
        const paymentIndex = validProcessOrder.indexOf('payment');
        // 检查支付后是否有考试步骤
        const hasExamAfterPayment = paymentIndex >= 0 && 
                                    paymentIndex < validProcessOrder.length - 1 && 
                                    validProcessOrder[paymentIndex + 1] === 'exam';
        
        if (hasExamAfterPayment && config?.isExam && config?.examId) {
          // 支付完成后需要考试，跳转到考试页面
          Notifications.show({
            title: '支付成功',
            message: '支付已完成，请开始考试',
            color: 'green',
            icon: <CheckCircle />,
          });
          setShowExamPage(true);
          // 停止轮询
          stopPollingPaymentStatus();
          // 更新记录状态
          if (existingRecord && existingRecord.id === recordId) {
            setExistingRecord(record);
          }
          if (registrationRecord && registrationRecord.id === recordId) {
            setRegistrationRecord(record);
          }
        } else {
          // 支付完成后不需要考试，说明支付是最后一步，直接等待审核
          const isPaymentLastStep = paymentIndex >= 0 && 
                                    paymentIndex === validProcessOrder.length - 1;
          
          Notifications.show({
            title: '支付成功',
            message: '支付已完成，请等待审核',
            color: 'green',
            icon: <CheckCircle />,
          });
          // 停止轮询
          stopPollingPaymentStatus();
          
          // 如果支付是最后一步，显示"报名成功"页面
          if (isPaymentLastStep) {
            if (existingRecord && existingRecord.id === recordId) {
              setExistingRecord(record);
              setSubmitted(true);
            }
            if (registrationRecord && registrationRecord.id === recordId) {
              setRegistrationRecord(record);
              setSubmitted(true);
            }
            if ((!existingRecord || existingRecord.id !== recordId) && 
                (!registrationRecord || registrationRecord.id !== recordId)) {
              setSubmitted(true);
            }
          } else {
            // 支付不是最后一步（理论上不应该到这里，但保留兼容性）
            if (existingRecord && existingRecord.id === recordId) {
              setExistingRecord(record);
            }
            if (registrationRecord && registrationRecord.id === recordId) {
              setRegistrationRecord(record);
              setSubmitted(true);
            }
          }
        }
      } else {
        Notifications.show({
          title: '提示',
          message: '支付尚未完成，请完成支付后再确认',
          color: 'orange',
        });
      }
    } catch (error) {
      Notifications.show({
        title: '提示',
        message: '查询失败，请稍后重试',
        color: 'orange',
      });
    } finally {
      setCheckingPayment(false);
    }
  }, [config, currentPaymentRecordId, existingRecord, registrationRecord]);

  // 停止轮询支付状态
  const stopPollingPaymentStatus = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
  }, []);

  // 开始轮询支付状态
  const startPollingPaymentStatus = useCallback((recordId: number) => {
    // 清除之前的轮询
    stopPollingPaymentStatus();
    
    // 开始新的轮询
    pollingIntervalRef.current = setInterval(async () => {
      try {
        const record = await getRegistrationRecord(recordId);
        const payInfo = getPayInfo(record);
        const paymentStatus = getPaymentStatus(record);
        
        if (paymentStatus === 1) {
          // 支付成功，停止轮询
          stopPollingPaymentStatus();
          
          // 检查流程顺序，判断下一步是否需要考试
          const validProcessOrder = config?.processOrder 
            ? config.processOrder.filter(step => step === 'payment' || step === 'exam')
            : [];
          
          // 找到支付步骤的索引
          const paymentIndex = validProcessOrder.indexOf('payment');
          // 检查支付后是否有考试步骤
          const hasExamAfterPayment = paymentIndex >= 0 && 
                                      paymentIndex < validProcessOrder.length - 1 && 
                                      validProcessOrder[paymentIndex + 1] === 'exam';
          
          if (hasExamAfterPayment && config?.isExam && config?.examId) {
            // 支付完成后需要考试，跳转到考试页面
            Notifications.show({
              title: '支付成功',
              message: '支付已完成，请开始考试',
              color: 'green',
              icon: <CheckCircle />,
            });
            setShowExamPage(true);
            // 更新记录状态
            if (existingRecord && existingRecord.id === recordId) {
              setExistingRecord(record);
            }
            if (registrationRecord && registrationRecord.id === recordId) {
              setRegistrationRecord(record);
            }
          } else {
            // 支付完成后不需要考试，说明支付是最后一步，直接等待审核
            const isPaymentLastStep = paymentIndex >= 0 && 
                                      paymentIndex === validProcessOrder.length - 1;
            
            Notifications.show({
              title: '支付成功',
              message: '支付已完成，请等待审核',
              color: 'green',
              icon: <CheckCircle />,
            });
            
            // 如果支付是最后一步，显示"报名成功"页面
            if (isPaymentLastStep) {
              if (existingRecord && existingRecord.id === recordId) {
                setExistingRecord(record);
                setSubmitted(true);
              }
              if (registrationRecord && registrationRecord.id === recordId) {
                setRegistrationRecord(record);
                setSubmitted(true);
              }
              if ((!existingRecord || existingRecord.id !== recordId) && 
                  (!registrationRecord || registrationRecord.id !== recordId)) {
                setSubmitted(true);
              }
            } else {
              // 支付不是最后一步（理论上不应该到这里，但保留兼容性）
              if (existingRecord && existingRecord.id === recordId) {
                setExistingRecord(record);
              }
              if (registrationRecord && registrationRecord.id === recordId) {
                setRegistrationRecord(record);
                setSubmitted(true);
              }
            }
          }
        } else if (!payInfo) {
          // 支付订单不存在，停止轮询
          stopPollingPaymentStatus();
        }
      } catch (error) {
      }
    }, 3000); // 每3秒查询一次
    
    // 30秒后停止轮询
    setTimeout(() => {
      stopPollingPaymentStatus();
    }, 30000);
  }, [config, existingRecord, registrationRecord, stopPollingPaymentStatus]);

  // 组件卸载时清除轮询
  useEffect(() => {
    return () => {
      stopPollingPaymentStatus();
    };
  }, [stopPollingPaymentStatus]);

  // 为已有报名记录创建支付订单
  useEffect(() => {
    const recordId = creatingPaymentForExistingRecord;
    if (!recordId) {
      return;
    }

    const currentRecord = registrationRecord || existingRecord;
    if (!currentRecord || currentRecord.id !== recordId) {
      return;
    }

    const createPayment = async () => {
      try {
        const recordWithPayment = await createPaymentForRecord(recordId, 1);
        const newPayInfo = getPayInfo(recordWithPayment);
        const newQrcode = getQrcode(recordWithPayment);
        
        if (newPayInfo && newQrcode && recordWithPayment.feeAmount) {
          // 支付订单创建成功，更新记录状态并显示支付页面
          setShowExamPage(false); // 确保关闭考试页面
          // 更新记录状态
          if (registrationRecord && registrationRecord.id === recordId) {
            setRegistrationRecord(recordWithPayment);
            setExistingRecord(recordWithPayment);
          } else if (existingRecord && existingRecord.id === recordId) {
            setExistingRecord(recordWithPayment);
            if (!registrationRecord) {
              setRegistrationRecord(recordWithPayment);
            }
          }
          // 确保设置 currentPaymentRecordId，触发支付页面显示
          setCurrentPaymentRecordId(recordWithPayment.id);
          startPollingPaymentStatus(recordWithPayment.id);
          setCreatingPaymentForExistingRecord(null);
        } else {
          Notifications.show({
            title: '错误',
            message: '支付订单创建失败，请联系管理员',
            color: 'red',
          });
          setCreatingPaymentForExistingRecord(null);
        }
      } catch (error: any) {
        Notifications.show({
          title: '错误',
          message: error.message || '创建支付订单失败，请联系管理员',
          color: 'red',
        });
        setCreatingPaymentForExistingRecord(null);
      }
    };

    createPayment();
  }, [creatingPaymentForExistingRecord, registrationRecord, existingRecord, startPollingPaymentStatus]);

  // 考试完成回调
  const handleExamComplete = async () => {
    // 检查流程顺序，判断考试后是否需要支付
    const validProcessOrder = config?.processOrder 
      ? config.processOrder.filter(step => step === 'payment' || step === 'exam')
      : [];
    const examIndex = validProcessOrder.indexOf('exam');
    const paymentIndex = validProcessOrder.indexOf('payment');
    const needsPaymentAfterExam = config?.isPaid && 
                                 examIndex >= 0 && 
                                 paymentIndex > examIndex; // 支付在考试之后
    
    // 如果不需要支付，直接跳转到报名成功页面
    if (!needsPaymentAfterExam) {
      setShowExamPage(false);
      setSubmitted(true);
      Notifications.show({
        title: '考试完成',
        message: '考试已完成，请等待审核',
        color: 'green',
        icon: <CheckCircle />,
      });
      return;
    }
    
    // 需要支付的情况下，才调用接口检查支付状态
    const recordId = registrationRecord?.id || existingRecord?.id;
    if (recordId) {
      try {
        const updatedRecord = await getRegistrationRecord(recordId);
        
        // 考试后需要支付，检查支付状态
        const paymentStatus = getPaymentStatus(updatedRecord);
        const isUnpaid = paymentStatus !== 1;
        const payInfo = getPayInfo(updatedRecord);
        const qrcode = getQrcode(updatedRecord);
        const hasQRCode = qrcode && qrcode.trim() !== '';
        
        if (isUnpaid) {
          // 未支付，检查是否有支付订单
          if (hasQRCode && payInfo && updatedRecord.feeAmount) {
            // 已有支付订单和二维码，显示支付页面
            setShowExamPage(false);
            
            // 同时更新 registrationRecord 和 existingRecord，确保渲染逻辑能正确显示支付页面
            if (registrationRecord) {
              setRegistrationRecord(updatedRecord);
              setExistingRecord(updatedRecord);
            } else if (existingRecord) {
              setExistingRecord(updatedRecord);
              if (!registrationRecord) {
                setRegistrationRecord(updatedRecord);
              }
            } else {
              setRegistrationRecord(updatedRecord);
              setExistingRecord(updatedRecord);
            }
            
            // 确保设置 currentPaymentRecordId，触发支付页面显示
            setCurrentPaymentRecordId(updatedRecord.id);
            // 开始自动轮询支付状态
            startPollingPaymentStatus(updatedRecord.id);
            return;
          } else {
            // 没有支付订单，创建支付订单
            try {
              Notifications.show({
                title: '提示',
                message: '正在创建支付订单...',
                color: 'blue',
              });
              const recordWithPayment = await createPaymentForRecord(updatedRecord.id, 1);
              const newPayInfo = getPayInfo(recordWithPayment);
              const newQrcode = getQrcode(recordWithPayment);
              const newHasQRCode = newQrcode && newQrcode.trim() !== '';
              
              if (newHasQRCode && newPayInfo && recordWithPayment.feeAmount) {
                // 支付订单创建成功，显示支付页面
                setShowExamPage(false);
                
                // 同时更新 registrationRecord 和 existingRecord，确保渲染逻辑能正确显示支付页面
                if (registrationRecord) {
                  setRegistrationRecord(recordWithPayment);
                  setExistingRecord(recordWithPayment);
                } else if (existingRecord) {
                  setExistingRecord(recordWithPayment);
                  if (!registrationRecord) {
                    setRegistrationRecord(recordWithPayment);
                  }
                } else {
                  setRegistrationRecord(recordWithPayment);
                  setExistingRecord(recordWithPayment);
                }
                
                // 确保设置 currentPaymentRecordId，触发支付页面显示
                setCurrentPaymentRecordId(recordWithPayment.id);
                // 开始自动轮询支付状态
                startPollingPaymentStatus(recordWithPayment.id);
                return;
              } else {
                // 支付订单创建失败
                setShowExamPage(false);
                Notifications.show({
                  title: '错误',
                  message: '支付订单创建失败，请联系管理员',
                  color: 'red',
                });
                if (registrationRecord) {
                  setRegistrationRecord(recordWithPayment);
                } else if (existingRecord) {
                  setExistingRecord(recordWithPayment);
                }
              }
            } catch (error: any) {
              // 创建支付订单失败
              setShowExamPage(false);
              Notifications.show({
                title: '错误',
                message: error.message || '创建支付订单失败，请联系管理员',
                color: 'red',
              });
              if (registrationRecord) {
                setRegistrationRecord(updatedRecord);
              } else if (existingRecord) {
                setExistingRecord(updatedRecord);
              }
            }
          }
        } else {
          // 已支付，显示完成页面
          setShowExamPage(false);
          if (registrationRecord) {
            setRegistrationRecord(updatedRecord);
            setSubmitted(true);
            Notifications.show({
              title: '完成',
              message: '考试已完成，请等待审核',
              color: 'green',
              icon: <CheckCircle />,
            });
          } else if (existingRecord) {
            setExistingRecord(updatedRecord);
          }
        }
      } catch (error) {
        // 获取报名记录失败
        setShowExamPage(false);
        if (registrationRecord) {
          setSubmitted(true);
          Notifications.show({
            title: '完成',
            message: '考试已完成，请等待审核',
            color: 'green',
            icon: <CheckCircle />,
          });
        }
      }
    } else {
      // 没有报名记录ID，直接完成
      setShowExamPage(false);
      setSubmitted(true);
      Notifications.show({
        title: '完成',
        message: '考试已完成，请等待审核',
        color: 'green',
        icon: <CheckCircle />,
      });
    }
  };

  // 如果显示考试页面
  if (showExamPage && config?.examId) {
    return (
      <ExamPage
        examId={config.examId}
        registrationRecordId={registrationRecord?.id || existingRecord?.id}
        onExamComplete={handleExamComplete}
        processOrder={config.processOrder}
        isPaid={config.isPaid}
      />
    );
  }

  // 如果没有课程信息，显示错误
  if (!course) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <Alert color="red" title="错误" className="max-w-md">
            未找到课程信息，请从课程列表重新进入
          </Alert>
          <Button
            mt="md"
            onClick={() => navigate('/courses')}
            leftSection={<ArrowLeft className="w-4 h-4" />}
          >
            返回课程列表
          </Button>
        </div>
      </div>
    );
  }

  // 加载中
  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  // 配置不存在或未启用，直接跳转到课程详情页
  if (!config || config.fields.length === 0) {
    const currentCourseId = courseId || course?.id;
    if (currentCourseId) {
      navigate(`/course/${currentCourseId}`, { 
        state: { course, universityId },
        replace: true 
      });
      return null; // 跳转中，不渲染任何内容
    } else {
      // 如果没有课程ID，返回课程列表
      if (universityId) {
        navigate(`/courses/${universityId}`, { replace: true });
      } else {
        navigate('/courses', { replace: true });
      }
      return null; // 跳转中，不渲染任何内容
    }
  }

  // 检查报名记录状态
  if (checkingRecord) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  // 如果已有报名记录，根据状态显示不同页面
  if (existingRecord) {
    // status = 1：已通过，跳转到课程详情页（已在checkExistingRecord中处理）
    // 如果还在这个页面，说明跳转失败或courseId不存在，显示成功信息
    if (existingRecord.status === 1) {
      return (
        <div className="min-h-screen bg-white flex items-center justify-center">
          <Card className="max-w-md text-center p-8">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-2">报名已通过</h2>
            <p className="text-gray-600 mb-6">您的报名已通过审核，可以开始学习课程</p>
            {(courseId || course?.id) ? (
              <Button
                onClick={() => {
                  const currentCourseId = courseId || course?.id;
                  if (currentCourseId) {
                    navigate(`/course/${currentCourseId}`, { 
                      state: { course, universityId } 
                    });
                  }
                }}
              >
                进入课程
              </Button>
            ) : (
              <Button
                onClick={() => {
                  if (universityId) {
                    navigate(`/courses/${universityId}`);
                  } else {
                    navigate('/courses');
                  }
                }}
              >
                返回课程列表
              </Button>
            )}
          </Card>
        </div>
      );
    }

    // status = 0：待审核
    if (existingRecord.status === 0) {
      // 根据流程顺序决定先显示考试还是先显示支付
      const validProcessOrder = config?.processOrder 
        ? config.processOrder.filter(step => step === 'payment' || step === 'exam')
        : [];
      const firstStep = validProcessOrder.length > 0 ? validProcessOrder[0] : null;
      
      // 支付相关状态
      const needsPayment = existingRecord.isPaid === 1 && 
                           existingRecord.feeAmount && 
                           existingRecord.feeAmount > 0;
      const paymentStatus = getPaymentStatus(existingRecord);
      const isUnpaid = paymentStatus !== 1;
      const payInfo = getPayInfo(existingRecord);
      const qrcode = getQrcode(existingRecord);
      const hasQRCode = qrcode && qrcode.trim() !== '';
      
      // 如果流程顺序是"先考试后支付"，先检查是否已有支付信息
      if (firstStep === 'exam' && validProcessOrder.length > 1 && validProcessOrder[1] === 'payment') {
        // 先考试后支付流程：如果已有支付信息，说明考试已完成，显示支付页面
        if (needsPayment && isUnpaid && hasQRCode && payInfo && existingRecord.feeAmount) {
          if (currentPaymentRecordId !== existingRecord.id) {
            setCurrentPaymentRecordId(existingRecord.id);
            startPollingPaymentStatus(existingRecord.id);
          }
          
          return (
            <PaymentPage
              record={existingRecord}
              universityId={universityId}
              onCheckPayment={checkPaymentStatus}
              checkingPayment={checkingPayment}
            />
          );
        }
      }
      
      // 如果流程顺序是"先考试"，先检查考试
      if (firstStep === 'exam' && config?.isExam && config?.examId) {
        // 先考试流程：检查是否需要考试
        const isExamThenPayment = validProcessOrder.length > 1 && validProcessOrder[1] === 'payment';
        const hasPaymentInfo = needsPayment && isUnpaid && hasQRCode && payInfo && existingRecord.feeAmount;
        
        if (!showExamPage && !(isExamThenPayment && hasPaymentInfo)) {
          setShowExamPage(true);
          return null; // 返回null，让组件重新渲染显示考试页面
        }
      }
      
      // 如果流程顺序是"先支付"，或者没有流程顺序但需要支付，检查支付
      if (firstStep === 'payment' || (firstStep === null && needsPayment)) {
        // 先支付流程：检查是否需要支付
        if (needsPayment && isUnpaid && hasQRCode && payInfo && existingRecord.feeAmount) {
          // 设置当前支付记录ID
          if (currentPaymentRecordId !== existingRecord.id) {
            setCurrentPaymentRecordId(existingRecord.id);
            // 开始自动轮询支付状态
            startPollingPaymentStatus(existingRecord.id);
          }
          
          return (
            <PaymentPage
              record={existingRecord}
              universityId={universityId}
              onCheckPayment={checkPaymentStatus}
              checkingPayment={checkingPayment}
            />
          );
        }
        
        // 如果需要支付但没有支付信息，主动创建支付订单
        if (needsPayment && isUnpaid && (!hasQRCode || !payInfo)) {
          // 如果还没有开始创建支付订单，标记需要创建
          if (creatingPaymentForExistingRecord !== existingRecord.id) {
            setCreatingPaymentForExistingRecord(existingRecord.id);
          }
          
          // 在创建支付订单期间显示加载状态
          return (
            <div className="min-h-screen bg-white flex items-center justify-center">
              <div className="flex flex-col items-center gap-4">
                <Loader size="lg" />
                <span className="text-gray-600">正在创建支付订单...</span>
              </div>
            </div>
          );
        }
      }
      
      // 如果流程顺序是"先支付后考试"，检查支付是否完成，如果完成则显示考试
      if (firstStep === 'payment' && validProcessOrder.length > 1 && validProcessOrder[1] === 'exam') {
        // 先支付后考试：检查支付是否完成，如果完成则显示考试
        const isPaid = paymentStatus === 1;
        if (isPaid && config?.isExam && config?.examId) {
          if (!showExamPage) {
            setShowExamPage(true);
            return null;
          }
        }
      }
      
      // 已支付或不需要支付，且不需要考试，显示审核中
      return (
        <div className="min-h-screen bg-white flex items-center justify-center">
          <Card className="max-w-md text-center p-8">
            <Clock className="w-16 h-16 text-orange-500 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-2">报名审核中</h2>
            <p className="text-gray-600 mb-4">您的报名信息已提交，正在审核中，请耐心等待</p>
            {existingRecord.createdAt && (
              <p className="text-sm text-gray-500 mb-6">
                提交时间：{new Date(existingRecord.createdAt).toLocaleString('zh-CN')}
              </p>
            )}
            <Button
              onClick={() => {
                if (universityId) {
                  navigate(`/courses/${universityId}`);
                } else {
                  navigate('/courses');
                }
              }}
            >
              返回课程列表
            </Button>
          </Card>
        </div>
      );
    }

    // status = 2：不通过
    if (existingRecord.status === 2) {
      return (
        <div className="min-h-screen bg-white flex items-center justify-center">
          <Card className="max-w-md text-center p-8">
            <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-2">报名未通过</h2>
            <p className="text-gray-600 mb-4">
              {existingRecord.reviewComment || '很抱歉，您的报名申请未通过审核'}
            </p>
            {existingRecord.reviewTime && (
              <p className="text-sm text-gray-500 mb-6">
                审核时间：{new Date(existingRecord.reviewTime).toLocaleString('zh-CN')}
              </p>
            )}
            <div className="flex gap-3 justify-center">
              <Button
                variant="outline"
                onClick={() => {
                  if (universityId) {
                    navigate(`/courses/${universityId}`);
                  } else {
                    navigate('/courses');
                  }
                }}
              >
                返回课程列表
              </Button>
              <Button
                onClick={() => {
                  // 清除已有记录，允许重新填写表单
                  setExistingRecord(null);
                }}
              >
                重新报名
              </Button>
            </div>
          </Card>
        </div>
      );
    }
  }


  // 提交成功
  if (submitted) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Card className="max-w-md text-center p-8">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold mb-2">报名成功</h2>
          <p className="text-gray-600 mb-6">
            {config?.isPaid && config?.feeAmount && config.feeAmount > 0
              ? '支付已完成，您的报名信息已提交，请等待审核'
              : '您的报名信息已提交，请等待审核'}
          </p>
          <Button
            onClick={() => {
              if (universityId) {
                navigate(`/courses/${universityId}`);
              } else {
                navigate('/courses');
              }
            }}
          >
            返回课程列表
          </Button>
        </Card>
      </div>
    );
  }

  // 构建背景图样式（使用处理后的 previewUrl）
  const backgroundImageUrl = config?.backgroundImageUrl;
  const previewUrl = getPreviewUrl(backgroundImageUrl);
  const backgroundStyle: React.CSSProperties = previewUrl
    ? {
        backgroundImage: `url("${previewUrl}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'local',
      }
    : {};
  
  return (
    <div 
      className="min-h-screen relative"
      style={backgroundStyle}
    >
      {/* 背景遮罩层，确保表单内容可读 */}
      {previewUrl && (
        <div 
          className="absolute inset-0"
          style={{ 
            zIndex: 0,
            backgroundColor: 'rgba(255, 255, 255, 0.4)',
          }}
        />
      )}
      <div className="relative" style={{ zIndex: 1 }}>
        <div className="max-w-4xl mx-auto px-4 py-8">
          {/* 返回按钮 */}
          <div className="mb-6">
            <Button
              variant="subtle"
              onClick={() => {
                if (universityId) {
                  navigate(`/courses/${universityId}`);
                } else {
                  navigate('/courses');
                }
              }}
              leftSection={<ArrowLeft className="w-4 h-4" />}
            >
              返回课程列表
            </Button>
          </div>
          {/* 报名表单 */}
          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-6 text-center">
              <h2 className="text-xl font-semibold mb-2">{config.name}</h2>
              <p className="text-gray-600">请填写以下信息完成报名</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {config.fields.map((field) => {
                const isFullWidth = field.type === 'address' || field.type === 'textarea';
                return (
                  <div
                    key={field.id}
                    className={`space-y-2 ${isFullWidth ? 'md:col-span-2' : ''}`}
                  >
                    <label className="block text-slate-700">
                      {field.label}
                      {field.required && <span className="text-red-500 ml-1">*</span>}
                      {/* 用户信息字段显示提示 */}
                      {isFieldDisabled(field) && (
                        <span className="text-gray-400 text-xs ml-2">（已从账户信息获取）</span>
                      )}
                    </label>
                    <FormFieldRenderer
                      field={field}
                      value={formData[field.id]}
                      onChange={(value) => handleFieldChange(field.id, value)}
                      formData={formData}
                      fields={config.fields}
                      disabled={isFieldDisabled(field)}
                    />
                  </div>
                );
              })}
            </div>

            {/* 付费金额提示 */}
            {config.isPaid && config.feeAmount && config.feeAmount > 0 && (
              <div className="mt-5">
                <div className="p-3.5 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/60 rounded-xl shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="text-blue-700 font-medium text-sm">报名费用：</span>
                      <span className="text-blue-600 text-xl font-bold">
                        ¥{config.feeAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                  <p className="text-blue-600/80 text-xs mt-1.5">
                    提交报名后，将显示支付二维码
                  </p>
                </div>
              </div>
            )}

            {/* 提交按钮 */}
            <div className="mt-8 flex justify-end">
              <Button
                type="submit"
                size="md"
                disabled={submitting}
                loading={submitting}
                styles={{
                  root: {
                    borderRadius: '12px',
                    padding: '12px 24px',
                  },
                }}
              >
                提交报名
              </Button>
            </div>
          </form>
      </div>
      </div>
    </div>
  );
}

