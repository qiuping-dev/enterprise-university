import { useState, useEffect, useCallback } from 'react';
import html2canvas from 'html2canvas-pro';
import { jsPDF } from 'jspdf';
import {
  Medal,
  CheckCircle,
  Trophy,
  Clock,
  CaretLeft,
  CaretRight,
  Download,
} from '@phosphor-icons/react';
import {
  Card,
  Text,
  Button,
  Grid,
  Group,
  Stack,
  Tabs,
  Loader,
  Center,
} from '@mantine/core';
import { getMyCertificates, type CertificateDTO } from '../../../api/certificate';
import CertificateView from './CertificateView';

const Assessment = () => {
  const [selectedTab, setSelectedTab] = useState<string | null>('exams');
  const [certificates, setCertificates] = useState<CertificateDTO[]>([]);
  const [loading, setLoading] = useState(false);
  /** 当前查看的证书索引 */
  const [currentCertIndex, setCurrentCertIndex] = useState(0);

  const exams = [
    { id: 1, title: '机器学习基础 - 期中测验', duration: 60, questions: 30, status: 'available', deadline: '2024-02-15' },
    { id: 2, title: '深度学习 - 单元测试', duration: 45, questions: 20, status: 'available', deadline: '2024-02-20' },
    { id: 3, title: 'Python数据分析 - 期末考试', duration: 120, questions: 50, status: 'completed', score: 92 },
    { id: 4, title: '计算机视觉 - 项目评估', duration: 180, questions: 5, status: 'in-progress', deadline: '2024-02-25' },
  ];

  useEffect(() => {
    if (selectedTab === 'certificates') {
      fetchCertificates();
    }
  }, [selectedTab]);

  const fetchCertificates = async () => {
    setLoading(true);
    try {
      const data = await getMyCertificates();
      setCertificates(data);
      setCurrentCertIndex(0);
    } catch (error) {
      console.error('获取证书列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const currentCert = certificates[currentCertIndex] ?? null;

  /** 将前端渲染的证书截图 → PDF 下载 */
  const handleDownloadPdf = useCallback(async (certNumber: string) => {
    const el = document.getElementById('certificate-view');
    if (!el) return;
    try {
      const canvas = await html2canvas(el, {
        scale: 3,             // 高清 3x
        useCORS: true,
        backgroundColor: '#fff',
      });
      // A4 竖版 PDF (mm)
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pdfW = 210;
      const pdfH = 297;
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pdfW, pdfH);
      pdf.save(certNumber + '.pdf');
    } catch (e) {
      console.error('PDF下载失败:', e);
    }
  }, []);

  return (
    <Stack gap="md">
      {/* 统计卡片 */}
      <Grid>
        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <div style={{ marginBottom: '8px' }}><Medal size={20} weight="duotone" /></div>
            <Text size="sm" c="dimmed" mb={4}>获得证书</Text>
            <Text size="xl" fw={600}>{certificates.length}</Text>
          </Card>
        </Grid.Col>
        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <div style={{ marginBottom: '8px' }}><CheckCircle size={20} weight="duotone" /></div>
            <Text size="sm" c="dimmed" mb={4}>通过考试</Text>
            <Text size="xl" fw={600}>{certificates.length}</Text>
          </Card>
        </Grid.Col>
        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <div style={{ marginBottom: '8px' }}><Trophy size={20} weight="duotone" /></div>
            <Text size="sm" c="dimmed" mb={4}>平均分数</Text>
            <Text size="xl" fw={600}>
              {certificates.length > 0
                ? (certificates.reduce((sum, c) => sum + (c.score || 0), 0) / certificates.length).toFixed(0)
                : '--'}
            </Text>
          </Card>
        </Grid.Col>
        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <div style={{ marginBottom: '8px' }}><Clock size={20} weight="duotone" /></div>
            <Text size="sm" c="dimmed" mb={4}>待完成</Text>
            <Text size="xl" fw={600}>
              {exams.filter(e => e.status === 'available' || e.status === 'in-progress').length}
            </Text>
          </Card>
        </Grid.Col>
      </Grid>

      {/* Tab 内容 */}
      <Card shadow="sm" padding={0} radius="md" withBorder>
        <Tabs value={selectedTab} onChange={setSelectedTab}>
          <Tabs.List grow>
            <Tabs.Tab value="exams">在线测验</Tabs.Tab>
            <Tabs.Tab value="certificates">我的证书</Tabs.Tab>
          </Tabs.List>

          {/* ─── 在线测验 ─── */}
          <Tabs.Panel value="exams" p="md">
            <Text fw={500} mb="md">考试列表</Text>
            <Stack gap="md">
              {exams.map((exam) => (
                <Card key={exam.id} padding="md" withBorder radius="md">
                  <Group justify="space-between" align="flex-start">
                    <div style={{ flex: 1 }}>
                      <Text fw={500} mb="xs">{exam.title}</Text>
                      <Group gap="md">
                        <Text size="sm" c="dimmed">{exam.duration}分钟</Text>
                        <Text size="sm" c="dimmed">{exam.questions}题</Text>
                        {exam.deadline && <Text size="sm" c="dimmed">截止: {exam.deadline}</Text>}
                        {exam.score && <Text size="sm" fw={500}>得分: {exam.score}</Text>}
                      </Group>
                    </div>
                    <Button
                      variant={exam.status === 'available' ? 'filled' : 'light'}
                      color={exam.status === 'available' ? 'dark' : 'gray'}
                      size="sm"
                    >
                      {exam.status === 'available' ? '开始' : exam.status === 'completed' ? '查看' : '继续'}
                    </Button>
                  </Group>
                </Card>
              ))}
            </Stack>
          </Tabs.Panel>

          {/* ─── 我的证书（直接渲染模板+填写信息） ─── */}
          <Tabs.Panel value="certificates" p="md">
            {loading ? (
              <Center py="xl"><Loader size="sm" /></Center>
            ) : certificates.length === 0 ? (
              <Center py="xl">
                <Text c="dimmed">暂无证书，通过考试后将自动获得证书</Text>
              </Center>
            ) : (
              <Stack gap="md" align="center">
                {/* 证书模板渲染 — 核心展示 */}
                {currentCert && (
                  <CertificateView certificate={currentCert} maxWidth={600} />
                )}

                {/* 翻页 + 操作按钮 */}
                <Group justify="center" gap="md">
                  <Button
                    variant="light"
                    color="gray"
                    size="sm"
                    leftSection={<CaretLeft size={16} />}
                    disabled={currentCertIndex <= 0}
                    onClick={() => setCurrentCertIndex(i => i - 1)}
                  >
                    上一张
                  </Button>

                  <Text size="sm" c="dimmed">
                    {currentCertIndex + 1} / {certificates.length}
                  </Text>

                  <Button
                    variant="light"
                    color="gray"
                    size="sm"
                    rightSection={<CaretRight size={16} />}
                    disabled={currentCertIndex >= certificates.length - 1}
                    onClick={() => setCurrentCertIndex(i => i + 1)}
                  >
                    下一张
                  </Button>
                </Group>

                {/* 下载 PDF — 截图前端渲染的证书 */}
                {currentCert && (
                  <Group justify="center">
                    <Button
                      leftSection={<Download size={16} />}
                      size="sm"
                      onClick={() => handleDownloadPdf(currentCert.certificateNumber)}
                    >
                      下载 PDF
                    </Button>
                  </Group>
                )}
              </Stack>
            )}
          </Tabs.Panel>
        </Tabs>
      </Card>
    </Stack>
  );
};

export default Assessment;
