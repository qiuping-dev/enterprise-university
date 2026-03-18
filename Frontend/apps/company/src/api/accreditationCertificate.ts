import request from '../services/request';

/** 认证证书数据结构 */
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
export const getAccreditationCertificate = async (
  applicationId: number
): Promise<AccreditationCertificateDTO> => {
  const response = await request.get<AccreditationCertificateDTO>(
    `/accreditation-certificates/by-application/${applicationId}`
  );
  return response.data;
};

/** 重新生成PDF */
export const regenerateAccreditationPdf = async (id: number): Promise<void> => {
  await request.post(`/accreditation-certificates/${id}/regenerate-pdf`);
};
