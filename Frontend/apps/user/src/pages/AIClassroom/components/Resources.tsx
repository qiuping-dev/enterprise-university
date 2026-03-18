import { useState } from 'react';
import { 
  Star, 
  Download, 
  Video, 
  FileText, 
  Play, 
  MagnifyingGlass 
} from '@phosphor-icons/react';
import { 
  Card, 
  Text, 
  TextInput, 
  Button, 
  Grid, 
  Group, 
  Stack, 
  Badge 
} from '@mantine/core';

const Resources = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const instructors = [
    { id: 'prof-zhang', name: '张教授', title: '人工智能研究院院长', rating: 4.9, courses: 8 },
    { id: 'prof-li', name: '李老师', title: 'NLP专家', rating: 4.8, courses: 6 },
    { id: 'prof-wang', name: '王博士', title: '工程实践导师', rating: 4.7, courses: 5 },
  ];

  const resources = [
    { id: 1, title: '机器学习基础 - 第1讲', type: 'video', instructor: '张教授', duration: '45分钟', rating: 4.9 },
    { id: 2, title: '深度学习课程讲义', type: 'document', instructor: '张教授', pages: 156, rating: 4.8 },
    { id: 3, title: 'PyTorch实战教程', type: 'video', instructor: '王博士', duration: '120分钟', rating: 4.7 },
    { id: 4, title: 'NLP预训练模型详解', type: 'document', instructor: '李老师', pages: 89, rating: 4.9 },
    { id: 5, title: '计算机视觉项目实战', type: 'video', instructor: '张教授', duration: '180分钟', rating: 4.8 },
    { id: 6, title: 'Transformer架构解析', type: 'document', instructor: '李老师', pages: 67, rating: 4.9 },
  ];

  const filteredResources = resources.filter((r) => 
    r.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Stack gap="md">
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Text fw={500} mb="md">师资团队</Text>
        <Grid>
          {instructors.map((instructor) => (
            <Grid.Col key={instructor.id} span={{ base: 12, sm: 6, md: 4 }}>
              <Card padding="md" withBorder radius="md">
                <Text fw={500} mb={4}>{instructor.name}</Text>
                <Text size="sm" c="dimmed" mb="xs">{instructor.title}</Text>
                <Group gap="md">
                  <Group gap={4}>
                    <Star size={12} weight="fill" color="#ffc107" />
                    <Text size="sm" c="dimmed">{instructor.rating}</Text>
                  </Group>
                  <Text size="sm" c="dimmed">{instructor.courses}门课</Text>
                </Group>
              </Card>
            </Grid.Col>
          ))}
        </Grid>
      </Card>

      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <TextInput
          placeholder="搜索学习资源..."
          leftSection={<MagnifyingGlass size={20} />}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </Card>

      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Text fw={500} mb="md">学习资源</Text>
        <Grid>
          {filteredResources.map((resource) => (
            <Grid.Col key={resource.id} span={{ base: 12, sm: 6, md: 4 }}>
              <Card padding="md" withBorder radius="md">
                <Group justify="space-between" mb="md">
                  <div 
                    className="w-10 h-10 rounded flex items-center justify-center"
                    style={{ backgroundColor: '#f1f3f5' }}
                  >
                    {resource.type === 'video' ? (
                      <Video size={20} weight="duotone" />
                    ) : (
                      <FileText size={20} weight="duotone" />
                    )}
                  </div>
                  <Badge size="sm" variant="light" color="gray">
                    {resource.type === 'video' ? '视频' : '文档'}
                  </Badge>
                </Group>
                
                <Text fw={500} size="sm" mb="xs" lineClamp={2}>{resource.title}</Text>
                <Text size="sm" c="dimmed" mb="md">{resource.instructor}</Text>
                
                <Group justify="space-between" mb="md">
                  <Text size="sm" c="dimmed">
                    {resource.type === 'video' ? resource.duration : `${resource.pages}页`}
                  </Text>
                  <Group gap={4}>
                    <Star size={12} weight="fill" color="#ffc107" />
                    <Text size="sm" c="dimmed">{resource.rating}</Text>
                  </Group>
                </Group>

                <Group gap="xs">
                  <Button 
                    flex={1} 
                    leftSection={<Play size={16} />}
                    size="sm"
                  >
                    {resource.type === 'video' ? '播放' : '查看'}
                  </Button>
                  <Button 
                    variant="light" 
                    color="gray"
                    size="sm"
                    leftSection={<Download size={16} />}
                  />
                </Group>
              </Card>
            </Grid.Col>
          ))}
        </Grid>
      </Card>
    </Stack>
  );
};

export default Resources;
