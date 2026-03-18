import { useState, useEffect, useCallback } from 'react';
import { Container, Box, Loader, Center, Button, Group, Select, Stack, Text, Card } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen } from '@phosphor-icons/react';
import { getDirectories, getChaptersByPid, type CourseChapter } from '../../api/courseChapter';
import { getQuestionBanks, type QuestionBank as QuestionBankType } from '../../api/questionBank';
import { getApplicationList } from '../../api/application';
import type { ApplicationRaw } from '../../api/types/application';

interface Enterprise {
  id: number;
  enterpriseId: number;
  name: string;
}

export default function QuestionManagementEntry() {
  const navigate = useNavigate();
  
  // 企业数据
  const [enterprises, setEnterprises] = useState<Enterprise[]>([]);
  const [selectedEnterpriseId, setSelectedEnterpriseId] = useState<number | null>(null);
  const [loadingEnterprises, setLoadingEnterprises] = useState(true);
  
  // 课程数据
  const [courses, setCourses] = useState<Array<{ id: string; name: string; chapters: Array<{ id: string; name: string }> }>>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  
  // 选择状态
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [selectedChapterId, setSelectedChapterId] = useState<string>('');
  const [questionBanks, setQuestionBanks] = useState<QuestionBankType[]>([]);
  const [loadingBanks, setLoadingBanks] = useState(false);
  const [selectedBankId, setSelectedBankId] = useState<string>('');

  // 加载企业列表
  const loadEnterprises = useCallback(async () => {
    try {
      setLoadingEnterprises(true);
      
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
          applications = applicationsResponse.data.list;
        }
      }
      
      // 过滤出有 enterpriseId 的企业
      const enterprisesData = applications
        .filter((app: ApplicationRaw) => app.enterpriseId != null && app.enterpriseId !== undefined)
        .map((app: ApplicationRaw) => ({
          id: app.id,
          enterpriseId: app.enterpriseId!,
          name: app.companyName,
        }));
      
      setEnterprises(enterprisesData);
      
      // 如果还没有选中企业且有可用企业，默认选择第一个
      if (enterprisesData.length > 0 && selectedEnterpriseId === null) {
        setSelectedEnterpriseId(enterprisesData[0].enterpriseId);
      }
    } catch (error: any) {
      console.error('加载企业列表失败:', error);
      notifications.show({
        title: '错误',
        message: error.message || '加载企业列表失败',
        color: 'red',
      });
    } finally {
      setLoadingEnterprises(false);
    }
  }, [selectedEnterpriseId]);

  // 加载课程数据（基于选中的企业）
  const loadCourses = useCallback(async (enterpriseId: number) => {
    try {
      setLoadingCourses(true);
      
      // 获取选中企业的课程
      const directoriesResponse = await getDirectories(enterpriseId, false);
      const courseChapters: CourseChapter[] = directoriesResponse.data || [];
      
      // 为每个课程获取子章节
      const coursesData = await Promise.all(
        courseChapters.map(async (courseChapter) => {
          const chaptersResponse = await getChaptersByPid(courseChapter.id, false);
          const chapters: CourseChapter[] = chaptersResponse.data || [];
          
          return {
            id: courseChapter.id.toString(),
            name: courseChapter.name,
            chapters: chapters.map((ch) => ({
              id: ch.id.toString(),
              name: ch.name,
            })),
          };
        })
      );
      
      setCourses(coursesData);
    } catch (error: any) {
      console.error('加载课程失败:', error);
      notifications.show({
        title: '错误',
        message: error.message || '加载课程失败',
        color: 'red',
      });
      setCourses([]);
    } finally {
      setLoadingCourses(false);
    }
  }, []);

  // 加载题库列表
  const loadQuestionBanks = useCallback(async () => {
    if (!selectedCourseId && !selectedChapterId) {
      setQuestionBanks([]);
      setSelectedBankId('');
      return;
    }

    try {
      setLoadingBanks(true);
      
      const chapterIds: number[] = [];
      
      if (selectedChapterId) {
        chapterIds.push(Number(selectedChapterId));
      } else if (selectedCourseId) {
        const course = courses.find((c) => c.id === selectedCourseId);
        if (course) {
          chapterIds.push(Number(course.id));
          course.chapters.forEach((chapter) => {
            chapterIds.push(Number(chapter.id));
          });
        }
      }
      
      // 并行查询所有章节的题库
      const allBanksPromises = chapterIds.map(async (chapterId) => {
        try {
          const response = await getQuestionBanks({
            courseChapterId: chapterId,
          });
          return response.code === 200 && response.data ? response.data : [];
        } catch (error) {
          console.error(`加载章节 ${chapterId} 的题库失败:`, error);
          return [];
        }
      });
      
      const allBanksResults = await Promise.all(allBanksPromises);
      const allBanks = allBanksResults.flat();
      
      setQuestionBanks(allBanks);
      if (allBanks.length > 0 && !selectedBankId) {
        setSelectedBankId(allBanks[0].id.toString());
      }
    } catch (error: any) {
      console.error('加载题库失败:', error);
      notifications.show({
        title: '错误',
        message: error.message || '加载题库失败',
        color: 'red',
      });
      setQuestionBanks([]);
    } finally {
      setLoadingBanks(false);
    }
  }, [courses, selectedCourseId, selectedChapterId, selectedBankId]);

  // 初始化加载企业列表
  useEffect(() => {
    loadEnterprises();
  }, [loadEnterprises]);

  // 当选中企业变化时，加载该企业的课程
  useEffect(() => {
    if (selectedEnterpriseId !== null) {
      setSelectedCourseId('');
      setSelectedChapterId('');
      setQuestionBanks([]);
      setSelectedBankId('');
      loadCourses(selectedEnterpriseId);
    } else {
      setCourses([]);
      setQuestionBanks([]);
      setSelectedBankId('');
    }
  }, [selectedEnterpriseId, loadCourses]);

  // 当选择变化时，加载题库列表
  useEffect(() => {
    if (selectedEnterpriseId !== null && courses.length > 0 && !loadingCourses) {
      loadQuestionBanks();
    } else {
      setQuestionBanks([]);
      setSelectedBankId('');
    }
  }, [selectedEnterpriseId, courses, loadingCourses, selectedCourseId, selectedChapterId, loadQuestionBanks]);

  // 进入题目管理
  const handleEnterManagement = () => {
    if (!selectedBankId) {
      notifications.show({
        title: '提示',
        message: '请先选择题库',
        color: 'orange',
      });
      return;
    }

    const bank = questionBanks.find((b) => b.id.toString() === selectedBankId);
    if (bank) {
      const course = courses.find((c) => c.id === selectedCourseId);
      const chapter = course?.chapters.find((ch) => ch.id === selectedChapterId);
      const bankName = course?.name + (chapter ? ` - ${chapter.name}` : '') + ` - ${bank.name}`;
      
      navigate(`/exam/question-management/${selectedBankId}`, {
        state: { bankName },
      });
    }
  };

  // 课程选项
  const courseOptions = courses.map((course) => ({
    value: course.id,
    label: course.name,
  }));

  // 章节选项
  const chapterOptions = selectedCourseId
    ? courses
        .find((c) => c.id === selectedCourseId)
        ?.chapters.map((chapter) => ({
          value: chapter.id,
          label: chapter.name,
        })) || []
    : [];

  // 题库选项
  const bankOptions = questionBanks.map((bank) => {
    const course = courses.find((c) => c.id === selectedCourseId);
    const chapter = course?.chapters.find((ch) => ch.id === selectedChapterId);
    const displayName = course?.name + (chapter ? ` - ${chapter.name}` : '') + ` - ${bank.name}`;
    
    return {
      value: bank.id.toString(),
      label: displayName,
    };
  });

  if (loadingEnterprises) {
    return (
      <Box style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
        <Container size="xl" py="xl" px="xl">
          <Center h={400}>
            <Loader size="lg" />
          </Center>
        </Container>
      </Box>
    );
  }

  return (
    <Box style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      <Container size="xl" py="xl" px="xl">
        <Card shadow="sm" padding="xl" radius="md" withBorder>
          <Stack gap="xl">
            <Group align="center" gap="md">
              <BookOpen size={32} weight="duotone" style={{ color: '#3b82f6' }} />
              <Text size="xl" fw={600}>
                题目管理
              </Text>
            </Group>

            <Text size="sm" c="dimmed">
              请选择课程、章节和题库，然后进入题目管理页面
            </Text>

            <Stack gap="md">
              <Select
                label="选择企业"
                placeholder="请选择企业"
                data={enterprises.map((e) => ({ value: e.enterpriseId.toString(), label: e.name }))}
                value={selectedEnterpriseId?.toString() || null}
                onChange={(value) => {
                  setSelectedEnterpriseId(value ? Number(value) : null);
                  setSelectedCourseId('');
                  setSelectedChapterId('');
                  setQuestionBanks([]);
                  setSelectedBankId('');
                }}
                required
                searchable
              />

              {selectedEnterpriseId && (
                <Select
                  label="选择课程"
                  placeholder="请选择课程"
                  data={courseOptions}
                  value={selectedCourseId}
                  onChange={(value) => {
                    setSelectedCourseId(value || '');
                    setSelectedChapterId('');
                    setQuestionBanks([]);
                    setSelectedBankId('');
                  }}
                  clearable
                  searchable
                />
              )}

              {selectedEnterpriseId && selectedCourseId && (
                <Select
                  label="选择章节（可选）"
                  placeholder="请选择章节，或留空选择课程下所有章节"
                  data={chapterOptions}
                  value={selectedChapterId}
                  onChange={(value) => {
                    setSelectedChapterId(value || '');
                    setQuestionBanks([]);
                    setSelectedBankId('');
                  }}
                  clearable
                  searchable
                />
              )}

              {selectedEnterpriseId && selectedCourseId && (
                loadingBanks ? (
                  <Center h={100}>
                    <Loader size="sm" />
                  </Center>
                ) : questionBanks.length > 0 ? (
                  <Select
                    label="选择题库"
                    placeholder="请选择题库"
                    data={bankOptions}
                    value={selectedBankId}
                    onChange={(value) => setSelectedBankId(value || '')}
                    required
                    searchable
                  />
                ) : (
                  <Card padding="md" style={{ backgroundColor: '#f9fafb' }}>
                    <Text size="sm" c="dimmed" ta="center">
                      当前选择的课程{selectedChapterId ? '章节' : ''}下暂无题库
                    </Text>
                  </Card>
                )
              )}

              {selectedBankId && (
                <Button
                  size="md"
                  onClick={handleEnterManagement}
                  rightSection={<ArrowRight size={20} />}
                  fullWidth
                >
                  进入题目管理
                </Button>
              )}
            </Stack>
          </Stack>
        </Card>
      </Container>
    </Box>
  );
}

