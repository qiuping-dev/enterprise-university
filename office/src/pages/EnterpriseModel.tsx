import { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

type EnterpriseModelContent = {
  nav: {
    back: string;
    title: string;
  };
  hero: {
    titlePrefix: string;
    titleHighlight: string;
    description: string;
    startTraining: string;
    deployedButton: string;
    deployedDescription: string;
  };
  steps: Array<{
    title: string;
    description: string;
  }>;
  logs: {
    initializing: string;
    loadingDataset: string;
    epoch1: string;
    epoch25: string;
    epoch50: string;
    epoch85: string;
    finalizing: string;
  };
};

export function EnterpriseModel() {
  const { t, i18n } = useTranslation();
  const content = useMemo(
    () =>
      t("pages.enterpriseModel", {
        returnObjects: true,
      }) as EnterpriseModelContent,
    [i18n.resolvedLanguage, t],
  );
  const [stage, setStage] = useState(0); // 0: idle, 1: training, 2: complete
  const [progress, setProgress] = useState(0);

  const startTraining = () => {
    setStage(1);
    setProgress(0);
  };

  useEffect(() => {
    if (stage === 1) {
      const timer = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(timer);
            setStage(2);
            return 100;
          }
          return prev + 1;
        });
      }, 50);
      return () => clearInterval(timer);
    }
  }, [stage]);

  return (
    <div className="font-sans text-gray-900 antialiased min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <nav className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="container mx-auto flex justify-between items-center">
          <Link to="/ai-library" className="text-gray-500 hover:text-violet-600 flex items-center transition-colors">
            <i className="fa fa-arrow-left mr-2"></i> {content.nav.back}
          </Link>
          <div className="font-bold text-xl text-gray-800">{content.nav.title}</div>
          <div className="w-24"></div>
        </div>
      </nav>

      <section className="relative py-20 bg-white overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-violet-50/50 -skew-x-12 translate-x-32"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col md:flex-row items-center gap-12">
            <div className="md:w-1/2">
              <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
                {content.hero.titlePrefix}<span className="text-violet-600">{content.hero.titleHighlight}</span>
              </h1>
              <p className="text-xl text-gray-500 mb-8 leading-relaxed">
                {content.hero.description}
              </p>
              
              {stage === 0 && (
                 <button 
                   onClick={startTraining}
                   className="bg-violet-600 text-white px-8 py-4 rounded-xl font-medium shadow-lg hover:bg-violet-700 transition-all transform hover:-translate-y-1 text-lg flex items-center"
                 >
                   <i className="fa fa-cogs mr-3"></i> {content.hero.startTraining}
                 </button>
              )}
              
              {stage === 2 && (
                <div className="animate-fade-in">
                  <button className="bg-green-500 text-white px-8 py-4 rounded-xl font-medium shadow-lg hover:bg-green-600 transition-all text-lg flex items-center cursor-default">
                     <i className="fa fa-check mr-3"></i> {content.hero.deployedButton}
                  </button>
                  <p className="mt-4 text-gray-500">{content.hero.deployedDescription}</p>
                </div>
              )}
            </div>

            <div className="md:w-1/2 w-full">
              <div className="bg-white p-8 rounded-3xl shadow-2xl border border-violet-100 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-gray-100">
                   {stage > 0 && (
                     <div 
                       className="h-full bg-violet-600 transition-all duration-300 ease-linear"
                       style={{ width: `${progress}%` }}
                     ></div>
                   )}
                </div>
                
                <div className="space-y-8 mt-4">
                  <div className={`flex items-center gap-4 transition-opacity duration-500 ${stage === 0 ? 'opacity-100' : 'opacity-50'}`}>
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold ${stage > 0 ? 'bg-green-100 text-green-600' : 'bg-violet-100 text-violet-600'}`}>
                      {stage > 0 ? <i className="fa fa-check"></i> : '1'}
                    </div>
                    <div>
                      <h4 className="font-bold text-lg">{content.steps[0]?.title}</h4>
                      <p className="text-gray-500 text-sm">{content.steps[0]?.description}</p>
                    </div>
                    {stage === 1 && progress < 30 && <i className="fa fa-spinner fa-spin text-violet-600 ml-auto"></i>}
                  </div>

                  <div className={`flex items-center gap-4 transition-opacity duration-500 ${stage === 1 && progress > 30 && progress < 80 ? 'opacity-100' : 'opacity-50'}`}>
                     <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold ${progress > 80 ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                      {progress > 80 ? <i className="fa fa-check"></i> : '2'}
                    </div>
                    <div>
                      <h4 className="font-bold text-lg">{content.steps[1]?.title}</h4>
                      <p className="text-gray-500 text-sm">{content.steps[1]?.description}</p>
                    </div>
                     {stage === 1 && progress > 30 && progress < 80 && <i className="fa fa-spinner fa-spin text-violet-600 ml-auto"></i>}
                  </div>

                  <div className={`flex items-center gap-4 transition-opacity duration-500 ${stage === 2 ? 'opacity-100' : 'opacity-50'}`}>
                     <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold ${stage === 2 ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                      {stage === 2 ? <i className="fa fa-check"></i> : '3'}
                    </div>
                    <div>
                      <h4 className="font-bold text-lg">{content.steps[2]?.title}</h4>
                      <p className="text-gray-500 text-sm">{content.steps[2]?.description}</p>
                    </div>
                  </div>
                </div>
                
                {stage === 1 && (
                  <div className="mt-8 bg-gray-900 rounded-lg p-4 font-mono text-xs text-green-400 h-32 overflow-hidden relative">
                    <div className="absolute inset-0 bg-linear-to-b from-transparent to-gray-900 pointer-events-none"></div>
                    <p>&gt; {content.logs.initializing}</p>
                    <p>&gt; {content.logs.loadingDataset}</p>
                    {progress > 20 && <p>&gt; {content.logs.epoch1}</p>}
                    {progress > 40 && <p>&gt; {content.logs.epoch25}</p>}
                    {progress > 60 && <p>&gt; {content.logs.epoch50}</p>}
                    {progress > 80 && <p>&gt; {content.logs.epoch85}</p>}
                    {progress > 95 && <p>&gt; {content.logs.finalizing}</p>}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
