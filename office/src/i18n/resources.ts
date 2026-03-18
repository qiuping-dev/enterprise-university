import type { AppLocale } from "./shared-locale";
import { aboutResources } from "./resources/about";
import { accreditationResources } from "./resources/accreditation";
import { aiAnalysisResources } from "./resources/aiAnalysis";
import { aiAssessmentResources } from "./resources/aiAssessment";
import { aiAssistantResources } from "./resources/aiAssistant";
import { aiCreditsResources } from "./resources/aiCredits";
import { aiFacultyResources } from "./resources/aiFaculty";
import { aiKnowledgeResources } from "./resources/aiKnowledge";
import { awardsResources } from "./resources/awards";
import { caseStudyDetailResources } from "./resources/caseStudyDetail";
import { collaborationResources } from "./resources/collaboration";
import { courseLibraryResources } from "./resources/courseLibrary";
import { commonResources } from "./resources/common";
import { contactResources } from "./resources/contact";
import { corporateUniversityDetailResources } from "./resources/corporateUniversityDetail";
import { enterprisesResources } from "./resources/enterprises";
import { enterpriseModelResources } from "./resources/enterpriseModel";
import { dataAnalysisResources } from "./resources/dataAnalysis";
import { globalBusinessResourcesResources } from "./resources/globalBusinessResources";
import { homeResources } from "./resources/home";
import { knowledgeEconomyResources } from "./resources/knowledgeEconomy";
import { navResources } from "./resources/nav";
import { newsInsightsResources } from "./resources/newsInsights";
import { pageResources } from "./resources/pages";
import { professorBenefitDetailResources } from "./resources/professorBenefitDetail";
import { professorPlatformResources } from "./resources/professorPlatform";
import { scholarsResources } from "./resources/scholars";
import { strategySimulationResources } from "./resources/strategySimulation";
import { trainingDataOverviewResources } from "./resources/trainingDataOverview";
import { valuePropsResources } from "./resources/valueProps";
import { whyChooseUsResources } from "./resources/whyChooseUs";

function mergeObjects(
  target: Record<string, unknown>,
  source: Record<string, unknown>,
): Record<string, unknown> {
  const next: Record<string, unknown> = { ...target };

  Object.entries(source).forEach(([key, value]) => {
    const current = next[key];
    if (
      value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      current &&
      typeof current === "object" &&
      !Array.isArray(current)
    ) {
      next[key] = mergeObjects(
        current as Record<string, unknown>,
        value as Record<string, unknown>,
      );
      return;
    }
    next[key] = value;
  });

  return next;
}

const resourceModules = [
  commonResources,
  navResources,
  aiCreditsResources,
  aiAnalysisResources,
  aiKnowledgeResources,
  aiFacultyResources,
  aiAssessmentResources,
  aiAssistantResources,
  homeResources,
  whyChooseUsResources,
  contactResources,
  corporateUniversityDetailResources,
  courseLibraryResources,
  globalBusinessResourcesResources,
  dataAnalysisResources,
  enterpriseModelResources,
  pageResources,
  professorBenefitDetailResources,
  professorPlatformResources,
  scholarsResources,
  enterprisesResources,
  strategySimulationResources,
  trainingDataOverviewResources,
  valuePropsResources,
  knowledgeEconomyResources,
  newsInsightsResources,
  aboutResources,
  accreditationResources,
  awardsResources,
  caseStudyDetailResources,
  collaborationResources,
] as const;

export const localeMessages: Record<AppLocale, Record<string, unknown>> =
  resourceModules.reduce(
    (acc, module) => ({
      "zh-CN": mergeObjects(acc["zh-CN"], module["zh-CN"]),
      "en-US": mergeObjects(acc["en-US"], module["en-US"]),
      "ms-MY": mergeObjects(acc["ms-MY"], module["ms-MY"]),
    }),
    {
      "zh-CN": {},
      "en-US": {},
      "ms-MY": {},
    } as Record<AppLocale, Record<string, unknown>>,
  );
