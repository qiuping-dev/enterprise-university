import { useState, useEffect } from 'react';
import {
  Container,
  TextInput,
  Stack,
  Group,
  Title,
  Text,
  Loader,
  Alert,
} from '@mantine/core';
import { MagnifyingGlass } from '@phosphor-icons/react';
import { EnterpriseList } from './components/EnterpriseList';
import { CourseManager } from './components/CourseManager';
import { getApplicationList } from '../../api';
import type { ApplicationRaw } from '../../api/types';

export interface Chapter {
  id: string;
  title: string;
  duration: string;
  videoUrl: string;
  videoFile?: File | null;
  uploadDate: string;
  description?: string;
}

export interface Course {
  id: string;
  title: string;
  coverUrl: string;
  chapters: Chapter[];
  createdDate: string;
  description?: string;
  chapterCount?: number; // 章节数量（从后端返回）
  totalDuration?: string; // 总时长，格式：HH:MM:SS
}

export interface Enterprise {
  id: string;
  name: string;
  universityName?: string;
  joinDate: string;
  courses: Course[];
}

export default function EducationalVideo() {
  const [enterprises, setEnterprises] = useState<Enterprise[]>([]);
  const [selectedEnterprise, setSelectedEnterprise] = useState<Enterprise | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 从接口获取审核通过且有企业ID的企业
  useEffect(() => {
    const fetchEnterprises = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // 获取所有审核通过(status=1)的申请
        const response = await getApplicationList({
          page: 1,
          pageSize: 1000, // 获取足够多的数据
          status: 1, // 审核通过
        });

        if (response.code === 200 || response.code === 0) {
          let applications: ApplicationRaw[] = [];
          if (response.data) {
            if (Array.isArray(response.data)) {
              applications = response.data;
            } else if ('list' in response.data) {
              applications = response.data.list;
            }
          }
          
          // 过滤出有 enterpriseId 的企业，并转换为前端格式
          const filteredEnterprises: Enterprise[] = applications
            .filter((app: ApplicationRaw) => app.enterpriseId != null && app.enterpriseId !== undefined)
            .map((app: ApplicationRaw) => ({
              id: app.enterpriseId!.toString(),
              name: app.companyName,
              universityName: app.universityName,
              joinDate: app.createdAt ? app.createdAt.split('T')[0] : new Date().toISOString().split('T')[0],
              courses: [], // 初始化为空数组，课程数据可能需要从其他接口获取
            }));

          setEnterprises(filteredEnterprises);
        } else {
          setError(response.message || '获取企业列表失败');
        }
      } catch (err: any) {
        console.error('获取企业列表失败:', err);
        setError(err.message || '获取企业列表失败，请稍后重试');
      } finally {
        setLoading(false);
      }
    };

    fetchEnterprises();
  }, []);

  const handleUpdateEnterprise = (updatedEnterprise: Enterprise) => {
    setEnterprises(enterprises.map(e => 
      e.id === updatedEnterprise.id ? updatedEnterprise : e
    ));
    setSelectedEnterprise(updatedEnterprise);
  };

  const filteredEnterprises = enterprises.filter(enterprise =>
    enterprise.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Stack align="center" gap="md">
          <Loader size="lg" />
          <Text c="dimmed">加载中...</Text>
        </Stack>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center">
        <Alert color="red" title="加载失败" className="max-w-md">
          {error}
        </Alert>
      </div>
    );
  }

  return (
    <div className="h-full">
      {/* Main Content */}
      <Container size="xl" className="py-6">
        {selectedEnterprise ? (
          <CourseManager
            enterprise={selectedEnterprise}
            onBack={() => setSelectedEnterprise(null)}
            onUpdate={handleUpdateEnterprise}
          />
        ) : (
          <Stack gap="lg">
            {/* Header Section */}
            <Group justify="space-between" align="flex-start">
              <Stack gap={4}>
                <Title order={2} fw={700}>入驻企业</Title>
                <Text size="sm" c="dimmed">管理所有入驻企业的培训课程</Text>
              </Stack>
              <div className="bg-gray-100 rounded-lg px-4 py-2">
                <Stack gap={0} align="center">
                  <Text size="xl" fw={600}>{enterprises.length}</Text>
                  <Text size="sm" c="dimmed">家企业</Text>
                </Stack>
              </div>
            </Group>

            {/* Search Bar */}
            <TextInput
              placeholder="搜索企业名称..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              leftSection={<MagnifyingGlass size={18} />}
              size="md"
              className="w-full"
            />

            {/* Enterprise List */}
            <EnterpriseList
              enterprises={filteredEnterprises}
              onSelectEnterprise={setSelectedEnterprise}
            />
          </Stack>
        )}
      </Container>
    </div>
  );
}

