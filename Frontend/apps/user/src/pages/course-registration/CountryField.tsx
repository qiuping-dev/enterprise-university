import { useState, useEffect } from 'react';
import { Select } from '@mantine/core';
import type { FormField } from '../../api/registration';
import { getRegionsWithCache, type Region } from '../../api/regionCache';

interface CountryFieldProps {
  field: FormField;
  value: any;
  onChange: (value: any) => void;
}

// 全局国家列表缓存（模块级别，所有组件实例共享）
let globalCountriesCache: Region[] | null = null;
let globalCountriesLoading = false;
let globalCountriesPromise: Promise<Region[]> | null = null;

export function CountryField({ field, value, onChange }: CountryFieldProps) {
  const countryId = value;
  const [countries, setCountries] = useState<Region[]>(globalCountriesCache || []);
  const [loading, setLoading] = useState(globalCountriesLoading);

  // 加载国家列表（pid=0 表示顶级，即国家）
  useEffect(() => {
    // 如果已经有缓存数据，直接使用
    if (globalCountriesCache) {
      setCountries(globalCountriesCache);
      setLoading(false);
      return;
    }

    // 如果正在加载，等待加载完成
    if (globalCountriesLoading && globalCountriesPromise) {
      setLoading(true);
      globalCountriesPromise.then((regions) => {
        setCountries(regions);
        setLoading(false);
      }).catch(() => {
        setCountries([]);
        setLoading(false);
      });
      return;
    }

    // 开始加载
    const loadCountries = async () => {
      try {
        setLoading(true);
        globalCountriesLoading = true;

        // 使用缓存函数加载（内部已有缓存机制）
        globalCountriesPromise = getRegionsWithCache(0);
        const regions = await globalCountriesPromise;
        
        // 更新全局缓存和组件状态
        globalCountriesCache = regions;
        setCountries(regions);
      } catch (error) {
        setCountries([]);
      } finally {
        setLoading(false);
        globalCountriesLoading = false;
        globalCountriesPromise = null;
      }
    };

    loadCountries();
  }, []);

  // 转换国家列表为 Select 组件需要的格式
  const formatCountryOptions = (regions: Region[]) => {
    return regions.map(region => ({
      value: region.id.toString(),
      label: region.name,
    }));
  };

  return (
    <Select
      placeholder={field.placeholder || '请选择国籍'}
      required={field.required}
      value={countryId?.toString() || null}
      onChange={(val) => onChange(val ? parseInt(val, 10) : undefined)}
      data={formatCountryOptions(countries)}
      disabled={loading}
      searchable
      styles={{
        input: {
          borderRadius: '12px',
        },
      }}
    />
  );
}
