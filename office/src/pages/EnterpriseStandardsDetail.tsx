import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  ArrowRight,
  ArrowLeft, 
  Building2, 
  MonitorPlay, 
  Scale, 
  Factory, 
  BrainCircuit, 
  Globe2,
  Lock,
  UserCog,
  ShieldCheck,
  Lightbulb,
  Network,
  Check
} from 'lucide-react';
import { Layout } from './Layout';

export function EnterpriseStandardsDetail() {
  const { t, i18n } = useTranslation();
  const content = useMemo(
    () =>
      t('pages.enterpriseStandardsDetail', {
        returnObjects: true,
      }) as {
        backToEnterprises: string;
        header: {
          title: string;
          subtitle: string;
          description: string;
        };
        comparison: {
          title: string;
          traditional: {
            title: string;
            description: string;
            points: string[];
          };
          wcu: {
            title: string;
            description: string;
            points: string[];
          };
          platform: {
            title: string;
            description: string;
            points: string[];
          };
        };
        threeStage: {
          title: string;
          steps: Array<{
            step: string;
            title: string;
            description: string;
            detail: string;
          }>;
        };
        ecosystem: {
          title: string;
          intro1: string;
          intro1Bold: string;
          intro1End: string;
          intro2Bold: string;
          intro2End: string;
          intro3: string;
          roles: Array<{
            title: string;
            subtitle: string;
            description: string;
            responsibility: string;
          }>;
        };
        cta: {
          title: string;
          description: string;
          button: string;
        };
      },
    [i18n.resolvedLanguage, t],
  );
  return (
    <Layout>
      <div className="min-h-screen bg-white pt-32 pb-16">
        <div className="container mx-auto px-4 md:px-8">
          {/* Breadcrumb / Back */}
          <div className="mb-8">
            <Link 
              to="/enterprises" 
              className="inline-flex items-center text-slate-500 hover:text-[#0A2463] transition-colors font-medium"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {content.backToEnterprises}
            </Link>
          </div>

          <header className="max-w-4xl mx-auto mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-[#0A2463] mb-6 leading-tight">
              {content.header.title} <br/>
              <span className="text-[#D4AF37]">{content.header.subtitle}</span>
            </h1>
            <p className="text-xl text-slate-600 leading-relaxed">
              {content.header.description}
            </p>
          </header>

          {/* Section 1: Comprehensive Comparison */}
          <section className="mb-24 max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold text-[#0A2463] mb-8 flex items-center gap-3">
              <span className="w-1 h-8 bg-[#D4AF37] rounded-full"></span>
              {content.comparison.title}
            </h2>
            
            <div className="grid md:grid-cols-3 gap-8">
              {/* Traditional */}
              <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-4 mb-6">
                   <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-sm text-slate-400">
                     <Building2 className="w-6 h-6" />
                   </div>
                   <h3 className="font-bold text-slate-700">{content.comparison.traditional.title}</h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  {content.comparison.traditional.description}
                </p>
                <ul className="space-y-3 border-t border-slate-200 pt-4">
                  {content.comparison.traditional.points.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-slate-500">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-300 mt-2 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* WCU */}
              <div className="p-8 rounded-2xl bg-[#0A2463] text-white shadow-xl relative overflow-hidden transform md:-translate-y-4">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#D4AF37] rounded-full blur-3xl opacity-10"></div>
                <div className="flex items-center gap-4 mb-6 relative z-10">
                   <div className="w-12 h-12 rounded-full bg-[#D4AF37] flex items-center justify-center shadow-lg text-[#0A2463]">
                     <Scale className="w-6 h-6" />
                   </div>
                   <h3 className="font-bold text-white text-lg">{content.comparison.wcu.title}</h3>
                </div>
                <p className="text-sm text-white/90 leading-relaxed mb-4 relative z-10">
                  {content.comparison.wcu.description}
                </p>
                <ul className="space-y-3 relative z-10 border-t border-white/10 pt-4">
                  {content.comparison.wcu.points.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-white/90">
                      <Check className="w-4 h-4 text-[#D4AF37] mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Platform */}
              <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-4 mb-6">
                   <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-sm text-slate-400">
                     <MonitorPlay className="w-6 h-6" />
                   </div>
                   <h3 className="font-bold text-slate-700">{content.comparison.platform.title}</h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  {content.comparison.platform.description}
                </p>
                <ul className="space-y-3 border-t border-slate-200 pt-4">
                  {content.comparison.platform.points.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-slate-500">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-300 mt-2 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Section 2: Three-Stage Model Detail */}
          <section className="mb-24 max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold text-[#0A2463] mb-8 flex items-center gap-3">
              <span className="w-1 h-8 bg-[#D4AF37] rounded-full"></span>
              {content.threeStage.title}
            </h2>
            
            <div className="space-y-6">
              {content.threeStage.steps.map((item, i) => {
                const icons = [Factory, BrainCircuit, Globe2];
                const Icon = icons[i];
                return (
                  <div key={i} className="flex flex-col md:flex-row gap-6 p-6 bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
                     <div className="shrink-0">
                        <div className="w-16 h-16 bg-blue-50 rounded-lg flex items-center justify-center text-[#0A2463]">
                          <Icon className="w-8 h-8" />
                        </div>
                        <div className="text-center mt-2 font-bold text-slate-300 text-xl">{item.step}</div>
                     </div>
                     <div>
                        <h3 className="text-xl font-bold text-[#0A2463] mb-2">{item.title}</h3>
                        <p className="text-slate-600 leading-relaxed mb-3">
                          {item.description}
                        </p>
                        <div className="inline-block bg-slate-100 px-3 py-1 rounded-md text-xs font-medium text-slate-500">
                          {item.detail}
                        </div>
                     </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Section 3: Ecosystem & Roles */}
          <section className="max-w-5xl mx-auto bg-slate-50 rounded-3xl p-8 md:p-12 border border-slate-100">
            <h2 className="text-2xl font-bold text-[#0A2463] mb-8 flex items-center gap-3">
              <span className="w-1 h-8 bg-[#D4AF37] rounded-full"></span>
              {content.ecosystem.title}
            </h2>

            <div className="prose prose-lg text-slate-600 max-w-none mb-12">
              <p className="leading-relaxed">
                {content.ecosystem.intro1}<span className="font-bold text-[#0A2463]">{content.ecosystem.intro1Bold}</span>{content.ecosystem.intro1End}
                <span className="font-bold text-[#0A2463]">{content.ecosystem.intro2Bold}</span>{content.ecosystem.intro2End}
              </p>
              <p className="leading-relaxed">
                {content.ecosystem.intro3}
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
               {/* Role 1: Enterprise */}
               <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 mb-4">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-[#0A2463] mb-2">{content.ecosystem.roles[0].title}</h4>
                  <div className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-4">{content.ecosystem.roles[0].subtitle}</div>
                  <p className="text-sm text-slate-600 mb-4">{content.ecosystem.roles[0].description}</p>
                  <div className="text-xs bg-slate-50 p-2 rounded border border-slate-100 text-slate-500">
                    {content.ecosystem.roles[0].responsibility}
                  </div>
               </div>

               {/* Role 2: WCU */}
               <div className="bg-[#0A2463] p-6 rounded-xl shadow-lg transform scale-105 z-10">
                  <div className="w-12 h-12 bg-[#D4AF37] rounded-full flex items-center justify-center text-[#0A2463] mb-4">
                    <Network className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-white mb-2">{content.ecosystem.roles[1].title}</h4>
                  <div className="text-xs font-bold text-[#D4AF37] uppercase tracking-wider mb-4">{content.ecosystem.roles[1].subtitle}</div>
                  <p className="text-sm text-white/90 mb-4">{content.ecosystem.roles[1].description}</p>
                  <div className="text-xs bg-white/10 p-2 rounded border border-white/10 text-white/70">
                    {content.ecosystem.roles[1].responsibility}
                  </div>
               </div>

               {/* Role 3: Experts */}
               <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 mb-4">
                    <UserCog className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-[#0A2463] mb-2">{content.ecosystem.roles[2].title}</h4>
                  <div className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-4">{content.ecosystem.roles[2].subtitle}</div>
                  <p className="text-sm text-slate-600 mb-4">{content.ecosystem.roles[2].description}</p>
                  <div className="text-xs bg-slate-50 p-2 rounded border border-slate-100 text-slate-500">
                    {content.ecosystem.roles[2].responsibility}
                  </div>
               </div>
            </div>
          </section>

          {/* CTA */}
          <div className="mt-20 text-center bg-slate-50 rounded-2xl p-12 border border-slate-200">
            <h3 className="text-2xl font-bold text-[#0A2463] mb-4">{content.cta.title}</h3>
            <p className="text-slate-600 mb-8">{content.cta.description}</p>
            <Link 
              to="/contact"
              className="inline-flex items-center px-8 py-3 bg-[#0A2463] text-white font-bold rounded-full hover:bg-blue-800 transition-colors shadow-lg hover:shadow-xl"
            >
              {content.cta.button} <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
          </div>

        </div>
      </div>
    </Layout>
  );
}

