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
  disabled?: boolean; // 是否禁用（置灰）
}

export function FormFieldRenderer({ field, value, onChange, formData, fields, disabled = false }: FormFieldRendererProps) {
  // 禁用状态下的样式
  const disabledStyles = disabled ? {
    input: {
      borderRadius: '12px',
      backgroundColor: '#f5f5f5',
      color: '#666',
      cursor: 'not-allowed',
    },
  } : {
    input: {
      borderRadius: '12px',
    },
  };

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
          styles={disabledStyles}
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
          styles={disabledStyles}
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
          styles={disabledStyles}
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
          styles={disabledStyles}
        />
      );

    case 'radio':
      return (
        <Radio.Group
          value={value || ''}
          onChange={onChange}
          required={field.required}
        >
          <Stack gap="xs">
            {field.options?.filter(opt => opt.trim()).map((option, idx) => (
              <Radio
                key={idx}
                value={option}
                label={option}
                disabled={disabled}
                styles={{
                  radio: {
                    cursor: disabled ? 'not-allowed' : 'pointer',
                  },
                  label: {
                    cursor: disabled ? 'not-allowed' : 'pointer',
                    color: disabled ? '#666' : undefined,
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
              disabled={disabled}
              onChange={(e) => {
                const currentValues = value || [];
                const newValues = e.currentTarget.checked
                  ? [...currentValues, option]
                  : currentValues.filter((v: string) => v !== option);
                onChange(newValues);
              }}
              styles={{
                input: {
                  cursor: disabled ? 'not-allowed' : 'pointer',
                },
                label: {
                  cursor: disabled ? 'not-allowed' : 'pointer',
                  color: disabled ? '#666' : undefined,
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







