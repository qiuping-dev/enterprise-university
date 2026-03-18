import { Button } from '@mantine/core';
import type { FormField } from './types';
import { FormFieldRenderer } from './FormFieldRenderer';

interface FormPreviewProps {
  configName: string;
  fields: FormField[];
  formData: Record<string, any>;
  saving: boolean;
  isPaid?: boolean;
  paymentAmount?: number;
  backgroundImageUrl?: string; // 背景图URL
  onFormDataChange: (data: Record<string, any>) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function FormPreview({
  configName,
  fields,
  formData,
  saving,
  isPaid,
  paymentAmount,
  backgroundImageUrl,
  onFormDataChange,
  onSubmit,
}: FormPreviewProps) {
  // 构建完整的预览URL（参考 FilePreviewModal 和 FilePreview 的方式）
  const getPreviewUrl = (): string => {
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

  const previewUrl = getPreviewUrl();

  const handleFieldChange = (fieldId: string, value: any) => {
    onFormDataChange({ ...formData, [fieldId]: value });
  };

  if (fields.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto p-6">
        <div className="text-center py-20 text-slate-400">
          <p className="mb-2">暂无表单预览</p>
          <p>请添加字段后查看预览</p>
        </div>
      </div>
    );
  }

  // 构建背景图样式（使用处理后的 previewUrl）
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
    <form onSubmit={onSubmit} noValidate className="flex flex-col h-full min-h-0">
      <div 
        className="flex-1 overflow-y-auto p-6 min-h-0 relative"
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
          <div className="text-center mb-6">
            <h2 className="text-slate-800 mb-2">{configName}表单</h2>
            <p className="text-slate-500">请填写以下信息完成报名</p>
          </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {fields.map((field) => {
            const isFullWidth = field.type === 'address' || field.type === 'textarea';
            return (
              <div
                key={field.id}
                className={`space-y-2 ${isFullWidth ? 'md:col-span-2' : ''}`}
              >
                <label className="block text-slate-700">
                  {field.label}
                  {field.required && <span className="text-red-500 ml-1">*</span>}
                </label>
                <FormFieldRenderer
                  field={field}
                  value={formData[field.id]}
                  onChange={(value) => handleFieldChange(field.id, value)}
                />
              </div>
            );
          })}
        </div>

        {/* 付费金额提示 */}
        {isPaid && paymentAmount && paymentAmount > 0 && (
          <div className="mt-5 p-3.5 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/60 rounded-xl shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-blue-700 font-medium text-sm">报名费用：</span>
                <span className="text-blue-600 text-xl font-bold">
                  ¥{paymentAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>
            <p className="text-blue-600/80 text-xs mt-1.5">
              提交报名后需要支付上述费用
            </p>
          </div>
        )}
        </div>
      </div>

      <div className="p-6 border-t border-slate-100 shrink-0 bg-white">
        <Button
          type="submit"
          fullWidth
          color="blue"
          size="md"
          disabled={saving}
          loading={saving}
          styles={{
            root: {
              borderRadius: '12px',
              padding: '12px 24px',
            },
          }}
        >
          保存配置
        </Button>
      </div>
    </form>
  );
}

