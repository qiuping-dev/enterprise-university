import { Modal, Stack, Button, Text, ScrollArea, Box, Alert, Table, Group } from '@mantine/core';
import { WarningCircle, FileText, CheckCircle, Download } from '@phosphor-icons/react';
import * as XLSX from 'xlsx';

interface QuestionTemplateDialogProps {
  opened: boolean;
  onClose: () => void;
}

export function QuestionTemplateDialog({ opened, onClose }: QuestionTemplateDialogProps) {
  // 下载模板
  const handleDownloadTemplate = () => {
    // 创建示例数据
    const templateData = [
      {
        '题型': '0',
        '题干': 'Java中哪个关键字用于继承？',
        '选项': '[{"content":"extends","is_answer":1},{"content":"implements","is_answer":0},{"content":"super","is_answer":0},{"content":"this","is_answer":0}]',
        '答案解析': 'extends关键字用于类的继承',
        '难度': '1',
        '默认分值': '1',
        '标签': '["Java基础","面向对象"]',
      },
      {
        '题型': '1',
        '题干': '以下哪些是Java的基本数据类型？（多选）',
        '选项': '[{"content":"int","is_answer":1},{"content":"String","is_answer":0},{"content":"double","is_answer":1},{"content":"Integer","is_answer":0},{"content":"boolean","is_answer":1}]',
        '答案解析': 'int、double、boolean是基本数据类型，String和Integer是引用类型',
        '难度': '1',
        '默认分值': '2',
        '标签': '["Java基础","数据类型"]',
      },
      {
        '题型': '2',
        '题干': 'Java中，一个类可以继承多个父类。',
        '选项': '[{"content":"正确","is_answer":0},{"content":"错误","is_answer":1}]',
        '答案解析': 'Java中一个类只能继承一个父类，但可以实现多个接口',
        '难度': '0',
        '默认分值': '1',
        '标签': '["Java基础","继承"]',
      },
      {
        '题型': '3',
        '题干': 'Java中，用于声明常量的关键字是______，用于声明变量的关键字是______。',
        '选项': '{"blanks":["final","int"]}',
        '答案解析': 'final用于声明常量，int用于声明整型变量',
        '难度': '1',
        '默认分值': '2',
        '标签': '["Java基础","关键字"]',
      },
      {
        '题型': '4',
        '题干': '请简述Java中抽象类和接口的区别。',
        '选项': '',
        '答案解析': '抽象类可以有构造方法，可以有普通成员变量，可以有非抽象方法；接口只能有常量，只能有抽象方法（Java 8之前），不能有构造方法',
        '难度': '2',
        '默认分值': '5',
        '标签': '["Java基础","面向对象","抽象类","接口"]',
      },
    ];

    // 创建工作簿
    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, '题目模板');

    // 设置列宽
    worksheet['!cols'] = [
      { wch: 8 },  // 题型
      { wch: 40 }, // 题干
      { wch: 80 }, // 选项
      { wch: 40 }, // 答案解析
      { wch: 8 },  // 难度
      { wch: 10 }, // 默认分值
      { wch: 30 }, // 标签
    ];

    // 下载文件
    const fileName = `题目导入模板_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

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
      size="xl"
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
              <Text size="sm">• Excel文件第一行为表头，从第二行开始填写数据</Text>
              <Text size="sm">• <Text span fw={600}>题型</Text>：0=单选, 1=多选, 2=判断, 3=填空, 4=简答题</Text>
              <Text size="sm">• <Text span fw={600}>选项</Text>：JSON格式字符串</Text>
              <Text size="sm">
                {'  - 单选/多选/判断题：'}
                <Text span c="blue.6">{'[{"content":"选项A","is_answer":1},{"content":"选项B","is_answer":0}]'}</Text>
              </Text>
              <Text size="sm">
                {'  - 填空题：'}
                <Text span c="blue.6">{'{"blanks":["答案1","答案2"]}'}</Text>
              </Text>
              <Text size="sm">  - 简答题：可为空或包含提示信息数组</Text>
              <Text size="sm">• <Text span fw={600}>难度</Text>：0=简单, 1=中等, 2=困难（默认1）</Text>
              <Text size="sm">
                • <Text span fw={600}>标签</Text>：JSON格式字符串数组，如 <Text span c="blue.6">{'["标签1","标签2"]'}</Text>
              </Text>
            </Stack>
          </Alert>

          <Box style={{ border: '1px solid #e5e7eb', borderRadius: '12px', overflow: 'hidden' }}>
            <Table>
              <Table.Thead>
                <Table.Tr style={{ backgroundColor: '#3b82f6', color: 'white' }}>
                  <Table.Th style={{ borderRight: '1px solid #60a5fa', padding: '12px 16px', fontSize: '12px' }}>
                    题型
                  </Table.Th>
                  <Table.Th style={{ borderRight: '1px solid #60a5fa', padding: '12px 16px', fontSize: '12px' }}>
                    题干
                  </Table.Th>
                  <Table.Th style={{ borderRight: '1px solid #60a5fa', padding: '12px 16px', fontSize: '12px' }}>
                    选项（JSON格式）
                  </Table.Th>
                  <Table.Th style={{ borderRight: '1px solid #60a5fa', padding: '12px 16px', fontSize: '12px' }}>
                    答案解析
                  </Table.Th>
                  <Table.Th style={{ borderRight: '1px solid #60a5fa', padding: '12px 16px', fontSize: '12px' }}>
                    难度
                  </Table.Th>
                  <Table.Th style={{ borderRight: '1px solid #60a5fa', padding: '12px 16px', fontSize: '12px' }}>
                    默认分值
                  </Table.Th>
                  <Table.Th style={{ padding: '12px 16px', fontSize: '12px' }}>标签（JSON格式）</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                <Table.Tr>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px', fontSize: '11px' }}>
                    0
                  </Table.Td>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px', fontSize: '11px' }}>
                    Java中哪个关键字用于继承？
                  </Table.Td>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px', fontSize: '10px', fontFamily: 'monospace', wordBreak: 'break-all' }}>
                    {'[{"content":"extends","is_answer":1},{"content":"implements","is_answer":0}]'}
                  </Table.Td>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px', fontSize: '11px' }}>
                    extends关键字用于类的继承
                  </Table.Td>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px', fontSize: '11px' }}>
                    1
                  </Table.Td>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px', fontSize: '11px' }}>
                    1
                  </Table.Td>
                  <Table.Td style={{ padding: '12px 16px', fontSize: '10px', fontFamily: 'monospace' }}>
                    {'["Java基础","面向对象"]'}
                  </Table.Td>
                </Table.Tr>
                <Table.Tr style={{ backgroundColor: '#f9fafb' }}>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px', fontSize: '11px' }}>
                    3
                  </Table.Td>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px', fontSize: '11px' }}>
                    Java中，用于声明常量的关键字是______
                  </Table.Td>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px', fontSize: '10px', fontFamily: 'monospace', wordBreak: 'break-all' }}>
                    {'{"blanks":["final"]}'}
                  </Table.Td>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px', fontSize: '11px' }}>
                    final用于声明常量
                  </Table.Td>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px', fontSize: '11px' }}>
                    1
                  </Table.Td>
                  <Table.Td style={{ borderRight: '1px solid #e5e7eb', padding: '12px 16px', fontSize: '11px' }}>
                    2
                  </Table.Td>
                  <Table.Td style={{ padding: '12px 16px', fontSize: '10px', fontFamily: 'monospace' }}>
                    {'["Java基础"]'}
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
                  题型说明
                </Text>
              </Group>
              <Stack gap={4}>
                <Text size="xs" c="gray.6">
                  <Text span c="blue.6" fw={500}>0 - 单选题：</Text>
                  选项为对象数组，只有一个is_answer=1
                </Text>
                <Text size="xs" c="gray.6">
                  <Text span c="purple.6" fw={500}>1 - 多选题：</Text>
                  选项为对象数组，可以有多个is_answer=1
                </Text>
                <Text size="xs" c="gray.6">
                  <Text span c="green.6" fw={500}>2 - 判断题：</Text>
                  选项为对象数组，通常两个选项
                </Text>
                <Text size="xs" c="gray.6">
                  <Text span c="orange.6" fw={500}>3 - 填空题：</Text>
                  选项格式为{'{'}{'"blanks":["答案1","答案2"]'}{'}'}
                </Text>
                <Text size="xs" c="gray.6">
                  <Text span c="red.6" fw={500}>4 - 简答题：</Text>
                  选项可为空或包含提示信息数组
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
                <Text size="xs" c="gray.6">• 题型、题干为必填项</Text>
                <Text size="xs" c="gray.6">• 选项必须为有效的JSON格式</Text>
                <Text size="xs" c="gray.6">• 难度默认为1（中等），默认分值为1</Text>
                <Text size="xs" c="gray.6">• 答案解析、标签为可选项</Text>
                <Text size="xs" c="gray.6">• 确保JSON格式正确，可使用在线JSON验证工具</Text>
              </Stack>
            </Box>
          </Box>
        </Stack>
      </ScrollArea>

      <Box p="md" style={{ borderTop: '1px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
        <Group gap="sm">
          <Button variant="light" leftSection={<Download size={16} />} onClick={handleDownloadTemplate}>
            下载模板
          </Button>
          <Button fullWidth style={{ flex: 1 }} onClick={onClose}>
            我知道了
          </Button>
        </Group>
      </Box>
    </Modal>
  );
}

