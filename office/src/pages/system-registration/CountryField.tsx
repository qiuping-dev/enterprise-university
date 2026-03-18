import { useState, useEffect } from 'react';
import { Select } from '@mantine/core';
import type { FormField } from '../../api/registration';
import { getRegionsWithCache, type Region } from '../../api/regionCache';
import { useCurrentLocale } from '../../hooks/useCurrentLocale';

interface CountryFieldProps {
  field: FormField;
  value: any;
  onChange: (value: any) => void;
}

// 全局国家列表缓存（按 locale 隔离，所有组件实例共享）
const globalCountriesCache = new Map<string, Region[]>();
const globalCountriesPromise = new Map<string, Promise<Region[]>>();

export function CountryField({ field, value, onChange }: CountryFieldProps) {
  const locale = useCurrentLocale();
  const countryId = value;
  const [countries, setCountries] = useState<Region[]>(globalCountriesCache.get(locale) || []);
  const [loading, setLoading] = useState(false);

  // 加载国家列表（pid=0 表示顶级，即国家）
  useEffect(() => {
    const cachedCountries = globalCountriesCache.get(locale);
    // 如果已经有缓存数据，直接使用
    if (cachedCountries) {
      setCountries(cachedCountries);
      setLoading(false);
      return;
    }

    // 如果正在加载，等待加载完成
    const pendingPromise = globalCountriesPromise.get(locale);
    if (pendingPromise) {
      setLoading(true);
      pendingPromise.then((regions) => {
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
        const requestPromise = getRegionsWithCache(0, undefined, locale);
        globalCountriesPromise.set(locale, requestPromise);
        const regions = await requestPromise;
        
        // 更新全局缓存和组件状态
        globalCountriesCache.set(locale, regions);
        setCountries(regions);
      } catch (error) {
        setCountries([]);
      } finally {
        setLoading(false);
        globalCountriesPromise.delete(locale);
      }
    };

    loadCountries();
  }, [locale]);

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


