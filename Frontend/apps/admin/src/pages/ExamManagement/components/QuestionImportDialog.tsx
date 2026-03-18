import { useState } from 'react';
import {
  Modal,
  Stack,
  Button,
  Text,
  FileButton,
  Group,
  Progress,
  Alert,
  ScrollArea,
  Box,
  Table,
  Badge,
  Paper,
  Divider,
  Card,
  Center,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { UploadSimple, X, WarningCircle, CheckCircle, FileX, FileText } from '@phosphor-icons/react';
import * as XLSX from 'xlsx';
import { saveQuestion, type SaveQuestionRequest } from '../../../api/question';

interface QuestionImportDialogProps {
  opened: boolean;
  onClose: () => void;
  bankId: number;
  onSuccess?: () => void;
}

interface ParsedQuestion {
  type: number;
  stem: string;
  options?: string;
  answerExplanation?: string;
  difficulty: number;
  scoreDefault: number;
  tags?: string;
  rowIndex: number;
  errors?: string[];
}

export function QuestionImportDialog({
  opened,
  onClose,
  bankId,
  onSuccess,
}: QuestionImportDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [parsedQuestions, setParsedQuestions] = useState<ParsedQuestion[]>([]);
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importResults, setImportResults] = useState<{
    success: number;
    failed: number;
    errors: Array<{ row: number; error: string }>;
  } | null>(null);

  // 解析Excel文件
  const handleFileSelect = async (selectedFile: File | null) => {
    if (!selectedFile) return;

    // 验证文件类型
    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv',
    ];
    const validExtensions = ['.xlsx', '.xls', '.csv'];

    const fileExtension = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase();
    const isValidType = validTypes.includes(selectedFile.type) || validExtensions.includes(fileExtension);

    if (!isValidType) {
      notifications.show({
        title: '错误',
        message: '请上传Excel文件（.xlsx, .xls）',
        color: 'red',
      });
      return;
    }

    setFile(selectedFile);

    try {
      const arrayBuffer = await selectedFile.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

      if (data.length < 2) {
        notifications.show({
          title: '错误',
          message: 'Excel文件至少需要包含表头和数据行',
          color: 'red',
        });
        return;
      }

      // 解析数据
      const questions: ParsedQuestion[] = [];
      const headers = data[0].map((h: any) => String(h || '').trim());

      // 验证表头
      const requiredHeaders = ['题型', '题干'];
      const missingHeaders = requiredHeaders.filter((h) => !headers.includes(h));
      if (missingHeaders.length > 0) {
        notifications.show({
          title: '错误',
          message: `缺少必需的表头：${missingHeaders.join(', ')}`,
          color: 'red',
        });
        return;
      }

      // 解析每一行数据
      for (let i = 1; i < data.length; i++) {
        const row = data[i];
        const errors: string[] = [];
        const rowIndex = i + 1;

        // 获取各列的值
        const typeIndex = headers.indexOf('题型');
        const stemIndex = headers.indexOf('题干');
        const optionsIndex = headers.indexOf('选项');
        const answerExplanationIndex = headers.indexOf('答案解析');
        const difficultyIndex = headers.indexOf('难度');
        const scoreDefaultIndex = headers.indexOf('默认分值');
        const tagsIndex = headers.indexOf('标签');

        const typeValue = row[typeIndex] !== undefined ? String(row[typeIndex]).trim() : '';
        const stemValue = row[stemIndex] !== undefined ? String(row[stemIndex]).trim() : '';
        const optionsValue = row[optionsIndex] !== undefined ? String(row[optionsIndex]).trim() : '';
        const answerExplanationValue =
          row[answerExplanationIndex] !== undefined ? String(row[answerExplanationIndex]).trim() : '';
        const difficultyValue = row[difficultyIndex] !== undefined ? String(row[difficultyIndex]).trim() : '';
        const scoreDefaultValue =
          row[scoreDefaultIndex] !== undefined ? String(row[scoreDefaultIndex]).trim() : '';
        const tagsValue = row[tagsIndex] !== undefined ? String(row[tagsIndex]).trim() : '';

        // 验证题型
        let type: number;
        if (!typeValue) {
          errors.push('题型不能为空');
          type = 0;
        } else {
          const typeNum = Number(typeValue);
          if (isNaN(typeNum) || typeNum < 0 || typeNum > 4) {
            errors.push('题型必须是0-4之间的数字');
            type = 0;
          } else {
            type = typeNum;
          }
        }

        // 验证题干
        if (!stemValue) {
          errors.push('题干不能为空');
        }

        // 验证选项（如果提供）
        let options: string | undefined;
        if (optionsValue) {
          try {
            // 验证JSON格式
            JSON.parse(optionsValue);
            options = optionsValue;
          } catch (e) {
            errors.push('选项必须是有效的JSON格式');
          }
        }

        // 验证难度
        let difficulty = 1; // 默认值
        if (difficultyValue) {
          const difficultyNum = Number(difficultyValue);
          if (isNaN(difficultyNum) || difficultyNum < 0 || difficultyNum > 2) {
            errors.push('难度必须是0-2之间的数字，将使用默认值1');
          } else {
            difficulty = difficultyNum;
          }
        }

        // 验证默认分值
        let scoreDefault = 1; // 默认值
        if (scoreDefaultValue) {
          const scoreNum = Number(scoreDefaultValue);
          if (isNaN(scoreNum) || scoreNum < 1) {
            errors.push('默认分值必须是大于0的数字，将使用默认值1');
          } else {
            scoreDefault = scoreNum;
          }
        }

        // 验证标签（如果提供）
        let tags: string | undefined;
        if (tagsValue) {
          try {
            // 验证JSON格式
            const parsedTags = JSON.parse(tagsValue);
            if (!Array.isArray(parsedTags)) {
              errors.push('标签必须是JSON数组格式');
            } else {
              tags = tagsValue;
            }
          } catch (e) {
            errors.push('标签必须是有效的JSON数组格式');
          }
        }

        questions.push({
          type,
          stem: stemValue,
          options,
          answerExplanation: answerExplanationValue || undefined,
          difficulty,
          scoreDefault,
          tags,
          rowIndex,
          errors: errors.length > 0 ? errors : undefined,
        });
      }

      setParsedQuestions(questions);
    } catch (error: any) {
      console.error('解析Excel文件失败:', error);
      notifications.show({
        title: '错误',
        message: error.message || '解析Excel文件失败',
        color: 'red',
      });
    }
  };

  // 导入题目
  const handleImport = async () => {
    if (parsedQuestions.length === 0) {
      notifications.show({
        title: '提示',
        message: '没有可导入的题目',
        color: 'orange',
      });
      return;
    }

    // 检查是否有错误
    const hasErrors = parsedQuestions.some((q) => q.errors && q.errors.length > 0);
    if (hasErrors) {
      notifications.show({
        title: '提示',
        message: '请先修复Excel文件中的错误',
        color: 'orange',
      });
      return;
    }

    setImporting(true);
    setImportProgress(0);
    const results = {
      success: 0,
      failed: 0,
      errors: [] as Array<{ row: number; error: string }>,
    };

    // 逐个导入题目
    for (let i = 0; i < parsedQuestions.length; i++) {
      const question = parsedQuestions[i];
      setImportProgress(((i + 1) / parsedQuestions.length) * 100);

      try {
        const requestData: SaveQuestionRequest = {
          bankId,
          type: question.type,
          stem: question.stem,
          options: question.options,
          answerExplanation: question.answerExplanation,
          difficulty: question.difficulty,
          scoreDefault: question.scoreDefault,
          tags: question.tags,
        };

        const response = await saveQuestion(requestData);
        if (response.code === 200) {
          results.success++;
        } else {
          results.failed++;
          results.errors.push({
            row: question.rowIndex,
            error: response.message || '保存失败',
          });
        }
      } catch (error: any) {
        results.failed++;
        results.errors.push({
          row: question.rowIndex,
          error: error.message || '保存失败',
        });
      }
    }

    setImportResults(results);
    setImporting(false);

    if (results.success > 0) {
      notifications.show({
        title: '成功',
        message: `成功导入 ${results.success} 道题目${results.failed > 0 ? `，失败 ${results.failed} 道` : ''}`,
        color: 'green',
      });

      if (onSuccess) {
        onSuccess();
      }
    } else {
      notifications.show({
        title: '失败',
        message: `导入失败：${results.errors.map((e) => `第${e.row}行 ${e.error}`).join('; ')}`,
        color: 'red',
      });
    }
  };

  // 重置
  const handleReset = () => {
    setFile(null);
    setParsedQuestions([]);
    setImportResults(null);
    setImportProgress(0);
  };

  // 关闭对话框
  const handleClose = () => {
    handleReset();
    onClose();
  };

  const validQuestions = parsedQuestions.filter((q) => !q.errors || q.errors.length === 0);
  const invalidQuestions = parsedQuestions.filter((q) => q.errors && q.errors.length > 0);

  // 格式化文件大小
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  // 获取题型名称
  const getTypeName = (type: number) => {
    const typeMap: Record<number, string> = {
      0: '单选题',
      1: '多选题',
      2: '判断题',
      3: '填空题',
      4: '简答题',
    };
    return typeMap[type] || '未知';
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={
        <Group gap="xs">
          <FileText size={24} weight="fill" style={{ color: '#10b981' }} />
          <Text size="lg" fw={600}>
            导入题目
          </Text>
        </Group>
      }
      size="xl"
      centered
      styles={{
        header: {
          padding: '20px 24px',
          borderBottom: '1px solid #e5e7eb',
        },
        body: {
          padding: '24px',
        },
        close: {
          color: '#6b7280',
          '&:hover': {
            backgroundColor: '#f3f4f6',
          },
        },
      }}
    >
      <Stack gap="lg">
        {/* 文件选择区域 */}
        {!file && !parsedQuestions.length && (
          <FileButton onChange={handleFileSelect} accept=".xlsx,.xls,.csv">
            {(props) => (
              <Paper
                p="xl"
                radius="md"
                withBorder
                style={{
                  border: '2px dashed #d1d5db',
                  backgroundColor: '#f9fafb',
                  transition: 'all 0.2s',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#3b82f6';
                  e.currentTarget.style.backgroundColor = '#eff6ff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#d1d5db';
                  e.currentTarget.style.backgroundColor = '#f9fafb';
                }}
                onClick={props.onClick}
              >
                <Center>
                  <Stack align="center" gap="md">
                    <Box
                      style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: '50%',
                        backgroundColor: '#dbeafe',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <UploadSimple size={32} weight="bold" style={{ color: '#3b82f6' }} />
                    </Box>
                    <Stack align="center" gap="xs">
                      <Text size="md" fw={500} c="gray.7">
                        点击选择文件或拖拽文件到此处
                      </Text>
                      <Text size="sm" c="dimmed">
                        支持 .xlsx, .xls, .csv 格式
                      </Text>
                    </Stack>
                    <input {...props} style={{ display: 'none' }} />
                  </Stack>
                </Center>
              </Paper>
            )}
          </FileButton>
        )}

        {/* 已选择文件显示 */}
        {file && (
          <Card p="md" radius="md" withBorder style={{ backgroundColor: '#f0fdf4', borderColor: '#bbf7d0' }}>
            <Group justify="space-between" align="center">
              <Group gap="md">
                <Box
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '8px',
                    backgroundColor: '#10b981',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <FileText size={24} weight="fill" style={{ color: 'white' }} />
                </Box>
                <Stack gap={4}>
                  <Text size="sm" fw={500} c="gray.9">
                    {file.name}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {formatFileSize(file.size)}
                  </Text>
                </Stack>
              </Group>
              <Button
                variant="subtle"
                color="red"
                size="sm"
                onClick={handleReset}
                leftSection={<X size={16} />}
              >
                移除
              </Button>
            </Group>
          </Card>
        )}

        {/* 导入进度 */}
        {importing && (
          <Paper p="md" radius="md" withBorder style={{ backgroundColor: '#f9fafb' }}>
            <Stack gap="sm">
              <Group justify="space-between">
                <Group gap="xs">
                  <UploadSimple size={20} style={{ color: '#3b82f6' }} />
                  <Text size="sm" fw={500}>
                    正在导入题目...
                  </Text>
                </Group>
                <Text size="sm" fw={600} c="blue">
                  {Math.round(importProgress)}%
                </Text>
              </Group>
              <Progress
                value={importProgress}
                animated
                size="lg"
                radius="xl"
                color="blue"
                styles={{
                  root: {
                    backgroundColor: '#e5e7eb',
                  },
                }}
              />
            </Stack>
          </Paper>
        )}

        {/* 导入结果 */}
        {importResults && !importing && (
          <Card
            p="md"
            radius="md"
            withBorder
            style={{
              backgroundColor: importResults.success > 0 ? '#f0fdf4' : '#fef2f2',
              borderColor: importResults.success > 0 ? '#bbf7d0' : '#fecaca',
            }}
          >
            <Stack gap="md">
              <Group gap="md">
                <Box
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    backgroundColor: importResults.success > 0 ? '#10b981' : '#ef4444',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {importResults.success > 0 ? (
                    <CheckCircle size={24} weight="fill" style={{ color: 'white' }} />
                  ) : (
                    <FileX size={24} weight="fill" style={{ color: 'white' }} />
                  )}
                </Box>
                <Stack gap={4}>
                  <Text size="md" fw={600} c={importResults.success > 0 ? 'green.7' : 'red.7'}>
                    {importResults.success > 0 ? '导入完成' : '导入失败'}
                  </Text>
                  <Group gap="lg">
                    <Group gap={4}>
                      <Text size="sm" c="dimmed">
                        成功：
                      </Text>
                      <Text size="sm" fw={600} c="green.7">
                        {importResults.success} 道
                      </Text>
                    </Group>
                    {importResults.failed > 0 && (
                      <Group gap={4}>
                        <Text size="sm" c="dimmed">
                          失败：
                        </Text>
                        <Text size="sm" fw={600} c="red.7">
                          {importResults.failed} 道
                        </Text>
                      </Group>
                    )}
                  </Group>
                </Stack>
              </Group>
              {importResults.errors.length > 0 && (
                <>
                  <Divider />
                  <Box>
                    <Text size="sm" fw={500} mb="xs" c="red.7">
                      错误详情：
                    </Text>
                    <ScrollArea h={120}>
                      <Stack gap="xs">
                        {importResults.errors.map((error, index) => (
                          <Box
                            key={index}
                            p="xs"
                            style={{
                              backgroundColor: 'white',
                              borderRadius: '6px',
                              border: '1px solid #fecaca',
                            }}
                          >
                            <Text size="xs" c="red.7">
                              <Text component="span" fw={600}>
                                第{error.row}行：
                              </Text>
                              {error.error}
                            </Text>
                          </Box>
                        ))}
                      </Stack>
                    </ScrollArea>
                  </Box>
                </>
              )}
            </Stack>
          </Card>
        )}

        {/* 解析结果预览 */}
        {parsedQuestions.length > 0 && !importing && !importResults && (
          <Paper p="md" radius="md" withBorder>
            <Stack gap="md">
              <Group justify="space-between" align="center">
                <Text size="md" fw={600}>
                  解析结果预览
                </Text>
                <Group gap="xs">
                  <Badge
                    color="green"
                    variant="light"
                    size="lg"
                    leftSection={<CheckCircle size={14} weight="fill" />}
                  >
                    有效：{validQuestions.length}
                  </Badge>
                  {invalidQuestions.length > 0 && (
                    <Badge
                      color="red"
                      variant="light"
                      size="lg"
                      leftSection={<WarningCircle size={14} weight="fill" />}
                    >
                      错误：{invalidQuestions.length}
                    </Badge>
                  )}
                </Group>
              </Group>

              <Divider />

              <ScrollArea h={320}>
                <Table striped highlightOnHover>
                  <Table.Thead>
                    <Table.Tr style={{ backgroundColor: '#f9fafb' }}>
                      <Table.Th style={{ fontSize: '13px', fontWeight: 600 }}>行号</Table.Th>
                      <Table.Th style={{ fontSize: '13px', fontWeight: 600 }}>题型</Table.Th>
                      <Table.Th style={{ fontSize: '13px', fontWeight: 600 }}>题干</Table.Th>
                      <Table.Th style={{ fontSize: '13px', fontWeight: 600 }}>状态</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {parsedQuestions.map((question, index) => (
                      <Table.Tr
                        key={index}
                        style={{
                          backgroundColor:
                            question.errors && question.errors.length > 0
                              ? '#fef2f2'
                              : index % 2 === 0
                              ? 'white'
                              : '#f9fafb',
                        }}
                      >
                        <Table.Td style={{ fontSize: '12px' }}>{question.rowIndex}</Table.Td>
                        <Table.Td style={{ fontSize: '12px' }}>
                          <Badge size="sm" variant="light" color="blue">
                            {getTypeName(question.type)}
                          </Badge>
                        </Table.Td>
                        <Table.Td style={{ fontSize: '12px' }}>
                          <Text
                            size="xs"
                            style={{
                              maxWidth: '300px',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                            title={question.stem}
                          >
                            {question.stem || '-'}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          {question.errors && question.errors.length > 0 ? (
                            <Badge color="red" size="sm" variant="light">
                              {question.errors[0]}
                              {question.errors.length > 1 && ` (+${question.errors.length - 1})`}
                            </Badge>
                          ) : (
                            <Badge color="green" size="sm" variant="light" leftSection={<CheckCircle size={12} />}>
                              有效
                            </Badge>
                          )}
                        </Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </ScrollArea>

              {invalidQuestions.length > 0 && (
                <>
                  <Divider />
                  <Alert
                    icon={<WarningCircle size={20} weight="fill" />}
                    color="yellow"
                    variant="light"
                    radius="md"
                  >
                    <Text size="sm" fw={500} mb={4}>
                      发现 {invalidQuestions.length} 道题目存在错误
                    </Text>
                    <Text size="xs" c="dimmed">
                      请修复Excel文件中的错误后重新导入
                    </Text>
                  </Alert>
                </>
              )}
            </Stack>
          </Paper>
        )}

        {/* 操作按钮 */}
        <Divider />
        <Group justify="flex-end" gap="sm">
          <Button variant="subtle" color="gray" onClick={handleClose} disabled={importing}>
            取消
          </Button>
          {parsedQuestions.length > 0 && !importing && !importResults && (
            <Button
              onClick={handleImport}
              disabled={invalidQuestions.length > 0}
              leftSection={<UploadSimple size={18} />}
              style={{
                background: 'linear-gradient(90deg, #3b82f6 0%, #2563eb 100%)',
              }}
            >
              开始导入
            </Button>
          )}
          {importResults && (
            <Button
              onClick={handleClose}
              leftSection={<CheckCircle size={18} weight="fill" />}
              style={{
                background: 'linear-gradient(90deg, #10b981 0%, #059669 100%)',
              }}
            >
              完成
            </Button>
          )}
        </Group>
      </Stack>
    </Modal>
  );
}

