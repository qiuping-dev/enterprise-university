import i18n from "../i18n/react";

export type AlumniStory = {
  name: string;
  role: string;
  description: string;
  achievement: string;
  image: string;
};

export type ValueDetail = {
  slug: string;
  title: string;
  painPoint?: string;
  solution?: string;
  summary: string;
  description: string;
  highlights: string[];
  questions?: string[];
  sections?: Array<{
    title: string;
    items: string[];
  }>;
  image: string;
  ctaLabel?: string;
  ctaTarget?: string;
  alumniStories?: AlumniStory[];
};

function getLocalizedDetails(key: "enterpriseValueDetails" | "scholarValueDetails") {
  return i18n.t(`valueProps.${key}`, {
    returnObjects: true,
  }) as ValueDetail[];
}

export function getEnterpriseValueDetails(): ValueDetail[] {
  return getLocalizedDetails("enterpriseValueDetails");
}

export function getScholarValueDetails(): ValueDetail[] {
  return getLocalizedDetails("scholarValueDetails");
}
