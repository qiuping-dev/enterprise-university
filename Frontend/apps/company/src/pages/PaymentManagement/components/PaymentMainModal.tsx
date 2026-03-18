import { useState, useEffect } from 'react';
import {
  Modal,
  Stack,
  Grid,
  TextInput,
  Textarea,
  Button,
  Group,
  Alert,
  Center,
  Loader,
  Switch,
  Text,
} from '@mantine/core';
import {
  getPaymentMain,
  savePaymentMain,
  type PaymentMain,
  type SavePaymentMainParams,
} from '../../../api/payment';

interface PaymentMainModalProps {
  opened: boolean;
  onClose: () => void;
  mode: 'create' | 'edit' | 'view';
  receiverId?: number;
  onSuccess: () => void;
  getEnterpriseName: (receiver: PaymentMain) => string;
}

export function PaymentMainModal({
  opened,
  onClose,
  mode,
  receiverId,
  onSuccess,
  getEnterpriseName,
}: PaymentMainModalProps) {
  const [formData, setFormData] = useState<SavePaymentMainParams>({
    code: '',
    name: '',
    icbcAppId: '',
    icbcMerId: '',
    publicKey: '',
    privateKey: '',
    status: 1,
    remark: '',
  });
  const [selectedReceiver, setSelectedReceiver] = useState<PaymentMain | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // 格式化时间
  const formatDateTime = (dateTime?: string) => {
    if (!dateTime) return '-';
    const date = new Date(dateTime);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  // 加载详情数据
  useEffect(() => {
    if (opened && (mode === 'edit' || mode === 'view') && receiverId) {
      const loadDetail = async () => {
        try {
          setFormLoading(true);
          setFormError(null);
          const response = await getPaymentMain(receiverId);
          if (response.code === 200) {
            const detail = response.data;
            setSelectedReceiver(detail);
            setFormData({
              id: detail.id,
              code: detail.code,
              name: detail.name,
              icbcAppId: detail.icbcAppId,
              icbcMerId: detail.icbcMerId,
              publicKey: detail.publicKey || '',
              privateKey: '', // 私钥出于安全考虑不会从详情接口返回，需要重新输入
              status: detail.status,
              remark: detail.remark || '',
            });
          } else {
            setFormError(response.message || '获取详情失败');
          }
        } catch (err: any) {
          setFormError(err.message || '获取详情失败');
          console.error('获取收款主体详情失败:', err);
        } finally {
          setFormLoading(false);
        }
      };
      loadDetail();
    } else if (mode === 'create') {
      // 重置表单
      setFormData({
        code: '',
        name: '',
        icbcAppId: '',
        icbcMerId: '',
        publicKey: '',
        privateKey: '',
        status: 1,
        remark: '',
      });
      setSelectedReceiver(null);
      setFormError(null);
    }
  }, [opened, mode, receiverId]);

  // 保存
  const handleSave = async () => {
    try {
      setFormLoading(true);
      setFormError(null);

      // 验证必填字段
      if (!formData.code.trim()) {
        setFormError('请输入主体代码');
        return;
      }
      if (!formData.name.trim()) {
        setFormError('请输入主体名称');
        return;
      }
      if (!formData.icbcAppId.trim()) {
        setFormError('请输入ICBC应用ID');
        return;
      }
      if (!formData.icbcMerId.trim()) {
        setFormError('请输入ICBC商户ID');
        return;
      }
      if (!formData.publicKey.trim()) {
        setFormError('请输入公钥');
        return;
      }
      if (!formData.privateKey.trim()) {
        setFormError('请输入私钥');
        return;
      }

      const response = await savePaymentMain(formData);

      if (response.code === 200) {
        onSuccess();
        onClose();
      } else {
        setFormError(response.message || '保存失败');
      }
    } catch (err: any) {
      setFormError(err.message || '保存失败');
      console.error('保存收款主体失败:', err);
    } finally {
      setFormLoading(false);
    }
  };

  const title =
    mode === 'create' ? '新建收款主体' : mode === 'edit' ? '编辑收款主体' : '收款主体详情';

  return (
    <Modal opened={opened} onClose={onClose} title={title} size="lg">
      <Stack gap="md">
        {formError && (
          <Alert color="red" title="错误" onClose={() => setFormError(null)} withCloseButton>
            {formError}
          </Alert>
        )}

        {formLoading && mode !== 'create' ? (
          <Center p="xl">
            <Loader size="lg" />
          </Center>
        ) : (
          <Grid>
            {mode === 'view' && selectedReceiver && (
              <Grid.Col span={{ base: 12, sm: 6 }}>
                <TextInput label="ID" value={selectedReceiver.id?.toString() || '-'} disabled />
              </Grid.Col>
            )}
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <TextInput
                label="代码"
                placeholder="输入主体代码"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.currentTarget.value })}
                disabled={mode === 'view'}
                required
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <TextInput
                label="名称"
                placeholder="输入主体名称"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.currentTarget.value })}
                disabled={mode === 'view'}
                required
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <TextInput
                label="机构ID"
                placeholder="输入机构ID（总平台为0）"
                value={selectedReceiver?.enterpriseId?.toString() || (mode === 'create' ? '' : '-')}
                disabled
                description="机构ID由系统自动设置"
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <TextInput
                label="机构名称"
                placeholder="机构名称"
                value={
                  selectedReceiver
                    ? getEnterpriseName(selectedReceiver)
                    : mode === 'create'
                    ? ''
                    : '-'
                }
                disabled
                description="机构名称由系统自动设置"
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <TextInput
                label="ICBC应用ID"
                placeholder="输入ICBC应用ID"
                value={formData.icbcAppId}
                onChange={(e) => setFormData({ ...formData, icbcAppId: e.currentTarget.value })}
                disabled={mode === 'view'}
                required
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <TextInput
                label="ICBC商户ID"
                placeholder="输入ICBC商户ID"
                value={formData.icbcMerId}
                onChange={(e) => setFormData({ ...formData, icbcMerId: e.currentTarget.value })}
                disabled={mode === 'view'}
                required
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12 }}>
              <Textarea
                label="公钥"
                placeholder="输入公钥"
                value={formData.publicKey}
                onChange={(e) => setFormData({ ...formData, publicKey: e.currentTarget.value })}
                disabled={mode === 'view'}
                required
                rows={4}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12 }}>
              <Textarea
                label="私钥"
                placeholder="输入私钥"
                value={formData.privateKey}
                onChange={(e) => setFormData({ ...formData, privateKey: e.currentTarget.value })}
                disabled={mode === 'view'}
                required
                rows={4}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <Stack gap="xs">
                <Text size="sm" fw={500}>
                  状态 <Text span c="red">*</Text>
                </Text>
                <Switch
                  checked={formData.status === 1}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      status: event.currentTarget.checked ? 1 : 0,
                    })
                  }
                  disabled={mode === 'view'}
                  label={formData.status === 1 ? '启用' : '禁用'}
                  color="green"
                  size="md"
                />
              </Stack>
            </Grid.Col>
            <Grid.Col span={{ base: 12 }}>
              <Textarea
                label="备注"
                placeholder="输入备注信息"
                value={formData.remark || ''}
                onChange={(e) => setFormData({ ...formData, remark: e.currentTarget.value })}
                disabled={mode === 'view'}
                rows={3}
              />
            </Grid.Col>
            {mode === 'view' && selectedReceiver && (
              <>
                <Grid.Col span={{ base: 12, sm: 6 }}>
                  <TextInput
                    label="创建时间"
                    value={formatDateTime(selectedReceiver.createdAt)}
                    disabled
                  />
                </Grid.Col>
                <Grid.Col span={{ base: 12, sm: 6 }}>
                  <TextInput
                    label="更新时间"
                    value={formatDateTime(selectedReceiver.updatedAt)}
                    disabled
                  />
                </Grid.Col>
              </>
            )}
          </Grid>
        )}

        <Group justify="flex-end" mt="md">
          <Button variant="subtle" onClick={onClose}>
            {mode === 'view' ? '关闭' : '取消'}
          </Button>
          {mode !== 'view' && (
            <Button onClick={handleSave} loading={formLoading}>
              保存
            </Button>
          )}
        </Group>
      </Stack>
    </Modal>
  );
}

















