import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Award, FileCheck, Share2, ShieldCheck } from "lucide-react";
import { Layout } from "./Layout";

export function AiAssessment() {
  const { t, i18n } = useTranslation();
  const content = useMemo(
    () =>
      t("pages.aiAssessment", {
        returnObjects: true,
      }) as {
        header: {
          title: string;
          subtitle: string;
        };
        assessmentCard: {
          title: string;
          description: string;
          tests: string[];
          button: string;
        };
        certificationCard: {
          title: string;
          description: string;
          certificateTitle: string;
          issueDate: string;
          share: string;
          viewAll: string;
        };
      },
    [i18n.resolvedLanguage, t],
  );

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 pt-32 pb-12">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="mb-12">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{content.header.title}</h1>
            <p className="text-gray-500">{content.header.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm"
            >
              <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mb-6">
                <FileCheck className="w-8 h-8 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{content.assessmentCard.title}</h2>
              <p className="text-gray-500 mb-8">
                {content.assessmentCard.description}
              </p>
              <div className="space-y-4 mb-8">
                {content.assessmentCard.tests.map((test, i) => (
                   <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                     <span className="font-medium text-gray-700">{test}</span>
                     <button className="px-4 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-bold text-gray-600 hover:border-blue-500 hover:text-blue-600 transition-colors">
                       {content.assessmentCard.button}
                     </button>
                   </div>
                ))}
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm"
            >
              <div className="w-14 h-14 bg-purple-50 rounded-2xl flex items-center justify-center mb-6">
                <Award className="w-8 h-8 text-purple-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{content.certificationCard.title}</h2>
              <p className="text-gray-500 mb-8">
                {content.certificationCard.description}
              </p>
              
              <div className="relative h-48 bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-6 text-white overflow-hidden mb-6 group cursor-pointer">
                <div className="absolute top-0 right-0 p-32 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-8">
                    <ShieldCheck className="w-8 h-8 text-yellow-400" />
                    <span className="text-xs font-mono text-slate-400">ID: 8392-1029</span>
                  </div>
                  <div className="text-xl font-bold mb-1">{content.certificationCard.certificateTitle}</div>
                  <div className="text-sm text-slate-400">{content.certificationCard.issueDate}</div>
                </div>
                <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button className="px-3 py-1 bg-white/10 backdrop-blur rounded text-xs flex items-center gap-1">
                     <Share2 className="w-3 h-3" /> {content.certificationCard.share}
                   </button>
                </div>
              </div>
              
              <button className="w-full py-3 border border-gray-200 rounded-xl font-bold text-gray-600 hover:bg-gray-50 transition-colors">
                {content.certificationCard.viewAll}
              </button>
            </motion.div>
          </div>
        </div>
      </div>
    </Layout>
  );
}


















