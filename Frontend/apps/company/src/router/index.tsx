import { createBrowserRouter } from 'react-router-dom';
import { Home } from '../pages/Home';
import { ContentCenter } from '../pages/ContentCenter';
import { AILibrary } from '../pages/AILibrary';
import RegistrationSettings from '../pages/RegistrationSettings';
import RegistrationReview from '../pages/RegistrationReview';
import { CustomWebsite } from '../pages/CustomWebsite';
import QuestionBank from '../pages/ExamManagement/QuestionBank';
import QuestionManagementEntry from '../pages/ExamManagement/QuestionManagementEntry';
import QuestionManagementPage from '../pages/ExamManagement/QuestionManagementPage';
import ExamList from '../pages/ExamManagement/ExamList';
import ExamPaper from '../pages/ExamManagement/ExamPaper';
import ScoreManagement from '../pages/ExamManagement/ScoreManagement';
import { PaymentStatistics } from '../pages/PaymentManagement/paymentStatistics';
import { PaymentOrderList } from '../pages/PaymentManagement/paymentOrder';
import { RefundManagement } from '../pages/PaymentManagement/refundManagement';
import { PaymentReceiverList } from '../pages/PaymentManagement/receivingEntity';
import { ServiceFeeConfigList } from '../pages/PaymentManagement/feeConfig';
import { Layout } from '../layout/Layout';
import RouteGuard from '../auth/RouteGuard';
import ApprovalGuard from '../auth/ApprovalGuard';
import { LoginPage } from '../pages/Auth/LoginPage';
import { RegisterPage } from '../pages/Auth/RegisterPage';
import { ForgotPasswordPage } from '../pages/Auth/ForgotPasswordPage';
import AccreditationCertificatePage from '../pages/AccreditationCertificate';

const router = createBrowserRouter([
  {
    path: '/login',
    element: (
      <RouteGuard requireAuth={false} guestOnly={true}>
        <LoginPage />
      </RouteGuard>
    ),
  },
  {
    path: '/register',
    element: (
      <RouteGuard requireAuth={false} guestOnly={true}>
        <RegisterPage />
      </RouteGuard>
    ),
  },
  {
    path: '/forgot-password',
    element: (
      <RouteGuard requireAuth={false} guestOnly={true}>
        <ForgotPasswordPage />
      </RouteGuard>
    ),
  },
  {
    path: '/',
    element: (
      <RouteGuard requireAuth={true}>
        <Home />
      </RouteGuard>
    ),
  },
  {
    path: '/course-management',
    element: (
      <RouteGuard requireAuth={true}>
        <ApprovalGuard>
          <Layout>
            <ContentCenter />
          </Layout>
        </ApprovalGuard>
      </RouteGuard>
    ),
  },
  {
    path: '/accreditation-certificate',
    element: (
      <RouteGuard requireAuth={true}>
        <ApprovalGuard>
          <Layout>
            <AccreditationCertificatePage />
          </Layout>
        </ApprovalGuard>
      </RouteGuard>
    ),
  },
  {
    path: '/ai-library',
    element: (
      <RouteGuard requireAuth={true}>
        <ApprovalGuard>
          <Layout>
            <AILibrary />
          </Layout>
        </ApprovalGuard>
      </RouteGuard>
    ),
  },
  {
    path: '/registration-settings',
    element: (
      <RouteGuard requireAuth={true}>
        <ApprovalGuard>
          <Layout>
            <RegistrationSettings />
          </Layout>
        </ApprovalGuard>
      </RouteGuard>
    ),
  },
  {
    path: '/registration-review',
    element: (
      <RouteGuard requireAuth={true}>
        <ApprovalGuard>
          <Layout>
            <RegistrationReview />
          </Layout>
        </ApprovalGuard>
      </RouteGuard>
    ),
  },
  {
    path: '/custom-website',
    element: (
      <RouteGuard requireAuth={true}>
        <ApprovalGuard>
          <Layout>
            <CustomWebsite />
          </Layout>
        </ApprovalGuard>
      </RouteGuard>
    ),
  },
  {
    path: '/exam/question-bank',
    element: (
      <RouteGuard requireAuth={true}>
        <ApprovalGuard>
          <Layout>
            <QuestionBank />
          </Layout>
        </ApprovalGuard>
      </RouteGuard>
    ),
  },
  {
    path: '/exam/question-management',
    element: (
      <RouteGuard requireAuth={true}>
        <ApprovalGuard>
          <Layout>
            <QuestionManagementEntry />
          </Layout>
        </ApprovalGuard>
      </RouteGuard>
    ),
  },
  {
    path: '/exam/question-management/:bankId',
    element: (
      <RouteGuard requireAuth={true}>
        <ApprovalGuard>
          <Layout>
            <QuestionManagementPage />
          </Layout>
        </ApprovalGuard>
      </RouteGuard>
    ),
  },
  {
    path: '/exam/list',
    element: (
      <RouteGuard requireAuth={true}>
        <ApprovalGuard>
          <Layout>
            <ExamList />
          </Layout>
        </ApprovalGuard>
      </RouteGuard>
    ),
  },
  {
    path: '/exam/paper',
    element: (
      <RouteGuard requireAuth={true}>
        <ApprovalGuard>
          <Layout>
            <ExamPaper />
          </Layout>
        </ApprovalGuard>
      </RouteGuard>
    ),
  },
  {
    path: '/exam/score-management',
    element: (
      <RouteGuard requireAuth={true}>
        <ApprovalGuard>
          <Layout>
            <ScoreManagement />
          </Layout>
        </ApprovalGuard>
      </RouteGuard>
    ),
  },
  {
    path: '/payment/statistics',
    element: (
      <RouteGuard requireAuth={true}>
        <ApprovalGuard>
          <Layout>
            <PaymentStatistics />
          </Layout>
        </ApprovalGuard>
      </RouteGuard>
    ),
  },
  {
    path: '/payment/orders',
    element: (
      <RouteGuard requireAuth={true}>
        <ApprovalGuard>
          <Layout>
            <PaymentOrderList />
          </Layout>
        </ApprovalGuard>
      </RouteGuard>
    ),
  },
  {
    path: '/payment/refund',
    element: (
      <RouteGuard requireAuth={true}>
        <ApprovalGuard>
          <Layout>
            <RefundManagement />
          </Layout>
        </ApprovalGuard>
      </RouteGuard>
    ),
  },
  {
    path: '/payment/receiving-entity',
    element: (
      <RouteGuard requireAuth={true}>
        <ApprovalGuard>
          <Layout>
            <PaymentReceiverList />
          </Layout>
        </ApprovalGuard>
      </RouteGuard>
    ),
  },
  {
    path: '/payment/fee-config',
    element: (
      <RouteGuard requireAuth={true}>
        <ApprovalGuard>
          <Layout>
            <ServiceFeeConfigList />
          </Layout>
        </ApprovalGuard>
      </RouteGuard>
    ),
  },
]);

export default router;

