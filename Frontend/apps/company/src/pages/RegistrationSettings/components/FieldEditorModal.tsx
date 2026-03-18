import { useState, useEffect } from 'react';
import { Button, TextInput, Select, Switch } from '@mantine/core';
import { Plus, Trash } from '@phosphor-icons/react';
import { Modal } from '../../../components/Modal';
import type { FormField } from './types';

interface FieldEditorModalProps {
  opened: boolean;
  editingField: FormField | null;
  isEditing: boolean;
  fieldTypeOptions: Array<{ value: string; label: string }>;
  fixedFieldIds?: { name: string; email: string; phone: string };
  onClose: () => void;
  onSave: (field: FormField) => void;
}

export function FieldEditorModal({
  opened,
  editingField,
  isEditing,
  fieldTypeOptions,
  fixedFieldIds,
  onClose,
  onSave,
}: FieldEditorModalProps) {
  const [field, setField] = useState<FormField | null>(editingField);

  // 当 editingField 变化时更新本地状态
  useEffect(() => {
    if (editingField) {
      setField({ ...editingField });
    }
  }, [editingField]);

  if (!field) return null;

  const needsOptions = field.type === 'select' || field.type === 'radio' || field.type === 'checkbox';
  const isFixedNameField = fixedFieldIds && field.id === fixedFieldIds.name;

  const handleAddOption = () => {
    setField({
      ...field,
      options: [...(field.options || []), ''],
    });
  };

  const handleUpdateOption = (index: number, value: string) => {
    const newOptions = [...(field.options || [])];
    newOptions[index] = value;
    setField({ ...field, options: newOptions });
  };

  const handleDeleteOption = (index: number) => {
    setField({
      ...field,
      options: field.options?.filter((_, i) => i !== index),
    });
  };

  const handleSave = () => {
    onSave(field);
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={isEditing ? '编辑字段' : '添加字段'}
      footer={
        <div className="flex gap-3">
          <Button
            onClick={onClose}
            variant="light"
            color="gray"
            fullWidth
            size="md"
            styles={{
              root: {
                borderRadius: '12px',
                padding: '12px 24px',
              },
            }}
          >
            取消
          </Button>
          <Button
            onClick={handleSave}
            color="blue"
            fullWidth
            size="md"
            styles={{
              root: {
                borderRadius: '12px',
                padding: '12px 24px',
              },
            }}
          >
            保存
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* 字段标签 */}
        <div>
          <TextInput
            label="字段标签"
            placeholder="例如：姓名、年龄、性别"
            required
            value={field.label}
            onChange={(e) => setField({ ...field, label: e.currentTarget.value })}
            styles={{
              input: {
                borderRadius: '12px',
              },
            }}
          />
        </div>

        {/* 字段类型 */}
        <div>
          <Select
            label="字段类型"
            required
            value={field.type}
            disabled={isFixedNameField}
            onChange={(value) =>
              setField({
                ...field,
                type: (value || 'text') as FormField['type'],
                options: ['select', 'radio', 'checkbox'].includes(value || '') ? [''] : undefined,
              })
            }
            data={fieldTypeOptions.map(option => ({ value: option.value, label: option.label }))}
            styles={{
              input: {
                borderRadius: '12px',
              },
            }}
          />
          {isFixedNameField && (
            <p className="text-xs text-slate-500 mt-1">姓名字段类型不可修改</p>
          )}
        </div>

        {/* 占位符 */}
        {!needsOptions && (
          <div>
            <TextInput
              label="占位符文本"
              placeholder="请输入占位符文本"
              value={field.placeholder || ''}
              onChange={(e) => setField({ ...field, placeholder: e.currentTarget.value })}
              styles={{
                input: {
                  borderRadius: '12px',
                },
              }}
            />
          </div>
        )}

        {/* 选项配置 */}
        {needsOptions && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-slate-700">选项配置</label>
              <Button
                onClick={handleAddOption}
                variant="light"
                color="blue"
                size="sm"
                leftSection={<Plus size={16} />}
                styles={{
                  root: {
                    borderRadius: '8px',
                  },
                }}
              >
                添加选项
              </Button>
            </div>
            <div className="space-y-2">
              {field.options?.map((option, index) => (
                <div key={index} className="flex gap-2">
                  <TextInput
                    value={option}
                    onChange={(e) => handleUpdateOption(index, e.currentTarget.value)}
                    placeholder={`选项 ${index + 1}`}
                    style={{ flex: 1 }}
                    styles={{
                      input: {
                        borderRadius: '12px',
                      },
                    }}
                  />
                  <Button
                    onClick={() => handleDeleteOption(index)}
                    variant="light"
                    color="red"
                    size="sm"
                    leftSection={<Trash size={16} />}
                    styles={{
                      root: {
                        borderRadius: '12px',
                      },
                    }}
                  >
                    删除
                  </Button>
                </div>
              ))}
              {(!field.options || field.options.length === 0) && (
                <div className="text-center py-4 text-slate-400 bg-slate-50 rounded-xl">
                  暂无选项，点击"添加选项"开始配置
                </div>
              )}
            </div>
          </div>
        )}

        {/* 必填开关 */}
        <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
          <div>
            <div className="text-slate-700 mb-1">是否必填</div>
            <div className="text-slate-500">开启后用户必须填写此字段</div>
          </div>
          <Switch
            checked={field.required}
            onChange={(e) => setField({ ...field, required: e.currentTarget.checked })}
            size="lg"
            color="blue"
            onLabel="必填"
            offLabel="选填"
          />
        </div>
      </div>
    </Modal>
  );
}

