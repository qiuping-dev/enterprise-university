import { Modal, Stack, Button, Text, ScrollArea, Box, Alert, Table, Group } from '@mantine/core';
import { WarningCircle, FileText, CheckCircle } from '@phosphor-icons/react';

interface TemplateDialogProps {
  opened: boolean;
  onClose: () => void;
}

export function TemplateDialog({ opened, onClose }: TemplateDialogProps) {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Stack gap={4}>
          <Text size="lg" fw={500} c="gray.9">
            Excel导入模板格式
          </Text>
          <Text size="sm" c="gray.6">
            请按照以下格式准备Excel文件
          </Text>
        </Stack>
      }
      size="lg"
      centered
      styles={{
        header: {
          background: 'linear-gradient(to right, #f0fdf4, #eff6ff)',
          borderBottom: '1px solid #e5e7eb',
        },
        body: {
          padding: 0,
        },
      }}
    >
      <ScrollArea h={600} p="md">
        <Stack gap={24}>
          <Alert
            icon={<WarningCircle size={20} />}
            title="重要提示"
            color="yellow"
            variant="light"
          >
            <Stack gap={8} mt={8}>
              <Text size="xs">• Excel文件第一行为表头，从第二行开始填写数据</Text>
              <Text size="xs">• 题目类型必须为：单选、多选、判断、填空、简答</Text>
              <Text size="xs">• 选项之间用竖线 | 分隔，例如：选项A|选项B|选项C|选项D</Text>
              <Text size="xs">• 多选题答案用逗号分隔，例如：A,B,D</Text>
            </Stack>
          </Alert>

          <Box style={{ border: '1px solid #e5e7eb', borderRadius: '12px', overflow: 'hidden' }}>
            <Table>
              <Table.Thead>
                <Table.Tr style={{ backgroundColor: '#3b82f6', color: 'white' }}>
                  <Table.Th style={{ borderRight: '1px solid #60a5fa', padding: '12px 16px' }}>
                    题目标题
                  </Table.Th>
                  <Table.Th style={{ borderRight: '1px solid #60a5fa', padding: '12px 16px' }}>
                    题目类型
                  </Table.Th>
                  <Table.Th style={{ borderRight: '1px solid #60a5fa', padding: '12px 16px' }}>
                    选项
                  </Table.Th>
                  <Table.Th style={{ padding: '12px 16px' }}>正确答案</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                <Table.Tr>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px' }}>
                    React的核心特性是什么？
                  </Table.Td>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px' }}>
                    单选
                  </Table.Td>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px', fontSize: '12px' }}>
                    组件化|数据绑定|路由|状态管理
                  </Table.Td>
                  <Table.Td style={{ padding: '12px 16px' }}>A</Table.Td>
                </Table.Tr>
                <Table.Tr style={{ backgroundColor: '#f9fafb' }}>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px' }}>
                    以下哪些是React的特点？
                  </Table.Td>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px' }}>
                    多选
                  </Table.Td>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px', fontSize: '12px' }}>
                    虚拟DOM|组件化|声明式|单向数据流
                  </Table.Td>
                  <Table.Td style={{ padding: '12px 16px' }}>A,B,C,D</Table.Td>
                </Table.Tr>
                <Table.Tr>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px' }}>
                    React使用虚拟DOM提高性能
                  </Table.Td>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px' }}>
                    判断
                  </Table.Td>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px', color: '#9ca3af' }}>
                    -
                  </Table.Td>
                  <Table.Td style={{ padding: '12px 16px' }}>正确</Table.Td>
                </Table.Tr>
                <Table.Tr style={{ backgroundColor: '#f9fafb' }}>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px' }}>
                    ______是React的状态管理Hook
                  </Table.Td>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px' }}>
                    填空
                  </Table.Td>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px', color: '#9ca3af' }}>
                    -
                  </Table.Td>
                  <Table.Td style={{ padding: '12px 16px' }}>useState</Table.Td>
                </Table.Tr>
                <Table.Tr>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px' }}>
                    请简述React组件的生命周期
                  </Table.Td>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px' }}>
                    简答
                  </Table.Td>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px', color: '#9ca3af' }}>
                    -
                  </Table.Td>
                  <Table.Td style={{ padding: '12px 16px' }}>
                    React组件生命周期包括挂载、更新和卸载三个阶段...
                  </Table.Td>
                </Table.Tr>
              </Table.Tbody>
            </Table>
          </Box>

          <Box style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Box
              style={{
                padding: '16px',
                backgroundColor: '#f9fafb',
                borderRadius: '12px',
                border: '1px solid #e5e7eb',
              }}
            >
              <Group gap={8} mb={8}>
                <FileText size={16} color="#3b82f6" />
                <Text size="sm" fw={500} c="gray.9">
                  题目类型说明
                </Text>
              </Group>
              <Stack gap={4}>
                <Text size="xs" c="gray.6">
                  <Text span c="blue.6" fw={500}>
                    单选：
                  </Text>
                  需要填写选项和单个答案（A/B/C/D）
                </Text>
                <Text size="xs" c="gray.6">
                  <Text span c="purple.6" fw={500}>
                    多选：
                  </Text>
                  需要填写选项和多个答案（A,B,C）
                </Text>
                <Text size="xs" c="gray.6">
                  <Text span c="green.6" fw={500}>
                    判断：
                  </Text>
                  答案填写"正确"或"错误"
                </Text>
                <Text size="xs" c="gray.6">
                  <Text span c="orange.6" fw={500}>
                    填空：
                  </Text>
                  直接填写正确答案
                </Text>
                <Text size="xs" c="gray.6">
                  <Text span c="pink.6" fw={500}>
                    简答：
                  </Text>
                  填写参考答案
                </Text>
              </Stack>
            </Box>

            <Box
              style={{
                padding: '16px',
                backgroundColor: '#f9fafb',
                borderRadius: '12px',
                border: '1px solid #e5e7eb',
              }}
            >
              <Group gap={8} mb={8}>
                <CheckCircle size={16} color="#22c55e" />
                <Text size="sm" fw={500} c="gray.9">
                  填写规范
                </Text>
              </Group>
              <Stack gap={4}>
                <Text size="xs" c="gray.6">• 每个字段都不能为空（选项除外）</Text>
                <Text size="xs" c="gray.6">• 题目标题不超过200字</Text>
                <Text size="xs" c="gray.6">• 选项用竖线 | 分隔，最多6个选项</Text>
                <Text size="xs" c="gray.6">• 判断题选项可为空或填"-"</Text>
                <Text size="xs" c="gray.6">• 确保答案格式与题目类型匹配</Text>
              </Stack>
            </Box>
          </Box>
        </Stack>
      </ScrollArea>

      <Box p="md" style={{ borderTop: '1px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
        <Button fullWidth onClick={onClose}>
          我知道了
        </Button>
      </Box>
    </Modal>
  );
}

