import { 
  GraduationCap, 
  ChartBar, 
  Robot, 
  Medal,
  Users
} from '@phosphor-icons/react';
import { 
  Container, 
  Group, 
  Text, 
  Button
} from '@mantine/core';

type TeacherView = 'students' | 'dashboard' | 'analytics' | 'assistant' | 'assessment';

interface TeacherAIClassroomLayoutProps {
  currentView: TeacherView;
  onViewChange: (view: TeacherView) => void;
  children: React.ReactNode;
}

const TeacherAIClassroomLayout = ({ currentView, onViewChange, children }: TeacherAIClassroomLayoutProps) => {
  const navItems: Array<{ id: TeacherView; label: string; icon: React.ComponentType<any> }> = [
    { id: 'students', label: '学生管理', icon: Users },
    { id: 'dashboard', label: '学时统计', icon: GraduationCap },
    { id: 'analytics', label: '数据分析', icon: ChartBar },
    { id: 'assistant', label: 'AI助手', icon: Robot },
    { id: 'assessment', label: '考试认证', icon: Medal },
  ];

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
      <header style={{ 
        backgroundColor: 'white', 
        borderBottom: '1px solid #e9ecef',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <Container size="xl" py="md">
          <Group justify="space-between" align="center" gap="md">
            <Group gap="md" align="center">
              <div 
                className="w-11 h-11 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: '#212529' }}
              >
                <GraduationCap size={24} weight="duotone" color="white" />
              </div>
              <div>
                <Text fw={600} size="lg">AI教室 - 教师视角</Text>
                <Text size="xs" c="dimmed">学生管理与数据分析平台</Text>
              </div>
            </Group>

            <Group gap="xs">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <Button
                    key={item.id}
                    onClick={() => onViewChange(item.id)}
                    variant={isActive ? 'filled' : 'subtle'}
                    color={isActive ? 'dark' : 'gray'}
                    leftSection={<Icon size={16} />}
                    size="sm"
                  >
                    {item.label}
                  </Button>
                );
              })}
            </Group>
          </Group>
        </Container>
      </header>

      <main>
        <Container size="xl" py="xl">
          {children}
        </Container>
      </main>
    </div>
  );
};

export default TeacherAIClassroomLayout;
