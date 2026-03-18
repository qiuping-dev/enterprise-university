import { useState } from 'react';
import {
  Card,
  Table,
  Text,
  Badge,
  Button,
  Group,
  Stack,
  TextInput,
  Loader,
  Center,
} from '@mantine/core';
import { MagnifyingGlass, ArrowClockwise } from '@phosphor-icons/react';
import { getCertificates, regenerateCertificatePdf, type CertificateDTO } from '../../api/certificate';

const CertificateManagement = () => {
  const [certificates, setCertificates] = useState<CertificateDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [enterpriseId, setEnterpriseId] = useState<string>('');

  const fetchCertificates = async () => {
    if (!enterpriseId) return;
    setLoading(true);
    try {
      const response = await getCertificates(Number(enterpriseId));
      setCertificates(response.data || []);
    } catch (error) {
      console.error('获取证书列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRegeneratePdf = async (certId: number) => {
    try {
      await regenerateCertificatePdf(certId);
      fetchCertificates();
    } catch (error) {
      console.error('重新生成PDF失败:', error);
    }
  };

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };

  const getPdfStatusBadge = (status: number) => {
    switch (status) {
      case 0: return <Badge color="gray" size="sm">待生成</Badge>;
      case 1: return <Badge color="blue" size="sm">生成中</Badge>;
      case 2: return <Badge color="green" size="sm">已生成</Badge>;
      case 3: return <Badge color="red" size="sm">生成失败</Badge>;
      default: return <Badge color="gray" size="sm">未知</Badge>;
    }
  };

  return (
    <Stack gap="md" p="md">
      <Text size="xl" fw={600}>证书管理</Text>

      <Card shadow="sm" padding="md" radius="md" withBorder>
        <Group>
          <TextInput
            placeholder="输入机构ID"
            value={enterpriseId}
            onChange={(e) => setEnterpriseId(e.currentTarget.value)}
            leftSection={<MagnifyingGlass size={16} />}
          />
          <Button onClick={fetchCertificates} loading={loading}>
            查询
          </Button>
        </Group>
      </Card>

      <Card shadow="sm" padding="md" radius="md" withBorder>
        {loading ? (
          <Center py="xl">
            <Loader size="sm" />
          </Center>
        ) : certificates.length === 0 ? (
          <Center py="xl">
            <Text c="dimmed">请输入机构ID查询证书列表</Text>
          </Center>
        ) : (
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>证书编号</Table.Th>
                <Table.Th>持证人</Table.Th>
                <Table.Th>课程名称</Table.Th>
                <Table.Th>大学名称</Table.Th>
                <Table.Th>得分</Table.Th>
                <Table.Th>颁发日期</Table.Th>
                <Table.Th>PDF状态</Table.Th>
                <Table.Th>操作</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {certificates.map((cert) => (
                <Table.Tr key={cert.id}>
                  <Table.Td>
                    <Text size="xs" style={{ fontFamily: 'monospace' }}>
                      {cert.certificateNumber}
                    </Text>
                  </Table.Td>
                  <Table.Td>{cert.holderName}</Table.Td>
                  <Table.Td>{cert.courseName}</Table.Td>
                  <Table.Td>{cert.universityName}</Table.Td>
                  <Table.Td>{cert.score}</Table.Td>
                  <Table.Td>{formatDate(cert.issuedAt)}</Table.Td>
                  <Table.Td>{getPdfStatusBadge(cert.pdfGenerationStatus)}</Table.Td>
                  <Table.Td>
                    <Group gap="xs">
                      {cert.certificateUrl && (
                        <Button
                          variant="light"
                          size="xs"
                          component="a"
                          href={cert.certificateUrl}
                          target="_blank"
                        >
                          下载
                        </Button>
                      )}
                      <Button
                        variant="light"
                        color="orange"
                        size="xs"
                        leftSection={<ArrowClockwise size={14} />}
                        onClick={() => handleRegeneratePdf(cert.id)}
                      >
                        重新生成
                      </Button>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Card>
    </Stack>
  );
};

export default CertificateManagement;
