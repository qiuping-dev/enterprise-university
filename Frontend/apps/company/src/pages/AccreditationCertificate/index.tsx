import { useState, useEffect, useCallback } from 'react';
import html2canvas from 'html2canvas-pro';
import { jsPDF } from 'jspdf';
import {
  Center,
  Loader,
  Text,
  Stack,
  Paper,
  Title,
  Group,
  Button,
  Badge,
  Alert,
} from '@mantine/core';
import { DownloadSimple, ArrowCounterClockwise, Certificate } from '@phosphor-icons/react';
import { getApplicationByEnterpriseId } from '../../api/company';
import {
  getAccreditationCertificate,
  regenerateAccreditationPdf,
  type AccreditationCertificateDTO,
} from '../../api/accreditationCertificate';
import AccreditationCertificateView from '../../components/AccreditationCertificateView';

export default function AccreditationCertificatePage() {
  const [loading, setLoading] = useState(true);
  const [cert, setCert] = useState<AccreditationCertificateDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [regenerating, setRegenerating] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    fetchCertificate();
  }, []);

  const fetchCertificate = async () => {
    try {
      setLoading(true);
      setError(null);

      const cachedInfo = localStorage.getItem('company_enterpriseInfo');
      if (!cachedInfo) {
        setError('未找到企业信息，请重新登录');
        return;
      }
      const enterpriseInfo = JSON.parse(cachedInfo);
      const enterpriseId = enterpriseInfo?.id;
      if (!enterpriseId) {
        setError('未找到企业ID');
        return;
      }

      const application = await getApplicationByEnterpriseId(enterpriseId);
      if (!application?.id) {
        setError('未找到入驻申请记录');
        return;
      }
      if (application.status !== 1) {
        setError('入驻申请尚未通过审核');
        return;
      }

      const certData = await getAccreditationCertificate(application.id);
      setCert(certData);
    } catch (err: any) {
      if (err?.response?.status === 404) {
        setError('暂无认证证书');
      } else {
        setError(err?.message || '获取认证证书失败');
      }
    } finally {
      setLoading(false);
    }
  };

  /** 将前端渲染的证书预览截图 → PDF 直接下载 */
  const handleDownloadPdf = useCallback(async () => {
    const el = document.getElementById('accreditation-certificate-view');
    if (!el || !cert) return;
    try {
      setDownloading(true);
      const canvas = await html2canvas(el, {
        scale: 3,
        useCORS: true,
        backgroundColor: '#fff',
      });
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pdfW = 210;
      const pdfH = 297;
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pdfW, pdfH);
      pdf.save(cert.certificateNumber + '.pdf');
    } catch (e) {
      console.error('PDF下载失败:', e);
    } finally {
      setDownloading(false);
    }
  }, [cert]);

  const handleRegenerate = async () => {
    if (!cert) return;
    try {
      setRegenerating(true);
      await regenerateAccreditationPdf(cert.id);
      await new Promise((resolve) => setTimeout(resolve, 2000));
      await fetchCertificate();
    } catch (err: any) {
      setError(err?.message || '重新生成失败');
    } finally {
      setRegenerating(false);
    }
  };

  if (loading) {
    return (
      <Center style={{ height: '60vh' }}>
        <Stack align="center" gap="md">
          <Loader size="lg" />
          <Text c="dimmed">加载认证证书...</Text>
        </Stack>
      </Center>
    );
  }

  if (error) {
    return (
      <Center style={{ height: '60vh' }}>
        <Alert color="gray" title="提示" style={{ maxWidth: 400 }}>
          {error}
        </Alert>
      </Center>
    );
  }

  if (!cert) return null;

  const pdfStatus = cert.pdfGenerationStatus;

  return (
    <Stack
      gap="md"
      p="md"
      style={{
        height: 'calc(100vh - 90px)',
        maxWidth: 700,
        margin: '0 auto',
        overflow: 'hidden',
      }}
    >
      {/* 标题栏 */}
      <Group justify="space-between" style={{ flexShrink: 0 }}>
        <Group gap="sm">
          <Certificate size={24} weight="bold" />
          <Title order={3}>认证证书</Title>
        </Group>
        <Badge
          color={pdfStatus === 2 ? 'green' : pdfStatus === 3 ? 'red' : 'yellow'}
          variant="light"
          size="lg"
        >
          {pdfStatus === 0
            ? '待生成'
            : pdfStatus === 1
              ? '生成中'
              : pdfStatus === 2
                ? '已生成'
                : '生成失败'}
        </Badge>
      </Group>

      {/* 证书预览 - 填满剩余空间，以高度为约束等比缩放 */}
      <Paper
        shadow="sm"
        radius="md"
        p="md"
        withBorder
        style={{
          flex: 1,
          minHeight: 0,
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <AccreditationCertificateView certificate={cert} />
      </Paper>

      {/* 操作按钮 */}
      <Group justify="center" gap="md" style={{ flexShrink: 0 }}>
        {/* 下载按钮：截图当前预览 → 生成 PDF → 直接触发浏览器下载 */}
        <Button
          onClick={handleDownloadPdf}
          loading={downloading}
          leftSection={<DownloadSimple size={18} />}
          size="md"
        >
          下载证书 PDF
        </Button>

        {/* 生成失败时显示重新生成 */}
        {pdfStatus === 3 && (
          <Button
            onClick={handleRegenerate}
            loading={regenerating}
            leftSection={<ArrowCounterClockwise size={18} />}
            color="orange"
            size="md"
            variant="light"
          >
            重新生成
          </Button>
        )}
      </Group>
    </Stack>
  );
}
