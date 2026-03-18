import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { AlertCircle, BarChart2, Brain, CheckCircle2, Clock, Target, TrendingUp, Zap } from "lucide-react";
import { Area, AreaChart, CartesianGrid, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis } from "recharts";
import { Layout } from "./Layout";

export function AiAnalysis() {
  const { t, i18n } = useTranslation();
  const content = useMemo(
    () =>
      t("pages.aiAnalysis", {
        returnObjects: true,
      }) as {
        header: { title: string; subtitle: string };
        metrics: Array<{ label: string; value: string; change: string }>;
        learningTrend: {
          title: string;
          options: string[];
          scoreName: string;
          focusName: string;
          data: Array<{ name: string; hours: number; score: number; focus: number }>;
        };
        radar: {
          title: string;
          seriesName: string;
          data: Array<{ subject: string; A: number; fullMark: number }>;
        };
        subjects: {
          title: string;
          scoreSuffix: string;
          data: Array<{ subject: string; score: number; progress: number }>;
        };
        suggestions: {
          title: string;
          button: string;
          items: Array<{ title: string; description: string }>;
        };
      },
    [i18n.resolvedLanguage, t],
  );

  const metricIcons = [Clock, Brain, Zap, Target] as const;
  const metricColorClasses = [
    "bg-blue-50 text-blue-600",
    "bg-purple-50 text-purple-600",
    "bg-yellow-50 text-yellow-600",
    "bg-green-50 text-green-600",
  ] as const;

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 pt-32 pb-12">
        <div className="container mx-auto px-4">
          <div className="mb-8">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 mb-2"
            >
              <div className="p-2 bg-blue-600 rounded-lg">
                <BarChart2 className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">{content.header.title}</h1>
            </motion.div>
            <p className="text-gray-500 ml-12">{content.header.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {content.metrics.map((stat, index) => {
              const Icon = metricIcons[index];

              return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-3 rounded-xl ${metricColorClasses[index]}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                    {stat.change}
                  </span>
                </div>
                <div className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</div>
                <div className="text-sm text-gray-500">{stat.label}</div>
              </motion.div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-500" /> {content.learningTrend.title}
                </h3>
                <select className="text-sm border-none bg-gray-50 rounded-lg px-3 py-1 outline-none cursor-pointer hover:bg-gray-100">
                  {content.learningTrend.options.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </div>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={content.learningTrend.data}>
                    <defs>
                      <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorFocus" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                    <RechartsTooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                    />
                    <Area type="monotone" dataKey="score" name={content.learningTrend.scoreName} stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                    <Area type="monotone" dataKey="focus" name={content.learningTrend.focusName} stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorFocus)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
            >
              <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Brain className="w-5 h-5 text-purple-500" /> {content.radar.title}
              </h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={content.radar.data}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
                    <Radar
                      name={content.radar.seriesName}
                      dataKey="A"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      fill="#8b5cf6"
                      fillOpacity={0.4}
                    />
                    <RechartsTooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
            >
              <h3 className="text-lg font-bold text-gray-900 mb-6">{content.subjects.title}</h3>
              <div className="space-y-5">
                {content.subjects.data.map((item, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between mb-2">
                      <span className="font-medium text-gray-700">{item.subject}</span>
                      <span className="text-sm text-gray-500">{item.score}{content.subjects.scoreSuffix} / {item.progress}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${item.progress}%` }}
                        transition={{ duration: 1, delay: 0.5 + idx * 0.1 }}
                        className={`h-full rounded-full ${
                          item.progress >= 90 ? 'bg-green-500' :
                          item.progress >= 80 ? 'bg-blue-500' :
                          'bg-yellow-500'
                        }`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-linear-to-br from-blue-600 to-indigo-700 p-6 rounded-2xl text-white shadow-lg"
            >
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-300" /> {content.suggestions.title}
              </h3>
              <div className="space-y-4">
                {content.suggestions.items.map((item, index) => (
                <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/10">
                  <div className="flex items-start gap-3">
                    {index === 0 ? (
                      <CheckCircle2 className="w-5 h-5 text-green-400 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-yellow-400 mt-0.5" />
                    )}
                    <div>
                      <h4 className="font-bold text-sm mb-1">{item.title}</h4>
                      <p className="text-xs text-blue-100 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
                ))}
              </div>
              <button className="w-full mt-6 bg-white text-blue-600 py-3 rounded-xl font-bold text-sm hover:bg-blue-50 transition-colors">
                {content.suggestions.button}
              </button>
            </motion.div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

