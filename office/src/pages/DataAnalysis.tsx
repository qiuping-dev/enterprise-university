import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

type DataAnalysisContent = {
  nav: {
    back: string;
    title: string;
  };
  hero: {
    titlePrefix: string;
    titleHighlight: string;
    titleSuffix: string;
    description: string;
    uploadCta: string;
    viewSampleCta: string;
    uploadingLabel: string;
    uploadingHint: string;
    completedBadge: string;
    completedDescription: string;
  };
  report: {
    title: string;
    exportPdf: string;
    share: string;
    chartTitle: string;
    chartMonths: string[];
    insightsTitle: string;
    viewFullSuggestions: string;
    metrics: Array<{
      title: string;
      value: string;
      trendText: string;
      isUp: boolean;
    }>;
    insights: string[];
  };
};

export function DataAnalysis() {
  const { t, i18n } = useTranslation();
  const content = useMemo(
    () =>
      t("pages.dataAnalysis", {
        returnObjects: true,
      }) as DataAnalysisContent,
    [i18n.resolvedLanguage, t],
  );
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showDemo, setShowDemo] = useState(false);

  const handleUpload = () => {
    setIsUploading(true);
    let progress = 0;
    const interval = setInterval(() => {
      progress += 5;
      setUploadProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
        setIsUploading(false);
        setShowDemo(true);
      }
    }, 100);
  };

  return (
    <div className="font-sans text-gray-900 antialiased min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <nav className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="container mx-auto flex justify-between items-center">
          <Link to="/ai-library" className="text-gray-500 hover:text-cyan-600 flex items-center transition-colors">
            <i className="fa fa-arrow-left mr-2"></i> {content.nav.back}
          </Link>
          <div className="font-bold text-xl text-gray-800">{content.nav.title}</div>
          <div className="w-24"></div> {/* 占位 */}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 bg-white overflow-hidden">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-cyan-50/50 -skew-x-12 translate-x-20"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-50 rounded-full blur-3xl opacity-60"></div>
        
        <div className="container mx-auto px-4 relative z-10 text-center">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              {content.hero.titlePrefix}<span className="text-cyan-600">{content.hero.titleHighlight}</span>{content.hero.titleSuffix}
            </h1>
            <p className="text-xl text-gray-500 mb-12 leading-relaxed">
              {content.hero.description}
            </p>
            
            {!showDemo ? (
              <div className="flex flex-col items-center gap-6">
                {isUploading ? (
                  <div className="w-full max-w-md">
                    <div className="flex justify-between mb-2 text-sm font-medium text-gray-600">
                      <span>{content.hero.uploadingLabel}</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                      <div 
                        className="bg-cyan-600 h-3 rounded-full transition-all duration-300 ease-out"
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-gray-400 mt-2 text-center">{content.hero.uploadingHint}</p>
                  </div>
                ) : (
                  <div className="flex gap-4">
                    <button 
                      onClick={handleUpload}
                      className="bg-cyan-600 text-white px-8 py-4 rounded-xl font-medium shadow-lg hover:bg-cyan-700 transition-all transform hover:-translate-y-1 flex items-center text-lg"
                    >
                      <i className="fa fa-cloud-upload mr-3"></i> {content.hero.uploadCta}
                    </button>
                    <button 
                      onClick={() => setShowDemo(true)}
                      className="bg-white text-cyan-600 border border-cyan-200 px-8 py-4 rounded-xl font-medium hover:bg-cyan-50 transition-all text-lg"
                    >
                      {content.hero.viewSampleCta}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="animate-fade-in">
                <div className="inline-flex items-center bg-green-50 text-green-700 px-4 py-2 rounded-full mb-6">
                  <i className="fa fa-check-circle mr-2"></i> {content.hero.completedBadge}
                </div>
                <p className="text-gray-500 mb-4">{content.hero.completedDescription}</p>
              </div>
            )}
          </div>
        </div>
      </section>
      
      {/* 结果展示区 */}
      {showDemo && (
        <section className="py-12 animate-slide-up">
          <div className="container mx-auto px-4">
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
              <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                <h2 className="text-2xl font-bold flex items-center">
                  <i className="fa fa-bar-chart text-cyan-600 mr-3"></i> {content.report.title}
                </h2>
                <div className="flex gap-3">
                  <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm hover:bg-gray-50">
                    <i className="fa fa-download mr-2"></i> {content.report.exportPdf}
                  </button>
                  <button className="px-4 py-2 bg-cyan-600 text-white rounded-lg text-sm hover:bg-cyan-700">
                    <i className="fa fa-share-alt mr-2"></i> {content.report.share}
                  </button>
                </div>
              </div>
              
              <div className="grid md:grid-cols-3 gap-8 p-8">
                 {content.report.metrics.map((metric, index) => (
                   <div
                     key={metric.title}
                     className={`${index === 0 ? "bg-cyan-50" : index === 1 ? "bg-blue-50" : "bg-indigo-50"} rounded-2xl p-6`}
                   >
                     <h4 className="text-gray-500 mb-2 text-sm uppercase font-bold tracking-wider">{metric.title}</h4>
                     <div className="text-4xl font-bold text-gray-800 mb-2">{metric.value}</div>
                     <div className={`${metric.isUp ? "text-green-600" : "text-red-500"} text-sm flex items-center`}>
                       <i className={`fa ${metric.isUp ? "fa-arrow-up" : "fa-arrow-down"} mr-1`}></i> {metric.trendText}
                     </div>
                   </div>
                 ))}

                 {/* 图表区域模拟 */}
                 <div className="md:col-span-2 bg-white border border-gray-100 rounded-2xl p-6 min-h-[400px] flex flex-col">
                    <h4 className="font-bold text-lg mb-6">{content.report.chartTitle}</h4>
                    <div className="grow flex items-end justify-between gap-2 px-4">
                      {[30, 45, 35, 50, 65, 55, 70, 85, 60, 75, 90, 80].map((h, i) => (
                        <div key={i} className="w-full bg-cyan-100 rounded-t-md relative group hover:bg-cyan-200 transition-colors" style={{ height: `${h}%` }}>
                          <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                            {h * 1000}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between mt-4 text-xs text-gray-400 px-2">
                      {content.report.chartMonths.map((month) => (
                        <span key={month}>{month}</span>
                      ))}
                    </div>
                 </div>

                 {/* AI 洞察 */}
                 <div className="bg-gray-50 rounded-2xl p-6">
                   <h4 className="font-bold text-lg mb-4 flex items-center">
                     <i className="fa fa-lightbulb-o text-yellow-500 mr-2"></i> {content.report.insightsTitle}
                   </h4>
                   <ul className="space-y-4">
                     {content.report.insights.map((insight, index) => (
                       <li key={insight} className="flex items-start text-sm text-gray-600">
                         <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs mr-3 shrink-0 ${
                             index === 0
                               ? "bg-red-100 text-red-500"
                               : index === 1
                                 ? "bg-green-100 text-green-500"
                                 : "bg-blue-100 text-blue-500"
                           }`}
                         >
                           {index + 1}
                         </span>
                         <span>{insight}</span>
                       </li>
                     ))}
                   </ul>
                   <button className="w-full mt-6 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-100 text-gray-600">
                     {content.report.viewFullSuggestions}
                   </button>
                 </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
