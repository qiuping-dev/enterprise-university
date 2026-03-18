import { useState, useRef } from 'react';
import { Button, Switch, TextInput, NumberInput, Collapse, UnstyledButton, Group } from '@mantine/core';
import { Plus, Exam, DotsSixVertical, Image, X, CaretDown, CaretUp } from '@phosphor-icons/react';
import type { FormField, RegistrationConfig } from './types';
import { FieldListItem } from './FieldListItem';
import { FilePreview } from '../../../components/FilePreview';
import { uploadFile } from '../../../api/company';

interface ConfigPanelProps {
  config: RegistrationConfig;
  saving: boolean;
  fieldTypeOptions: Array<{ value: string; label: string }>;
  onToggleEnabled: () => void;
  onNameChange: (name: string) => void;
  onTogglePaid: () => void;
  onPaymentAmountChange: (amount: number | '') => void;
  onToggleExam: () => void;
  onSelectExam: () => void;
  onSwapOrder: () => void; // 交换付费和考试的顺序
  onAddField: () => void;
  onEditField: (field: FormField) => void;
  onDeleteField: (fieldId: string) => void;
  onMoveField: (index: number, direction: 'up' | 'down') => void;
  onBackgroundImageChange: (url: string | undefined) => void; // 背景图URL变化回调
}

