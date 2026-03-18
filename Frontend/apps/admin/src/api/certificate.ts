/**
 * 证书管理相关接口
 */

import request from '../services/request';
import type { ApiResponse } from './types';

export interface CertificateDTO {
  id: number;
  examId: number;
  examName: string;
  certificateNumber: string;
  issuedAt: string;
  certificateUrl: string | null;
  holderName: string;
  holderGender: number;
  courseName: string;
  universityName: string;
  principalName: string | null;
  score: number;
  verifyCode: string;
  pdfGenerationStatus: number;
}

/**
 * 查询证书列表
 */
export const getCertificates = (
  enterpriseId: number
): Promise<ApiResponse<CertificateDTO[]>> => {
  return request.get('/admin/certificates', { params: { enterpriseId } });
};

/**
 * 查询证书详情
 */
export const getCertificateDetail = (
  id: number
): Promise<ApiResponse<CertificateDTO>> => {
  return request.get(`/admin/certificates/${id}`);
};

/**
 * 重新生成证书PDF
 */
export const regenerateCertificatePdf = (
  id: number
): Promise<ApiResponse<string>> => {
  return request.post(`/admin/certificates/${id}/regenerate-pdf`);
};

/**
 * 更新签章信息
 */
export const updateSeal = (
  enterpriseAppId: number,
  sealInfo: {
    principalName?: string;
    principalSignatureUrl?: string;
    sealImageUrl?: string;
  }
): Promise<ApiResponse<string>> => {
  return request.put(
    `/admin/certificates/enterprise-applications/${enterpriseAppId}/seal`,
    sealInfo
  );
};
