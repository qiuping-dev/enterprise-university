import { TextInput, Select, Stack } from '@mantine/core';
import type { FormField } from './types';

interface AddressFieldProps {
  field: FormField;
  value: any;
  onChange: (value: any) => void;
}

export function AddressField({ field, value, onChange }: AddressFieldProps) {
  const addressValue = value || {};
  const provinceId = addressValue.provinceId;
  const cityId = addressValue.cityId;
  const districtId = addressValue.districtId;
  const streetId = addressValue.streetId;
  const detail = addressValue.detail || '';

  const handleProvinceChange = (val: string | null) => {
    onChange({
      ...addressValue,
      provinceId: val ? parseInt(val, 10) : undefined,
    });
  };

  const handleCityChange = (val: string | null) => {
    onChange({
      ...addressValue,
      cityId: val ? parseInt(val, 10) : undefined,
    });
  };

  const handleDistrictChange = (val: string | null) => {
    onChange({
      ...addressValue,
      districtId: val ? parseInt(val, 10) : undefined,
    });
  };

  const handleStreetChange = (val: string | null) => {
    onChange({
      ...addressValue,
      streetId: val ? parseInt(val, 10) : undefined,
    });
  };

  const handleDetailChange = (val: string) => {
    onChange({
      ...addressValue,
      detail: val,
    });
  };

  return (
    <Stack gap="sm">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block text-slate-700 text-sm">
            省{field.required && <span className="text-red-500 ml-1">*</span>}
          </label>
          <Select
            placeholder={provinceId ? "请选择省份" : "请先选择省份"}
            required={field.required}
            value={provinceId?.toString() || null}
            onChange={handleProvinceChange}
            data={[]}
            disabled={false}
            styles={{
              input: {
                borderRadius: '12px',
              },
            }}
          />
        </div>
        <div className="space-y-2">
          <label className="block text-slate-700 text-sm">
            市{field.required && <span className="text-red-500 ml-1">*</span>}
          </label>
          <Select
            placeholder={provinceId ? "请选择城市" : "请先选择省份"}
            required={field.required}
            value={cityId?.toString() || null}
            onChange={handleCityChange}
            data={[]}
            disabled={!provinceId}
            styles={{
              input: {
                borderRadius: '12px',
              },
            }}
          />
        </div>
        <div className="space-y-2">
          <label className="block text-slate-700 text-sm">
            区/县{field.required && <span className="text-red-500 ml-1">*</span>}
          </label>
          <Select
            placeholder={cityId ? "请选择区县" : "无可选"}
            required={field.required}
            value={districtId?.toString() || null}
            onChange={handleDistrictChange}
            data={[]}
            disabled={!cityId}
            styles={{
              input: {
                borderRadius: '12px',
              },
            }}
          />
        </div>
        <div className="space-y-2">
          <label className="block text-slate-700 text-sm">
            街道/镇{field.required && <span className="text-red-500 ml-1">*</span>}
          </label>
          <Select
            placeholder={districtId ? "请选择街道" : "无可选"}
            required={field.required}
            value={streetId?.toString() || null}
            onChange={handleStreetChange}
            data={[]}
            disabled={!districtId}
            styles={{
              input: {
                borderRadius: '12px',
              },
            }}
          />
        </div>
      </div>
      <div className="space-y-2">
        <label className="block text-slate-700 text-sm">
          详细地址{field.required && <span className="text-red-500 ml-1">*</span>}
        </label>
        <TextInput
          placeholder="请输入详细地址"
          required={field.required}
          value={detail}
          onChange={(e) => handleDetailChange(e.currentTarget.value)}
          styles={{
            input: {
              borderRadius: '12px',
            },
          }}
        />
      </div>
    </Stack>
  );
}

