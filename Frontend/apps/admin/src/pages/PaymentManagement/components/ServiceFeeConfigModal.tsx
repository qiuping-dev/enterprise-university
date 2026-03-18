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
  Select,
  NumberInput,
  Text,
  Switch,
} from '@mantine/core';
import {
  getServiceFeeConfig,
  saveServiceFeeConfig,
  getPaymentMainList,
  type ServiceFeeConfig,
  type SaveServiceFeeConfigParams,
  type PaymentMain,
} from '../../../api/payment';
import type { PageResponse } from '../../../api/types/common';

interface ServiceFeeConfigModalProps {
  opened: boolean;
  onClose: () => void;
  mode: 'create' | 'edit' | 'view';
  configId?: number;
  onSuccess: () => void;
}

export function ServiceFeeConfigModal({
  opened,
  onClose,
  mode,
  configId,
  onSuccess,
}: ServiceFeeConfigModalProps) {
  const [formData, setFormData] = useState<SaveServiceFeeConfigParams>({
    title: '',
    price: 0,
    paymentMainId: 0,
    status: 1,
    remark: '',
  });
  const [selectedConfig, setSelectedConfig] = useState<ServiceFeeConfig | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [paymentMainOptions, setPaymentMainOptions] = useState<Array<{ value: string; label: string }>>([]);

  // 加载收款主体列表
  useEffect(() => {
    const loadPaymentMains = async () => {
      try {
        const response = await getPaymentMainList({ status: 1, enablePagination: false, pageSize: 1000 });
        if (response.code === 200) {
          const data = response.data;
          const mains = Array.isArray(data) ? data : (data as PageResponse<PaymentMain>).list || [];
          const options = mains.map((main: PaymentMain) => ({
            value: main.id?.toString() || '',
            label: `${main.code} - ${main.name}`,
          }));
          setPaymentMainOptions(options);
        }
      } catch (err) {
        console.error('获取收款主体列表失败:', err);
      }
    };
    if (opened) {
      loadPaymentMains();
    }
  }, [opened]);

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
    if (opened && (mode === 'edit' || mode === 'view') && configId) {
      const loadDetail = async () => {
        try {
          setFormLoading(true);
          setFormError(null);
          const response = await getServiceFeeConfig(configId);
          if (response.code === 200) {
            const detail = response.data;
            setSelectedConfig(detail);
            setFormData({
              id: detail.id,
              code: detail.code,
              title: detail.title || '',
              price: detail.price || 0,
              currencyId: detail.currencyId || 0,
              paymentMainId: detail.paymentMainId || 0,
              status: detail.status ?? 1,
              remark: detail.remark || '',
            });
          } else {
            setFormError(response.message || '获取详情失败');
          }
        } catch (err: any) {
          setFormError(err.message || '获取详情失败');
          console.error('获取服务收费配置详情失败:', err);
        } finally {
          setFormLoading(false);
        }
      };
      loadDetail();
    } else if (mode === 'create') {
      // 重置表单
      setFormData({
        title: '',
        price: 0,
        paymentMainId: 0,
        status: 1,
        remark: '',
      });
      setSelectedConfig(null);
      setFormError(null);
    }
  }, [opened, mode, configId]);

  // 保存
  const handleSave = async () => {
    try {
      setFormLoading(true);
      setFormError(null);

      // 验证必填字段
      if (!formData.title?.trim()) {
        setFormError('请输入标题');
        return;
      }
      if (!formData.price || formData.price <= 0) {
        setFormError('请输入有效的价格');
        return;
      }
      if (!formData.paymentMainId || formData.paymentMainId <= 0) {
        setFormError('请选择收款主体');
        return;
      }

      const response = await saveServiceFeeConfig(formData);

      if (response.code === 200) {
        onSuccess();
        onClose();
      } else {
        setFormError(response.message || '保存失败');
      }
    } catch (err: any) {
      setFormError(err.message || '保存失败');
      console.error('保存服务收费配置失败:', err);
    } finally {
      setFormLoading(false);
    }
  };

  const title =
    mode === 'create' ? '新建收费配置' : mode === 'edit' ? '编辑收费配置' : '收费配置详情';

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
            {mode === 'view' && selectedConfig && (
              <Grid.Col span={{ base: 12, sm: 6 }}>
                <TextInput label="ID" value={selectedConfig.id?.toString() || '-'} disabled />
              </Grid.Col>
            )}
            {mode === 'view' && selectedConfig && (
              <Grid.Col span={{ base: 12, sm: 6 }}>
                <TextInput label="项目代码" value={selectedConfig.code || '-'} disabled />
              </Grid.Col>
            )}
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <TextInput
                label="标题"
                placeholder="输入标题"
                value={formData.title || ''}
                onChange={(e) => setFormData({ ...formData, title: e.currentTarget.value })}
                disabled={mode === 'view'}
                required
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <NumberInput
                label="收费金额"
                placeholder="输入金额"
                value={formData.price || 0}
                onChange={(value) => setFormData({ ...formData, price: Number(value) || 0 })}
                disabled={mode === 'view'}
                min={0}
                step={0.01}
                decimalScale={2}
                required
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <Select
                label="收款主体"
                placeholder="选择收款主体"
                value={formData.paymentMainId?.toString() || ''}
                onChange={(value) =>
                  setFormData({ ...formData, paymentMainId: parseInt(value || '0') })
                }
                data={paymentMainOptions}
                disabled={mode === 'view'}
                required
                searchable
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
                  label={formData.status === 1 ? '启用' : '关闭'}
                  color="green"
                  size="md"
                />
              </Stack>
            </Grid.Col>
            <Grid.Col span={{ base: 12 }}>
              <Textarea
                label="备注说明"
                placeholder="输入备注说明"
                value={formData.remark || ''}
                onChange={(e) => setFormData({ ...formData, remark: e.currentTarget.value })}
                disabled={mode === 'view'}
                rows={3}
              />
            </Grid.Col>
            {mode === 'view' && selectedConfig && (
              <>
                <Grid.Col span={{ base: 12, sm: 6 }}>
                  <TextInput
                    label="创建时间"
                    value={formatDateTime(selectedConfig.createdAt)}
                    disabled
                  />
                </Grid.Col>
                <Grid.Col span={{ base: 12, sm: 6 }}>
                  <TextInput
                    label="更新时间"
                    value={formatDateTime(selectedConfig.updatedAt)}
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

