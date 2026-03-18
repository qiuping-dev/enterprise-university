import { useState, useEffect, useCallback } from 'react';
import {
  Paper,
  TextInput,
  Text,
  Stack,
  ScrollArea,
  ActionIcon,
  Badge,
  Center,
  Group,
  Loader,
} from '@mantine/core';
import {
  MagnifyingGlass,
  X,
  BookOpen,
} from '@phosphor-icons/react';
import { getQuestionBanks, type QuestionBank as QuestionBankType } from '../../../api/questionBank';
import { getApplicationList } from '../../../api/application';
import type { ApplicationRaw } from '../../../api/types/application';
import { getDirectories, getChaptersByPid } from '../../../api/courseChapter';
import { getQuestions } from '../../../api/question';

export interface QuestionBank {
  id: number;
  name: string;
  questionCount: number;
  courseChapterId: number;
  courseName?: string;
  chapterName?: string;
}

interface QuestionBankListProps {
  loadedBankIds: number[];
  onBankSelect: (bank: QuestionBank) => void;
  enterpriseId?: number | null; // 可选的企业ID，如果提供则只加载该企业的题库
}

export function QuestionBankList({ loadedBankIds, onBankSelect, enterpriseId }: QuestionBankListProps) {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [banks, setBanks] = useState<QuestionBank[]>([]);
  const [loading, setLoading] = useState(true);

  // 加载所有题库
  const loadAllBanks = useCallback(async () => {
    try {
      setLoading(true);
      
      // 获取所有审核通过的企业
      const applicationsResponse = await getApplicationList({
        page: 1,
        pageSize: 1000,
        status: 1, // 审核通过
      });
      
      let applications: ApplicationRaw[] = [];
      if (applicationsResponse.data) {
        if (Array.isArray(applicationsResponse.data)) {
          applications = applicationsResponse.data;
        } else if ('list' in applicationsResponse.data) {
          applications = (applicationsResponse.data as any).list;
        }
      }
      
      // 过滤出有 enterpriseId 的企业
      let enterprises = applications.filter(
        (app: ApplicationRaw) => app.enterpriseId != null && app.enterpriseId !== undefined
      );
      
      // 如果指定了企业ID，只处理该企业
      if (enterpriseId !== null && enterpriseId !== undefined) {
        enterprises = enterprises.filter((app: ApplicationRaw) => app.enterpriseId === enterpriseId);
      }
      
      // 获取企业的课程和章节
      const allBanksData: QuestionBank[] = [];
      
      for (const enterprise of enterprises) {
        const currentEnterpriseId = enterprise.enterpriseId!;
        try {
          const directoriesResponse = await getDirectories(currentEnterpriseId, false);
          const courseChapters = directoriesResponse.data || [];
          
          // 遍历所有课程和章节
          for (const courseChapter of courseChapters) {
            // 获取课程级别的题库
            try {
              const courseBanksResponse = await getQuestionBanks({
                courseChapterId: courseChapter.id,
              });
              const courseBanks: QuestionBankType[] = courseBanksResponse.data || [];
              
              for (const bank of courseBanks) {
                // 获取题库的题目数量
                let questionCount = 0;
                try {
                  const questionsResponse = await getQuestions({
                    bankId: bank.id,
                  });
                  questionCount = (questionsResponse.data || []).length;
                } catch (error) {
                }
                
                if (questionCount > 0) {
                  allBanksData.push({
                    id: bank.id,
                    name: bank.name,
                    questionCount,
                    courseChapterId: courseChapter.id,
                    courseName: courseChapter.name,
                    chapterName: courseChapter.name,
                  });
                }
              }
            } catch (error) {
            }
            
            // 获取章节级别的题库
            try {
              const chaptersResponse = await getChaptersByPid(courseChapter.id, false);
              const chapters = chaptersResponse.data || [];
              
              for (const chapter of chapters) {
                try {
                  const chapterBanksResponse = await getQuestionBanks({
                    courseChapterId: chapter.id,
                  });
                  const chapterBanks: QuestionBankType[] = chapterBanksResponse.data || [];
                  
                  for (const bank of chapterBanks) {
                    // 获取题库的题目数量
                    let questionCount = 0;
                    try {
                      const questionsResponse = await getQuestions({
                        bankId: bank.id,
                      });
                      questionCount = (questionsResponse.data || []).length;
                    } catch (error) {
                    }
                    
                    if (questionCount > 0) {
                      allBanksData.push({
                        id: bank.id,
                        name: bank.name,
                        questionCount,
                        courseChapterId: chapter.id,
                        courseName: courseChapter.name,
                        chapterName: chapter.name,
                      });
                    }
                  }
                } catch (error) {
                }
              }
            } catch (error) {
            }
          }
        } catch (error) {
        }
      }
      
      setBanks(allBanksData);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllBanks();
  }, [loadAllBanks, enterpriseId]);

  // 筛选题库
  const filteredBanks = banks.filter((bank) =>
    bank.name.toLowerCase().includes(searchKeyword.toLowerCase()) ||
    bank.courseName?.toLowerCase().includes(searchKeyword.toLowerCase()) ||
    bank.chapterName?.toLowerCase().includes(searchKeyword.toLowerCase())
  );

  return (
    <div className="w-80 h-full flex flex-col overflow-hidden bg-white/90 backdrop-blur-xl rounded-3xl shadow-lg shadow-blue-100/50 border border-white/50 min-h-0">
      <div className="px-6 py-4 border-b border-gray-100 flex-shrink-0">
        <Text fw={600} c="gray.8" mb="md">
          选择题库
        </Text>
        <TextInput
          placeholder="搜索题库、课程或章节..."
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
          leftSection={<MagnifyingGlass size={16} />}
          rightSection={
            searchKeyword ? (
              <ActionIcon
                variant="subtle"
                size="sm"
                onClick={() => setSearchKeyword('')}
              >
                <X size={16} />
              </ActionIcon>
            ) : null
          }
          styles={{
            input: {
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              fontSize: '14px',
              '&:focus': {
                backgroundColor: 'white',
                borderColor: '#93c5fd',
              },
            },
          }}
        />
        <Text size="sm" c="dimmed" mt="xs">
          共 {filteredBanks.length} 个题库
          {loadedBankIds.length > 0 && (
            <Text component="span" c="blue" fw={500} ml="xs">
              · 已加载 {loadedBankIds.length} 个
            </Text>
          )}
        </Text>
      </div>

      <ScrollArea className="flex-1 min-h-0" p="md">
        {loading ? (
          <Center py="xl">
            <Stack align="center" gap="md">
              <Loader size="lg" />
              <Text size="sm" c="dimmed">
                加载题库中...
              </Text>
            </Stack>
          </Center>
        ) : filteredBanks.length === 0 ? (
          <Center py="xl">
            <Stack align="center" gap="md">
              <BookOpen size={64} weight="duotone" style={{ opacity: 0.3 }} />
              <Text size="sm" c="dimmed">
                {searchKeyword ? '未找到相关题库' : '暂无题库'}
              </Text>
            </Stack>
          </Center>
        ) : (
          <Stack gap="sm">
            {filteredBanks.map((bank) => {
              const isLoaded = loadedBankIds.includes(bank.id);
              return (
                <Paper
                  key={bank.id}
                  p="sm"
                  style={{
                    backgroundColor: isLoaded
                      ? '#dbeafe' // 浅蓝色背景
                      : 'rgba(248, 250, 252, 0.5)',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    transform: isLoaded ? 'scale(1.02)' : 'scale(1)',
                    boxShadow: isLoaded
                      ? '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                      : 'none',
                  }}
                  onClick={() => onBankSelect(bank)}
                  onMouseEnter={(e) => {
                    if (!isLoaded) {
                      e.currentTarget.style.backgroundColor = '#f1f5f9';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isLoaded) {
                      e.currentTarget.style.backgroundColor = 'rgba(248, 250, 252, 0.5)';
                    }
                  }}
                >
                  <Stack gap="xs">
                    <Group justify="space-between" wrap="nowrap">
                      <Text
                        size="sm"
                        fw={500}
                        style={{
                          flex: 1,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          color: isLoaded ? '#1e40af' : '#374151', // 已加载时深蓝色文字
                          userSelect: 'none',
                        }}
                      >
                        {bank.name}
                      </Text>
                      <Badge
                        size="xs"
                        variant={isLoaded ? 'light' : 'light'}
                        color={isLoaded ? 'blue' : 'blue'}
                        style={{
                          borderRadius: '9999px',
                          padding: '2px 8px',
                          backgroundColor: isLoaded
                            ? '#3b82f6' // 已加载时蓝色背景
                            : undefined,
                          color: isLoaded
                            ? 'white' // 已加载时白色文字
                            : '#2563eb',
                        }}
                      >
                        {bank.questionCount}题
                      </Badge>
                    </Group>
                    {(bank.courseName || bank.chapterName) && (
                      <Text
                        size="xs"
                        style={{
                          color: isLoaded ? '#1e40af' : '#9ca3af', // 已加载时深蓝色文字
                          userSelect: 'none',
                        }}
                      >
                        {bank.courseName}
                        {bank.chapterName && bank.chapterName !== bank.courseName && ` / ${bank.chapterName}`}
                      </Text>
                    )}
                  </Stack>
                </Paper>
              );
            })}
          </Stack>
        )}
      </ScrollArea>
    </div>
  );
}

