import { Container, Paper, Title, Text, Stack, Center, Alert } from '@mantine/core';
import { Clock } from '@phosphor-icons/react';

export function PendingReview() {
  return (
    <Container size="md" py="xl">
      <Paper withBorder p="xl" radius="md" shadow="sm">
        <Stack gap="lg" align="center">
          <Center>
            <Clock size={64} weight="duotone" color="var(--mantine-color-blue-6)" />
          </Center>
          
          <Title order={2} ta="center">审核中</Title>
          
          <Alert variant="light" color="blue" title="提示" style={{ width: '100%' }}>
            <Text size="sm">
              您的企业入驻申请已提交成功，正在等待审核。
              <br />
              我们会在 3-5 个工作日内完成审核，请耐心等待。
              <br />
              审核结果将通过邮件或短信通知您。
            </Text>
          </Alert>

          <Stack gap="xs" mt="md" style={{ width: '100%' }}>
            <Text size="sm" c="dimmed" ta="center">
              如有疑问，请联系客服
            </Text>
          </Stack>
        </Stack>
      </Paper>
    </Container>
  );
}

