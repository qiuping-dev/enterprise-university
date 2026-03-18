import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

type StrategyKey = "conservative" | "steady" | "aggressive";
type RiskKey = "high" | "medium" | "low";

type StrategySimulationContent = {
  nav: {
    back: string;
    title: string;
  };
  hero: {
    titlePrefix: string;
    titleHighlight: string;
    description: string;
  };
  controls: {
    title: string;
    investmentLabel: string;
    investmentUnit: string;
    investmentMin: string;
    investmentMax: string;
    priceLabel: string;
    strategyLabel: string;
    strategies: Array<{
      key: StrategyKey;
      label: string;
    }>;
    runButton: string;
    runningButton: string;
  };
  emptyState: string;
  result: {
    title: string;
    subtitle: string;
    roiLabel: string;
    riskLabel: string;
    chartLabels: string[];
    tooltipMonthPrefix: string;
    tooltipMonthSuffix: string;
    riskLevels: Record<
      RiskKey,
      {
        label: string;
        description: string;
      }
    >;
  };
};

export function StrategySimulation() {
  const { t, i18n } = useTranslation();
  const content = useMemo(
    () =>
      t("pages.strategySimulation", {
        returnObjects: true,
      }) as StrategySimulationContent,
    [i18n.resolvedLanguage, t],
  );
  const [investment, setInvestment] = useState(500);
  const [price, setPrice] = useState(100);
  const [strategy, setStrategy] = useState<StrategyKey>("steady");
  const [isSimulating, setIsSimulating] = useState(false);
  const [result, setResult] = useState<{ roi: number; risk: RiskKey; trend: number[] } | null>(null);

  const runSimulation = () => {
    setIsSimulating(true);
    // 模拟计算延迟
    setTimeout(() => {
      const baseRoi = strategy === "aggressive" ? 180 : strategy === "conservative" ? 80 : 120;
      const roi = Math.floor(baseRoi + (investment / 100) * 5 - (price / 20));
      const risk: RiskKey =
        strategy === "aggressive"
          ? "high"
          : strategy === "conservative"
            ? "low"
            : "medium";
      const trend = Array.from({ length: 12 }, () => Math.floor(Math.random() * 50) + 50);
      
      setResult({ roi, risk, trend });
      setIsSimulating(false);
    }, 1500);
  };

  return (
    <div className="font-sans text-gray-900 antialiased min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="container mx-auto flex justify-between items-center">
          <Link to="/ai-library" className="text-gray-500 hover:text-emerald-600 flex items-center transition-colors">
            <i className="fa fa-arrow-left mr-2"></i> {content.nav.back}
          </Link>
          <div className="font-bold text-xl text-gray-800">{content.nav.title}</div>
          <div className="w-24"></div>
        </div>
      </nav>

      <section className="relative py-12 bg-white overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-r from-emerald-50 to-white opacity-70"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              {content.hero.titlePrefix}<span className="text-emerald-600">{content.hero.titleHighlight}</span>
            </h1>
            <p className="text-xl text-gray-500 mb-8 leading-relaxed">
              {content.hero.description}
            </p>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-emerald-100 flex flex-col md:flex-row min-h-[600px]">
            {/* 左侧控制面板 */}
            <div className="p-8 bg-gray-50 border-r border-gray-200 md:w-1/3 flex flex-col">
              <h3 className="text-lg font-bold mb-8 flex items-center text-gray-800">
                <i className="fa fa-sliders mr-2 text-emerald-600"></i> {content.controls.title}
              </h3>
              
              <div className="space-y-8 grow">
                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-medium text-gray-700">{content.controls.investmentLabel}</label>
                    <span className="text-sm font-bold text-emerald-600">¥{investment}{content.controls.investmentUnit}</span>
                  </div>
                  <input 
                    type="range" 
                    min="100" 
                    max="1000" 
                    step="50"
                    value={investment}
                    onChange={(e) => setInvestment(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-600" 
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>{content.controls.investmentMin}</span>
                    <span>{content.controls.investmentMax}</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-medium text-gray-700">{content.controls.priceLabel}</label>
                    <span className="text-sm font-bold text-emerald-600">¥{price}</span>
                  </div>
                  <input 
                    type="range" 
                    min="50" 
                    max="500" 
                    step="10"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-600" 
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">{content.controls.strategyLabel}</label>
                  <div className="grid grid-cols-3 gap-2">
                    {content.controls.strategies.map((item) => (
                      <button
                        key={item.key}
                        onClick={() => setStrategy(item.key)}
                        className={`py-2 px-1 rounded-lg text-sm font-medium transition-colors ${
                          strategy === item.key 
                          ? 'bg-emerald-600 text-white shadow-md' 
                          : 'bg-white border border-gray-200 text-gray-600 hover:bg-emerald-50'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button 
                onClick={runSimulation}
                disabled={isSimulating}
                className="w-full mt-8 bg-emerald-600 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-emerald-700 active:transform active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isSimulating ? (
                  <>
                    <i className="fa fa-circle-o-notch fa-spin mr-2"></i> {content.controls.runningButton}
                  </>
                ) : (
                  <>
                    <i className="fa fa-play mr-2"></i> {content.controls.runButton}
                  </>
                )}
              </button>
            </div>

            {/* 右侧模拟结果 */}
            <div className="p-8 md:w-2/3 bg-white relative">
              {!result && !isSimulating && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400">
                  <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                    <i className="fa fa-cube text-4xl text-gray-300"></i>
                  </div>
                  <p>{content.emptyState}</p>
                </div>
              )}

              {(result || isSimulating) && (
                <div className={`transition-opacity duration-500 ${isSimulating ? 'opacity-50 blur-sm' : 'opacity-100'}`}>
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-bold text-gray-800">{content.result.title}</h3>
                    <span className="text-xs text-gray-400">{content.result.subtitle}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-6 mb-8">
                    <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100">
                      <div className="text-sm text-gray-500 mb-2 font-medium">{content.result.roiLabel}</div>
                      <div className="text-4xl font-bold text-emerald-600">
                        {isSimulating ? '--' : `+${result?.roi}%`}
                      </div>
                      <div className="mt-2 h-1.5 w-full bg-emerald-200 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-600 transition-all duration-1000" style={{ width: isSimulating ? '0%' : `${Math.min(result?.roi || 0, 100)}%` }}></div>
                      </div>
                    </div>
                    <div className={`p-6 rounded-2xl border ${result?.risk === 'high' ? 'bg-red-50 border-red-100' : result?.risk === 'medium' ? 'bg-amber-50 border-amber-100' : 'bg-blue-50 border-blue-100'}`}>
                      <div className="text-sm text-gray-500 mb-2 font-medium">{content.result.riskLabel}</div>
                      <div className={`text-4xl font-bold ${result?.risk === 'high' ? 'text-red-600' : result?.risk === 'medium' ? 'text-amber-600' : 'text-blue-600'}`}>
                        {isSimulating ? '--' : result ? content.result.riskLevels[result.risk].label : '--'}
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        {result ? content.result.riskLevels[result.risk].description : ''}
                      </p>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 h-64 flex items-end justify-between gap-2">
                     {isSimulating 
                       ? Array.from({ length: 12 }).map((_, i) => (
                           <div key={i} className="w-full bg-gray-200 rounded-t animate-pulse" style={{ height: `${Math.random() * 50 + 20}%` }}></div>
                         ))
                       : result?.trend.map((val, i) => (
                           <div key={i} className="w-full bg-emerald-500 rounded-t hover:bg-emerald-600 transition-all relative group" style={{ height: `${val}%` }}>
                             <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap">
                               {content.result.tooltipMonthPrefix}{i + 1}{content.result.tooltipMonthSuffix}: {val}
                             </div>
                           </div>
                         ))
                     }
                  </div>
                  <div className="mt-4 flex justify-between text-xs text-gray-400 px-2">
                    {content.result.chartLabels.map((label) => (
                      <span key={label}>{label}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
