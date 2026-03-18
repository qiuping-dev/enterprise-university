import { useState, useEffect, useRef } from 'react';
import { TextInput, Select, Stack } from '@mantine/core';
import type { FormField } from '../../api/registration';
import { getRegionsWithCache, type Region } from '../../api/regionCache';
import { useCurrentLocale } from '../../hooks/useCurrentLocale';

interface AddressFieldProps {
  field: FormField;
  value: any;
  onChange: (value: any) => void;
  countryId?: number; // 国籍ID，用于加载对应国家的省份列表
}

export function AddressField({ field, value, onChange, countryId }: AddressFieldProps) {
  const locale = useCurrentLocale();
  const addressValue = value || {};
  const provinceId = addressValue.provinceId;
  const cityId = addressValue.cityId;
  const districtId = addressValue.districtId;
  const streetId = addressValue.streetId;
  const detail = addressValue.detail || '';

  // 地区列表状态
  const [provinces, setProvinces] = useState<Region[]>([]);
  const [cities, setCities] = useState<Region[]>([]);
  const [districts, setDistricts] = useState<Region[]>([]);
  const [streets, setStreets] = useState<Region[]>([]);

  // 加载状态
  const [loadingProvinces, setLoadingProvinces] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const [loadingDistricts, setLoadingDistricts] = useState(false);
  const [loadingStreets, setLoadingStreets] = useState(false);

  // 记录上一次的 countryId，用于判断是否真的变化了
  const prevCountryIdRef = useRef<number | undefined>(countryId);

  // 根据国籍加载省份列表
  // 如果没有选择国籍，默认使用中国（743299）
  // 只有选择中国时才加载省份列表
  useEffect(() => {
    // 确定使用的国家ID：如果有传入的countryId则使用，否则默认使用中国（743299）
    const targetCountryId = countryId || 743299;
    
    // 如果不是中国，不加载省份列表，清空已选择的地址信息
    if (targetCountryId !== 743299) {
      setProvinces([]);
      setCities([]);
      setDistricts([]);
      setStreets([]);
      // 清空已选择的地址信息（保留详细地址）
      const currentAddress = value || {};
      onChange({
        ...currentAddress,
        provinceId: undefined,
        cityId: undefined,
        districtId: undefined,
        streetId: undefined,
      });
      prevCountryIdRef.current = countryId;
      return;
    }

    const loadProvinces = async () => {
      const prevTargetCountryId = prevCountryIdRef.current !== undefined 
        ? (prevCountryIdRef.current || 743299)
        : undefined;
      
      try {
        setLoadingProvinces(true);
        // 根据国家ID加载省份列表（pid=国家ID），使用缓存
        const regions = await getRegionsWithCache(targetCountryId, undefined, locale);
        setProvinces(regions);
        
        // 如果国家ID真的变化了（不是第一次初始化），清空已选择的地址信息（保留详细地址）
        if (prevTargetCountryId !== undefined && targetCountryId !== prevTargetCountryId) {
          const currentAddress = value || {};
          onChange({
            ...currentAddress,
            provinceId: undefined,
            cityId: undefined,
            districtId: undefined,
            streetId: undefined,
          });
        }
        
        // 更新记录的 countryId
        prevCountryIdRef.current = countryId;
      } catch (error) {
        setProvinces([]);
      } finally {
        setLoadingProvinces(false);
      }
    };

    loadProvinces();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countryId, locale]);

  // 当选择省份时，加载城市列表
  useEffect(() => {
    if (!provinceId) {
      setCities([]);
      setDistricts([]);
      setStreets([]);
      return;
    }

    const loadCities = async () => {
      try {
        setLoadingCities(true);
        // 使用缓存加载城市列表
        const regions = await getRegionsWithCache(provinceId, undefined, locale);
        setCities(regions);
        // 清空下级选择
        setDistricts([]);
        setStreets([]);
      } catch (error) {
        setCities([]);
      } finally {
        setLoadingCities(false);
      }
    };

    loadCities();
  }, [provinceId, locale]);

  // 当选择城市时，加载区县列表
  useEffect(() => {
    if (!cityId) {
      setDistricts([]);
      setStreets([]);
      return;
    }

    const loadDistricts = async () => {
      try {
        setLoadingDistricts(true);
        // 使用缓存加载区县列表
        const regions = await getRegionsWithCache(cityId, undefined, locale);
        setDistricts(regions);
        // 清空下级选择
        setStreets([]);
      } catch (error) {
        setDistricts([]);
      } finally {
        setLoadingDistricts(false);
      }
    };

    loadDistricts();
  }, [cityId, locale]);

  // 当选择区县时，加载街道列表
  useEffect(() => {
    if (!districtId) {
      setStreets([]);
      return;
    }

    const loadStreets = async () => {
      try {
        setLoadingStreets(true);
        // 使用缓存加载街道列表
        const regions = await getRegionsWithCache(districtId, undefined, locale);
        setStreets(regions);
      } catch (error) {
        setStreets([]);
      } finally {
        setLoadingStreets(false);
      }
    };

    loadStreets();
  }, [districtId, locale]);

  // 处理省份变化
  const handleProvinceChange = (val: string | null) => {
    const newProvinceId = val ? parseInt(val, 10) : undefined;
    onChange({
      ...addressValue,
      provinceId: newProvinceId,
      cityId: undefined,
      districtId: undefined,
      streetId: undefined,
    });
  };

  // 处理城市变化
  const handleCityChange = (val: string | null) => {
    const newCityId = val ? parseInt(val, 10) : undefined;
    onChange({
      ...addressValue,
      cityId: newCityId,
      districtId: undefined,
      streetId: undefined,
    });
  };

  // 处理区县变化
  const handleDistrictChange = (val: string | null) => {
    const newDistrictId = val ? parseInt(val, 10) : undefined;
    onChange({
      ...addressValue,
      districtId: newDistrictId,
      streetId: undefined,
    });
  };

  // 处理街道变化
  const handleStreetChange = (val: string | null) => {
    onChange({
      ...addressValue,
      streetId: val ? parseInt(val, 10) : undefined,
    });
  };

  // 处理详细地址变化
  const handleDetailChange = (val: string) => {
    onChange({
      ...addressValue,
      detail: val,
    });
  };

  // 转换地区列表为 Select 组件需要的格式
  const formatRegionOptions = (regions: Region[]) => {
    return regions.map(region => ({
      value: region.id.toString(),
      label: region.name,
    }));
  };

  // 判断是否为中国的ID（743299）
  // 如果没有选择国籍（countryId 为 undefined），默认显示中国地址选择
  const isChina = countryId === undefined || countryId === 743299;

  return (
    <Stack gap="sm">
      {/* 只有选择中国时才显示省市区街道选择 */}
      {isChina && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-slate-700 text-sm">
              省{field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <Select
              placeholder="请选择省份"
              required={field.required}
              value={provinceId?.toString() || null}
              onChange={handleProvinceChange}
              data={formatRegionOptions(provinces)}
              disabled={loadingProvinces}
              searchable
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
              placeholder={provinceId ? (loadingCities ? "加载中..." : "请选择城市") : "请先选择省份"}
              required={field.required}
              value={cityId?.toString() || null}
              onChange={handleCityChange}
              data={formatRegionOptions(cities)}
              disabled={!provinceId || loadingCities}
              searchable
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
              placeholder={cityId ? (loadingDistricts ? "加载中..." : "请选择区县") : "请先选择城市"}
              required={field.required}
              value={districtId?.toString() || null}
              onChange={handleDistrictChange}
              data={formatRegionOptions(districts)}
              disabled={!cityId || loadingDistricts}
              searchable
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
              placeholder={districtId ? (loadingStreets ? "加载中..." : "请选择街道") : "请先选择区县"}
              required={field.required}
              value={streetId?.toString() || null}
              onChange={handleStreetChange}
              data={formatRegionOptions(streets)}
              disabled={!districtId || loadingStreets}
              searchable
              styles={{
                input: {
                  borderRadius: '12px',
                },
              }}
            />
          </div>
        </div>
      )}
      {/* 详细地址始终显示 */}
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


