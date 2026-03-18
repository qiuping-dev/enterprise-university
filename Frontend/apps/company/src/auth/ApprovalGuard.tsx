import React, { useContext, useEffect, useState } from 'react';
import { Center, Loader, Text, Alert, Stack } from '@mantine/core';
import { getApplicationByEnterpriseId } from '../api/company';
import { AuthContext } from './AuthContext';
import { getCompanyToken, getLocalApplicationStatus, isLocalCompanyToken } from './companyAuth';

interface ApprovalGuardProps {
  children: React.ReactNode;
}

/**
 * 审核守卫组件
 * 只有审核通过（status === 1）的用户才能访问被保护的内容
 * 
 * 修复说明：直接从 /enterprise-applications 接口返回的申请记录中获取 status，
 * 而不是依赖 localStorage 中 AiPlus 企业信息的 creditCode 进行间接查询
 */
const ApprovalGuard: React.FC<ApprovalGuardProps> = ({ children }) => {
  const authContext = useContext(AuthContext);
  const isAuthenticated = authContext?.isAuthenticated ?? false;
  const authLoading = authContext?.loading ?? true;
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // 等待认证完成后再检查审核状态
    if (authLoading) {
      return;
    }

    // 如果未认证，不检查审核状态
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    const checkApprovalStatus = async () => {
      try {
        setLoading(true);
        setError(null);

        // 从 localStorage 获取企业信息
        let enterpriseInfo: any = null;
        const cachedInfo = localStorage.getItem('company_enterpriseInfo');
        if (cachedInfo) {
          try {
            enterpriseInfo = JSON.parse(cachedInfo);
          } catch (e) {
            // 解析本地企业信息失败，静默处理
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
          await new Promise(resolve => setTimeout(resolve, 500));
          const retryInfo = localStorage.getItem('company_enterpriseInfo');
          if (retryInfo) {
            try {
              enterpriseInfo = JSON.parse(retryInfo);
            } catch (e) {
              // 解析本地企业信息失败，静默处理
            }
          }
        }

        // 获取企业ID（优先使用 id，其次使用 uuid）
        const enterpriseId = enterpriseInfo?.id || enterpriseInfo?.uuid;
        
        if (!enterpriseId) {
          // 如果没有企业ID，说明未登录企业账号
          setStatus(-1);
          setLoading(false);
          return;
        }

        // 直接调用接口获取申请记录，从返回的数据中读取 status
        try {
          const application = await getApplicationByEnterpriseId(Number(enterpriseId));
          if (application && application.status !== undefined) {
            // 直接使用接口返回的申请记录中的 status
            setStatus(application.status);
          } else {
            // 没有找到申请记录，说明未申请
            setStatus(-1);
          }
        } catch (error: any) {
          setError(error.message || '获取审核状态失败，请稍后重试');
          setStatus(-1);
        }
      } catch (err: any) {
        setError(err.message || '检查审核状态失败，请稍后重试');
        setStatus(-1);
      } finally {
        setLoading(false);
      }
    };

    checkApprovalStatus();
  }, [authLoading, isAuthenticated]);

  // 加载中（包括认证加载和审核状态检查）
  if (authLoading || loading) {
    return (
      <Center style={{ height: '100vh' }}>
        <Stack align="center" gap="md">
          <Loader size="lg" />
          <Text c="dimmed">
            {authLoading ? '正在验证登录状态...' : '正在检查审核状态...'}
          </Text>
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

  // 只有审核通过（status === 1）才能访问
  if (status !== 1) {
    return (
      <Center style={{ height: '100vh' }}>
        <Alert color="orange" title="访问受限" style={{ maxWidth: 500 }}>
          <Stack gap="xs">
            <Text>
              {status === -1 && '您尚未提交企业入驻申请，请先完成申请。'}
              {status === 0 && '您的企业入驻申请正在审核中，审核通过后即可访问此页面。'}
              {status === 2 && '您的企业入驻申请未通过审核，请联系管理员。'}
              {status === null && '无法获取审核状态，请稍后重试。'}
            </Text>
            <Text size="sm" c="dimmed">
              如需帮助，请联系系统管理员。
            </Text>
          </Stack>
        </Alert>
      </Center>
    );
  }

  // 审核通过，显示内容
  return <>{children}</>;
};

export default ApprovalGuard;

