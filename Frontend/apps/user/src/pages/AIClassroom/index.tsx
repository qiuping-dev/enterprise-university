import { useState } from 'react';
import { useAuth } from '../../auth/AuthContext';
import AIClassroomLayout from './components/AIClassroomLayout';
import Dashboard from './components/Dashboard';
import Analytics from './components/Analytics';
import AIAssistant from './components/AIAssistant';
import Assessment from './components/Assessment';
import TeacherAIClassroomLayout from './components/TeacherAIClassroomLayout';
import StudentList from './components/Teacher/StudentList';
import TeacherDashboard from './components/Teacher/TeacherDashboard';
import TeacherAnalytics from './components/Teacher/TeacherAnalytics';
import TeacherAIAssistant from './components/Teacher/TeacherAIAssistant';
import TeacherAssessment from './components/Teacher/TeacherAssessment';

type View = 'dashboard' | 'analytics' | 'assistant' | 'assessment';
type TeacherView = 'students' | 'dashboard' | 'analytics' | 'assistant' | 'assessment';

const AIClassroom = () => {
  const { getRole } = useAuth();
  const role = getRole();
  const isTeacher = role === 'teacher';

  // 学生视角
  const [currentView, setCurrentView] = useState<View>('dashboard');
  // 教师视角
  const [currentTeacherView, setCurrentTeacherView] = useState<TeacherView>('students');

  // 学生视角的视图渲染
  const renderStudentView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'analytics':
        return <Analytics />;
      case 'assistant':
        return <AIAssistant />;
      case 'assessment':
        return <Assessment />;
      default:
        return <Dashboard />;
    }
  };

  // 教师视角的视图渲染
  const renderTeacherView = () => {
    switch (currentTeacherView) {
      case 'students':
        return <StudentList />;
      case 'dashboard':
        return <TeacherDashboard />;
      case 'analytics':
        return <TeacherAnalytics />;
      case 'assistant':
        return <TeacherAIAssistant />;
      case 'assessment':
        return <TeacherAssessment />;
      default:
        return <StudentList />;
    }
  };

  if (isTeacher) {
    return (
      <TeacherAIClassroomLayout 
        currentView={currentTeacherView} 
        onViewChange={setCurrentTeacherView}
      >
        {renderTeacherView()}
      </TeacherAIClassroomLayout>
    );
  }

  return (
    <AIClassroomLayout currentView={currentView} onViewChange={setCurrentView}>
      {renderStudentView()}
    </AIClassroomLayout>
  );
};

export default AIClassroom;
