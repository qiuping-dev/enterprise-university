import { TextInput, Textarea, Select, Radio, Checkbox, Stack } from '@mantine/core';
import type { FormField } from '../../api/registration';
import { AddressField } from './AddressField';
import { CountryField } from './CountryField';

interface FormFieldRendererProps {
  field: FormField;
  value: any;
  onChange: (value: any) => void;
  formData?: Record<string, any>; // 表单数据，用于获取其他字段的值（如国籍）
  fields?: FormField[]; // 所有字段，用于查找国籍字段
  disabled?: boolean; // 是否禁用字段
}

export function FormFieldRenderer({ field, value, onChange, formData, fields, disabled }: FormFieldRendererProps) {
  switch (field.type) {
    case 'text':
    case 'email':
    case 'phone':
    case 'number':
      return (
        <TextInput
          type={field.type === 'phone' ? 'tel' : field.type}
          placeholder={field.placeholder}
          required={field.required}
          value={value || ''}
          onChange={(e) => onChange(e.currentTarget.value)}
          disabled={disabled}
          styles={{
            input: {
              borderRadius: '12px',
            },
          }}
        />
      );

    case 'textarea':
      return (
        <Textarea
          placeholder={field.placeholder}
          required={field.required}
          value={value || ''}
          rows={4}
          onChange={(e) => onChange(e.currentTarget.value)}
          disabled={disabled}
          styles={{
            input: {
              borderRadius: '12px',
            },
          }}
        />
      );

    case 'date':
      return (
        <TextInput
          type="date"
          required={field.required}
          value={value || ''}
          onChange={(e) => onChange(e.currentTarget.value)}
          disabled={disabled}
          styles={{
            input: {
              borderRadius: '12px',
            },
          }}
        />
      );

    case 'select':
      return (
        <Select
          placeholder="请选择"
          required={field.required}
          value={value || null}
          onChange={(val) => onChange(val || '')}
          data={field.options?.filter(opt => opt.trim()) || []}
          disabled={disabled}
          styles={{
            input: {
              borderRadius: '12px',
            },
          }}
        />
      );

    case 'radio':
      return (
        <Radio.Group
          value={value || ''}
          onChange={onChange}
          required={field.required}
          disabled={disabled}
        >
          <Stack gap="xs">
            {field.options?.filter(opt => opt.trim()).map((option, idx) => (
              <Radio
                key={idx}
                value={option}
                label={option}
                styles={{
                  radio: {
                    cursor: 'pointer',
                  },
                  label: {
                    cursor: 'pointer',
                  },
                }}
              />
            ))}
          </Stack>
        </Radio.Group>
      );

    case 'checkbox':
      return (
        <Stack gap="xs">
          {field.options?.filter(opt => opt.trim()).map((option, idx) => (
            <Checkbox
              key={idx}
              label={option}
              checked={(value || []).includes(option)}
              onChange={(e) => {
                const currentValues = value || [];
                const newValues = e.currentTarget.checked
                  ? [...currentValues, option]
                  : currentValues.filter((v: string) => v !== option);
                onChange(newValues);
              }}
              styles={{
                input: {
                  cursor: 'pointer',
                },
                label: {
                  cursor: 'pointer',
                },
              }}
            />
          ))}
        </Stack>
      );

    case 'address':
      // 查找国籍字段的值
      const countryField = fields?.find(f => f.type === 'country');
      const countryId = countryField && formData ? formData[countryField.id] : undefined;
      return <AddressField field={field} value={value} onChange={onChange} countryId={countryId} />;

    case 'country':
      return <CountryField field={field} value={value} onChange={onChange} />;

    default:
      return null;
  }
}

