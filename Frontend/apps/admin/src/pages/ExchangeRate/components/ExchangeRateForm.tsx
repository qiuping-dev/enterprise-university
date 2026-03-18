import { Modal, TextInput, Switch, Button, Group, Stack, Text } from '@mantine/core';

interface ExchangeRate {
  id: string;
  currencyName: string;
  currencyCode: string;
  rate: number;
  status: 'enabled' | 'disabled';
  createdAt: string;
  updatedAt: string;
}

interface ExchangeRateFormProps {
  opened: boolean;
  onClose: () => void;
  formData: {
    currencyName: string;
    currencyCode: string;
    rate: string;
    status: 'enabled' | 'disabled';
  };
  formErrors: {
    currencyName: string;
    currencyCode: string;
    rate: string;
  };
  selectedItem: ExchangeRate | null;
  onFormDataChange: (data: Partial<ExchangeRateFormProps['formData']>) => void;
  onSave: () => void;
  onReset: () => void;
}

export function ExchangeRateForm({
  opened,
  onClose,
  formData,
  formErrors,
  selectedItem,
  onFormDataChange,
  onSave,
  onReset,
}: ExchangeRateFormProps) {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={selectedItem ? '编辑汇率' : '新增汇率'}
      size="lg"
      classNames={{
        content: 'bg-white rounded-3xl shadow-2xl',
        header: 'flex items-center justify-between p-6 border-b border-gray-100',
        body: 'p-6',
      }}
      centered
    >
      <Stack gap="md">
        {/* 币种名称 */}
        <TextInput
          label={
            <>
              币种名称 <span className="text-red-500">*</span>
            </>
          }
          placeholder="请输入币种名称，如：美元"
          value={formData.currencyName}
          onChange={(e) => onFormDataChange({ currencyName: e.target.value })}
          error={formErrors.currencyName}
          classNames={{
            input: `w-full px-4 py-3 bg-gray-50 border ${
              formErrors.currencyName ? 'border-red-300' : 'border-gray-200'
            } rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all`,
            label: 'block text-sm text-gray-700 mb-2',
            error: 'mt-1 text-sm text-red-500',
          }}
        />

        {/* 币种代码 */}
        <TextInput
          label={
            <>
              币种代码 <span className="text-red-500">*</span>
            </>
          }
          placeholder="请输入3位大写字母，如：USD"
          value={formData.currencyCode}
          onChange={(e) =>
            onFormDataChange({ currencyCode: e.target.value.toUpperCase() })
          }
          error={formErrors.currencyCode}
          maxLength={3}
          classNames={{
            input: `w-full px-4 py-3 bg-gray-50 border ${
              formErrors.currencyCode ? 'border-red-300' : 'border-gray-200'
            } rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-mono`,
            label: 'block text-sm text-gray-700 mb-2',
            error: 'mt-1 text-sm text-red-500',
          }}
        />

        {/* 汇率 */}
        <div>
          <TextInput
            label={
              <>
                汇率 <span className="text-red-500">*</span>
              </>
            }
            type="number"
            step="0.000001"
            placeholder="请输入汇率，如：7.234567"
            value={formData.rate}
            onChange={(e) => onFormDataChange({ rate: e.target.value })}
            error={formErrors.rate}
            classNames={{
              input: `w-full px-4 py-3 bg-gray-50 border ${
                formErrors.rate ? 'border-red-300' : 'border-gray-200'
              } rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-mono`,
              label: 'block text-sm text-gray-700 mb-2',
              error: 'mt-1 text-sm text-red-500',
            }}
          />
          <Text size="sm" c="dimmed" mt="xs">
            精确到小数点后6位
          </Text>
        </div>

        {/* 状态 */}
        <div>
          <Text size="sm" className="text-gray-700 mb-3">
            状态
          </Text>
          <Group gap="md">
            <Switch
              checked={formData.status === 'enabled'}
              onChange={(e) =>
                onFormDataChange({
                  status: e.currentTarget.checked ? 'enabled' : 'disabled',
                })
              }
              label={formData.status === 'enabled' ? '启用' : '禁用'}
              color={formData.status === 'enabled' ? 'green' : 'gray'}
            />
          </Group>
        </div>
      </Stack>

      {/* 底部操作 */}
      <Group justify="flex-end" gap="sm" mt="xl" className="border-t border-gray-100 pt-6">
        <Button
          onClick={onReset}
          variant="subtle"
          className="px-6 py-3 bg-gray-100 text-gray-700 rounded-2xl hover:bg-gray-200 transition-all"
        >
          重置
        </Button>
        <Button
          onClick={onClose}
          variant="subtle"
          className="px-6 py-3 bg-gray-100 text-gray-700 rounded-2xl hover:bg-gray-200 transition-all"
        >
          取消
        </Button>
        <Button
          onClick={onSave}
          className="px-6 py-3 bg-blue-500 text-white rounded-2xl hover:bg-blue-600 transition-all shadow-lg shadow-blue-500/25"
        >
          保存
        </Button>
      </Group>
    </Modal>
  );
}

