import request from '../services/request';

// 证书类型定义
export interface CertificateDTO {
  id: number;
  examId: number;
  examName: string;
  certificateNumber: string;
  issuedAt: string;
  certificateUrl: string | null;
  holderName: string;
  holderGender: number;  // 0=未知, 1=男, 2=女
  courseName: string;
  universityName: string;
  principalName: string | null;
  score: number;
  verifyCode: string;
  pdfGenerationStatus: number;  // 0=待生成, 1=生成中, 2=成功, 3=失败
}

export interface CertificateVerifyResult {
  valid: boolean;
  certificateNumber: string;
  holderName: string;
  courseName: string;
  universityName: string;
  issuedAt: string;
  status: string;
}

// 获取当前用户的证书列表
export const getMyCertificates = async (): Promise<CertificateDTO[]> => {
  const response = await request.get<CertificateDTO[]>('/certificates');
  return response.data;
};

// 获取证书详情
export const getCertificateDetail = async (id: number): Promise<CertificateDTO> => {
  const response = await request.get<CertificateDTO>(`/certificates/${id}`);
  return response.data;
};

// 重新生成证书PDF
export const regenerateCertificatePdf = async (id: number): Promise<void> => {
  await request.post(`/certificates/${id}/regenerate-pdf`);
};

// 公开验证证书真伪
export const verifyCertificate = async (verifyCode: string): Promise<CertificateVerifyResult> => {
  const response = await request.get<CertificateVerifyResult>(`/certificates/verify/${verifyCode}`);
  return response.data;
};
