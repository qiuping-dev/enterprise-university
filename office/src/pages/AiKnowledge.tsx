import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { BookOpen, ChevronRight, Network } from "lucide-react";
import { Layout } from "./Layout";

export function AiKnowledge() {
  const { t, i18n } = useTranslation();
  const content = useMemo(
    () =>
      t("pages.aiKnowledge", {
        returnObjects: true,
      }) as {
        header: { title: string; subtitle: string };
        categories: string[];
        graph: {
          coreLabel: string;
          nodePrefix: string;
          mastered: string;
          locked: string;
        };
        courseList: {
          title: string;
          nodeSuffix: string;
          progressPrefix: string;
          button: string;
        };
        courses: Array<{ title: string; nodes: number; level: string; progress: number }>;
      },
    [i18n.resolvedLanguage, t],
  );
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <Layout>
      <div className="min-h-screen bg-white pt-32 pb-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{content.header.title}</h1>
              <p className="text-gray-500">{content.header.subtitle}</p>
            </div>
            <div className="flex gap-2">
               {content.categories.map((cat, index) => (
                 <button 
                  key={cat}
                  onClick={() => setActiveIndex(index)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    activeIndex === index ? 'bg-black text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                 >
                   {cat}
                 </button>
               ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[600px]">
            <div className="lg:col-span-2 bg-gray-50 rounded-3xl border border-gray-100 relative overflow-hidden flex items-center justify-center group">
              <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] bg-size-[20px_20px] opacity-50" />
              
              <div className="relative z-10 w-full h-full flex items-center justify-center">
                 <div className="relative w-96 h-96 animate-spin-slow">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold shadow-xl shadow-blue-500/20 z-20">
                      {content.graph.coreLabel}
                    </div>
                    
                    {[0, 72, 144, 216, 288].map((deg, i) => (
                      <div 
                        key={i}
                        className="absolute top-1/2 left-1/2 w-4 h-4 bg-purple-500 rounded-full"
                        style={{ 
                          transform: `translate(-50%, -50%) rotate(${deg}deg) translate(140px) rotate(-${deg}deg)` 
                        }}
                      >
                        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 text-xs font-medium text-gray-500 whitespace-nowrap">{content.graph.nodePrefix} {i + 1}</div>
                      </div>
                    ))}
                    
                    <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
                      <circle cx="50%" cy="50%" r="140" fill="none" stroke="currentColor" className="text-gray-400" strokeWidth="1" strokeDasharray="5 5" />
                    </svg>
                 </div>
              </div>

              <div className="absolute bottom-6 right-6 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                  <div className="w-3 h-3 rounded-full bg-blue-600" /> {content.graph.mastered}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <div className="w-3 h-3 rounded-full bg-gray-300" /> {content.graph.locked}
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-100 rounded-3xl p-6 overflow-y-auto">
              <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
                <BookOpen className="w-5 h-5" /> {content.courseList.title}
              </h3>
              <div className="space-y-4">
                {content.courses.map((course, idx) => (
                  <motion.div
                    key={idx}
                    whileHover={{ scale: 1.02 }}
                    className="p-4 rounded-xl bg-gray-50 hover:bg-white hover:shadow-md border border-transparent hover:border-gray-100 transition-all cursor-pointer group"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-gray-900">{course.title}</h4>
                      <span className="text-xs font-medium bg-white px-2 py-1 rounded border border-gray-100 text-gray-500">{course.level}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                      <Network className="w-3 h-3" /> {course.nodes} {content.courseList.nodeSuffix}
                    </div>
                    <div className="relative h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="absolute top-0 left-0 h-full bg-blue-600 rounded-full transition-all duration-500"
                        style={{ width: `${course.progress}%` }}
                      />
                    </div>
                    {course.progress > 0 && (
                      <div className="mt-2 text-right text-xs text-blue-600 font-medium">{content.courseList.progressPrefix} {course.progress}%</div>
                    )}
                  </motion.div>
                ))}
              </div>
              
              <button className="w-full mt-6 py-3 flex items-center justify-center gap-2 text-sm font-bold text-gray-900 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors">
                {content.courseList.button} <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}


















