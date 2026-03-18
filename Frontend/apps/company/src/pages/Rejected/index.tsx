import { Container, Paper, Title, Text, Stack, Center, Alert, Button, Group } from '@mantine/core';
import { XCircle, ArrowLeft } from '@phosphor-icons/react';
import { useNavigate } from 'react-router-dom';

export function Rejected() {
  const navigate = useNavigate();

  const handleBackToApplication = () => {
    // 跳转到首页，并设置一个标志表示需要回显数据
    // Home组件会检测到状态为2，然后显示Application组件并加载数据
    navigate('/', { replace: true });
    // 设置一个标志，告诉Application组件需要加载数据
    sessionStorage.setItem('company_load_application_data', 'true');
    // 刷新页面以触发重新加载
    window.location.reload();
  };

  const handleReapply = () => {
    // 刷新页面，Home 组件会重新获取状态
    // 如果用户重新提交申请，状态会变成 0（待审核）
    window.location.reload();
  };

  return (
    <Container size="md" py="xl">
      <Paper withBorder p="xl" radius="md" shadow="sm">
        <Stack gap="lg" align="center">
          <Center>
            <XCircle size={64} weight="duotone" color="var(--mantine-color-red-6)" />
          </Center>
          
          <Title order={2} ta="center">审核未通过</Title>
          
          <Alert variant="light" color="red" title="很抱歉" style={{ width: '100%' }}>
            <Text size="sm">
              您的企业入驻申请未通过审核。
              <br />
              请检查您提交的信息是否完整、准确，并确保所有文件清晰可读。
              <br />
              如有疑问，请联系客服了解具体原因。
            </Text>
          </Alert>

          <Stack gap="md" mt="md" style={{ width: '100%' }}>
            <Text size="sm" c="dimmed" ta="center">
              您可以返回修改申请信息后重新提交
            </Text>
            
            <Group justify="center" gap="md">
              <Button
                size="md"
                variant="outline"
                leftSection={<ArrowLeft size={20} />}
                onClick={handleBackToApplication}
              >
                返回申请页面
              </Button>
              <Button
                size="md"
                color="dark"
                onClick={handleReapply}
              >
                重新申请
              </Button>
            </Group>
          </Stack>
        </Stack>
      </Paper>
    </Container>
  );
}

