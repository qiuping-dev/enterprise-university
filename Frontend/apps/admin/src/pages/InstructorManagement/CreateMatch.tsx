import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Group,
  Paper,
  Title,
  Text,
  TextInput,
  Textarea,
  Stack,
  Card,
  Loader,
  Center,
  Alert,
  Badge,
  Grid,
  Progress,
  ScrollArea,
  ActionIcon,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  ArrowLeft,
  CheckCircle,
  User,
  Building,
  FileText,
  MagnifyingGlass,
  X,
  Sparkle,
  Clock,
  XCircle,
  Eye,
} from '@phosphor-icons/react';
import { createMatch, getMatchList, cancelMatch, MatchStatus, MatchStatusMap, type MatchDetailDTO } from '../../api/teacherEnterpriseMatch';
import { getTeacherInfoList, type TeacherInfo } from '../../api/teacherInfo';
import { getApplicationList } from '../../api/application';
import type { ApplicationRaw } from '../../api/types/application';

// 匹配度结果接口
interface MatchScore {
  score: number; // 0-100
  reasons: string[]; // 匹配原因
}

// 带匹配度的教师
interface TeacherWithMatch extends TeacherInfo {
  matchScore?: MatchScore;
}

// 带匹配度的企业
interface EnterpriseWithMatch extends ApplicationRaw {
  matchScore?: MatchScore;
}

