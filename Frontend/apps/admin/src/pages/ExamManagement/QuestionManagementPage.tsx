import { useParams, useNavigate, useLocation } from 'react-router-dom';
import QuestionManagement from './QuestionManagement';

export default function QuestionManagementPage() {
  const { bankId } = useParams<{ bankId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  
  // 从路由 state 中获取 bankName
  const bankName = (location.state as { bankName?: string })?.bankName;

  if (!bankId) {
    return null;
  }

  return (
    <QuestionManagement
      bankId={Number(bankId)}
      bankName={bankName}
      onBack={() => navigate('/exam/question-management')}
    />
  );
}










