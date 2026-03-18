import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card } from '@mantine/core';
import { ArrowLeft } from '@phosphor-icons/react';
import { type RegistrationRecordResponse, type PayInfo } from '../../../api/registration';

interface PaymentPageProps {
  record: RegistrationRecordResponse;
  universityId?: string;
  onCheckPayment: () => void;
  checkingPayment: boolean;
}

export function PaymentPage({
  record,
  universityId,
  onCheckPayment,
  checkingPayment,
}: PaymentPageProps) {
  const navigate = useNavigate();
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [qrCodeError, setQrCodeError] = useState<string | null>(null);
  
  // 获取支付信息（兼容 payInfo 对象和扁平化字段）
  const payInfo: PayInfo | null = record.payInfo || (record.qrcode && record.paymentOrderId && record.outTradeNo !== undefined ? {
    paymentOrderId: record.paymentOrderId,
    outTradeNo: record.outTradeNo || '',
    qrcode: record.qrcode,
    msgId: record.msgId,
    paymentStatus: record.paymentStatus ?? 0,
  } : null);
  
  const qrcode = payInfo?.qrcode || record.qrcode || '';
  const feeAmount = record.feeAmount || 0;

  useEffect(() => {
    if (!qrcode) return;

    // 如果是base64图片，直接使用
    if (qrcode.startsWith('data:image')) {
      setQrCodeUrl(qrcode);
      return;
    }

    // 如果是URL（工商银行二维码URL或其他），使用二维码生成服务
    if (qrcode.startsWith('http')) {
      // 工商银行二维码URL格式：https://qr.95516.com/...
      // 使用可靠的二维码生成服务
      // 注意：工商银行的二维码URL需要完整保留，不能截断
      const encodedUrl = encodeURIComponent(qrcode);
      // 使用H级别纠错（最高级别），margin=2增加边距，提高扫描成功率
      // size=300x300 确保二维码清晰度
      setQrCodeUrl(`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodedUrl}&margin=2&ecc=H&format=png`);
    } else {
      // 其他格式，直接作为图片URL使用
      setQrCodeUrl(qrcode);
    }
  }, [qrcode]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* 返回按钮 */}
        <div className="mb-6">
          <Button
            variant="subtle"
            onClick={() => {
              if (universityId) {
                navigate(`/courses/${universityId}`);
              } else {
                navigate('/courses');
              }
            }}
            leftSection={<ArrowLeft className="w-4 h-4" />}
          >
            返回课程列表
          </Button>
        </div>

        {/* 支付提示卡片 */}
        <Card padding="lg" radius="md" withBorder className="mb-6">
          <div className="text-center mb-4">
            <h2 className="text-xl font-semibold mb-2">请完成支付</h2>
            <p className="text-gray-600">您的报名信息已提交，请完成支付后等待审核</p>
          </div>

          {/* 支付金额 */}
          <div className="mb-6">
            <div className="p-3.5 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/60 rounded-xl shadow-sm">
              <div className="flex items-center justify-center gap-2.5">
                <span className="text-blue-700 font-medium text-sm">支付金额：</span>
                <span className="text-blue-600 text-xl font-bold">
                  ¥{feeAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>

          {/* 二维码展示 */}
          <div className="flex justify-center mb-4">
            <div className="border-2 border-gray-200 rounded-lg p-4 bg-white inline-block">
              {qrCodeUrl ? (
                <img
                  src={qrCodeUrl}
                  alt="支付二维码"
                  className="w-[300px] h-[300px]"
                  style={{ display: 'block' }}
                  onError={(e) => {
                    const img = e.target as HTMLImageElement;
                    
                    // 备用方案1：使用Google Charts API
                    if (qrcode.startsWith('http') && !img.src.includes('chart.googleapis.com')) {
                      img.src = `https://chart.googleapis.com/chart?cht=qr&chs=300x300&chl=${encodeURIComponent(qrcode)}&choe=UTF-8`;
                      img.onerror = () => {
                        // 备用方案2：显示链接
                        img.style.display = 'none';
                        setQrCodeError('二维码生成失败，请使用下方链接完成支付');
                      };
                    } else {
                      // 如果备用方案也失败，显示错误
                      img.style.display = 'none';
                      setQrCodeError('二维码加载失败');
                    }
                  }}
                />
              ) : (
                <div className="w-[300px] h-[300px] flex items-center justify-center text-gray-400">
                  加载中...
                </div>
              )}
              {qrCodeError && (
                <div className="text-center p-4 max-w-[300px] mt-2">
                  <p className="text-sm text-gray-600 mb-2">{qrCodeError}</p>
                  {qrcode.startsWith('http') && (
                    <a
                      href={qrcode}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 underline break-all text-xs hover:text-blue-800"
                    >
                      {qrcode}
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="text-center">
            <p className="text-sm text-gray-600 mb-4">请使用手机扫描二维码完成支付</p>
            {record.createdAt && (
              <p className="text-xs text-gray-500 mb-4">
                提交时间：{new Date(record.createdAt).toLocaleString('zh-CN')}
              </p>
            )}
            <div className="flex justify-center gap-2 mt-4">
              <Button
                variant="subtle"
                onClick={() => {
                  if (universityId) {
                    navigate(`/courses/${universityId}`);
                  } else {
                    navigate('/courses');
                  }
                }}
              >
                稍后支付
              </Button>
              <Button onClick={onCheckPayment} loading={checkingPayment}>
                我已支付
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