export function CreateMatch() {
  const navigate = useNavigate();
  const [selectedTeacher, setSelectedTeacher] = useState<TeacherInfo | null>(null);
  const [selectedEnterprise, setSelectedEnterprise] = useState<ApplicationRaw | null>(null);
  const [matchReason, setMatchReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [existingMatch, setExistingMatch] = useState<MatchDetailDTO | null>(null);
  const [checkingMatch, setCheckingMatch] = useState(false);
  const [cancellingMatch, setCancellingMatch] = useState(false);

  // 讲师相关
  const [teacherSearchTerm, setTeacherSearchTerm] = useState('');
  const [allTeachers, setAllTeachers] = useState<TeacherInfo[]>([]);
  const [teacherLoading, setTeacherLoading] = useState(false);
  const teacherSearchTimeoutRef = useRef<number | null>(null);

  // 企业相关
  const [enterpriseSearchTerm, setEnterpriseSearchTerm] = useState('');
  const [allEnterprises, setAllEnterprises] = useState<ApplicationRaw[]>([]);
  const [enterpriseLoading, setEnterpriseLoading] = useState(false);
  const enterpriseSearchTimeoutRef = useRef<number | null>(null);

  // 匹配度计算函数
  const calculateMatchScore = (
    teacher: TeacherInfo,
    enterprise: ApplicationRaw
  ): MatchScore => {
    let score = 0;
    const reasons: string[] = [];

    // 1. 专业领域匹配（权重：40%）
    const teacherSubject = teacher.subject?.toLowerCase() || '';
    const enterpriseField = enterprise.courseField?.toLowerCase() || '';
    
    if (teacherSubject && enterpriseField) {
      // 简单的关键词匹配
      const subjectKeywords = teacherSubject.split(/[，,、\s]+/);
      const fieldKeywords = enterpriseField.split(/[，,、\s]+/);
      
      let matchCount = 0;
      subjectKeywords.forEach((keyword) => {
        if (fieldKeywords.some((field) => field.includes(keyword) || keyword.includes(field))) {
          matchCount++;
        }
      });
      
      if (matchCount > 0) {
        const matchRatio = Math.min(matchCount / Math.max(subjectKeywords.length, fieldKeywords.length), 1);
        score += matchRatio * 40;
        if (matchRatio > 0.5) {
          reasons.push(`专业领域高度匹配（${Math.round(matchRatio * 100)}%）`);
        } else {
          reasons.push(`专业领域部分匹配（${Math.round(matchRatio * 100)}%）`);
        }
      }
    }

    // 2. 教学经验匹配（权重：30%）
    const teachingYears = teacher.teachingYears || '';
    if (teachingYears) {
      const yearsMap: Record<string, number> = {
        '0-1': 1,
        '1-3': 2,
        '3-5': 3,
        '5-10': 4,
        '10+': 5,
      };
      const experienceLevel = yearsMap[teachingYears] || 0;
      if (experienceLevel >= 3) {
        score += 30;
        reasons.push('教学经验丰富（3年以上）');
      } else if (experienceLevel >= 2) {
        score += 20;
        reasons.push('教学经验良好（1-3年）');
      } else {
        score += 10;
        reasons.push('教学经验基础（1年以下）');
      }
    }

    // 3. 学历匹配（权重：20%）
    const education = teacher.education?.toLowerCase() || '';
    const educationMap: Record<string, number> = {
      'doctor': 5,
      'master': 4,
      'bachelor': 3,
      'juniorcollege': 2,
      'highschool': 1,
    };
    const educationLevel = educationMap[education] || 0;
    if (educationLevel >= 4) {
      score += 20;
      reasons.push('学历匹配（硕士及以上）');
    } else if (educationLevel >= 3) {
      score += 15;
      reasons.push('学历匹配（本科）');
    } else {
      score += 10;
      reasons.push('学历匹配（大专及以下）');
    }

    // 4. 企业目标匹配（权重：10%）
    const universityGoals = enterprise.universityGoals?.toLowerCase() || '';
    if (universityGoals && teacherSubject) {
      const goalKeywords = universityGoals.split(/[，,、\s]+/);
      const hasMatch = goalKeywords.some((keyword) => 
        teacherSubject.includes(keyword) || keyword.includes(teacherSubject)
      );
      if (hasMatch) {
        score += 10;
        reasons.push('企业目标匹配');
      }
    }

    return {
      score: Math.min(Math.round(score), 100),
      reasons: reasons.length > 0 ? reasons : ['基础匹配'],
    };
  };

  // 加载所有教师
  const loadAllTeachers = async (searchTerm?: string) => {
    try {
      setTeacherLoading(true);
      const params: any = {
        page: 1,
        pageSize: 1000, // 加载更多数据
        status: 1, // 只显示已通过的讲师
        enablePagination: false,
      };

      if (searchTerm) {
        if (searchTerm.includes('@')) {
          params.email = searchTerm.trim();
        } else if (/^\d+$/.test(searchTerm.trim())) {
          params.phone = searchTerm.trim();
        }
      }

      const response = await getTeacherInfoList(params);
      if (response.data) {
        const list = Array.isArray(response.data)
          ? response.data
          : 'list' in response.data
          ? response.data.list
          : [];
        setAllTeachers(list);
      }
    } catch (err: any) {
      notifications.show({
        title: '错误',
        message: '加载讲师列表失败',
        color: 'red',
      });
    } finally {
      setTeacherLoading(false);
    }
  };

  // 加载所有企业
  const loadAllEnterprises = async (searchTerm?: string) => {
    try {
      setEnterpriseLoading(true);
      const params: any = {
        page: 1,
        pageSize: 1000, // 加载更多数据
        status: 1, // 只显示已通过的企业
        enablePagination: false,
      };

      if (searchTerm) {
        params.keyword = searchTerm.trim();
      }

      const response = await getApplicationList(params);
      if (response.data) {
        const list = Array.isArray(response.data)
          ? response.data
          : 'list' in response.data
          ? response.data.list
          : [];
        setAllEnterprises(list);
      }
    } catch (err: any) {
      notifications.show({
        title: '错误',
        message: '加载企业列表失败',
        color: 'red',
      });
    } finally {
      setEnterpriseLoading(false);
    }
  };

  // 初始加载
  useEffect(() => {
    loadAllTeachers();
    loadAllEnterprises();
  }, []);

  // 搜索教师
  useEffect(() => {
    if (teacherSearchTimeoutRef.current !== null) {
      window.clearTimeout(teacherSearchTimeoutRef.current);
    }

    teacherSearchTimeoutRef.current = window.setTimeout(() => {
      loadAllTeachers(teacherSearchTerm);
    }, 300);

    return () => {
      if (teacherSearchTimeoutRef.current !== null) {
        window.clearTimeout(teacherSearchTimeoutRef.current);
      }
    };
  }, [teacherSearchTerm]);

  // 搜索企业
  useEffect(() => {
    if (enterpriseSearchTimeoutRef.current !== null) {
      window.clearTimeout(enterpriseSearchTimeoutRef.current);
    }

    enterpriseSearchTimeoutRef.current = window.setTimeout(() => {
      loadAllEnterprises(enterpriseSearchTerm);
    }, 300);

    return () => {
      if (enterpriseSearchTimeoutRef.current !== null) {
        window.clearTimeout(enterpriseSearchTimeoutRef.current);
      }
    };
  }, [enterpriseSearchTerm]);

  // 过滤和计算匹配度的教师列表
  const filteredTeachersWithMatch = useMemo((): TeacherWithMatch[] => {
    let filtered = allTeachers;

    // 搜索过滤
    if (teacherSearchTerm.trim()) {
      const searchLower = teacherSearchTerm.toLowerCase();
      filtered = filtered.filter(
        (teacher) =>
          teacher.fullName?.toLowerCase().includes(searchLower) ||
          teacher.email?.toLowerCase().includes(searchLower) ||
          teacher.phone?.includes(teacherSearchTerm) ||
          teacher.subject?.toLowerCase().includes(searchLower)
      );
    }

    // 如果选择了企业，计算匹配度并排序
    if (selectedEnterprise) {
      const teachersWithMatch: TeacherWithMatch[] = filtered.map((teacher) => ({
        ...teacher,
        matchScore: calculateMatchScore(teacher, selectedEnterprise),
      }));
      return teachersWithMatch.sort((a, b) => (b.matchScore?.score || 0) - (a.matchScore?.score || 0));
    }

    return filtered.map((teacher) => ({ ...teacher }));
  }, [allTeachers, teacherSearchTerm, selectedEnterprise]);

  // 过滤和计算匹配度的企业列表
  const filteredEnterprisesWithMatch = useMemo((): EnterpriseWithMatch[] => {
    let filtered = allEnterprises;

    // 搜索过滤
    if (enterpriseSearchTerm.trim()) {
      const searchLower = enterpriseSearchTerm.toLowerCase();
      filtered = filtered.filter(
        (enterprise) =>
          enterprise.companyName?.toLowerCase().includes(searchLower) ||
          enterprise.courseField?.toLowerCase().includes(searchLower) ||
          enterprise.companyIntro?.toLowerCase().includes(searchLower)
      );
    }

    // 如果选择了教师，计算匹配度并排序
    if (selectedTeacher) {
      const enterprisesWithMatch: EnterpriseWithMatch[] = filtered.map((enterprise) => ({
        ...enterprise,
        matchScore: calculateMatchScore(selectedTeacher, enterprise),
      }));
      return enterprisesWithMatch.sort((a, b) => (b.matchScore?.score || 0) - (a.matchScore?.score || 0));
    }

    return filtered.map((enterprise) => ({ ...enterprise }));
  }, [allEnterprises, enterpriseSearchTerm, selectedTeacher]);

  // 获取匹配度颜色
  const getMatchScoreColor = (score: number): string => {
    if (score >= 80) return 'green';
    if (score >= 60) return 'blue';
    if (score >= 40) return 'yellow';
    return 'gray';
  };

  // 检查是否存在匹配记录 - 当选择讲师或企业时立即检查
  useEffect(() => {
    const checkExistingMatch = async () => {
      // 如果讲师或企业未选择，清除匹配记录
      if (!selectedTeacher || !selectedEnterprise) {
        setExistingMatch(null);
        return;
      }

      try {
        setCheckingMatch(true);
        // 调用接口查询该讲师和企业的匹配记录
        const queryParams = {
          teacherInfoId: selectedTeacher.id,
          enterpriseApplicationId: selectedEnterprise.id,
          page: 1,
          pageSize: 100, // 获取更多记录以确保找到所有匹配
        };
        
        const response = await getMatchList(queryParams);

        if (response.data && response.data.list && response.data.list.length > 0) {
          const matches = response.data.list;
          
          // 首先过滤出完全匹配的记录（教师ID和企业ID都对应）
          const exactMatches = matches.filter(
            (m) => 
              m.teacherInfo?.id === selectedTeacher.id && 
              m.enterprise?.id === selectedEnterprise.id
          );
          
          if (exactMatches.length > 0) {
            // 在完全匹配的记录中，按优先级查找
            // 优先级：待确认(0) > 已同意(1) > 已拒绝(2) > 已取消(3)
            
            // 优先查找待确认或已同意的记录（这些状态不允许重复创建）
            let activeMatch = exactMatches.find(
              (m) => m.matchStatus === MatchStatus.PENDING || m.matchStatus === MatchStatus.AGREED
            );
            
            // 如果没有待确认或已同意的记录，查找已拒绝或已取消的记录（这些可以重新创建）
            if (!activeMatch) {
              activeMatch = exactMatches.find(
                (m) => m.matchStatus === MatchStatus.REJECTED || m.matchStatus === MatchStatus.CANCELLED
              );
            }
            
            // 如果都没有，取第一个完全匹配的记录（按后端返回的顺序，通常是按创建时间倒序）
            const finalMatch = activeMatch || exactMatches[0];
            setExistingMatch(finalMatch);
          } else {
            setExistingMatch(null);
          }
        } else {
          setExistingMatch(null);
        }
      } catch (err: any) {
        setExistingMatch(null);
      } finally {
        setCheckingMatch(false);
      }
    };

    // 使用防抖，避免频繁调用接口
    const timeoutId = setTimeout(() => {
      checkExistingMatch();
    }, 300);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [selectedTeacher?.id, selectedEnterprise?.id]);

  // 获取匹配状态配置
  const getMatchStatusConfig = (status: number) => {
    switch (status) {
      case MatchStatus.PENDING:
        return { icon: Clock, color: 'orange', label: MatchStatusMap[status] };
      case MatchStatus.AGREED:
        return { icon: CheckCircle, color: 'green', label: MatchStatusMap[status] };
      case MatchStatus.REJECTED:
        return { icon: XCircle, color: 'red', label: MatchStatusMap[status] };
      case MatchStatus.CANCELLED:
        return { icon: X, color: 'gray', label: MatchStatusMap[status] };
      default:
        return { icon: Clock, color: 'gray', label: '未知' };
    }
  };

  // 提交创建匹配
  const handleSubmit = async () => {
    if (!selectedTeacher) {
      notifications.show({
        title: '错误',
        message: '请选择讲师',
        color: 'red',
      });
      return;
    }

    if (!selectedEnterprise) {
      notifications.show({
        title: '错误',
        message: '请选择企业',
        color: 'red',
      });
      return;
    }

    try {
      setSubmitting(true);
      await createMatch({
        teacherInfoId: selectedTeacher.id,
        enterpriseApplicationId: selectedEnterprise.id,
        matchReason: matchReason.trim() || undefined,
      });

      notifications.show({
        title: '成功',
        message: '匹配创建成功，已发送邮件通知讲师确认',
        color: 'green',
      });

      navigate('/instructor/assignment');
    } catch (err: any) {
      // 正确解析后端返回的错误信息
      let errorMessage = '创建匹配失败';
      
      // 优先从 response.data.message 获取错误信息（后端统一响应格式）
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } 
      // 如果 response.data.message 不存在，尝试从 err.message 获取
      else if (err.message) {
        errorMessage = err.message;
      }
      // 如果都没有，尝试从 response.data 获取（某些情况下错误信息直接在 data 中）
      else if (err.response?.data && typeof err.response.data === 'string') {
        errorMessage = err.response.data;
      }
      
      notifications.show({
        title: '错误',
        message: errorMessage,
        color: 'red',
      });
    } finally {
      setSubmitting(false);
    }
  };

  // 取消匹配
  const handleCancelMatch = async () => {
    if (!existingMatch || !existingMatch.id) {
      return;
    }

    try {
      setCancellingMatch(true);
      await cancelMatch(existingMatch.id);
      
      notifications.show({
        title: '成功',
        message: '匹配已取消',
        color: 'green',
      });

      // 重新检查匹配记录（取消后应该没有匹配记录了）
      setExistingMatch(null);
    } catch (err: any) {
      let errorMessage = '取消匹配失败';
      
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      notifications.show({
        title: '错误',
        message: errorMessage,
        color: 'red',
      });
    } finally {
      setCancellingMatch(false);
    }
  };

  // 清除选择
  const clearSelection = () => {
    setSelectedTeacher(null);
    setSelectedEnterprise(null);
    setMatchReason('');
    setExistingMatch(null);
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Stack gap="md" p="md" style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        {/* 头部 */}
        <Group justify="space-between" style={{ flexShrink: 0 }}>
          <Group>
            <Button
              variant="subtle"
              leftSection={<ArrowLeft size={16} />}
              onClick={() => navigate('/instructor/assignment')}
            >
              返回列表
            </Button>
            <Title order={2}>创建讲师企业匹配</Title>
          </Group>
          {(selectedTeacher || selectedEnterprise) && (
            <Button
              variant="subtle"
              color="gray"
              leftSection={<X size={16} />}
              onClick={clearSelection}
            >
              清除选择
            </Button>
          )}
        </Group>

        {/* 提示信息 */}
        <Alert 
          color={existingMatch 
            ? existingMatch.matchStatus === MatchStatus.PENDING 
              ? 'orange' 
              : existingMatch.matchStatus === MatchStatus.AGREED 
              ? 'green' 
              : 'blue'
            : 'blue'
          } 
          icon={<Sparkle size={16} />} 
          style={{ flexShrink: 0 }}
        >
          <Text size="sm">
            {checkingMatch 
              ? '正在检查匹配记录...'
              : existingMatch
              ? existingMatch.matchStatus === MatchStatus.PENDING
                ? `已存在待确认的匹配记录（状态：${MatchStatusMap[existingMatch.matchStatus]}），请等待讲师确认或取消后重新创建`
                : existingMatch.matchStatus === MatchStatus.AGREED
                ? `已存在已同意的匹配记录（状态：${MatchStatusMap[existingMatch.matchStatus]}），该匹配已生效`
                : existingMatch.matchStatus === MatchStatus.REJECTED
                ? `已存在已拒绝的匹配记录（状态：${MatchStatusMap[existingMatch.matchStatus]}），可以重新创建匹配`
                : existingMatch.matchStatus === MatchStatus.CANCELLED
                ? `已存在已取消的匹配记录（状态：${MatchStatusMap[existingMatch.matchStatus]}），可以重新创建匹配`
                : `已存在匹配记录（状态：${MatchStatusMap[existingMatch.matchStatus] || '未知'}）`
              : selectedTeacher && selectedEnterprise
              ? '已选择讲师和企业，可在下方填写匹配原因并创建匹配'
              : selectedTeacher
              ? '已选择讲师，右侧将显示与所有企业的匹配度，请选择企业'
              : selectedEnterprise
              ? '已选择企业，左侧将显示与所有讲师的匹配度，请选择讲师'
              : '请选择讲师或企业，系统将自动计算匹配度并排序显示'}
          </Text>
        </Alert>

        {/* 主要内容区域：左右分栏 */}
        <Grid gutter="md" style={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex' }}>
        {/* 左侧：讲师列表 */}
        <Grid.Col span={{ base: 12, md: 6 }} style={{ display: 'flex', flexDirection: 'column', minHeight: 0, height: '100%' }}>
          <Card withBorder radius="md" p="md" style={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
            <Stack gap="md" style={{ flex: 1, minHeight: 0, display: 'flex', overflow: 'hidden' }}>
              <Group justify="space-between" style={{ flexShrink: 0 }}>
                <Title order={3}>
                  <Group gap="xs">
                    <User size={20} />
                    <span>讲师列表</span>
                    {selectedEnterprise && (
                      <Badge color="blue" variant="light">
                        按匹配度排序
                      </Badge>
                    )}
                  </Group>
                </Title>
                <Text size="sm" c="dimmed">
                  共 {filteredTeachersWithMatch.length} 位
                </Text>
              </Group>

              {/* 搜索框 */}
              <div style={{ flexShrink: 0 }}>
                <TextInput
                  placeholder="搜索讲师（姓名、邮箱、手机号、专业）"
                  value={teacherSearchTerm}
                  onChange={(e) => setTeacherSearchTerm(e.currentTarget.value)}
                  leftSection={<MagnifyingGlass size={16} />}
                  rightSection={
                    teacherSearchTerm && (
                      <ActionIcon
                        size="sm"
                        variant="transparent"
                        onClick={() => setTeacherSearchTerm('')}
                      >
                        <X size={14} />
                      </ActionIcon>
                    )
                  }
                />
              </div>

              {/* 加载状态 */}
              {teacherLoading && (
                <Center p="xl" style={{ flex: 1 }}>
                  <Loader size="md" />
                </Center>
              )}

              {/* 讲师列表 */}
              {!teacherLoading && (
                <ScrollArea 
                  style={{ 
                    flex: 1, 
                    minHeight: 0,
                    height: '100%',
                    width: '100%'
                  }}
                  type="auto"
                  offsetScrollbars
                >
                  <Stack gap="xs" style={{ paddingRight: 'var(--mantine-spacing-xs)' }}>
                    {filteredTeachersWithMatch.length > 0 ? (
                      filteredTeachersWithMatch.map((teacher) => {
                        const isSelected = selectedTeacher?.id === teacher.id;
                        const matchScore = teacher.matchScore;

                        return (
                          <Card
                            key={teacher.id}
                            padding="md"
                            radius="md"
                            withBorder
                            style={{
                              cursor: 'pointer',
                              borderColor: isSelected
                                ? 'var(--mantine-color-blue-6)'
                                : undefined,
                              borderWidth: isSelected ? 2 : 1,
                              backgroundColor: isSelected
                                ? 'var(--mantine-color-blue-0)'
                                : undefined,
                            }}
                            onClick={() => setSelectedTeacher(teacher)}
                          >
                            <Stack gap="xs">
                              <Group justify="space-between">
                                <Group>
                                  <User size={20} />
                                  <div>
                                    <Text fw={500}>{teacher.fullName}</Text>
                                    <Text size="sm" c="dimmed">
                                      {teacher.email} | {teacher.phone}
                                    </Text>
                                  </div>
                                </Group>
                                {isSelected && (
                                  <CheckCircle size={20} color="var(--mantine-color-blue-6)" />
                                )}
                              </Group>

                              <Text size="xs" c="dimmed">
                                专业：{teacher.subject} | 学历：{teacher.education} | 经验：{teacher.teachingYears}
                              </Text>

                              {/* 匹配度显示 */}
                              {matchScore && (
                                <div>
                                  <Group justify="space-between" mb="xs">
                                    <Text size="sm" fw={500}>
                                      匹配度
                                    </Text>
                                    <Badge
                                      color={getMatchScoreColor(matchScore.score)}
                                      size="lg"
                                    >
                                      {matchScore.score}%
                                    </Badge>
                                  </Group>
                                  <Progress
                                    value={matchScore.score}
                                    color={getMatchScoreColor(matchScore.score)}
                                    size="sm"
                                    mb="xs"
                                  />
                                  <Stack gap={4}>
                                    {matchScore.reasons.map((reason: string, idx: number) => (
                                      <Text key={idx} size="xs" c="dimmed">
                                        • {reason}
                                      </Text>
                                    ))}
                                  </Stack>
                                </div>
                              )}
                            </Stack>
                          </Card>
                        );
                      })
                    ) : (
                      <Alert color="yellow">未找到匹配的讲师</Alert>
                    )}
                  </Stack>
                </ScrollArea>
              )}
            </Stack>
          </Card>
        </Grid.Col>

        {/* 右侧：企业列表 */}
        <Grid.Col span={{ base: 12, md: 6 }} style={{ display: 'flex', flexDirection: 'column', minHeight: 0, height: '100%' }}>
          <Card withBorder radius="md" p="md" style={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
            <Stack gap="md" style={{ flex: 1, minHeight: 0, display: 'flex', overflow: 'hidden' }}>
              <Group justify="space-between" style={{ flexShrink: 0 }}>
                <Title order={3}>
                  <Group gap="xs">
                    <Building size={20} />
                    <span>企业列表</span>
                    {selectedTeacher && (
                      <Badge color="blue" variant="light">
                        按匹配度排序
                      </Badge>
                    )}
                  </Group>
                </Title>
                <Text size="sm" c="dimmed">
                  共 {filteredEnterprisesWithMatch.length} 家
                </Text>
              </Group>

              {/* 搜索框 */}
              <div style={{ flexShrink: 0 }}>
                <TextInput
                  placeholder="搜索企业（企业名称、课程领域）"
                  value={enterpriseSearchTerm}
                  onChange={(e) => setEnterpriseSearchTerm(e.currentTarget.value)}
                  leftSection={<MagnifyingGlass size={16} />}
                  rightSection={
                    enterpriseSearchTerm && (
                      <ActionIcon
                        size="sm"
                        variant="transparent"
                        onClick={() => setEnterpriseSearchTerm('')}
                      >
                        <X size={14} />
                      </ActionIcon>
                    )
                  }
                />
              </div>

              {/* 加载状态 */}
              {enterpriseLoading && (
                <Center p="xl" style={{ flex: 1 }}>
                  <Loader size="md" />
                </Center>
              )}

              {/* 企业列表 */}
              {!enterpriseLoading && (
                <ScrollArea 
                  style={{ 
                    flex: 1, 
                    minHeight: 0,
                    height: '100%',
                    width: '100%'
                  }}
                  type="auto"
                  offsetScrollbars
                >
                  <Stack gap="xs" style={{ paddingRight: 'var(--mantine-spacing-xs)' }}>
                    {filteredEnterprisesWithMatch.length > 0 ? (
                      filteredEnterprisesWithMatch.map((enterprise) => {
                        const isSelected = selectedEnterprise?.id === enterprise.id;
                        const matchScore = enterprise.matchScore;

                        return (
                          <Card
                            key={enterprise.id}
                            padding="md"
                            radius="md"
                            withBorder
                            style={{
                              cursor: 'pointer',
                              borderColor: isSelected
                                ? 'var(--mantine-color-blue-6)'
                                : undefined,
                              borderWidth: isSelected ? 2 : 1,
                              backgroundColor: isSelected
                                ? 'var(--mantine-color-blue-0)'
                                : undefined,
                            }}
                            onClick={() => setSelectedEnterprise(enterprise)}
                          >
                            <Stack gap="xs">
                              <Group justify="space-between">
                                <Group>
                                  <Building size={20} />
                                  <div>
                                    <Text fw={500}>{enterprise.companyName}</Text>
                                    <Text size="sm" c="dimmed">
                                      课程领域：{enterprise.courseField}
                                    </Text>
                                  </div>
                                </Group>
                                {isSelected && (
                                  <CheckCircle size={20} color="var(--mantine-color-blue-6)" />
                                )}
                              </Group>

                              <Text size="xs" c="dimmed" lineClamp={2}>
                                {enterprise.companyIntro}
                              </Text>

                              {/* 匹配度显示 */}
                              {matchScore && (
                                <div>
                                  <Group justify="space-between" mb="xs">
                                    <Text size="sm" fw={500}>
                                      匹配度
                                    </Text>
                                    <Badge
                                      color={getMatchScoreColor(matchScore.score)}
                                      size="lg"
                                    >
                                      {matchScore.score}%
                                    </Badge>
                                  </Group>
                                  <Progress
                                    value={matchScore.score}
                                    color={getMatchScoreColor(matchScore.score)}
                                    size="sm"
                                    mb="xs"
                                  />
                                  <Stack gap={4}>
                                    {matchScore.reasons.map((reason: string, idx: number) => (
                                      <Text key={idx} size="xs" c="dimmed">
                                        • {reason}
                                      </Text>
                                    ))}
                                  </Stack>
                                </div>
                              )}
                            </Stack>
                          </Card>
                        );
                      })
                    ) : (
                      <Alert color="yellow">未找到匹配的企业</Alert>
                    )}
                  </Stack>
                </ScrollArea>
              )}
            </Stack>
          </Card>
        </Grid.Col>
      </Grid>
      </Stack>

      {/* 底部：已选择信息和创建按钮 */}
      {(selectedTeacher || selectedEnterprise) && (
        <div style={{ 
          flexShrink: 0, 
          padding: 'var(--mantine-spacing-md)', 
          borderTop: '1px solid var(--mantine-color-gray-3)', 
          backgroundColor: 'var(--mantine-color-gray-0)',
          maxHeight: '40vh',
          overflowY: 'auto'
        }}>
          <Card withBorder radius="md" p="md" bg="white">
          <Stack gap="md">
            <Title order={4}>匹配信息</Title>

            <Grid>
              {/* 已选择的讲师 */}
              {selectedTeacher && (
                <Grid.Col span={{ base: 12, md: 6 }}>
                  <Paper p="md" radius="md" withBorder bg="white">
                    <Group>
                      <User size={24} />
                      <div style={{ flex: 1 }}>
                        <Text fw={500}>{selectedTeacher.fullName}</Text>
                        <Text size="sm" c="dimmed">
                          {selectedTeacher.email} | {selectedTeacher.phone}
                        </Text>
                        <Text size="xs" c="dimmed" mt="xs">
                          专业：{selectedTeacher.subject} | 学历：{selectedTeacher.education} | 经验：{selectedTeacher.teachingYears}
                        </Text>
                      </div>
                    </Group>
                  </Paper>
                </Grid.Col>
              )}

              {/* 已选择的企业 */}
              {selectedEnterprise && (
                <Grid.Col span={{ base: 12, md: 6 }}>
                  <Paper p="md" radius="md" withBorder bg="white">
                    <Group>
                      <Building size={24} />
                      <div style={{ flex: 1 }}>
                        <Text fw={500}>{selectedEnterprise.companyName}</Text>
                        <Text size="sm" c="dimmed">
                          课程领域：{selectedEnterprise.courseField}
                        </Text>
                        {selectedEnterprise.universityGoals && (
                          <Text size="xs" c="dimmed" mt="xs">
                            企业目标：{selectedEnterprise.universityGoals.substring(0, 50)}...
                          </Text>
                        )}
                      </div>
                    </Group>
                  </Paper>
                </Grid.Col>
              )}
            </Grid>

            {/* 显示匹配度 */}
            {selectedTeacher && selectedEnterprise && (
              <Paper p="md" radius="md" withBorder bg="white">
                <Stack gap="xs">
                  <Group justify="space-between">
                    <Text fw={500}>智能匹配度</Text>
                    <Badge
                      color={getMatchScoreColor(
                        calculateMatchScore(selectedTeacher, selectedEnterprise).score
                      )}
                      size="lg"
                    >
                      {calculateMatchScore(selectedTeacher, selectedEnterprise).score}%
                    </Badge>
                  </Group>
                  <Progress
                    value={calculateMatchScore(selectedTeacher, selectedEnterprise).score}
                    color={getMatchScoreColor(
                      calculateMatchScore(selectedTeacher, selectedEnterprise).score
                    )}
                    size="md"
                  />
                  <Stack gap={4} mt="xs">
                    {calculateMatchScore(selectedTeacher, selectedEnterprise).reasons.map(
                      (reason: string, idx: number) => (
                        <Text key={idx} size="sm" c="dimmed">
                          • {reason}
                        </Text>
                      )
                    )}
                  </Stack>
                </Stack>
              </Paper>
            )}

            {/* 匹配原因输入 - 只有在没有匹配记录或匹配记录为已拒绝/已取消时才显示 */}
            {selectedTeacher && selectedEnterprise && 
             (!existingMatch || 
              existingMatch.matchStatus === MatchStatus.REJECTED || 
              existingMatch.matchStatus === MatchStatus.CANCELLED) && (
              <Textarea
                label="匹配原因/说明（可选）"
                placeholder="请填写匹配原因，例如：讲师专业领域与企业课程需求高度匹配。系统已自动计算匹配度，您可以根据实际情况补充说明。"
                value={matchReason}
                onChange={(e) => setMatchReason(e.currentTarget.value)}
                minRows={3}
                disabled={!!existingMatch && (existingMatch.matchStatus === MatchStatus.PENDING || existingMatch.matchStatus === MatchStatus.AGREED)}
              />
            )}

            {/* 操作按钮 */}
            <Group justify="flex-end">
              <Button variant="subtle" onClick={() => navigate('/instructor/assignment')}>
                取消
              </Button>
              {selectedTeacher && selectedEnterprise && (
                <>
                  {checkingMatch ? (
                    <Group gap="md" style={{ flex: 1 }}>
                      <Loader size="sm" />
                      <Text size="sm" c="dimmed">正在检查匹配记录...</Text>
                    </Group>
                  ) : existingMatch ? (
                    (() => {
                      const statusConfig = getMatchStatusConfig(existingMatch.matchStatus);
                      const StatusIcon = statusConfig.icon;
                      return (
                        <Group gap="md" align="flex-start" style={{ flex: 1 }}>
                          <Paper 
                            p="lg" 
                            radius="md" 
                            withBorder 
                            style={{ 
                              flex: 1,
                              background: `linear-gradient(135deg, var(--mantine-color-${statusConfig.color}-0) 0%, var(--mantine-color-${statusConfig.color}-1) 100%)`,
                              borderColor: `var(--mantine-color-${statusConfig.color}-3)`,
                              borderWidth: 2,
                            }}
                          >
                            <Stack gap="md">
                              {/* 标题和状态徽章 */}
                              <Group justify="space-between" align="center">
                                <Group gap="xs">
                                  <StatusIcon size={20} weight="duotone" color={`var(--mantine-color-${statusConfig.color}-6)`} />
                                  <Text fw={600} size="md">当前匹配状态</Text>
                                </Group>
                                <Badge
                                  variant="filled"
                                  color={statusConfig.color}
                                  size="lg"
                                  leftSection={<StatusIcon size={16} weight="fill" />}
                                  style={{ 
                                    boxShadow: `0 2px 8px var(--mantine-color-${statusConfig.color}-3)`,
                                  }}
                                >
                                  {statusConfig.label}
                                </Badge>
                              </Group>

                              {/* 分隔线 */}
                              <div style={{ 
                                height: 1, 
                                background: `var(--mantine-color-${statusConfig.color}-2)`,
                                margin: '4px 0',
                              }} />

                              {/* 匹配信息 */}
                              <Stack gap="sm">
                                {existingMatch.matchSource && (
                                  <Group gap="xs">
                                    <Text size="sm" fw={500} c="dimmed" style={{ minWidth: 60 }}>
                                      来源：
                                    </Text>
                                    <Badge 
                                      variant="dot" 
                                      color={existingMatch.matchSource === 'admin' ? 'blue' : 'green'}
                                      size="sm"
                                    >
                                      {existingMatch.matchSource === 'admin' ? '管理员匹配' : '教师自主关联'}
                                    </Badge>
                                  </Group>
                                )}
                                
                                {existingMatch.matchedAt && (
                                  <Group gap="xs">
                                    <Text size="sm" fw={500} c="dimmed" style={{ minWidth: 60 }}>
                                      匹配时间：
                                    </Text>
                                    <Text size="sm" c="dark">
                                      {new Date(existingMatch.matchedAt).toLocaleString('zh-CN', {
                                        year: 'numeric',
                                        month: '2-digit',
                                        day: '2-digit',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                        second: '2-digit',
                                      })}
                                    </Text>
                                  </Group>
                                )}
                                
                                {existingMatch.teacherResponseAt && (
                                  <Group gap="xs">
                                    <Text size="sm" fw={500} c="dimmed" style={{ minWidth: 60 }}>
                                      响应时间：
                                    </Text>
                                    <Text size="sm" c="dark">
                                      {new Date(existingMatch.teacherResponseAt).toLocaleString('zh-CN', {
                                        year: 'numeric',
                                        month: '2-digit',
                                        day: '2-digit',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                        second: '2-digit',
                                      })}
                                    </Text>
                                  </Group>
                                )}
                              </Stack>

                              {/* 匹配原因和备注 */}
                              {(existingMatch.matchReason || existingMatch.teacherResponseComment) && (
                                <>
                                  <div style={{ 
                                    height: 1, 
                                    background: `var(--mantine-color-${statusConfig.color}-2)`,
                                    margin: '4px 0',
                                  }} />
                                  <Stack gap="xs">
                                    {existingMatch.matchReason && (
                                      <div>
                                        <Text size="xs" fw={600} c="dimmed" mb={4}>
                                          匹配原因
                                        </Text>
                                        <Paper p="xs" radius="sm" bg="white" withBorder>
                                          <Text size="sm" c="dark" style={{ lineHeight: 1.6 }}>
                                            {existingMatch.matchReason}
                                          </Text>
                                        </Paper>
                                      </div>
                                    )}
                                    {existingMatch.teacherResponseComment && (
                                      <div>
                                        <Text size="xs" fw={600} c="dimmed" mb={4}>
                                          讲师备注
                                        </Text>
                                        <Paper p="xs" radius="sm" bg="white" withBorder>
                                          <Text size="sm" c="dark" style={{ lineHeight: 1.6 }}>
                                            {existingMatch.teacherResponseComment}
                                          </Text>
                                        </Paper>
                                      </div>
                                    )}
                                  </Stack>
                                </>
                              )}

                              {/* 操作按钮 */}
                              <Group gap="xs" mt="xs">
                                <Button
                                  variant="light"
                                  size="sm"
                                  onClick={() => navigate(`/instructor/match-detail/${existingMatch.id}`)}
                                  leftSection={<Eye size={16} />}
                                  style={{ flex: 1 }}
                                >
                                  查看详情
                                </Button>
                              </Group>
                            </Stack>
                          </Paper>
                          
                          {/* 操作按钮组 */}
                          <Stack gap="xs" style={{ alignSelf: 'flex-start' }}>
                            {/* 待确认状态：显示取消匹配按钮 */}
                            {existingMatch.matchStatus === MatchStatus.PENDING && 
                             existingMatch.matchSource === 'admin' && (
                              <Button
                                variant="outline"
                                color="red"
                                onClick={handleCancelMatch}
                                loading={cancellingMatch}
                                leftSection={<X size={18} />}
                                size="md"
                                style={{ 
                                  minWidth: 120,
                                  borderWidth: 2,
                                }}
                              >
                                取消匹配
                              </Button>
                            )}
                            {/* 已拒绝或已取消状态：显示重新创建匹配按钮 */}
                            {(existingMatch.matchStatus === MatchStatus.REJECTED ||
                              existingMatch.matchStatus === MatchStatus.CANCELLED) && (
                              <Button
                                onClick={handleSubmit}
                                loading={submitting}
                                leftSection={<FileText size={18} />}
                                size="md"
                                style={{ minWidth: 140 }}
                              >
                                重新创建匹配
                              </Button>
                            )}
                          </Stack>
                        </Group>
                      );
                    })()
                  ) : (
                    <Button
                      onClick={handleSubmit}
                      loading={submitting}
                      leftSection={<FileText size={16} />}
                    >
                      创建匹配
                    </Button>
                  )}
                </>
              )}
            </Group>

            {/* 提示信息 - 根据匹配状态显示不同的提示 */}
            {selectedTeacher && selectedEnterprise && (
              <Alert 
                color={
                  existingMatch
                    ? existingMatch.matchStatus === MatchStatus.PENDING
                      ? 'orange'
                      : existingMatch.matchStatus === MatchStatus.AGREED
                      ? 'green'
                      : existingMatch.matchStatus === MatchStatus.REJECTED
                      ? 'red'
                      : 'gray'
                    : 'blue'
                } 
                icon={<FileText size={16} />}
              >
                <Text size="sm">
                  {existingMatch
                    ? existingMatch.matchStatus === MatchStatus.PENDING
                      ? '该匹配记录正在等待讲师确认。讲师将收到邮件通知，确认后匹配才会生效。'
                      : existingMatch.matchStatus === MatchStatus.AGREED
                      ? '该匹配记录已被讲师同意，匹配已生效。'
                      : existingMatch.matchStatus === MatchStatus.REJECTED
                      ? '该匹配记录已被讲师拒绝。您可以重新创建匹配。'
                      : existingMatch.matchStatus === MatchStatus.CANCELLED
                      ? '该匹配记录已被管理员取消。您可以重新创建匹配。'
                      : '该匹配记录状态异常，请联系管理员。'
                    : '管理员创建的匹配需要讲师确认后才能生效。讲师将收到邮件通知，确认后匹配才会生效。'}
                </Text>
              </Alert>
            )}
          </Stack>
        </Card>
        </div>
      )}
    </div>
  );
}