export function ConfigPanel({
  config,
  saving,
  fieldTypeOptions,
  onToggleEnabled,
  onNameChange,
  onTogglePaid,
  onPaymentAmountChange,
  onToggleExam,
  onSelectExam,
  onSwapOrder,
  onAddField,
  onEditField,
  onDeleteField,
  onMoveField,
  onBackgroundImageChange,
}: ConfigPanelProps) {
  const [draggedItem, setDraggedItem] = useState<'exam' | 'payment' | null>(null);
  const [dragOverItem, setDragOverItem] = useState<'exam' | 'payment' | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [backgroundImageExpanded, setBackgroundImageExpanded] = useState(false);
  const [paymentExamExpanded, setPaymentExamExpanded] = useState(false);

  // 根据流程顺序确定付费和考试的显示顺序
  // 始终显示两个开关，只是根据开启状态决定顺序
  const getDisplayOrder = (): ('exam' | 'payment')[] => {
    const order: ('exam' | 'payment')[] = [];
    const processOrder = config.processOrder || [];
    
    // 从流程顺序中提取 exam 和 payment 的顺序（只添加已开启的）
    processOrder.forEach(step => {
      if (step === 'exam' && !order.includes('exam')) {
        order.push('exam');
      } else if (step === 'payment' && !order.includes('payment')) {
        order.push('payment');
      }
    });
    
    // 如果开启了但不在顺序中，则添加
    if (config.isExam && !order.includes('exam')) {
      order.push('exam');
    }
    if (config.isPaid && !order.includes('payment')) {
      order.push('payment');
    }
    
    // 始终确保两个开关都显示，未开启的放在后面
    if (!order.includes('exam')) {
      order.push('exam');
    }
    if (!order.includes('payment')) {
      order.push('payment');
    }
    
    return order;
  };

  const displayOrder = getDisplayOrder();
  
  // 确保两个都开启时才显示拖拽提示
  const showDragHint = config.isExam && config.isPaid;
  
  // 根据显示顺序渲染开关
  const renderPaymentSwitch = () => (
    <div
      draggable={config.isPaid && config.isExam}
      onDragStart={(e) => config.isPaid && config.isExam && handleDragStart(e, 'payment')}
      onDragOver={(e) => config.isPaid && config.isExam && handleDragOver(e, 'payment')}
      onDragLeave={handleDragLeave}
      onDragEnd={handleDragEnd}
      onDrop={(e) => config.isPaid && config.isExam && handleDrop(e, 'payment')}
      style={{
        cursor: config.isPaid && config.isExam ? 'move' : 'default',
        backgroundColor: dragOverItem === 'payment' ? '#e3f2fd' : 'transparent',
        border: dragOverItem === 'payment' ? '1px solid #2196f3' : '1px solid transparent',
        borderRadius: '8px',
        padding: dragOverItem === 'payment' ? '8px' : '0',
        transition: 'all 0.2s ease',
        opacity: draggedItem === 'payment' ? 0.5 : 1,
      }}
    >
      <div className="flex items-center gap-2 mb-2.5">
        {config.isPaid && config.isExam && (
          <DotsSixVertical size={18} style={{ color: '#adb5bd', cursor: 'grab' }} />
        )}
        <div className="flex items-center justify-between gap-3 flex-1">
          <label className="text-sm font-medium text-slate-700">
            是否需要付费
          </label>
          <Switch
            checked={config.isPaid || false}
            onChange={onTogglePaid}
            disabled={saving}
            size="md"
            color="blue"
            onLabel="是"
            offLabel="否"
          />
        </div>
      </div>
      
      {config.isPaid && (
        <div className="pt-0.5 pl-6">
          <NumberInput
            label="付费金额（元）"
            placeholder="请输入付费金额"
            value={config.paymentAmount || ''}
            onChange={(value) => onPaymentAmountChange(typeof value === 'number' ? value : '')}
            disabled={saving}
            min={0}
            step={0.01}
            decimalSeparator="."
            thousandSeparator=","
            styles={{
              label: {
                fontSize: '13px',
                fontWeight: 500,
                color: '#334155',
                marginBottom: '5px',
              },
              input: {
                borderRadius: '8px',
                fontSize: '15px',
                padding: '8px 12px',
              },
            }}
          />
          <p className="text-slate-500 text-xs mt-0.5">
            用户报名时需要支付的金额
          </p>
        </div>
      )}
    </div>
  );

  const renderExamSwitch = () => (
    <div
      draggable={config.isPaid && config.isExam}
      onDragStart={(e) => config.isPaid && config.isExam && handleDragStart(e, 'exam')}
      onDragOver={(e) => config.isPaid && config.isExam && handleDragOver(e, 'exam')}
      onDragLeave={handleDragLeave}
      onDragEnd={handleDragEnd}
      onDrop={(e) => config.isPaid && config.isExam && handleDrop(e, 'exam')}
      style={{
        cursor: config.isPaid && config.isExam ? 'move' : 'default',
        backgroundColor: dragOverItem === 'exam' ? '#e3f2fd' : 'transparent',
        border: dragOverItem === 'exam' ? '1px solid #2196f3' : '1px solid transparent',
        borderRadius: '8px',
        padding: dragOverItem === 'exam' ? '8px' : '0',
        transition: 'all 0.2s ease',
        opacity: draggedItem === 'exam' ? 0.5 : 1,
      }}
    >
      <div className="flex items-center gap-2 mb-2.5">
        {config.isPaid && config.isExam && (
          <DotsSixVertical size={18} style={{ color: '#adb5bd', cursor: 'grab' }} />
        )}
        <div className="flex items-center justify-between gap-3 flex-1">
          <label className="text-sm font-medium text-slate-700">
            是否需要考试
          </label>
          <Switch
            checked={config.isExam || false}
            onChange={onToggleExam}
            disabled={saving}
            size="md"
            color="blue"
            onLabel="是"
            offLabel="否"
          />
        </div>
      </div>
      
      {config.isExam && (
        <div className="pt-0.5 pl-6 space-y-2.5">
          <div>
            <Button
              variant={config.examId ? "light" : "filled"}
              color="blue"
              size="sm"
              leftSection={<Exam size={16} />}
              onClick={onSelectExam}
              disabled={saving}
              fullWidth
              styles={{
                root: {
                  borderRadius: '8px',
                },
              }}
            >
              {config.examId ? '重新选择试卷' : '选择试卷'}
            </Button>
            {config.examId && (
              <p className="text-slate-500 text-xs mt-1">
                已选择试卷 ID: {config.examId}
              </p>
            )}
            <p className="text-slate-500 text-xs mt-0.5">
              只能选择不挂靠课程的随机试卷
            </p>
          </div>
        </div>
      )}
    </div>
  );

  const handleDragStart = (e: React.DragEvent, item: 'exam' | 'payment') => {
    setDraggedItem(item);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, item: 'exam' | 'payment') => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverItem(item);
  };

  const handleDragLeave = () => {
    setDragOverItem(null);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
    setDragOverItem(null);
  };

  const handleDrop = (e: React.DragEvent, targetItem: 'exam' | 'payment') => {
    e.preventDefault();
    e.stopPropagation();
    
    if (draggedItem && draggedItem !== targetItem) {
      // 交换顺序
      onSwapOrder();
    }
    
    setDraggedItem(null);
    setDragOverItem(null);
  };

  // 处理文件选择
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      alert('请选择图片文件');
      return;
    }

    // 验证文件大小（限制5MB）
    if (file.size > 5 * 1024 * 1024) {
      alert('图片大小不能超过5MB');
      return;
    }

    setUploading(true);
    try {
      const url = await uploadFile(file);
      onBackgroundImageChange(url);
    } catch (error: any) {
      alert(error.message || '上传失败，请重试');
    } finally {
      setUploading(false);
      // 清空input，以便再次选择同一文件时也能触发change事件
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // 清除背景图
  const handleClearBackground = () => {
    onBackgroundImageChange(undefined);
  };
  return (
    <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 overflow-hidden flex flex-col h-full">
      {/* 启用开关 */}
      <div className="p-6 border-b border-slate-100 shrink-0">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <TextInput
                label="表单名称"
                placeholder="请输入表单名称"
                value={config.name}
                onChange={(e) => onNameChange(e.target.value)}
                disabled={saving}
                styles={{
                  label: {
                    fontSize: '14px',
                    fontWeight: 500,
                    color: '#334155',
                    marginBottom: '6px',
                  },
                  input: {
                    borderRadius: '8px',
                    fontSize: '16px',
                    fontWeight: 600,
                  },
                }}
              />
            </div>
            <Switch
              checked={config.enabled}
              onChange={onToggleEnabled}
              disabled={saving}
              size="lg"
              color="blue"
              onLabel="ON"
              offLabel="OFF"
            />
          </div>
          <p className="text-slate-500 text-xs">
            {config.enabled ? '已启用报名功能' : '已禁用报名功能'}
          </p>
          
          {/* 背景图配置 - 可折叠 */}
          {config.enabled && (
            <div className="pt-2.5 border-t border-slate-100">
              <UnstyledButton
                onClick={() => setBackgroundImageExpanded(!backgroundImageExpanded)}
                className="w-full"
                style={{ padding: '4px 0' }}
              >
                <Group justify="space-between" wrap="nowrap">
                  <label className="text-sm font-medium text-slate-700 cursor-pointer">
                    表单背景图
                  </label>
                  {backgroundImageExpanded ? (
                    <CaretUp size={16} style={{ color: '#64748b' }} />
                  ) : (
                    <CaretDown size={16} style={{ color: '#64748b' }} />
                  )}
                </Group>
              </UnstyledButton>
              <Collapse in={backgroundImageExpanded}>
                <div className="space-y-2 mt-2">
                  {config.backgroundImageUrl ? (
                    <div className="relative">
                      <div className="w-full h-24 rounded-lg overflow-hidden border border-slate-200">
                        <FilePreview
                          filePath={config.backgroundImageUrl}
                          height="96px"
                          fit="cover"
                        />
                      </div>
                      <Button
                        variant="subtle"
                        color="red"
                        size="xs"
                        leftSection={<X size={14} />}
                        onClick={handleClearBackground}
                        disabled={saving || uploading}
                        style={{
                          position: 'absolute',
                          top: '6px',
                          right: '6px',
                        }}
                      >
                        清除
                      </Button>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-slate-300 rounded-lg p-3 text-center">
                      <Image size={24} className="mx-auto mb-1.5 text-slate-400" />
                      <p className="text-xs text-slate-500 mb-1.5">暂无背景图</p>
                      <Button
                        variant="light"
                        color="blue"
                        size="xs"
                        leftSection={<Image size={14} />}
                        onClick={() => fileInputRef.current?.click()}
                        disabled={saving || uploading}
                        loading={uploading}
                      >
                        {uploading ? '上传中...' : '上传背景图'}
                      </Button>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    style={{ display: 'none' }}
                  />
                  <p className="text-slate-500 text-xs">
                    支持 JPG、PNG、GIF 等格式，建议大小不超过5MB
                  </p>
                </div>
              </Collapse>
            </div>
          )}

          {/* 付费和考试配置（可拖动交换位置）- 可折叠 */}
          {config.enabled && (
            <div className="pt-2.5 border-t border-slate-100">
              <UnstyledButton
                onClick={() => setPaymentExamExpanded(!paymentExamExpanded)}
                className="w-full"
                style={{ padding: '4px 0' }}
              >
                <Group justify="space-between" wrap="nowrap">
                  <label className="text-sm font-medium text-slate-700 cursor-pointer">
                    付费与考试配置
                  </label>
                  {paymentExamExpanded ? (
                    <CaretUp size={16} style={{ color: '#64748b' }} />
                  ) : (
                    <CaretDown size={16} style={{ color: '#64748b' }} />
                  )}
                </Group>
              </UnstyledButton>
              <Collapse in={paymentExamExpanded}>
                <div className="mt-2">
                  {showDragHint && (
                    <p className="text-slate-500 text-xs mb-2">
                      拖拽图标可调整顺序，顺序决定用户端执行的先后顺序
                    </p>
                  )}
                  <div className="space-y-2.5">
                    {/* 根据流程顺序显示开关 */}
                    {displayOrder.map((item) => {
                      if (item === 'payment') {
                        return <div key="payment">{renderPaymentSwitch()}</div>;
                      }
                      if (item === 'exam') {
                        return <div key="exam">{renderExamSwitch()}</div>;
                      }
                      return null;
                    })}
                  </div>
                </div>
              </Collapse>
            </div>
          )}
        </div>
      </div>

      {/* 字段列表 */}
      {config.enabled && (
        <div className="flex flex-col h-full min-h-0">
          <div className="p-6 pb-4 shrink-0">
            <div className="flex items-center justify-between">
              <h3 className="text-slate-700">报名字段配置</h3>
              <Button
                onClick={onAddField}
                leftSection={<Plus size={16} />}
                color="blue"
                size="sm"
                styles={{
                  root: {
                    borderRadius: '12px',
                  },
                }}
              >
                添加字段
              </Button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 pb-6 min-h-0">
            <div className="space-y-3">
              {config.fields.map((field, index) => (
                <FieldListItem
                  key={field.id}
                  field={field}
                  index={index}
                  totalFields={config.fields.length}
                  fieldTypeOptions={fieldTypeOptions}
                  onMove={onMoveField}
                  onEdit={onEditField}
                  onDelete={onDeleteField}
                />
              ))}

              {config.fields.length === 0 && (
                <div className="text-center py-12 text-slate-400">
                  暂无字段，点击"添加字段"开始配置
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {!config.enabled && (
        <div className="p-12 text-center text-slate-400">
          <p className="mb-2">报名功能已禁用</p>
          <p>开启开关后可以配置报名字段</p>
        </div>
      )}
    </div>
  );
}

