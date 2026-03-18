import { useState } from 'react';
import { 
  MagnifyingGlass, Star, Users, BookOpen, CaretRight
} from '@phosphor-icons/react';
import { Button, TextInput, Card, Image, Container, Box, Text, Title, Group } from '@mantine/core';

// 构建完整的预览URL
const buildPreviewUrl = (filePath: string, baseUrl: string = 'https://doc.corporate-advisory.cn/'): string => {
  if (!filePath) return '';
  
  // 如果filePath已经是完整URL，直接返回
  if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
    return filePath;
  }
  
  // 规范化baseUrl：确保不以/结尾
  const normalizedBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  
  // 规范化filePath：确保以/开头
  const normalizedPath = filePath.startsWith('/') ? filePath : `/${filePath}`;
  
  // 拼接完整URL
  return `${normalizedBaseUrl}${normalizedPath}`;
};

interface University {
  id: string;
  name: string;
  nameEn?: string;
  description: string;
  color: string;
  courses: number;
  students: number;
  rating: number;
  image?: string;
  coverImage?: string; // 封面图片（来自 custom-website-configs 接口）
}

interface UniversityListProps {
  universities: University[];
  onSelectUniversity: (universityId: string) => void;
}

export function UniversityList({ universities, onSelectUniversity }: UniversityListProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredUniversities = universities.filter(uni =>
    uni.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (uni.nameEn && uni.nameEn.toLowerCase().includes(searchQuery.toLowerCase())) ||
    uni.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Container size="xl" py="xl">
      {/* 标题和搜索 */}
      <Box mb="xl">
        <Box mb="lg">
          <Title order={1} className="text-slate-800 mb-2">探索企业大学</Title>
          <Text className="text-slate-600">选择您感兴趣的大学，开启学术之旅</Text>
        </Box>

        <Card radius="xl" shadow="sm" padding="lg" withBorder className="border-slate-100">
          <TextInput
            placeholder="搜索大学..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftSection={<MagnifyingGlass className="w-5 h-5 text-slate-400" />}
            size="lg"
            variant="unstyled"
            classNames={{
              input: "bg-slate-50 border border-slate-200 rounded-xl px-4 focus:bg-white focus:border-indigo-500 transition-all"
            }}
          />
        </Card>
      </Box>

      {/* 大学网格 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUniversities.map((university) => (
          <Card
            key={university.id}
            onClick={() => onSelectUniversity(university.id)}
            padding="0"
            radius="xl"
            withBorder
            className="group overflow-hidden shadow-lg shadow-slate-200/50 border-slate-100 hover:shadow-2xl hover:shadow-indigo-500/30 transition-all duration-500 hover:-translate-y-2 cursor-pointer"
          >
            <div className="relative w-full h-48 overflow-hidden">
              {university.coverImage || university.image ? (
                <>
                  <Image
                    src={buildPreviewUrl(university.coverImage || university.image!)}
                    alt={university.name}
                    className="w-full h-full"
                    style={{ 
                      display: 'block',
                      objectFit: 'cover',
                      objectPosition: 'center'
                    }}
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/30 to-transparent pointer-events-none"></div>
                  <div className="absolute bottom-4 left-4 right-4 pointer-events-none">
                    <Title order={3} className="text-white mb-1">{university.name}</Title>
                    {university.nameEn && <Text className="text-white/70 text-sm">{university.nameEn}</Text>}
                  </div>
                </>
              ) : (
                <>
                  <div className="w-full h-full bg-linear-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                    <BookOpen className="w-16 h-16 text-white/50" />
                  </div>
                  <div className="absolute bottom-4 left-4 right-4">
                    <Title order={3} className="text-white mb-1">{university.name}</Title>
                    {university.nameEn && <Text className="text-white/70 text-sm">{university.nameEn}</Text>}
                  </div>
                </>
              )}
            </div>

            <div className="p-6">
              <Text className="text-slate-600 mb-4 line-clamp-2 h-12">{university.description}</Text>

              <Group gap="md" mb="md" className="text-sm">
                <Group gap="xs">
                  <Star className="w-4 h-4 text-yellow-500 fill-current" weight="fill" />
                  <span className="text-slate-900">{university.rating}</span>
                </Group>
                <Group gap="xs" className="text-slate-600">
                  <BookOpen className="w-4 h-4" />
                  <span>{university.courses}门课程</span>
                </Group>
                <Group gap="xs" className="text-slate-600">
                  <Users className="w-4 h-4" />
                  <span>{(university.students / 1000).toFixed(0)}k</span>
                </Group>
              </Group>

              <Button 
                fullWidth 
                className={`bg-linear-to-r ${university.color} text-white rounded-xl hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 group-hover:gap-3 h-12`}
                rightSection={<CaretRight className="w-5 h-5" />}
                variant="filled"
              >
                进入大学
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </Container>
  );
}

