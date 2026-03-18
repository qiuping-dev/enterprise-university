import { useState, useEffect } from 'react';
import {
  Paper,
  TextInput,
  Text,
  Stack,
  ScrollArea,
  ActionIcon,
  Badge,
  Collapse,
  Center,
  Group,
  Loader,
} from '@mantine/core';
import {
  MagnifyingGlass,
  X,
  CaretRight,
  BookOpen,
} from '@phosphor-icons/react';
import { getQuestionBanks, type QuestionBank as ApiQuestionBank } from '../../../api/questionBank';
import { getQuestions } from '../../../api/question';

export interface Chapter {
  id: number;
  name: string;
  questionCount: number;
}

export interface Course {
  id: number;
  name: string;
  questionCount: number;
  category: string;
  chapters: Chapter[];
}

export interface QuestionBank {
  id: number;
  name: string;
  questionCount: number;
  courseChapterId: number;
}

interface CourseListProps {
  courses: Course[];
  selectedCourse: Course | null;
  selectedChapter: Chapter | null;
  selectedBank: QuestionBank | null;
  onCourseSelect: (course: Course) => void;
  onChapterSelect: (course: Course, chapter: Chapter) => void;
  onBankSelect: (bank: QuestionBank) => void;
}

export function CourseList({ courses, selectedCourse, selectedChapter, selectedBank, onCourseSelect, onChapterSelect, onBankSelect }: CourseListProps) {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [expandedCourses, setExpandedCourses] = useState<Set<number>>(new Set());
  const [expandedChapters, setExpandedChapters] = useState<Set<number>>(new Set());
  const [courseBanks, setCourseBanks] = useState<Record<number, QuestionBank[]>>({});
  const [chapterBanks, setChapterBanks] = useState<Record<number, QuestionBank[]>>({});
  const [loadingBanks, setLoadingBanks] = useState<Set<number>>(new Set());

  // 筛选课程
  const filteredCourses = courses.filter(
    (course) =>
      course.name.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      course.category.includes(searchKeyword) ||
      course.chapters.some((chapter) =>
        chapter.name.toLowerCase().includes(searchKeyword.toLowerCase())
      )
  );

  // 按分类分组课程
  const groupedCourses = filteredCourses.reduce(
    (acc, course) => {
      if (!acc[course.category]) {
        acc[course.category] = [];
      }
      acc[course.category].push(course);
      return acc;
    },
    {} as Record<string, Course[]>
  );

  // 切换课程展开/收起
  const toggleCourse = (courseId: number) => {
    const newExpanded = new Set(expandedCourses);
    if (newExpanded.has(courseId)) {
      newExpanded.delete(courseId);
    } else {
      newExpanded.add(courseId);
      // 展开时加载课程级别的题库
      if (!courseBanks[courseId]) {
        loadCourseBanks(courseId);
      }
    }
    setExpandedCourses(newExpanded);
  };

  // 切换章节展开/收起
  const toggleChapter = (chapterId: number) => {
    const newExpanded = new Set(expandedChapters);
    if (newExpanded.has(chapterId)) {
      newExpanded.delete(chapterId);
    } else {
      newExpanded.add(chapterId);
      // 展开时加载章节的题库
      if (!chapterBanks[chapterId]) {
        loadChapterBanks(chapterId);
      }
    }
    setExpandedChapters(newExpanded);
  };

  // 加载课程级别的题库
  const loadCourseBanks = async (courseId: number) => {
    if (loadingBanks.has(courseId)) return;
    
    setLoadingBanks((prev) => new Set(prev).add(courseId));
    try {
      const banksResponse = await getQuestionBanks({
        courseChapterId: courseId,
      });
      
      if (banksResponse.code === 200 && banksResponse.data) {
        const banks: ApiQuestionBank[] = banksResponse.data;
        
        // 获取每个题库的题目数量
        const banksWithCount = await Promise.all(
          banks.map(async (bank) => {
            try {
              const questionsResponse = await getQuestions({
                bankId: bank.id,
              });
              const questionCount = (questionsResponse.data || []).length;
              return {
                id: bank.id,
                name: bank.name,
                questionCount,
                courseChapterId: bank.courseChapterId,
              };
            } catch (error) {
              console.error(`获取题库 ${bank.id} 的题目数量失败:`, error);
              return {
                id: bank.id,
                name: bank.name,
                questionCount: 0,
                courseChapterId: bank.courseChapterId,
              };
            }
          })
        );
        
        setCourseBanks((prev) => ({
          ...prev,
          [courseId]: banksWithCount,
        }));
      }
    } catch (error) {
      console.error(`加载课程 ${courseId} 的题库失败:`, error);
    } finally {
      setLoadingBanks((prev) => {
        const newSet = new Set(prev);
        newSet.delete(courseId);
        return newSet;
      });
    }
  };

  // 加载章节的题库
  const loadChapterBanks = async (chapterId: number) => {
    if (loadingBanks.has(chapterId)) return;
    
    setLoadingBanks((prev) => new Set(prev).add(chapterId));
    try {
      const banksResponse = await getQuestionBanks({
        courseChapterId: chapterId,
      });
      
      if (banksResponse.code === 200 && banksResponse.data) {
        const banks: ApiQuestionBank[] = banksResponse.data;
        
        // 获取每个题库的题目数量
        const banksWithCount = await Promise.all(
          banks.map(async (bank) => {
            try {
              const questionsResponse = await getQuestions({
                bankId: bank.id,
              });
              const questionCount = (questionsResponse.data || []).length;
              return {
                id: bank.id,
                name: bank.name,
                questionCount,
                courseChapterId: bank.courseChapterId,
              };
            } catch (error) {
              console.error(`获取题库 ${bank.id} 的题目数量失败:`, error);
              return {
                id: bank.id,
                name: bank.name,
                questionCount: 0,
                courseChapterId: bank.courseChapterId,
              };
            }
          })
        );
        
        setChapterBanks((prev) => ({
          ...prev,
          [chapterId]: banksWithCount,
        }));
      }
    } catch (error) {
      console.error(`加载章节 ${chapterId} 的题库失败:`, error);
    } finally {
      setLoadingBanks((prev) => {
        const newSet = new Set(prev);
        newSet.delete(chapterId);
        return newSet;
      });
    }
  };

  // 当选择课程时，自动加载课程级别的题库并展开
  useEffect(() => {
    if (selectedCourse) {
      if (!expandedCourses.has(selectedCourse.id)) {
        setExpandedCourses((prev) => new Set(prev).add(selectedCourse.id));
      }
      if (!courseBanks[selectedCourse.id]) {
        loadCourseBanks(selectedCourse.id);
      }
    }
  }, [selectedCourse]);

  // 当选择章节时，自动加载章节的题库并展开
  useEffect(() => {
    if (selectedChapter) {
      if (!expandedChapters.has(selectedChapter.id)) {
        setExpandedChapters((prev) => new Set(prev).add(selectedChapter.id));
      }
      if (!chapterBanks[selectedChapter.id]) {
        loadChapterBanks(selectedChapter.id);
      }
    }
  }, [selectedChapter]);

  return (
    <div className="w-80 h-full flex flex-col overflow-hidden bg-white/90 backdrop-blur-xl rounded-3xl shadow-lg shadow-blue-100/50 border border-white/50 min-h-0">
      <div className="px-6 py-4 border-b border-gray-100 flex-shrink-0">
        <Text fw={600} c="gray.8" mb="md">
          选择课程
        </Text>
        <TextInput
          placeholder="搜索课程或章节..."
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
          共 {filteredCourses.length} 门课程
        </Text>
      </div>

      <ScrollArea className="flex-1 min-h-0" p="md">
        <Stack gap="md">
          {Object.entries(groupedCourses).map(([category, categoryCourses]) => (
            <Stack key={category} gap="xs">
              <Text size="xs" c="dimmed" px="xs">
                {category}
              </Text>
              {categoryCourses.map((course) => (
                <Stack key={course.id} gap="xs">
                  {/* 课程项 */}
                  <Group gap="xs" wrap="nowrap">
                    <ActionIcon
                      variant="subtle"
                      size="sm"
                      onClick={() => toggleCourse(course.id)}
                      style={{
                        color: '#9ca3af',
                      }}
                    >
                      <CaretRight
                        size={16}
                        weight="bold"
                        style={{
                          transform: expandedCourses.has(course.id)
                            ? 'rotate(90deg)'
                            : 'rotate(0deg)',
                          transition: 'transform 0.2s',
                        }}
                      />
                    </ActionIcon>
                    <Paper
                      flex={1}
                      p="sm"
                      style={{
                        backgroundColor: selectedCourse?.id === course.id
                          ? '#dbeafe' // 选中时浅蓝色背景
                          : expandedCourses.has(course.id)
                          ? '#f1f5f9'
                          : 'rgba(248, 250, 252, 0.8)',
                        borderRadius: '16px',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        transform: selectedCourse?.id === course.id ? 'scale(1.02)' : 'scale(1)',
                        boxShadow: selectedCourse?.id === course.id
                          ? '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                          : 'none',
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onCourseSelect(course);
                      }}
                      onMouseEnter={(e) => {
                        if (selectedCourse?.id !== course.id) {
                          e.currentTarget.style.backgroundColor = '#f1f5f9';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (selectedCourse?.id !== course.id) {
                          e.currentTarget.style.backgroundColor = expandedCourses.has(course.id)
                            ? '#f1f5f9'
                            : 'rgba(248, 250, 252, 0.8)';
                        }
                      }}
                    >
                      <Group justify="space-between" wrap="nowrap">
                        <Text 
                          size="sm"
                          style={{
                            color: selectedCourse?.id === course.id ? '#1e40af' : '#374151', // 选中时深蓝色文字
                            userSelect: 'none',
                            fontWeight: 400,
                          }}
                        >
                          {course.name}
                        </Text>
                        <Badge
                          size="xs"
                          variant="light"
                          color="blue"
                          style={{
                            borderRadius: '9999px',
                            padding: '2px 10px',
                            userSelect: 'none',
                            backgroundColor: selectedCourse?.id === course.id
                              ? '#3b82f6' // 选中时蓝色背景
                              : undefined,
                            color: selectedCourse?.id === course.id
                              ? 'white' // 选中时白色文字
                              : undefined,
                          }}
                        >
                          {course.questionCount}题
                        </Badge>
                      </Group>
                    </Paper>
                  </Group>

                  {/* 课程级别的题库列表 */}
                  {selectedCourse?.id === course.id && courseBanks[course.id] && (
                    <Collapse in={true}>
                      <Stack gap="xs" ml="xl">
                        {courseBanks[course.id].map((bank) => {
                          const isSelected = selectedBank?.id === bank.id;
                          return (
                            <Paper
                              key={bank.id}
                              p="sm"
                              style={{
                                backgroundColor: isSelected
                                  ? '#dbeafe'
                                  : 'rgba(248, 250, 252, 0.5)',
                                borderRadius: '12px',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                transform: isSelected ? 'scale(1.02)' : 'scale(1)',
                                boxShadow: isSelected
                                  ? '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                  : 'none',
                              }}
                              onClick={() => onBankSelect(bank)}
                              onMouseEnter={(e) => {
                                if (!isSelected) {
                                  e.currentTarget.style.backgroundColor = '#f1f5f9';
                                }
                              }}
                              onMouseLeave={(e) => {
                                if (!isSelected) {
                                  e.currentTarget.style.backgroundColor = 'rgba(248, 250, 252, 0.5)';
                                }
                              }}
                            >
                              <Group justify="space-between" wrap="nowrap">
                                <Text
                                  size="sm"
                                  style={{
                                    flex: 1,
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    color: isSelected ? '#1e40af' : '#4b5563',
                                    userSelect: 'none',
                                  }}
                                >
                                  {bank.name}
                                </Text>
                                <Badge
                                  size="xs"
                                  variant="light"
                                  color="blue"
                                  style={{
                                    borderRadius: '9999px',
                                    padding: '2px 8px',
                                    backgroundColor: isSelected
                                      ? '#3b82f6'
                                      : undefined,
                                    color: isSelected
                                      ? 'white'
                                      : '#2563eb',
                                  }}
                                >
                                  {bank.questionCount}
                                </Badge>
                              </Group>
                            </Paper>
                          );
                        })}
                        {loadingBanks.has(course.id) && (
                          <Center py="xs">
                            <Loader size="sm" />
                          </Center>
                        )}
                      </Stack>
                    </Collapse>
                  )}

                  {/* 章节列表 */}
                  <Collapse in={expandedCourses.has(course.id)}>
                    <Stack gap="xs" ml="xl">
                      {course.chapters.map((chapter) => {
                        const isSelected = selectedChapter?.id === chapter.id;
                        return (
                          <Stack key={chapter.id} gap="xs">
                            <Group gap="xs" wrap="nowrap">
                              <ActionIcon
                                variant="subtle"
                                size="sm"
                                onClick={() => toggleChapter(chapter.id)}
                                style={{
                                  color: '#9ca3af',
                                }}
                              >
                                <CaretRight
                                  size={16}
                                  weight="bold"
                                  style={{
                                    transform: expandedChapters.has(chapter.id)
                                      ? 'rotate(90deg)'
                                      : 'rotate(0deg)',
                                    transition: 'transform 0.2s',
                                  }}
                                />
                              </ActionIcon>
                              <Paper
                                flex={1}
                                p="sm"
                                style={{
                                  backgroundColor: isSelected
                                    ? '#dbeafe'
                                    : 'rgba(248, 250, 252, 0.5)',
                                  borderRadius: '12px',
                                  cursor: 'pointer',
                                  transition: 'all 0.2s',
                                  transform: isSelected ? 'scale(1.02)' : 'scale(1)',
                                  boxShadow: isSelected
                                    ? '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                    : 'none',
                                }}
                                onClick={() => onChapterSelect(course, chapter)}
                                onMouseEnter={(e) => {
                                  if (!isSelected) {
                                    e.currentTarget.style.backgroundColor = '#f1f5f9';
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  if (!isSelected) {
                                    e.currentTarget.style.backgroundColor = 'rgba(248, 250, 252, 0.5)';
                                  }
                                }}
                              >
                                <Group justify="space-between" wrap="nowrap">
                                  <Text
                                    size="sm"
                                    style={{
                                      flex: 1,
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      whiteSpace: 'nowrap',
                                      color: isSelected ? '#1e40af' : '#4b5563',
                                      userSelect: 'none',
                                    }}
                                  >
                                    {chapter.name}
                                  </Text>
                                  <Badge
                                    size="xs"
                                    variant="light"
                                    color="blue"
                                    style={{
                                      borderRadius: '9999px',
                                      padding: '2px 8px',
                                      backgroundColor: isSelected
                                        ? '#3b82f6'
                                        : undefined,
                                      color: isSelected
                                        ? 'white'
                                        : '#2563eb',
                                    }}
                                  >
                                    {chapter.questionCount}
                                  </Badge>
                                </Group>
                              </Paper>
                            </Group>

                            {/* 章节的题库列表 */}
                            {selectedChapter?.id === chapter.id && chapterBanks[chapter.id] && (
                              <Collapse in={true}>
                                <Stack gap="xs" ml="xl">
                                  {chapterBanks[chapter.id].map((bank) => {
                                    const isSelected = selectedBank?.id === bank.id;
                                    return (
                                      <Paper
                                        key={bank.id}
                                        p="sm"
                                        style={{
                                          backgroundColor: isSelected
                                            ? '#dbeafe'
                                            : 'rgba(248, 250, 252, 0.5)',
                                          borderRadius: '12px',
                                          cursor: 'pointer',
                                          transition: 'all 0.2s',
                                          transform: isSelected ? 'scale(1.02)' : 'scale(1)',
                                          boxShadow: isSelected
                                            ? '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                            : 'none',
                                        }}
                                        onClick={() => onBankSelect(bank)}
                                        onMouseEnter={(e) => {
                                          if (!isSelected) {
                                            e.currentTarget.style.backgroundColor = '#f1f5f9';
                                          }
                                        }}
                                        onMouseLeave={(e) => {
                                          if (!isSelected) {
                                            e.currentTarget.style.backgroundColor = 'rgba(248, 250, 252, 0.5)';
                                          }
                                        }}
                                      >
                                        <Group justify="space-between" wrap="nowrap">
                                          <Text
                                            size="sm"
                                            style={{
                                              flex: 1,
                                              overflow: 'hidden',
                                              textOverflow: 'ellipsis',
                                              whiteSpace: 'nowrap',
                                              color: isSelected ? '#1e40af' : '#4b5563',
                                              userSelect: 'none',
                                            }}
                                          >
                                            {bank.name}
                                          </Text>
                                          <Badge
                                            size="xs"
                                            variant="light"
                                            color="blue"
                                            style={{
                                              borderRadius: '9999px',
                                              padding: '2px 8px',
                                              backgroundColor: isSelected
                                                ? '#3b82f6'
                                                : undefined,
                                              color: isSelected
                                                ? 'white'
                                                : '#2563eb',
                                            }}
                                          >
                                            {bank.questionCount}
                                          </Badge>
                                        </Group>
                                      </Paper>
                                    );
                                  })}
                                  {loadingBanks.has(chapter.id) && (
                                    <Center py="xs">
                                      <Loader size="sm" />
                                    </Center>
                                  )}
                                </Stack>
                              </Collapse>
                            )}
                          </Stack>
                        );
                      })}
                    </Stack>
                  </Collapse>
                </Stack>
              ))}
            </Stack>
          ))}
          {filteredCourses.length === 0 && (
            <Center py="xl">
              <Stack align="center" gap="md">
                <BookOpen size={64} weight="duotone" style={{ opacity: 0.3 }} />
                <Text size="sm" c="dimmed">
                  未找到相关课程
                </Text>
              </Stack>
            </Center>
          )}
        </Stack>
      </ScrollArea>
    </div>
  );
}

