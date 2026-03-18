import request from '../services/request';
import type { ApiResponse } from './types';

export interface AccreditationCertificateDTO {
  id: number;
  enterpriseApplicationId: number;
  enterpriseId: number | null;
  certificateNumber: string;
  universityName: string;
  certificateUrl: string | null;
  pdfGenerationStatus: number; // 0=待生成, 1=生成中, 2=成功, 3=失败
  verifyCode: string;
  issuedAt: string;
  expiresAt: string | null;
}

/** 根据企业申请ID查询认证证书 */
export const getAccreditationCertByAppId = (
  applicationId: number
): Promise<ApiResponse<AccreditationCertificateDTO>> => {
  return request.get(`/accreditation-certificates/by-application/${applicationId}`);
};

/** 重新生成PDF */
export const regenerateAccreditationPdf = (
  id: number
): Promise<ApiResponse<string>> => {
  return request.post(`/accreditation-certificates/${id}/regenerate-pdf`);
};
