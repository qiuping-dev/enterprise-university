import { createBrowserRouter, Navigate } from 'react-router-dom';
import { Layout } from '../pages/Layout';
import { Login } from '../pages/Login';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { ApplicationList } from '../pages/Company/ApplicationList';
import { ApplicationDetail } from '../pages/Company/ApplicationDetail';
import { InstructorApplicationList } from '../pages/InstructorManagement/ApplicationList';
import { InstructorApplicationDetail } from '../pages/InstructorManagement/ApplicationDetail';
import { MatchList } from '../pages/InstructorManagement/MatchList';
import { CreateMatch } from '../pages/InstructorManagement/CreateMatch';
import { MatchDetail } from '../pages/InstructorManagement/MatchDetail';
import { VideoReviewList } from '../pages/VideoManagement/VideoReviewList';
import { VideoReviewDetail } from '../pages/VideoManagement/VideoReviewDetail';
import Courseware from '../pages/Company/Courseware';
import EducationalVideo from '../pages/Company/EducationalVideo';
import ExamPaper from '../pages/ExamManagement/ExamPaper';
import ExamList from '../pages/ExamManagement/ExamList';
import QuestionBank from '../pages/ExamManagement/QuestionBank';
import QuestionManagementEntry from '../pages/ExamManagement/QuestionManagementEntry';
import QuestionManagementPage from '../pages/ExamManagement/QuestionManagementPage';
import CertificateManagement from '../pages/ExamManagement/CertificateManagement';
import ExchangeRatePage from '../pages/ExchangeRate';
import { PaymentStatistics } from '../pages/PaymentManagement/paymentStatistics';
import { PaymentOrderList } from '../pages/PaymentManagement/paymentOrder';
import { PaymentReceiverList } from '../pages/PaymentManagement/receivingEntity';
import { RefundManagement } from '../pages/PaymentManagement/refundManagement';
import { ServiceFeeConfigList } from '../pages/PaymentManagement/feeConfig';
import { UserAndPermissionManagement } from '../pages/SiteConfiguration/UserAndPermissionManagement';
import { SecurityAndAccessControl } from '../pages/SiteConfiguration/SecurityAndAccessControl';
import { BusinessRiskControlConfiguration } from '../pages/SiteConfiguration/BusinessRiskControlConfiguration';
import { GlobalSwitchesAndPublishing } from '../pages/SiteConfiguration/GlobalSwitchesAndPublishing';
import { CoreBusinessParameters } from '../pages/SiteConfiguration/CoreBusinessParameters';
import { ThirdPartyServiceKeys } from '../pages/SiteConfiguration/ThirdPartyServiceKeys';
import { ContentAndDisplayManagement } from '../pages/SiteConfiguration/ContentAndDisplayManagement';
import { BasicComplianceConfiguration } from '../pages/SiteConfiguration/BasicComplianceConfiguration';
import { UserManagement } from '../pages/UserManagement';

// 页面占位组件
const PagePlaceholder = ({ title }: { title: string }) => (
  <div style={{ padding: '20px' }}>
    <h1 className="text-2xl font-bold mb-4">{title}</h1>
    <div className="p-4 bg-white rounded-lg shadow">
      页面内容正在开发中...
    </div>
  </div>
);

const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/enterprise/application" replace />,
      },
      {
        path: 'enterprise',
        children: [
          { path: 'application', element: <ApplicationList /> },
          { path: 'application/:id', element: <ApplicationDetail /> },
          { path: 'courseware', element: <Courseware/> },
          { path: 'video', element: <EducationalVideo /> },
        ],
      },
      {
        path: 'video',
        children: [
          { path: 'review', element: <VideoReviewList /> },
          { path: 'review/:id', element: <VideoReviewDetail /> },
        ],
      },
      {
        path: 'instructor',
        children: [
          { path: 'application', element: <InstructorApplicationList /> },
          { path: 'application/:id', element: <InstructorApplicationDetail /> },
          { path: 'create-match', element: <CreateMatch /> },
          { path: 'match-detail/:id', element: <MatchDetail /> },
          { path: 'library', element: <PagePlaceholder title="讲师资质库" /> },
          { path: 'assignment', element: <MatchList /> },
        ],
      },
      {
        path: 'exam',
        children: [
          { path: 'question-bank', element: <QuestionBank /> },
          { path: 'question-management', element: <QuestionManagementEntry /> },
          { path: 'question-management/:bankId', element: <QuestionManagementPage /> },
          { path: 'list', element: <ExamList /> },
          { path: 'paper', element: <ExamPaper /> },
          { path: 'registration', element: <PagePlaceholder title="考试报名" /> },
          { path: 'monitor', element: <PagePlaceholder title="考试监控" /> },
          { path: 'grading', element: <PagePlaceholder title="答题评分" /> },
          { path: 'certificate', element: <CertificateManagement /> },
        ],
      },
      {
        path: 'course',
        children: [
          { path: 'creation', element: <PagePlaceholder title="课程创建与申请" /> },
          { path: 'content', element: <PagePlaceholder title="课程内容编辑" /> },
          { path: 'resource', element: <PagePlaceholder title="教学资源管理" /> },
          { path: 'approval', element: <PagePlaceholder title="课程审批流程" /> },
          { path: 'publish', element: <PagePlaceholder title="课程发布管理" /> },
          { path: 'lifecycle', element: <PagePlaceholder title="课程生命周期" /> },
        ],
      },
      {
        path: 'site-configuration',
        children: [
          { path: 'exchange-rate', element: <ExchangeRatePage /> },
          { path: 'user-permission', element: <UserAndPermissionManagement /> },
          { path: 'security-access', element: <SecurityAndAccessControl /> },
          { path: 'business-risk', element: <BusinessRiskControlConfiguration /> },
          { path: 'global-switches', element: <GlobalSwitchesAndPublishing /> },
          { path: 'core-parameters', element: <CoreBusinessParameters /> },
          { path: 'third-party-keys', element: <ThirdPartyServiceKeys /> },
          { path: 'content-display', element: <ContentAndDisplayManagement /> },
          { path: 'compliance-config', element: <BasicComplianceConfiguration /> },
        ],
      },
      {
        path: 'payment',
        children: [
          { path: 'statistics', element: <PaymentStatistics /> },
          { path: 'orders', element: <PaymentOrderList /> },
          { path: 'refund', element: <RefundManagement /> },
          { path: 'receiving-entity', element: <PaymentReceiverList /> },
          { path: 'fee-config', element: <ServiceFeeConfigList /> },
          { path: 'exchange-rate', element: <ExchangeRatePage /> },
        ],
      },
      {
        path: 'user',
        children: [
          { path: 'management', element: <UserManagement /> },
        ],
      },
    ],
  },
]);

export default router;
