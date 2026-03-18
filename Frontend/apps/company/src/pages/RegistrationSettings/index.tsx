import { useState, useEffect } from 'react';
import { Button, Loader, Table, Badge, Group, ActionIcon, Text, Paper, Stack } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { CheckCircle, XCircle, Pencil, Trash, Plus, X } from '@phosphor-icons/react';
import { ConfirmModal } from '../../components/ConfirmModal';
import { ExamSelectionModal } from '../../components/ExamSelectionModal';
import { getRegistrationConfig, saveRegistrationConfig, getRegistrationConfigById, getCourseConfigList, deleteRegistrationConfig, type RegistrationConfigWithChapterInfo } from '../../api/registrationConfig';
import { getEnterpriseId } from '../../utils/enterprise';
import { getCourseChapter } from '../../api/courseChapter';
import { FieldEditorModal } from './components/FieldEditorModal';
import type { FormField, RegistrationConfig, ProcessOrder } from './components/types';
import { ConfigPanel } from './components/ConfigPanel';
import { FormPreview } from './components/FormPreview';
import { CourseCascadeSelector, type CourseCascadeOption } from './components/CourseCascadeSelector';

const fieldTypeOptions = [
  { value: 'text', label: '单行文本' },
  { value: 'textarea', label: '多行文本' },
  { value: 'number', label: '数字' },
  { value: 'email', label: '邮箱' },
  { value: 'phone', label: '电话' },
  { value: 'select', label: '下拉选择' },
  { value: 'radio', label: '单选' },
  { value: 'checkbox', label: '多选' },
  { value: 'date', label: '日期' },
  { value: 'address', label: '地址' },
  { value: 'country', label: '国籍' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'system' | 'course'>('system');
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [systemConfig, setSystemConfig] = useState<RegistrationConfig>({
    id: '',
    name: '系统报名',
    enabled: false,
    fields: [],
    isPaid: false,
    paymentAmount: 0,
    isExam: false,
    examId: undefined,
    processOrder: [],
    backgroundImageUrl: undefined,
  });

  const [courseConfig, setCourseConfig] = useState<RegistrationConfig>({
    id: '',
    name: '课程报名',
    enabled: false,
    fields: [],
    isPaid: false,
    paymentAmount: 0,
    isExam: false,
    examId: undefined,
    processOrder: [],
    backgroundImageUrl: undefined,
  });

  const [editingField, setEditingField] = useState<FormField | null>(null);
  const [showFieldEditor, setShowFieldEditor] = useState(false);
  const [showExamModal, setShowExamModal] = useState(false);
  
  // 课程选择相关状态（支持多选）
  const [selectedCourseIds, setSelectedCourseIds] = useState<number[]>([]);
  const [selectedCourseNames, setSelectedCourseNames] = useState<string[]>([]);
  const [courseConfigHasChanges, setCourseConfigHasChanges] = useState(false);
  const [courseConfigInitialized, setCourseConfigInitialized] = useState(false);
  
  // 配置列表相关状态（仅课程报名）
  const [courseConfigList, setCourseConfigList] = useState<RegistrationConfigWithChapterInfo[]>([]);
  const [listLoading, setListLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'edit'>('list'); // 列表视图或编辑视图
  
  // 确认框状态
  const [confirmModal, setConfirmModal] = useState<{
    opened: boolean;
    title: string;
    message: string | React.ReactNode;
    warningMessage?: string;
    onConfirm: () => void;
    confirmText?: string;
    confirmColor?: string;
  }>({
    opened: false,
    title: '确认操作',
    message: '',
    onConfirm: () => {},
  });

  const currentConfig = activeTab === 'system' ? systemConfig : courseConfig;
  const setCurrentConfig = activeTab === 'system' ? setSystemConfig : setCourseConfig;

  // 封装通知函数
  const showNotification = (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string | React.ReactNode, autoClose: number = 5000) => {
    const config = {
      title,
      message,
      withCloseButton: true,
      autoClose,
      icon: type === 'success' ? <CheckCircle size={20} /> : <XCircle size={20} />,
      color: type === 'success' ? 'green' : type === 'error' ? 'red' : type === 'warning' ? 'orange' : 'blue',
    };
    notifications.show(config);
  };

  // 获取固定字段的ID（用于检查是否存在）
  const getFixedFieldIds = () => ({
    name: 'fixed_name',
    email: 'fixed_email',
    phone: 'fixed_phone',
  });

  // 创建固定字段
  const createFixedFields = (): FormField[] => {
    const fieldIds = getFixedFieldIds();
    return [
      {
        id: fieldIds.name,
        label: '姓名',
        type: 'text',
        required: true,
        placeholder: '请输入姓名',
      },
      {
        id: fieldIds.email,
        label: '邮箱',
        type: 'email',
        required: true,
        placeholder: '请输入邮箱',
      },
      {
        id: fieldIds.phone,
        label: '手机号',
        type: 'phone',
        required: true,
        placeholder: '请输入手机号',
      },
    ];
  };

  // 确保固定字段存在的辅助函数
  const ensureFixedFields = (fields: FormField[]): FormField[] => {
    const fieldIds = getFixedFieldIds();
    const fixedFields = createFixedFields();
    
    const hasName = fields.some(f => f.id === fieldIds.name);
    const hasEmail = fields.some(f => f.id === fieldIds.email);
    const hasPhone = fields.some(f => f.id === fieldIds.phone);
    
    const finalFields = [...fields];
    if (!hasName) {
      finalFields.unshift(fixedFields[0]);
    }
    if (!hasEmail) {
      const nameIndex = finalFields.findIndex(f => f.id === fieldIds.name);
      finalFields.splice(nameIndex >= 0 ? nameIndex + 1 : 0, 0, fixedFields[1]);
    }
    if (!hasPhone) {
      const emailIndex = finalFields.findIndex(f => f.id === fieldIds.email);
      finalFields.splice(emailIndex >= 0 ? emailIndex + 1 : 0, 0, fixedFields[2]);
    }
    
    return finalFields;
  };

  // 处理404错误的辅助函数
  const handle404Error = (error: any) => {
    const errorCode = error?.response?.data?.code || error?.response?.status;
    if (errorCode === 404) {
      // 404是正常情况（数据不存在），不显示错误，使用默认值
      return true; // 表示已处理404
    }
    return false; // 表示不是404错误
  };

  // 解析配置数据
  const parseConfigData = (config: any): RegistrationConfig => {
    const fields = JSON.parse(config.fieldsConfig || '[]') as FormField[];
    // 当有配置数据时，自动开启开关
    const enabled = true;
    
    // 如果启用，确保固定字段存在
    const finalFields = enabled ? ensureFixedFields(fields) : fields;
    
    // 解析流程顺序，过滤掉 'form' 字段
    let processOrder: ProcessOrder = [];
    if (config.processOrder) {
      try {
        const parsed = JSON.parse(config.processOrder) as ProcessOrder;
        // 过滤掉 'form' 字段，只保留 'exam' 和 'payment'
        processOrder = parsed.filter(step => step === 'exam' || step === 'payment') as ProcessOrder;
      } catch (e) {
        processOrder = [];
      }
    }
    
    // 如果没有流程顺序，根据 isExam 和 isPaid 自动生成（不包含 'form'）
    if (processOrder.length === 0) {
      if (config.isExam === 1 && config.isPaid === 1) {
        processOrder = ['exam', 'payment']; // 默认：先考试后付费
      } else if (config.isExam === 1) {
        processOrder = ['exam'];
      } else if (config.isPaid === 1) {
        processOrder = ['payment'];
      }
    }

    const parsedConfig = {
      id: config.id,
      name: config.name,
      enabled: enabled,
      fields: finalFields,
      isPaid: config.isPaid === 1 || (typeof config.isPaid === 'boolean' && config.isPaid) || false,
      paymentAmount: config.feeAmount || 0,
      isExam: config.isExam === 1 || (typeof config.isExam === 'boolean' && config.isExam) || false,
      examId: config.examId,
      processOrder: processOrder,
      backgroundImageUrl: config.backgroundImageUrl || undefined,
    };
    
    return parsedConfig;
  };

  // 加载课程配置列表
  const loadCourseConfigList = async () => {
    if (activeTab !== 'course') return;
    
    setListLoading(true);
    try {
      const response = await getCourseConfigList();
      if (response.data) {
        setCourseConfigList(response.data || []);
      }
    } catch (error: any) {
      showNotification('error', '加载失败', '无法加载课程配置列表，请重试');
    } finally {
      setListLoading(false);
    }
  };

  // 加载系统配置数据
  useEffect(() => {
    const loadSystemConfig = async () => {
      setLoading(true);
      try {
        const response = await getRegistrationConfig('system');
        if (response.data) {
          const configData = parseConfigData(response.data);
          setSystemConfig(configData);
        }
      } catch (error: any) {
        handle404Error(error);
      } finally {
        setLoading(false);
      }
    };

    loadSystemConfig();
  }, []);

  // 当切换到课程报名tab时，加载配置列表
  useEffect(() => {
    if (activeTab === 'course' && viewMode === 'list') {
      loadCourseConfigList();
    }
  }, [activeTab, viewMode]);

  // 加载课程配置数据（根据选中的课程）- 编辑模式下使用
  // 注意：列表模式下不需要这个逻辑，因为配置是通过列表加载的
  useEffect(() => {
    const loadCourseConfig = async () => {
      if (activeTab !== 'course' || viewMode !== 'edit') {
        // 切换到其他tab或列表模式时，重置初始化标志
        setCourseConfigInitialized(false);
        return;
      }
      
      // 编辑模式下，如果没有选中课程，不加载配置（等待用户选择或直接创建）
      if (selectedCourseIds.length === 0) {
        setCourseConfigInitialized(true);
        return;
      }

      // 如果选中了课程，尝试加载第一个课程的配置（如果有）
      setCourseConfigInitialized(true);
      try {
        // 获取第一个选中的课程章节信息
        const chapterResponse = await getCourseChapter(selectedCourseIds[0]);
        const chapter = chapterResponse.data;
        
        if (chapter?.registrationConfigId) {
          // 如果课程有关联的配置，加载该配置
          const configResponse = await getRegistrationConfigById(chapter.registrationConfigId);
          if (configResponse.data) {
            const configData = parseConfigData(configResponse.data);
            setCourseConfig(configData);
            setCourseConfigHasChanges(false);
            return;
          }
        }
        
        // 如果没有关联配置，使用空配置（让用户创建新配置）
        setCourseConfig({
          id: '',
          name: '课程报名',
          enabled: false,
          fields: [],
          isPaid: false,
          paymentAmount: 0,
          isExam: false,
          examId: undefined,
          processOrder: [],
          backgroundImageUrl: undefined,
        });
        setCourseConfigHasChanges(false);
      } catch (error: any) {
        // 加载失败时，使用空配置
        setCourseConfig({
          id: '',
          name: '课程报名',
          enabled: false,
          fields: [],
          isPaid: false,
          paymentAmount: 0,
          isExam: false,
          examId: undefined,
          processOrder: [],
          backgroundImageUrl: undefined,
        });
        setCourseConfigHasChanges(false);
      }
    };

    loadCourseConfig();
  }, [activeTab, viewMode, selectedCourseIds, courseConfigInitialized]);

  // 为字段添加默认值
  const addDefaultValuesToFields = (fields: FormField[]): FormField[] => {
    return fields.map(field => {
      // 如果字段已经有默认值，则保留
      if (field.defaultValue !== undefined) {
        return field;
      }

      let defaultValue: any;

      switch (field.type) {
        case 'country':
          // 国籍默认中国（ID: 743299）
          defaultValue = 743299;
          break;
        case 'select':
        case 'radio':
          // 下拉框和单选默认第一个选项
          const validOptions = field.options?.filter(opt => opt.trim()) || [];
          defaultValue = validOptions.length > 0 ? validOptions[0] : '';
          break;
        case 'checkbox':
          // 多选默认空数组
          defaultValue = [];
          break;
        case 'number':
          // 数字类型默认0
          defaultValue = 0;
          break;
        case 'address':
          // 地址类型默认空对象
          defaultValue = {};
          break;
        case 'text':
        case 'textarea':
        case 'email':
        case 'phone':
        case 'date':
        default:
          // 文本类型默认空字符串
          defaultValue = '';
          break;
      }

      return {
        ...field,
        defaultValue,
      };
    });
  };

  // 保存配置到后端
  const saveConfig = async (config: RegistrationConfig, configType: 'system' | 'course') => {
    setSaving(true);
    try {
      // 为字段添加默认值
      const fieldsWithDefaults = addDefaultValuesToFields(config.fields);
      const fieldsConfig = JSON.stringify(fieldsWithDefaults);
      // 生成流程顺序JSON字符串（不包含 'form'，只包含 'exam' 和 'payment'）
      let processOrder: ProcessOrder = [];
      if (config.processOrder && config.processOrder.length > 0) {
        // 过滤掉 'form' 字段，只保留 'exam' 和 'payment'
        processOrder = config.processOrder.filter(step => step === 'exam' || step === 'payment') as ProcessOrder;
      } else {
        // 如果没有流程顺序，根据 isExam 和 isPaid 自动生成（不包含 'form'）
        if (config.isExam && config.isPaid) {
          processOrder = ['exam', 'payment']; // 默认：先考试后付费
        } else if (config.isExam) {
          processOrder = ['exam'];
        } else if (config.isPaid) {
          processOrder = ['payment'];
        }
      }
      const processOrderStr = JSON.stringify(processOrder);

      const saveData: any = {
        // 确保新增时 id 为 undefined（不传），更新时传有效的 id
        // id 为空字符串、0、null、undefined 时都视为新增
        id: (config.id && 
             config.id !== '' && 
             config.id !== 0 && 
             (typeof config.id === 'number' || typeof config.id === 'string') && 
             Number(config.id) > 0) 
          ? Number(config.id) 
          : undefined,
        configType,
        name: config.name,
        enabled: config.enabled ? 1 : 0, // 保存启用/禁用状态
        fieldsConfig,
        isPaid: config.isPaid ? 1 : 0,
        feeAmount: config.isPaid && config.paymentAmount && config.paymentAmount > 0 
          ? config.paymentAmount 
          : undefined,
        isExam: config.isExam ? 1 : 0,
        examId: config.isExam && config.examId ? config.examId : undefined,
        processOrder: processOrderStr,
        backgroundImageUrl: config.backgroundImageUrl,
      };
      
      // 如果是课程配置且选中了课程，传入课程章节ID（支持多个）
      if (configType === 'course' && selectedCourseIds.length > 0) {
        saveData.courseChapterIds = selectedCourseIds;
        // 向后兼容：也保留第一个 courseChapterId
        saveData.courseChapterId = selectedCourseIds[0];
      }

      const response = await saveRegistrationConfig(saveData);
      
      if (response.data) {
        // 更新本地状态中的ID和字段（包含默认值）
        const updatedConfig = {
          ...config,
          id: response.data.id,
          fields: fieldsWithDefaults,
        };
        if (configType === 'system') {
          setSystemConfig(updatedConfig);
        } else {
          setCourseConfig(updatedConfig);
          setCourseConfigHasChanges(false);
        }

        // 显示保存成功提示，包含保存的内容
        const fieldsSummary = config.fields.length > 0 
          ? `共 ${config.fields.length} 个字段：${config.fields.map(f => f.label).join('、')}`
          : '暂无字段';
        const paymentSummary = config.isPaid 
          ? `付费：¥${config.paymentAmount || 0}`
          : '免费';
        
        const courseInfo = configType === 'course' && selectedCourseNames.length > 0 
          ? `（${selectedCourseNames.join('、')}）` 
          : '';
        
        showNotification(
          'success',
          '保存成功',
          (
            <div>
              <div style={{ marginBottom: '4px' }}>已保存 {config.name} 配置{courseInfo}</div>
              <div style={{ fontSize: '12px', color: '#666' }}>
                状态：{config.enabled ? '已启用' : '已禁用'} | {fieldsSummary} | {paymentSummary}
              </div>
            </div>
          ),
          4000
        );

        return true;
      }
      return false;
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || '保存失败，请重试';
      showNotification('error', '保存失败', errorMessage);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleToggleEnabled = async () => {
    const newEnabled = !currentConfig.enabled;
    const updatedFields = newEnabled ? ensureFixedFields(currentConfig.fields) : currentConfig.fields;
    const updatedConfig = { ...currentConfig, enabled: newEnabled, fields: updatedFields };
    setCurrentConfig(updatedConfig);
    
    // 立即保存启用/禁用状态（禁用时强制保存，启用时如果配置已存在也立即保存）
    if (activeTab === 'system') {
      // 系统报名：立即保存
      await saveConfig(updatedConfig, 'system');
    } else if (activeTab === 'course') {
      // 课程报名：禁用时立即保存（无论配置是否存在），启用时如果配置已存在也立即保存
      if (!newEnabled || updatedConfig.id) {
        // 禁用时：无论配置是否存在都立即保存
        // 启用时：只有配置已存在才立即保存
        const success = await saveConfig(updatedConfig, 'course');
        // 保存成功后刷新列表（无论是否在列表模式，确保返回列表时显示最新状态）
        if (success) {
          await loadCourseConfigList();
        }
      } else {
        // 启用新配置时，标记为有更改，等待用户点击保存按钮
        setCourseConfigHasChanges(true);
      }
    }
  };

  const handleAddField = () => {
    setEditingField({
      id: Date.now().toString(),
      label: '',
      type: 'text',
      required: false,
      placeholder: '',
      options: [],
    });
    setShowFieldEditor(true);
  };

  const handleEditField = (field: FormField) => {
    const fieldIds = getFixedFieldIds();
    
    // 允许编辑固定字段的label，但不允许删除或改变类型
    // 邮箱和手机号仍然不允许编辑
    if (field.id === fieldIds.email || field.id === fieldIds.phone) {
      showNotification('warning', '无法编辑', '邮箱、手机号是固定字段，无法编辑', 3000);
      return;
    }
    
    setEditingField({ ...field });
    setShowFieldEditor(true);
  };

  const handleSaveField = (field: FormField) => {
    if (!field || !field.label.trim()) {
      showNotification('error', '保存失败', '请输入字段标签', 3000);
      return;
    }

    // 验证选项字段（select、radio、checkbox）至少需要一个选项
    const needsOptions = field.type === 'select' || field.type === 'radio' || field.type === 'checkbox';
    if (needsOptions) {
      const validOptions = field.options?.filter(opt => opt.trim()) || [];
      if (validOptions.length === 0) {
        showNotification('error', '保存失败', '请至少添加一个选项', 3000);
        return;
      }
      // 更新字段，只保留有效的选项
      field = { ...field, options: validOptions };
    }

    const existingIndex = currentConfig.fields.findIndex(f => f.id === field.id);
    let updatedConfig: RegistrationConfig;
    
    if (existingIndex >= 0) {
      const newFields = [...currentConfig.fields];
      newFields[existingIndex] = field;
      updatedConfig = { ...currentConfig, fields: newFields };
    } else {
      updatedConfig = { ...currentConfig, fields: [...currentConfig.fields, field] };
    }

    setCurrentConfig(updatedConfig);
    setShowFieldEditor(false);
    setEditingField(null);
    // 注意：不调用保存接口，只在提交报名时保存
  };

  const handleDeleteField = async (fieldId: string) => {
    const fieldIds = getFixedFieldIds();
    
    // 检查是否为固定字段（name字段可以删除，但邮箱和手机号不能删除）
    if (fieldId === fieldIds.email || fieldId === fieldIds.phone) {
      showNotification('warning', '无法删除', '邮箱、手机号是固定字段，无法删除', 3000);
      return;
    }
    
    const field = currentConfig.fields.find(f => f.id === fieldId);
    const fieldName = field?.label || '字段';
    
    // 使用组件库确认对话框
    setConfirmModal({
      opened: true,
      title: '确认删除字段',
      message: (
        <>
          确定要删除字段 <span>"{fieldName}"</span> 吗？
        </>
      ),
      warningMessage: '此操作不可恢复，请谨慎操作。',
      confirmText: '确定删除',
      confirmColor: 'red',
      onConfirm: () => {
        const updatedConfig = {
          ...currentConfig,
          fields: currentConfig.fields.filter(f => f.id !== fieldId),
        };
        setCurrentConfig(updatedConfig);
        setConfirmModal(prev => ({ ...prev, opened: false }));
        // 注意：不调用保存接口，只在提交报名时保存
      },
    });
  };

  const handleMoveField = (index: number, direction: 'up' | 'down') => {
    const newFields = [...currentConfig.fields];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newFields.length) return;

    [newFields[index], newFields[targetIndex]] = [newFields[targetIndex], newFields[index]];
    const updatedConfig = { ...currentConfig, fields: newFields };
    setCurrentConfig(updatedConfig);
    // 注意：不调用保存接口，只在提交报名时保存
  };

  const handleNameChange = (name: string) => {
    const updatedConfig = { ...currentConfig, name };
    setCurrentConfig(updatedConfig);
    if (activeTab === 'course') {
      setCourseConfigHasChanges(true);
    }
  };

  // 处理课程选择（支持多选）
  const handleCourseSelect = async (_values: string[], options: CourseCascadeOption[]) => {
    if (!options || options.length === 0) {
      setSelectedCourseIds([]);
      setSelectedCourseNames([]);
      setCourseConfigHasChanges(false);
      return;
    }

    // 检查是否有未保存的更改
    if (courseConfigHasChanges && selectedCourseIds.length > 0) {
      setConfirmModal({
        opened: true,
        title: '确认切换课程',
        message: '当前配置有未保存的更改，切换课程将丢失这些更改。是否继续？',
        warningMessage: '此操作不可恢复，请谨慎操作。',
        confirmText: '继续切换',
        confirmColor: 'orange',
        onConfirm: () => {
          setSelectedCourseIds(options.map(opt => opt.chapterId));
          setSelectedCourseNames(options.map(opt => opt.label));
          setCourseConfigHasChanges(false);
          setConfirmModal(prev => ({ ...prev, opened: false }));
        },
      });
      return;
    }

    setSelectedCourseIds(options.map(opt => opt.chapterId));
    setSelectedCourseNames(options.map(opt => opt.label));
    setCourseConfigHasChanges(false);
  };

  // 监听配置变化，标记为有更改
  useEffect(() => {
    if (activeTab === 'course' && selectedCourseIds.length > 0) {
      // 这里可以添加更精确的变更检测逻辑
      // 目前简化处理，在用户操作时标记
    }
  }, [activeTab, selectedCourseIds, courseConfig]);

  const handleTogglePaid = () => {
    const newIsPaid = !currentConfig.isPaid;
    let newProcessOrder: ProcessOrder = currentConfig.processOrder || [];
    
    // 过滤掉 'form' 字段，只保留 'exam' 和 'payment'
    newProcessOrder = newProcessOrder.filter(step => step === 'exam' || step === 'payment') as ProcessOrder;
    
    if (newIsPaid) {
      // 开启付费：如果流程顺序中没有 payment，添加到末尾
      if (!newProcessOrder.includes('payment')) {
        newProcessOrder.push('payment');
      }
    } else {
      // 关闭付费：从流程顺序中移除 payment
      newProcessOrder = newProcessOrder.filter(step => step !== 'payment') as ProcessOrder;
    }
    
    const updatedConfig = { 
      ...currentConfig, 
      isPaid: newIsPaid,
      paymentAmount: newIsPaid ? (currentConfig.paymentAmount || 0) : 0,
      processOrder: newProcessOrder,
    };
    setCurrentConfig(updatedConfig);
  };

  const handlePaymentAmountChange = (amount: number | '') => {
    const updatedConfig = { 
      ...currentConfig, 
      paymentAmount: amount === '' ? 0 : amount,
    };
    setCurrentConfig(updatedConfig);
  };

  const handleToggleExam = () => {
    const newIsExam = !currentConfig.isExam;
    let newProcessOrder: ProcessOrder = currentConfig.processOrder || [];
    
    // 过滤掉 'form' 字段，只保留 'exam' 和 'payment'
    newProcessOrder = newProcessOrder.filter(step => step === 'exam' || step === 'payment') as ProcessOrder;
    
    if (newIsExam) {
      // 开启考试：如果流程顺序中没有 exam，添加到开头
      if (!newProcessOrder.includes('exam')) {
        newProcessOrder.unshift('exam');
      }
    } else {
      // 关闭考试：从流程顺序中移除 exam
      newProcessOrder = newProcessOrder.filter(step => step !== 'exam') as ProcessOrder;
    }
    
    const updatedConfig = { 
      ...currentConfig, 
      isExam: newIsExam,
      examId: newIsExam ? currentConfig.examId : undefined,
      processOrder: newProcessOrder,
    };
    setCurrentConfig(updatedConfig);
  };

  const handleSelectExam = () => {
    setShowExamModal(true);
  };

  const handleExamConfirm = (_examType: 'course' | 'random', selectedExamIds: number[]) => {
    if (selectedExamIds.length > 0) {
      // 只使用第一个选中的试卷ID（随机试卷）
      const examId = selectedExamIds[0];
      const updatedConfig = {
        ...currentConfig,
        examId: examId,
      };
      setCurrentConfig(updatedConfig);
    }
    setShowExamModal(false);
  };

  const handleSwapOrder = () => {
    // 交换付费和考试的顺序（不包含 'form'）
    let currentOrder: ProcessOrder = currentConfig.processOrder || [];
    
    // 过滤掉 'form' 字段，只保留 'exam' 和 'payment'
    currentOrder = currentOrder.filter(step => step === 'exam' || step === 'payment') as ProcessOrder;
    
    // 找到 exam 和 payment 的位置
    const examIndex = currentOrder.indexOf('exam');
    const paymentIndex = currentOrder.indexOf('payment');
    
    // 如果两个都存在，直接交换位置
    if (examIndex >= 0 && paymentIndex >= 0) {
      [currentOrder[examIndex], currentOrder[paymentIndex]] = 
        [currentOrder[paymentIndex], currentOrder[examIndex]];
    }
    
    const updatedConfig = {
      ...currentConfig,
      processOrder: currentOrder,
    };
    setCurrentConfig(updatedConfig);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 提交报名即保存配置
    const success = await saveConfig(currentConfig, activeTab);
    if (success && activeTab === 'course' && viewMode === 'edit') {
      // 保存成功后，如果是课程配置且是编辑模式，刷新列表并返回列表视图
      await loadCourseConfigList();
      setViewMode('list');
      setSelectedCourseIds([]);
      setSelectedCourseNames([]);
    }
  };

  // 编辑配置
  const handleEditConfig = async (configId: number) => {
    try {
      const response = await getRegistrationConfigById(configId);
      if (response.data) {
        const configData = parseConfigData(response.data);
        setCourseConfig(configData);
        
        // 查找关联的课程章节
        const configInfo = courseConfigList.find(c => c.config.id === configId);
        if (configInfo && configInfo.chapters && configInfo.chapters.length > 0) {
          // 回显所有关联的课程
          setSelectedCourseIds(configInfo.chapters.map(ch => ch.id));
          setSelectedCourseNames(configInfo.chapters.map(ch => ch.name));
        } else {
          setSelectedCourseIds([]);
          setSelectedCourseNames([]);
        }
        
        setViewMode('edit');
        setCourseConfigHasChanges(false);
      }
    } catch (error: any) {
      showNotification('error', '加载失败', '无法加载配置，请重试');
    }
  };

  // 新增配置
  const handleNewConfig = () => {
    // 确保创建全新的配置，id 必须为空字符串，确保是新增而不是更新
    setCourseConfig({
      id: '', // 使用空字符串表示新增
      name: '课程报名',
      enabled: false,
      fields: [],
      isPaid: false,
      paymentAmount: 0,
      isExam: false,
      examId: undefined,
      processOrder: [],
      backgroundImageUrl: undefined,
    });
    setSelectedCourseIds([]);
    setSelectedCourseNames([]);
    setViewMode('edit');
    setCourseConfigHasChanges(false);
  };

  // 删除配置
  const handleDeleteConfig = async (configId: number) => {
    const configInfo = courseConfigList.find(c => c.config.id === configId);
    const configName = configInfo?.config.name || '该配置';
    
    setConfirmModal({
      opened: true,
      title: '确认删除配置',
      message: (
        <>
          确定要删除配置 <span style={{ fontWeight: 'bold' }}>"{configName}"</span> 吗？
        </>
      ),
      warningMessage: '删除后，关联的课程章节将解除配置关联。此操作不可恢复，请谨慎操作。',
      confirmText: '确定删除',
      confirmColor: 'red',
      onConfirm: async () => {
        try {
          await deleteRegistrationConfig(configId);
          showNotification('success', '删除成功', `已删除配置"${configName}"`);
          await loadCourseConfigList();
          setConfirmModal(prev => ({ ...prev, opened: false }));
        } catch (error: any) {
          const errorMessage = error?.response?.data?.message || error?.message || '删除失败，请重试';
          showNotification('error', '删除失败', errorMessage);
          setConfirmModal(prev => ({ ...prev, opened: false }));
        }
      },
    });
  };

  // 返回列表视图
  const handleBackToList = async () => {
    if (courseConfigHasChanges) {
      setConfirmModal({
        opened: true,
        title: '确认返回',
        message: '当前配置有未保存的更改，返回列表将丢失这些更改。是否继续？',
        warningMessage: '此操作不可恢复，请谨慎操作。',
        confirmText: '继续返回',
        confirmColor: 'orange',
        onConfirm: async () => {
          setViewMode('list');
          setSelectedCourseIds([]);
          setSelectedCourseNames([]);
          setCourseConfigHasChanges(false);
          // 刷新列表以显示最新状态
          await loadCourseConfigList();
          setConfirmModal(prev => ({ ...prev, opened: false }));
        },
      });
    } else {
      setViewMode('list');
      setSelectedCourseIds([]);
      setSelectedCourseNames([]);
      setCourseConfigHasChanges(false);
      // 刷新列表以显示最新状态（包括禁用状态）
      await loadCourseConfigList();
    }
  };

  if (loading) {
    return (
      <div className="min-h-full p-6 flex items-center justify-center">
        <div className="text-center">
          <Loader size="lg" />
          <p className="mt-4 text-slate-500">加载配置中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-hidden flex flex-col" style={{ overflow: 'hidden', height: 'calc(100vh - 6rem)' }}>
      <div className="max-w-7xl mx-auto flex flex-col h-full w-full min-h-0" style={{ overflow: 'hidden', height: '100%' }}>
        {/* 头部 */}
        <div className="mb-6 shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-slate-800 mb-2">报名配置管理</h1>
              <p className="text-slate-500">配置系统报名和课程报名的字段和选项</p>
            </div>
            {saving && (
              <div className="flex items-center gap-2 text-blue-600">
                <Loader size="sm" />
                <span>保存中...</span>
              </div>
            )}
          </div>
        </div>

        {/* 标签切换 */}
        <div className="flex gap-3 mb-2 shrink-0">
          <Button
            onClick={() => {
              if (activeTab === 'course' && courseConfigHasChanges && selectedCourseIds.length > 0) {
                setConfirmModal({
                  opened: true,
                  title: '确认切换',
                  message: '当前课程配置有未保存的更改，切换标签将丢失这些更改。是否继续？',
                  warningMessage: '此操作不可恢复，请谨慎操作。',
                  confirmText: '继续切换',
                  confirmColor: 'orange',
                  onConfirm: () => {
                    setActiveTab('system');
                    setCourseConfigHasChanges(false);
                    setConfirmModal(prev => ({ ...prev, opened: false }));
                  },
                });
              } else {
                setActiveTab('system');
              }
            }}
            variant={activeTab === 'system' ? 'filled' : 'subtle'}
            size="md"
            styles={{
              root: {
                borderRadius: '12px',
                padding: '12px 24px',
                boxShadow: activeTab === 'system' ? '0 10px 15px -3px rgba(59, 130, 246, 0.1)' : 'none',
              },
            }}
          >
            系统报名
          </Button>
          <Button
            onClick={() => {
              if (activeTab === 'system') {
                setActiveTab('course');
              }
            }}
            variant={activeTab === 'course' ? 'filled' : 'subtle'}
            size="md"
            styles={{
              root: {
                borderRadius: '12px',
                padding: '12px 24px',
                boxShadow: activeTab === 'course' ? '0 10px 15px -3px rgba(59, 130, 246, 0.1)' : 'none',
              },
            }}
          >
            课程报名
          </Button>
        </div>

        {/* 课程报名：列表视图或编辑视图 */}
        {activeTab === 'course' && viewMode === 'list' && (
          <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
            <Paper shadow="sm" p="md" className="flex-1 min-h-0 flex flex-col">
              <div className="flex items-center justify-between mb-4 shrink-0">
                <div>
                  <h2 className="text-lg font-semibold text-slate-800">课程报名配置列表</h2>
                  <p className="text-sm text-slate-500 mt-1">管理所有课程报名配置</p>
                </div>
                <Button
                  leftSection={<Plus size={16} />}
                  onClick={handleNewConfig}
                  color="blue"
                  size="md"
                >
                  新建配置
                </Button>
              </div>

              {listLoading ? (
                <div className="flex-1 flex items-center justify-center">
                  <Loader size="lg" />
                </div>
              ) : courseConfigList.length === 0 ? (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-slate-400 mb-4">暂无配置</p>
                    <Button
                      leftSection={<Plus size={16} />}
                      onClick={handleNewConfig}
                      color="blue"
                      variant="light"
                    >
                      创建第一个配置
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex-1 min-h-0 overflow-auto">
                  <Table highlightOnHover>
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>配置名称</Table.Th>
                        <Table.Th>关联课程/章节</Table.Th>
                        <Table.Th>状态</Table.Th>
                        <Table.Th>字段数量</Table.Th>
                        <Table.Th>更新时间</Table.Th>
                        <Table.Th style={{ width: '150px' }}>操作</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {courseConfigList.map((item) => {
                        const config = item.config;
                        const chapters = item.chapters || [];
                        const isEnabled = config.enabled === 1;
                        const fieldsCount = JSON.parse(config.fieldsConfig || '[]').length;
                        
                        return (
                          <Table.Tr key={config.id}>
                            <Table.Td>
                              <Text fw={500}>{config.name}</Text>
                            </Table.Td>
                            <Table.Td>
                              {chapters.length > 0 ? (
                                <Stack gap={4}>
                                  {chapters.slice(0, 2).map((ch) => (
                                    <Text key={ch.id} size="sm" c="dimmed">
                                      {ch.name}
                                    </Text>
                                  ))}
                                  {chapters.length > 2 && (
                                    <Text size="sm" c="dimmed">
                                      ...还有 {chapters.length - 2} 个
                                    </Text>
                                  )}
                                </Stack>
                              ) : (
                                <Text size="sm" c="dimmed">未关联</Text>
                              )}
                            </Table.Td>
                            <Table.Td>
                              <Badge color={isEnabled ? 'green' : 'gray'} variant="light">
                                {isEnabled ? '已启用' : '已禁用'}
                              </Badge>
                            </Table.Td>
                            <Table.Td>
                              <Text size="sm">{fieldsCount} 个字段</Text>
                            </Table.Td>
                            <Table.Td>
                              <Text size="sm" c="dimmed">
                                {new Date(config.updatedAt).toLocaleString('zh-CN')}
                              </Text>
                            </Table.Td>
                            <Table.Td>
                              <Group gap="xs">
                                <ActionIcon
                                  variant="subtle"
                                  color="blue"
                                  onClick={() => handleEditConfig(config.id)}
                                  title="编辑"
                                >
                                  <Pencil size={18} />
                                </ActionIcon>
                                <ActionIcon
                                  variant="subtle"
                                  color="red"
                                  onClick={() => handleDeleteConfig(config.id)}
                                  title="删除"
                                >
                                  <Trash size={18} />
                                </ActionIcon>
                              </Group>
                            </Table.Td>
                          </Table.Tr>
                        );
                      })}
                    </Table.Tbody>
                  </Table>
                </div>
              )}
            </Paper>
          </div>
        )}

        {/* 课程报名：编辑视图 */}
        {activeTab === 'course' && viewMode === 'edit' && (
          <>
            {/* 返回列表按钮 */}
            <div className="mb-2 shrink-0">
              <Button
                variant="subtle"
                leftSection={<X size={16} />}
                onClick={handleBackToList}
                size="sm"
              >
                返回列表
              </Button>
            </div>

            {/* 课程选择器 */}
            <div className="mb-6 shrink-0">
              <div className="bg-white rounded-2xl shadow-md p-4 border border-slate-200">
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      📚 选择课程/章节（可选）
                    </label>
                    <CourseCascadeSelector
                      enterpriseId={getEnterpriseId() || 0}
                      value={selectedCourseIds.map(id => String(id))}
                      onChange={handleCourseSelect}
                      placeholder="请选择课程或章节（可多选，保存时将关联到选中的课程/章节）"
                      disabled={saving}
                    />
                    {selectedCourseNames.length > 0 && (
                      <p className="text-xs text-slate-500 mt-2">
                        当前选择：{selectedCourseNames.join('、')}
                        {courseConfigHasChanges && <span className="text-orange-500 ml-2">（有未保存的更改）</span>}
                      </p>
                    )}
                    {selectedCourseIds.length === 0 && (
                      <p className="text-xs text-slate-500 mt-2">
                        提示：选择课程或章节后，保存时将自动关联；如不选择，将创建独立配置
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* 系统报名或课程报名编辑视图：配置面板 */}
        {(activeTab === 'system' || (activeTab === 'course' && viewMode === 'edit')) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-0 overflow-hidden">
          {/* 左侧：配置区域 */}
          <ConfigPanel
            config={currentConfig}
            saving={saving}
            fieldTypeOptions={fieldTypeOptions}
            onToggleEnabled={async () => {
              await handleToggleEnabled();
            }}
            onNameChange={handleNameChange}
            onTogglePaid={() => {
              handleTogglePaid();
              if (activeTab === 'course') {
                setCourseConfigHasChanges(true);
              }
            }}
            onPaymentAmountChange={(amount) => {
              handlePaymentAmountChange(amount);
              if (activeTab === 'course') {
                setCourseConfigHasChanges(true);
              }
            }}
            onToggleExam={() => {
              handleToggleExam();
              if (activeTab === 'course') {
                setCourseConfigHasChanges(true);
              }
            }}
            onSelectExam={handleSelectExam}
            onSwapOrder={() => {
              handleSwapOrder();
              if (activeTab === 'course') {
                setCourseConfigHasChanges(true);
              }
            }}
            onAddField={() => {
              handleAddField();
              if (activeTab === 'course') {
                setCourseConfigHasChanges(true);
              }
            }}
            onEditField={handleEditField}
            onDeleteField={(fieldId) => {
              handleDeleteField(fieldId);
              if (activeTab === 'course') {
                setCourseConfigHasChanges(true);
              }
            }}
            onMoveField={(index, direction) => {
              handleMoveField(index, direction);
              if (activeTab === 'course') {
                setCourseConfigHasChanges(true);
              }
            }}
            onBackgroundImageChange={(url) => {
              const updatedConfig = { ...currentConfig, backgroundImageUrl: url };
              setCurrentConfig(updatedConfig);
              if (activeTab === 'course') {
                setCourseConfigHasChanges(true);
              }
            }}
          />

          {/* 右侧：表单预览 */}
          <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 overflow-hidden flex flex-col h-full min-h-0">
            <div className="p-6 border-b border-slate-100 shrink-0">
              <h3 className="text-slate-800 mb-1">表单预览</h3>
              <p className="text-slate-500">实时预览报名表单效果</p>
            </div>

            {currentConfig.enabled && currentConfig.fields.length > 0 ? (
              <FormPreview
                    configName={currentConfig.name}
                    fields={currentConfig.fields}
                    formData={formData}
                    saving={saving}
                    isPaid={currentConfig.isPaid}
                    paymentAmount={currentConfig.paymentAmount}
                    backgroundImageUrl={currentConfig.backgroundImageUrl}
                    onFormDataChange={setFormData}
                    onSubmit={handleFormSubmit}
                  />
            ) : (
              <div className="flex-1 overflow-y-auto p-6 min-h-0">
                <div className="text-center py-20 text-slate-400">
                  <p className="mb-2">暂无表单预览</p>
                  <p>
                    {!currentConfig.enabled 
                      ? '请先启用报名功能' 
                      : '请添加字段后查看预览'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
        )}
      </div>

      {/* 字段编辑器弹窗 */}
      <FieldEditorModal
        opened={showFieldEditor && editingField !== null}
        editingField={editingField}
        isEditing={editingField !== null && currentConfig.fields.some(f => f.id === editingField?.id)}
        fieldTypeOptions={fieldTypeOptions}
        fixedFieldIds={getFixedFieldIds()}
        onClose={() => {
          setShowFieldEditor(false);
          setEditingField(null);
        }}
        onSave={handleSaveField}
      />

      {/* 确认框 */}
      <ConfirmModal
        opened={confirmModal.opened}
        onClose={() => setConfirmModal(prev => ({ ...prev, opened: false }))}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
        warningMessage={confirmModal.warningMessage}
        confirmText={confirmModal.confirmText || '确定'}
        cancelText="取消"
        confirmColor={confirmModal.confirmColor || 'blue'}
      />

      {/* 试卷选择弹窗 */}
      <ExamSelectionModal
        opened={showExamModal}
        onClose={() => setShowExamModal(false)}
        onConfirm={handleExamConfirm}
        initialExamType="random"
        initialSelectedIds={currentConfig.examId ? [currentConfig.examId] : []}
        enterpriseId={getEnterpriseId() || undefined}
        courseChapterId={undefined} // 不传 courseChapterId，只显示随机试卷
      />
    </div>
  );
}
