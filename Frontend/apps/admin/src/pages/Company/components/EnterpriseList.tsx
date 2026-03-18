import { Paper, Group, Text, Stack, SimpleGrid, Loader } from '@mantine/core';
import { Building, CalendarBlank } from '@phosphor-icons/react';
import { useState, useEffect, useRef } from 'react';
import { getDirectories } from '../../../api/courseChapter';
import type { Enterprise } from '../EducationalVideo';

interface EnterpriseListProps {
  enterprises: Enterprise[];
  onSelectEnterprise: (enterprise: Enterprise) => void;
}

interface EnterpriseCourseData {
  enterpriseId: string;
  courseCount: number;
  loading: boolean;
}

export function EnterpriseList({ enterprises, onSelectEnterprise }: EnterpriseListProps) {
  const [enterpriseCourseData, setEnterpriseCourseData] = useState<Record<string, EnterpriseCourseData>>({});
  const [loading, setLoading] = useState(true);
  // 使用 ref 记录已经请求过的企业ID，避免重复请求
  const fetchedEnterpriseIds = useRef<Set<string>>(new Set());

  // 获取企业的课程数据（只请求一次）
  useEffect(() => {
    const fetchEnterpriseCourses = async () => {
      if (enterprises.length === 0) {
        setLoading(false);
        return;
      }

      // 过滤出还未请求过的企业
      const enterprisesToFetch = enterprises.filter(
        (enterprise) => !fetchedEnterpriseIds.current.has(enterprise.id)
      );

      if (enterprisesToFetch.length === 0) {
        setLoading(false);
        return;
      }

      setLoading(true);
      const dataMap: Record<string, EnterpriseCourseData> = { ...enterpriseCourseData };

      // 为每个企业获取课程数据（只请求一次）
      const fetchPromises = enterprisesToFetch.map(async (enterprise) => {
        const companyId = Number(enterprise.id);
        if (isNaN(companyId)) {
          dataMap[enterprise.id] = {
            enterpriseId: enterprise.id,
            courseCount: 0,
            loading: false,
          };
          fetchedEnterpriseIds.current.add(enterprise.id);
          return;
        }

        try {
          // 使用新接口获取企业的课程数量（type=0的目录即为课程）
          const directoriesResponse = await getDirectories(companyId);
          const courseCount = directoriesResponse.code === 200 || directoriesResponse.code === 0 
            ? (directoriesResponse.data || []).length 
            : 0;

          dataMap[enterprise.id] = {
            enterpriseId: enterprise.id,
            courseCount,
            loading: false,
          };
          fetchedEnterpriseIds.current.add(enterprise.id);
        } catch (error) {
          console.error(`获取企业 ${enterprise.id} 的课程数量失败:`, error);
          dataMap[enterprise.id] = {
            enterpriseId: enterprise.id,
            courseCount: 0,
            loading: false,
          };
          fetchedEnterpriseIds.current.add(enterprise.id);
        }
      });

      await Promise.all(fetchPromises);
      setEnterpriseCourseData(dataMap);
      setLoading(false);
    };

    fetchEnterpriseCourses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enterprises]);

  const getCourseCount = (enterpriseId: string) => {
    return enterpriseCourseData[enterpriseId]?.courseCount || 0;
  };

  // 处理企业选择，直接传递企业对象（课程数据由 CourseManager 组件加载）
  const handleSelectEnterprise = (enterprise: Enterprise) => {
    onSelectEnterprise(enterprise);
  };

  if (loading) {
    return (
      <div className="w-full flex items-center justify-center py-12">
        <Stack align="center" gap="md">
          <Loader size="lg" />
          <Text c="dimmed">加载课程数据中...</Text>
        </Stack>
      </div>
    );
  }

  return (
    <div className="w-full">
      <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
        {enterprises.map((enterprise) => {
          const courseCount = getCourseCount(enterprise.id);
          const isLoading = enterpriseCourseData[enterprise.id]?.loading;
          
          return (
            <Paper
              key={enterprise.id}
              shadow="sm"
              p="lg"
              withBorder
              className="cursor-pointer hover:shadow-md transition-all hover:border-blue-300"
              onClick={() => handleSelectEnterprise(enterprise)}
            >
              <Stack gap="md">
                {/* Icon and Company Name */}
                <Group gap="sm" align="flex-start">
                  <div className="p-2.5 bg-blue-50 rounded-lg shrink-0">
                    <Building size={20} weight="fill" className="text-blue-600" />
                  </div>
                  <Text fw={600} size="md" className="flex-1">
                    {enterprise.name}
                    {enterprise.universityName && `（${enterprise.universityName}）`}
                  </Text>
                </Group>

                {/* Course Count */}
                <Stack gap="xs">
                  <Group justify="space-between">
                    <Text size="sm" c="dimmed">课程</Text>
                    {isLoading ? (
                      <Loader size="xs" />
                    ) : (
                      <Text size="sm" fw={500}>{courseCount}</Text>
                    )}
                  </Group>
                </Stack>

                {/* Join Date */}
                <Group gap="xs" className="pt-2 border-t border-gray-200">
                  <CalendarBlank size={14} className="text-gray-500" />
                  <Text size="xs" c="dimmed">
                    {enterprise.joinDate}
                  </Text>
                </Group>
              </Stack>
            </Paper>
          );
        })}
      </SimpleGrid>
      
      {enterprises.length === 0 && (
        <div className="text-center py-12">
          <Building size={48} weight="duotone" className="text-gray-400 mx-auto mb-4" />
          <Text c="dimmed">暂无企业数据</Text>
        </div>
      )}
    </div>
  );
}

