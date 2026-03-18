import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import { ScrollToTop } from './components/ScrollToTop';
import { Home } from './pages/Home';
import { Enterprises } from './pages/Enterprises';
import { EnterpriseDetail } from './pages/EnterpriseDetail';
import { Scholars } from './pages/Scholars';
import { ScholarDetail } from './pages/ScholarDetail';
import { CorporateUniversityDetail } from './pages/CorporateUniversityDetail';
import { KnowledgeEconomyPage } from './pages/KnowledgeEconomyPage';
import { AccreditationPage } from './pages/AccreditationPage';
import { AwardsPage } from './pages/AwardsPage';
import { NewsInsightsPage } from './pages/NewsInsightsPage';
import { DynamicTracking } from './pages/DynamicTracking';
import { CourseLibraryPage } from './pages/CourseLibraryPage';
import { Contact } from './pages/Contact';
import { ResearchReport } from './pages/ResearchReport';
import { AiLibrary } from './pages/AiLibrary';
import { ResourceLibrary } from './pages/ResourceLibrary';
import { GlobalBusinessResources } from './pages/GlobalBusinessResources';
import { DataAnalysis } from './pages/DataAnalysis';
import { EnterpriseModel } from './pages/EnterpriseModel';
import { EnterpriseStandardsDetail } from './pages/EnterpriseStandardsDetail';
import { StrategySimulation } from './pages/StrategySimulation';
import { InnovationCases } from './pages/InnovationCases';
import { AcademicResearch } from './pages/AcademicResearch';
import { Collaboration } from './pages/Collaboration';
import { About } from './pages/About';
import { CaseStudyDetail } from './pages/case-studies/CaseStudyDetail';
import { AiClassroom } from './pages/AiClassroom';
import { AiAnalysis } from './pages/AiAnalysis';
import { AiCredits } from './pages/AiCredits';
import { AiKnowledge } from './pages/AiKnowledge';
import { AiFaculty } from './pages/AiFaculty';
import { AiAssistant } from './pages/AiAssistant';
import { AiAssessment } from './pages/AiAssessment';
import { ProfessorPlatform } from './pages/ProfessorPlatform';
import { CareerPathDetail } from './pages/CareerPathDetail';
import { ProfessorBenefitDetail } from './pages/ProfessorBenefitDetail';
import { CustomWebsiteByRoute } from './pages/CustomWebsiteByRoute';
import { SystemRegistrationPage } from './pages/system-registration';
import { AuthProvider } from './context/AuthContext';

/**
 * 注意：Token 处理已在 main.tsx 中完成（在应用启动前）
 * 不再需要 TokenHandler 组件
 */

export default function App() {
  return (
    <MantineProvider>
      <Notifications position="top-right" />
      <BrowserRouter>
        <ScrollToTop />
        <AuthProvider>
          <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/corporate-universities/:id"
          element={<CorporateUniversityDetail />}
        />
        <Route path="/enterprises" element={<Enterprises />} />
        <Route path="/enterprises/:slug" element={<EnterpriseDetail />} />
        <Route path="/case-studies/:id" element={<CaseStudyDetail />} />
        <Route path="/scholars" element={<Scholars />} />
        <Route path="/scholars/:slug" element={<ScholarDetail />} />
        <Route path="/research" element={<ResearchReport />} />
        <Route path="/knowledge-economy" element={<KnowledgeEconomyPage />} />
        <Route path="/accreditation" element={<AccreditationPage />} />
        <Route path="/awards" element={<AwardsPage />} />
        <Route path="/news-insights" element={<NewsInsightsPage />} />
        <Route path="/news" element={<DynamicTracking />} />
        <Route path="/course-library" element={<CourseLibraryPage />} />
        <Route path="/ai-library" element={<AiLibrary />} />
        <Route path="/resource-library" element={<ResourceLibrary />} />
        <Route path="/global-resources" element={<GlobalBusinessResources />} />
        <Route path="/data-analysis" element={<DataAnalysis />} />
        <Route path="/enterprise-model" element={<EnterpriseModel />} />
        <Route path="/enterprise-standards" element={<EnterpriseStandardsDetail />} />
        <Route path="/strategy-simulation" element={<StrategySimulation />} />
        <Route path="/innovation-cases" element={<InnovationCases />} />
        <Route path="/academic-research" element={<AcademicResearch />} />
        <Route path="/collaboration" element={<Collaboration />} />
        <Route path="/about" element={<About />} />
        <Route path="/ai-classroom" element={<AiClassroom />} />
        <Route path="/ai-classroom/analysis" element={<AiAnalysis />} />
        <Route path="/ai-classroom/credits" element={<AiCredits />} />
        <Route path="/ai-classroom/knowledge" element={<AiKnowledge />} />
        <Route path="/ai-classroom/faculty" element={<AiFaculty />} />
        <Route path="/ai-classroom/assistant" element={<AiAssistant />} />
        <Route path="/ai-classroom/assessment" element={<AiAssessment />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/professor-platform" element={<ProfessorPlatform />} />
        <Route path="/professor-platform/career-path" element={<CareerPathDetail />} />
        <Route path="/professor-platform/benefits" element={<ProfessorBenefitDetail />} />
        <Route path="/registration-form" element={<SystemRegistrationPage />} />
            {/* 自定义动态路由 - 放在最后，作为通配路由处理所有未匹配的路径 */}
            <Route path="*" element={<CustomWebsiteByRoute />} />
            </Routes>
          </AuthProvider>
      </BrowserRouter>
    </MantineProvider>
  );
}
