/**
 * 货币汇率相关接口
 */

import request from '../services/request';
import type { ApiResponse, PageResponse } from './types/common';

/**
 * 货币汇率信息
 */
export interface CurrencyRate {
  id: number;
  currency: string; // 币种名称
  currencyCode: string; // 币种代码（后端返回驼峰命名）
  rate: number; // 汇率
  status: number; // 状态，1=启用，0=禁用
  createdAt?: string | null; // 创建时间
  updatedAt?: string | null; // 更新时间
}

/**
 * 获取货币汇率列表的请求参数
 */
export interface GetCurrencyRatesListParams {
  status?: number; // 状态筛选，1=启用，0=禁用
  currencyCode?: string; // 币种代码（模糊查询）
  page?: number; // 页码，从1开始
  pageSize?: number; // 每页条数
  enablePagination?: boolean; // 是否启用分页，默认true
}

/**
 * 创建或更新货币汇率的请求参数
 */
export interface SaveCurrencyRateParams {
  id?: number; // 可选：货币汇率ID（更新时必填）
  currency: string; // 必填：币种名称
  currencyCode: string; // 必填：币种代码
  rate: number; // 必填：汇率
  status?: number; // 可选：状态，1=启用，0=禁用，默认1
}

/**
 * 获取货币汇率列表
 */
export const getCurrencyRatesList = (
  params?: GetCurrencyRatesListParams
): Promise<ApiResponse<PageResponse<CurrencyRate> | CurrencyRate[]>> => {
  return request.get<PageResponse<CurrencyRate> | CurrencyRate[]>('/v1/admin/currency-rates/list', params);
};

/**
 * 根据ID获取货币汇率详情
 */
export const getCurrencyRateById = (
  id: number
): Promise<ApiResponse<CurrencyRate>> => {
  return request.get<CurrencyRate>(`/v1/admin/currency-rates/${id}`);
};

/**
 * 创建或更新货币汇率
 */
export const saveCurrencyRate = (
  params: SaveCurrencyRateParams
): Promise<ApiResponse<CurrencyRate>> => {
  return request.post<CurrencyRate>('/v1/admin/currency-rates/save', params);
};

/**
 * 删除货币汇率（软删除：设置为禁用状态）
 */
export const deleteCurrencyRate = (
  id: number
): Promise<ApiResponse<void>> => {
  return request.delete<void>(`/v1/admin/currency-rates/${id}`);
};

