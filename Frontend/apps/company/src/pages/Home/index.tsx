import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Center, Loader, Text, Alert, Stack } from '@mantine/core';
import { getStatusByRegistrationNumber, getApplicationByEnterpriseId } from '../../api/company';
import type { EnterpriseInfo } from '../../api/types/company';
import { EnterpriseOnboarding } from '../Application';
import { PendingReview } from '../PendingReview';
import { Rejected } from '../Rejected';
import { useAuth } from '../../auth/AuthContext';
import { getLocalApplicationStatus, isLocalCompanyToken, getCompanyToken } from '../../auth/companyAuth';

export function Home() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // 等待认证完成后再获取状态
    if (authLoading) {
      return;
    }

    // 如果未认证，不获取状态
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    const fetchStatus = async () => {
      try {
        setLoading(true);
        setError(null);

        // 只从 localStorage 获取企业信息（AuthContext 已经获取并保存）
        let enterpriseInfo: EnterpriseInfo | null = null;
        const cachedInfo = localStorage.getItem('company_enterpriseInfo');
        if (cachedInfo) {
          try {
            enterpriseInfo = JSON.parse(cachedInfo);
          } catch (e) {
            console.warn('解析本地企业信息失败:', e);
          }
        }

        const currentToken = getCompanyToken();
        if (isLocalCompanyToken(currentToken)) {
          setStatus(getLocalApplicationStatus() ?? 0);
          setLoading(false);
          return;
        }

        // 如果本地没有企业信息，说明认证流程可能还没完成，等待一下
        if (!enterpriseInfo) {
          // 等待一小段时间，让 AuthContext 完成企业信息获取
          await new Promise(resolve => setTimeout(resolve, 500));
          const retryInfo = localStorage.getItem('company_enterpriseInfo');
          if (retryInfo) {
            try {
              enterpriseInfo = JSON.parse(retryInfo);
            } catch (e) {
              console.warn('解析本地企业信息失败:', e);
            }
          }
        }

        // 获取企业ID
        const enterpriseId = enterpriseInfo?.id;
        
        if (!enterpriseId) {
          // 如果没有企业ID，显示入驻页面（状态为 -1）
          setStatus(-1);
          setLoading(false);
          return;
        }

        // 根据企业ID获取申请详情（从中获取状态）
        try {
          const applicationData = await getApplicationByEnterpriseId(enterpriseId);
          // 如果没有找到申请记录，返回 null，此时只展示基本信息（状态为 -1）
          if (!applicationData) {
            setStatus(-1);
            return;
          }
          const currentStatus = applicationData?.status ?? -1;
          setStatus(currentStatus);
        } catch (error: any) {
          console.error('获取申请状态失败:', error);
          // 如果获取失败，尝试通过统一社会信用代码查询状态
          const creditCode = enterpriseInfo?.code || enterpriseInfo?.creditCode;
          if (creditCode) {
            try {
              const statusResponse = await getStatusByRegistrationNumber(creditCode);
              const currentStatus = statusResponse?.status ?? -1;
              setStatus(currentStatus);
            } catch (statusError: any) {
              console.error('通过统一社会信用代码获取状态也失败:', statusError);
              // 如果获取状态失败，默认显示入驻页面
              setStatus(-1);
            }
          } else {
            // 如果获取状态失败，默认显示入驻页面
            setStatus(-1);
          }
        }
      } catch (err: any) {
        console.error('获取企业状态失败:', err);
        setError(err.message || '获取企业状态失败，请稍后重试');
        // 出错时默认显示入驻页面
        setStatus(-1);
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();
  }, [authLoading, isAuthenticated]);

  // 审核通过时自动跳转到课程管理
  useEffect(() => {
    if (status === 1 && !loading) {
      navigate('/course-management', { replace: true });
    }
  }, [status, loading, navigate]);

  // 加载中
  if (loading) {
    return (
      <Center style={{ height: '100vh' }}>
        <Stack align="center" gap="md">
          <Loader size="lg" />
          <Text c="dimmed">正在加载...</Text>
        </Stack>
      </Center>
    );
  }

  // 错误提示
  if (error && status === null) {
    return (
      <Center style={{ height: '100vh' }}>
        <Alert color="red" title="错误" style={{ maxWidth: 500 }}>
          {error}
        </Alert>
      </Center>
    );
  }

  // 根据状态显示不同页面
  switch (status) {
    case -1:
      // 未申请或未提交状态，显示入驻页面，需要加载数据回显
      return <EnterpriseOnboarding shouldLoadData={true} />;
    
    case 0:
      // 待审核
      return <PendingReview />;
    
    case 1:
      // 已通过，自动跳转到课程管理（在 useEffect 中处理）
      // 显示加载状态，避免闪烁
      return (
        <Center style={{ height: '100vh' }}>
          <Stack align="center" gap="md">
            <Loader size="lg" />
            <Text c="dimmed">正在跳转到课程管理...</Text>
          </Stack>
        </Center>
      );
    
    case 2:
      // 未通过
      // 如果设置了加载数据标志，显示申请页面并回显数据
      if (sessionStorage.getItem('company_load_application_data') === 'true') {
        return <EnterpriseOnboarding shouldLoadData={true} />;
      }
      return <Rejected />;
    
    default:
      // 默认显示入驻页面
      return <EnterpriseOnboarding shouldLoadData={false} />;
  }
}

