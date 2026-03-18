import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Award, BookOpen, Calendar, Clock, TrendingUp } from "lucide-react";
import { Layout } from "./Layout";

export function AiCredits() {
  const { t, i18n } = useTranslation();
  const content = useMemo(
    () =>
      t("pages.aiCredits", {
        returnObjects: true,
      }) as {
        header: {
          title: string;
          subtitle: string;
        };
        stats: Array<{
          label: string;
          value: string;
          unit: string;
        }>;
        historySection: {
          title: string;
          creditSuffix: string;
          hourSuffix: string;
          items: Array<{
            course: string;
            credit: number;
            hours: number;
            date: string;
            status: string;
            statusKey: "completed" | "inProgress";
          }>;
        };
        progressCard: {
          title: string;
          description: string;
          percentage: string;
          button: string;
        };
      },
    [i18n.resolvedLanguage, t],
  );

  const statMeta = [
    { icon: Clock, iconClass: "bg-blue-50 text-blue-600" },
    { icon: Award, iconClass: "bg-purple-50 text-purple-600" },
    { icon: BookOpen, iconClass: "bg-emerald-50 text-emerald-600" },
    { icon: TrendingUp, iconClass: "bg-rose-50 text-rose-600" },
  ] as const;

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 pt-32 pb-12">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="mb-10">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{content.header.title}</h1>
            <p className="text-gray-500">{content.header.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
            {content.stats.map((stat, index) => {
              const meta = statMeta[index];

              return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${meta.iconClass}`}>
                  <meta.icon className="w-5 h-5" />
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-1">
                  {stat.value}<span className="text-sm font-normal text-gray-400 ml-1">{stat.unit}</span>
                </div>
                <div className="text-sm text-gray-500">{stat.label}</div>
              </motion.div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
            <div className="lg:col-span-2 bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-6">{content.historySection.title}</h3>
              <div className="space-y-6">
                {content.historySection.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between pb-6 border-b border-gray-50 last:border-0 last:pb-0">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-1">{item.course}</h4>
                      <div className="flex items-center gap-4 text-xs text-gray-400">
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {item.date}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {item.hours}{content.historySection.hourSuffix}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-gray-900">{item.credit} {content.historySection.creditSuffix}</div>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        item.statusKey === "completed" ? "bg-green-50 text-green-600" : "bg-blue-50 text-blue-600"
                      }`}>
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-linear-to-br from-blue-900 to-indigo-900 p-8 rounded-2xl text-white relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="text-lg font-bold mb-2">{content.progressCard.title}</h3>
                <p className="text-blue-200 text-sm mb-8">{content.progressCard.description}</p>
                
                <div className="relative w-40 h-40 mx-auto mb-8">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-blue-800/50" />
                    <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="12" fill="transparent" strokeDasharray="440" strokeDashoffset="110" className="text-blue-400" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold">{content.progressCard.percentage}</span>
                  </div>
                </div>

                <button className="w-full py-3 bg-white text-blue-900 rounded-xl font-bold text-sm hover:bg-blue-50 transition-colors">
                  {content.progressCard.button}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}


















