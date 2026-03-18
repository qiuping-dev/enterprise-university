
import { createBrowserRouter } from 'react-router-dom';
import MainLayout from '../layout/MainLayout';
import RouteGuard from '../auth/RouteGuard';
import { Home } from '../pages/home';
import { CourseBrowser } from '../pages/courses';
import { CourseDetail } from '../pages/course-detail';
import { CourseRegistration } from '../pages/course-registration';
import { ExamPage } from '../pages/exam';
import { ResourceLibrary } from '../pages/Resource';
import { VideoDetail } from '../pages/VideoDetail';
import { AILibrary } from '../pages/AILibrary';
import AIClassroom from '../pages/AIClassroom';
import Application from '../pages/Application';
import ApplicationStatus from '../pages/ApplicationStatus';
import PendingReview from '../pages/PendingReview';
import Rejected from '../pages/Rejected';
import Profile from '../pages/Profile';
import TeacherEnterprises from '../pages/TeacherEnterprises';
import TeacherVideos from '../pages/TeacherVideos';

const router = createBrowserRouter([
  {
    path: '/application',
    element: (
      <RouteGuard requireAuth={true} allowedRoles={['teacher']}>
        <Application />
      </RouteGuard>
    ),
  },
  {
    path: '/application-status',
    element: (
      <RouteGuard requireAuth={true} allowedRoles={['teacher']}>
        <ApplicationStatus />
      </RouteGuard>
    ),
  },
  {
    path: '/pending-review',
    element: (
      <RouteGuard requireAuth={true} allowedRoles={['teacher']}>
        <PendingReview />
      </RouteGuard>
    ),
  },
  {
    path: '/rejected',
    element: (
      <RouteGuard requireAuth={true} allowedRoles={['teacher']}>
        <Rejected />
      </RouteGuard>
    ),
  },
  {
    path: '/profile',
    element: (
      <RouteGuard requireAuth={true} allowedRoles={['scholar', 'teacher']}>
        <Profile />
      </RouteGuard>
    ),
  },
  {
    path: '/profile/enterprises',
    element: (
      <RouteGuard requireAuth={true} allowedRoles={['teacher']}>
        <TeacherEnterprises />
      </RouteGuard>
    ),
  },
  {
    path: '/profile/videos',
    element: (
      <RouteGuard requireAuth={true} allowedRoles={['teacher']}>
        <TeacherVideos />
      </RouteGuard>
    ),
  },
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: (
          <RouteGuard requireAuth={true} allowedRoles={['scholar', 'teacher']}>
            <Home />
          </RouteGuard>
        ),
      },
      {
        path: 'courses',
        element: (
          <RouteGuard requireAuth={true} allowedRoles={['scholar', 'teacher']}>
            <CourseBrowser />
          </RouteGuard>
        ),
      },
      {
        path: 'courses/:universityId',
        element: (
          <RouteGuard requireAuth={true} allowedRoles={['scholar', 'teacher']}>
            <CourseBrowser />
          </RouteGuard>
        ),
      },
      {
        path: 'resources',
        element: (
          <RouteGuard requireAuth={true} allowedRoles={['scholar', 'teacher']}>
            <ResourceLibrary />
          </RouteGuard>
        ),
      },
      {
        path: 'videos/:id',
        element: (
          <RouteGuard requireAuth={true} allowedRoles={['scholar', 'teacher']}>
            <VideoDetail />
          </RouteGuard>
        ),
      },
      {
        path: 'ai-library',
        element: (
          <RouteGuard requireAuth={true} allowedRoles={['scholar', 'teacher']}>
            <AILibrary />
          </RouteGuard>
        ),
      },
      {
        path: 'ai-classroom',
        element: (
          <RouteGuard requireAuth={true} allowedRoles={['scholar', 'teacher']}>
            <AIClassroom />
          </RouteGuard>
        ),
      },
      {
        path: 'course/:id',
        element: (
          <RouteGuard requireAuth={true} allowedRoles={['scholar', 'teacher']}>
            <CourseDetail />
          </RouteGuard>
        ),
      },
      {
        path: 'course/:id/registration',
        element: (
          <RouteGuard requireAuth={true} allowedRoles={['scholar', 'teacher']}>
            <CourseRegistration />
          </RouteGuard>
        ),
      },
      {
        path: 'exam/:examId',
        element: (
          <RouteGuard requireAuth={true} allowedRoles={['scholar', 'teacher']}>
            <ExamPage />
          </RouteGuard>
        ),
      },
    ],
  },
]);

export default router;

