import { Select } from '@mantine/core';
import type { FormField } from './types';

interface CountryFieldProps {
  field: FormField;
  value: any;
  onChange: (value: any) => void;
}

export function CountryField({ field, value, onChange }: CountryFieldProps) {
  const countryId = value;

  return (
    <Select
      placeholder={field.placeholder || '请选择国籍'}
      required={field.required}
      value={countryId?.toString() || null}
      onChange={(val) => onChange(val ? parseInt(val, 10) : undefined)}
      data={[]}
      disabled={false}
      searchable
      styles={{
        input: {
          borderRadius: '12px',
        },
      }}
    />
  );
}

