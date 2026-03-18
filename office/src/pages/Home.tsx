import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Hero } from './Hero';
import { Layout } from './Layout';
import { CorporateUniversities } from './CorporateUniversities';
import { GlobalImpactStats } from './GlobalImpactStats';
import { WcuIntro } from './WcuIntro';
import { GraduateStories } from './GraduateStories';

export function Home() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        const yOffset = -96;
        const y =
          element.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }
  }, [location.hash]);

  return (
    <Layout>
      <Hero />
      <GlobalImpactStats />
      <WcuIntro />
      <GraduateStories />
      <CorporateUniversities />
    </Layout>
  );
}

