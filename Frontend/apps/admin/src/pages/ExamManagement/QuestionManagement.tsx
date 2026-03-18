import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Container, Box, Loader, Center, Button, Group, Select, TextInput, Stack, Text, Badge, ActionIcon, Table, Paper, Pagination, Tooltip, UnstyledButton } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { Plus, MagnifyingGlass, Pencil, Trash, UploadSimple, FileText, Eye, ArrowLeft } from '@phosphor-icons/react';
import { getQuestions, saveQuestion, deleteQuestion, getQuestion, type Question } from '../../api/question';
import { QuestionFormDialog } from './components/QuestionFormDialog';
import { DeleteConfirmModal } from '../../components/DeleteConfirmModal';
import { QuestionTemplateDialog } from './components/QuestionTemplateDialog';
import { QuestionImportDialog } from './components/QuestionImportDialog';
import { QuestionDetailDialog } from './components/QuestionDetailDialog';

interface QuestionManagementProps {
  bankId: number;
  bankName?: string;
  onBack?: () => void;
}

export default function QuestionManagement({ bankId, bankName, onBack }: QuestionManagementProps) {
  // 题目列表
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);

  // 筛选和搜索
  const [typeFilter, setTypeFilter] = useState<number | undefined>(undefined);
  const [difficultyFilter, setDifficultyFilter] = useState<number | undefined>(undefined);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const searchTimeoutRef = useRef<number | null>(null);

  // 分页状态
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // 对话框状态
  const [showFormDialog, setShowFormDialog] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [questionToDelete, setQuestionToDelete] = useState<{ id: number; stem: string } | null>(null);
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [viewingQuestion, setViewingQuestion] = useState<Question | null>(null);

  // 题型选项
  const typeOptions = [
    { value: '', label: '全部题型' },
    { value: '0', label: '单选题' },
    { value: '1', label: '多选题' },
    { value: '2', label: '判断题' },
    { value: '3', label: '填空题' },
    { value: '4', label: '简答题' },
  ];

  // 难度选项
  const difficultyOptions = [
    { value: '', label: '全部难度' },
    { value: '0', label: '简单' },
    { value: '1', label: '中等' },
    { value: '2', label: '困难' },
  ];

  // 加载题目列表
  const loadQuestions = useCallback(async () => {
    try {
      setLoading(true);
      const params: {
        bankId: number;
        type?: number;
        difficulty?: number;
        keyword?: string;
      } = {
        bankId,
      };

      if (typeFilter !== undefined) {
        params.type = typeFilter;
      }
      if (difficultyFilter !== undefined) {
        params.difficulty = difficultyFilter;
      }
      if (debouncedKeyword.trim()) {
        params.keyword = debouncedKeyword.trim();
      }

      const response = await getQuestions(params);
      if (response.code === 200 && response.data) {
        setQuestions(response.data);
      } else {
        setQuestions([]);
      }
    } catch (error: any) {
      console.error('加载题目失败:', error);
      notifications.show({
        title: '错误',
        message: error.message || '加载题目失败',
        color: 'red',
      });
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  }, [bankId, typeFilter, difficultyFilter, debouncedKeyword]);

  // 搜索防抖
  useEffect(() => {
    if (searchTimeoutRef.current) {
      window.clearTimeout(searchTimeoutRef.current);
    }

    if (!searchKeyword.trim()) {
      setDebouncedKeyword('');
      return;
    }

    searchTimeoutRef.current = window.setTimeout(() => {
      setDebouncedKeyword(searchKeyword);
    }, 500);

    return () => {
      if (searchTimeoutRef.current) {
        window.clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchKeyword]);

  // 当筛选条件或搜索关键词变化时，重新加载题目
  useEffect(() => {
    loadQuestions();
    setCurrentPage(1); // 重置到第一页
  }, [loadQuestions]);

  // 分页计算
  const totalItems = questions.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  const paginatedQuestions = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return questions.slice(startIndex, endIndex);
  }, [questions, currentPage, pageSize]);

  // 当每页条数变化时，重置到第一页
  useEffect(() => {
    setCurrentPage(1);
  }, [pageSize]);

  // 打开创建题目对话框
  const handleCreateQuestion = () => {
    setEditingQuestion(null);
    setShowFormDialog(true);
  };

  // 打开编辑题目对话框
  const handleEditQuestion = async (questionId: number) => {
    try {
      const response = await getQuestion(questionId);
      if (response.code === 200 && response.data) {
        setEditingQuestion(response.data);
        setShowFormDialog(true);
      } else {
        notifications.show({
          title: '错误',
          message: '获取题目详情失败',
          color: 'red',
        });
      }
    } catch (error: any) {
      console.error('获取题目详情失败:', error);
      notifications.show({
        title: '错误',
        message: error.message || '获取题目详情失败',
        color: 'red',
      });
    }
  };

  // 保存题目（创建或更新）
  const handleSaveQuestion = async (data: {
    id?: number;
    bankId: number;
    type: number;
    stem: string;
    options?: string;
    answerExplanation?: string;
    difficulty?: number;
    scoreDefault?: number;
    tags?: string;
  }) => {
    try {
      const response = await saveQuestion(data);
      if (response.code === 200) {
        await loadQuestions();
        setShowFormDialog(false);
        setEditingQuestion(null);
        notifications.show({
          title: '成功',
          message: data.id ? '题目更新成功' : '题目创建成功',
          color: 'green',
        });
      }
    } catch (error: any) {
      console.error('保存题目失败:', error);
      notifications.show({
        title: '错误',
        message: error.message || '保存题目失败',
        color: 'red',
      });
    }
  };

  // 查看题目详情
  const handleViewQuestion = async (questionId: number) => {
    try {
      const response = await getQuestion(questionId);
      if (response.code === 200 && response.data) {
        setViewingQuestion(response.data);
        setShowDetailDialog(true);
      } else {
        notifications.show({
          title: '错误',
          message: '获取题目详情失败',
          color: 'red',
        });
      }
    } catch (error: any) {
      console.error('获取题目详情失败:', error);
      notifications.show({
        title: '错误',
        message: error.message || '获取题目详情失败',
        color: 'red',
      });
    }
  };

  // 删除题目
  const handleDeleteQuestion = (question: Question) => {
    setQuestionToDelete({ id: question.id, stem: question.stem });
    setShowDeleteModal(true);
  };

  const confirmDeleteQuestion = async () => {
    if (!questionToDelete) return;

    try {
      const response = await deleteQuestion(questionToDelete.id);
      if (response.code === 200) {
        await loadQuestions();
        notifications.show({
          title: '成功',
          message: '题目已删除',
          color: 'green',
        });
      }
    } catch (error: any) {
      console.error('删除题目失败:', error);
      notifications.show({
        title: '错误',
        message: error.message || '删除题目失败',
        color: 'red',
      });
    } finally {
      setShowDeleteModal(false);
      setQuestionToDelete(null);
    }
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

  // 获取难度名称
  const getDifficultyName = (difficulty: number) => {
    const difficultyMap: Record<number, string> = {
      0: '简单',
      1: '中等',
      2: '困难',
    };
    return difficultyMap[difficulty] || '未知';
  };

  return (
    <Box style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      <Container size="xl" py="xl" px="xl">
        {/* 头部操作区 */}
        <Stack gap="md" mb="xl">
          {onBack && (
            <Group justify="flex-start">
                          <UnstyledButton onClick={onBack} size="sm">
                              <ArrowLeft size={20} color="skyblue" />
            
              </UnstyledButton>
            </Group>
          )}
          <Group justify="space-between" align="center">
            <Box>
              <Text size="xl" fw={600} mb={4}>
                {bankName || '题目管理'}
              </Text>
              <Text size="sm" c="dimmed">
                共 {totalItems} 道题目
              </Text>
            </Box>
            <Group gap="sm">
              <Button
                variant="light"
                leftSection={<FileText size={16} />}
                onClick={() => setShowTemplateDialog(true)}
              >
                查看模板
              </Button>
              <Button
                variant="light"
                leftSection={<UploadSimple size={16} />}
                onClick={() => setShowImportDialog(true)}
              >
                导入题目
              </Button>
              <Button leftSection={<Plus size={16} />} onClick={handleCreateQuestion}>
                创建题目
              </Button>
            </Group>
          </Group>

          {/* 筛选和搜索 */}
          <Group gap="md">
            <Select
              placeholder="选择题型"
              data={typeOptions}
              value={typeFilter !== undefined ? typeFilter.toString() : ''}
              onChange={(value) => setTypeFilter(value ? Number(value) : undefined)}
              clearable
              style={{ flex: 1 }}
            />
            <Select
              placeholder="选择难度"
              data={difficultyOptions}
              value={difficultyFilter !== undefined ? difficultyFilter.toString() : ''}
              onChange={(value) => setDifficultyFilter(value ? Number(value) : undefined)}
              clearable
              style={{ flex: 1 }}
            />
            <TextInput
              placeholder="搜索题目..."
              leftSection={<MagnifyingGlass size={16} />}
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              style={{ flex: 2 }}
            />
          </Group>
        </Stack>

        {/* 题目表格 */}
        {loading ? (
          <Center h={400}>
            <Loader size="lg" />
          </Center>
        ) : questions.length === 0 ? (
          <Center h={400}>
            <Stack align="center" gap="md">
              <Text size="lg" c="dimmed">
                暂无题目
              </Text>
              <Button onClick={handleCreateQuestion}>创建第一道题目</Button>
            </Stack>
          </Center>
        ) : (
          <Paper shadow="xs" p="md" radius="md" withBorder>
            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th style={{ width: '40%' }}>题目</Table.Th>
                  <Table.Th style={{ width: '12%' }}>题型</Table.Th>
                  <Table.Th style={{ width: '12%' }}>难度</Table.Th>
                  <Table.Th style={{ width: '12%' }}>分值</Table.Th>
                  <Table.Th style={{ width: '24%' }}>操作</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {paginatedQuestions.map((question) => (
                  <Table.Tr key={question.id}>
                    <Table.Td>
                      <Text
                        size="sm"
                        style={{
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          lineHeight: 1.5,
                        }}
                        title={question.stem}
                      >
                        {question.stem}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Badge
                        color={
                          question.type === 0
                            ? 'blue'
                            : question.type === 1
                            ? 'purple'
                            : question.type === 2
                            ? 'green'
                            : question.type === 3
                            ? 'orange'
                            : 'red'
                        }
                        variant="light"
                        size="sm"
                      >
                        {getTypeName(question.type)}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Badge
                        color={question.difficulty === 0 ? 'green' : question.difficulty === 1 ? 'yellow' : 'red'}
                        variant="light"
                        size="sm"
                      >
                        {getDifficultyName(question.difficulty)}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm">{question.scoreDefault}分</Text>
                    </Table.Td>
                    <Table.Td>
                      <Group gap="xs">
                        <Tooltip label="查看">
                          <ActionIcon
                            variant="subtle"
                            color="blue"
                            onClick={() => handleViewQuestion(question.id)}
                          >
                            <Eye size={18} />
                          </ActionIcon>
                        </Tooltip>
                        <Tooltip label="编辑">
                          <ActionIcon
                            variant="subtle"
                            color="blue"
                            onClick={() => handleEditQuestion(question.id)}
                          >
                            <Pencil size={18} />
                          </ActionIcon>
                        </Tooltip>
                        <Tooltip label="删除">
                          <ActionIcon
                            variant="subtle"
                            color="red"
                            onClick={() => handleDeleteQuestion(question)}
                          >
                            <Trash size={18} />
                          </ActionIcon>
                        </Tooltip>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>

            {/* 分页 */}
            {totalItems > 0 && (
              <Box
                mt="md"
                pt="md"
                style={{
                  borderTop: '1px solid #e5e7eb',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '16px',
                }}
              >
                <Group gap="xs">
                  <Text size="sm" c="dimmed">
                    每页显示:
                  </Text>
                  <Select
                    value={String(pageSize)}
                    onChange={(value) => {
                      if (value) {
                        setPageSize(Number(value));
                      }
                    }}
                    data={[
                      { value: '10', label: '10条' },
                      { value: '20', label: '20条' },
                      { value: '50', label: '50条' },
                      { value: '100', label: '100条' },
                    ]}
                    size="sm"
                    w={100}
                    styles={{
                      input: {
                        padding: '4px 8px',
                        fontSize: '14px',
                      },
                    }}
                  />
                  <Text size="sm" c="dimmed" ml="md">
                    共 {totalItems} 条，第 {currentPage} / {totalPages} 页
                  </Text>
                </Group>
                <Pagination
                  value={currentPage}
                  onChange={setCurrentPage}
                  total={totalPages}
                  size="sm"
                  styles={{
                    control: {
                      padding: '4px 8px',
                      fontSize: '14px',
                      '&[data-disabled]': {
                        opacity: 0.3,
                        cursor: 'not-allowed',
                      },
                    },
                  }}
                />
              </Box>
            )}
          </Paper>
        )}
      </Container>

      {/* 创建/编辑题目对话框 */}
      <QuestionFormDialog
        opened={showFormDialog}
        onClose={() => {
          setShowFormDialog(false);
          setEditingQuestion(null);
        }}
        onSave={handleSaveQuestion}
        bankId={bankId}
        question={editingQuestion}
      />

      {/* 删除确认对话框 */}
      <DeleteConfirmModal
        opened={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setQuestionToDelete(null);
        }}
        onConfirm={confirmDeleteQuestion}
        title="确认删除题目"
        itemName={questionToDelete?.stem || ''}
      />

      {/* Excel模板对话框 */}
      <QuestionTemplateDialog
        opened={showTemplateDialog}
        onClose={() => setShowTemplateDialog(false)}
      />

      {/* Excel导入对话框 */}
      <QuestionImportDialog
        opened={showImportDialog}
        onClose={() => setShowImportDialog(false)}
        bankId={bankId}
        onSuccess={() => {
          loadQuestions();
        }}
      />

      {/* 题目详情对话框 */}
      <QuestionDetailDialog
        opened={showDetailDialog}
        onClose={() => {
          setShowDetailDialog(false);
          setViewingQuestion(null);
        }}
        question={viewingQuestion}
      />
    </Box>
  );
}

