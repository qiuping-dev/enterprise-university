import { TextInput, Textarea, Select, Radio, Checkbox, Stack } from '@mantine/core';
import type { FormField } from './types';
import { AddressField } from './AddressField';
import { CountryField } from './CountryField';

interface FormFieldRendererProps {
  field: FormField;
  value: any;
  onChange: (value: any) => void;
}

export function FormFieldRenderer({ field, value, onChange }: FormFieldRendererProps) {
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
      return <AddressField field={field} value={value} onChange={onChange} />;

    case 'country':
      return <CountryField field={field} value={value} onChange={onChange} />;

    default:
      return null;
  }
}

