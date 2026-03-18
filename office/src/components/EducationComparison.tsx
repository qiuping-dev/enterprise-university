import { Sparkles, TrendingUp, Award, Users } from "lucide-react";

interface ComparisonItem {
  number: string;
  category: string;
  traditional: string;
  elite: string;
  icon: typeof Award;
}

interface EducationComparisonProps {
  title?: string;
  subtitle?: string;
  showHeader?: boolean;
  showFooter?: boolean;
}

export function EducationComparison({
  title = "与传统教育的核心区别",
  subtitle = "TAC是\"未来咨询学院\"，不是传统教育产品，而是面向未来的能力培养体系",
  showHeader = false,
  showFooter = true
}: EducationComparisonProps) {
  const comparisonData: ComparisonItem[] = [
    {
      number: "01",
      category: "MBA",
      traditional: "以管理和商业知识为主",
      elite: "专注全球化 + 咨询 + AI 的未来能力",
      icon: Award
    },
    {
      number: "02",
      category: "咨询培训班",
      traditional: "教方法、练结构",
      elite: "真实项目 + 真实输出 + 导师制",
      icon: Users
    },
    {
      number: "03",
      category: "公开课",
      traditional: "单点知识",
      elite: "完整能力链（实操→战略→决策）",
      icon: TrendingUp
    },
    {
      number: "04",
      category: "大学教育",
      traditional: "学理论",
      elite: "直接对接企业与政府真实需求",
      icon: Sparkles
    }
  ];

  return (
    <div className="bg-white relative overflow-hidden py-20">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-blue-50 to-transparent rounded-full blur-3xl opacity-60" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-slate-50 to-transparent rounded-full blur-3xl opacity-40" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-gradient-to-br from-blue-100/20 to-transparent rounded-full blur-2xl" />
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Issue Number & Date - Magazine Style */}
        {showHeader && (
          <div className="flex items-center justify-between mb-12 pb-6 border-b border-slate-200">
            <div className="flex items-center gap-4">
              <div className="w-1 h-12 bg-gradient-to-b from-blue-600 to-blue-400 rounded-full" />
              <div>
                <div className="text-xs tracking-[0.2em] text-slate-400 uppercase mb-1">
                  TAC Education Insight
                </div>
                <div className="text-sm text-slate-600">
                  Vol. 01 — December 2025
                </div>
              </div>
            </div>
            <div className="text-xs tracking-[0.15em] text-slate-400 uppercase">
              Future of Consulting
            </div>
          </div>
        )}

        {/* Hero Header */}
        <header className="mb-20 max-w-4xl">
          <div className="mb-6 flex items-center gap-3">
            <div className="h-[2px] w-12 bg-blue-600 rounded-full" />
            <span className="text-xs tracking-[0.25em] text-blue-600 uppercase">
              核心差异化
            </span>
          </div>
          
          <h1 className="mb-8 tracking-tight text-slate-900 leading-[1.1] text-5xl lg:text-6xl">
            {title.split('\n').map((line, index, arr) => (
              <span key={index} className={index === arr.length - 1 && line.includes('核心区别') ? "relative inline-block" : ""}>
                {line}
                {index < arr.length - 1 && <br />}
                {index === arr.length - 1 && line.includes('核心区别') && (
                  <div className="absolute -bottom-2 left-0 w-full h-3 bg-blue-200/40 -z-10" />
                )}
              </span>
            ))}
          </h1>
          
          <div className="relative pl-8 border-l-4 border-slate-200">
            <p className="text-xl text-slate-600 leading-relaxed mb-3">
              TAC 是"未来咨询学院"
            </p>
            <p className="text-slate-500 leading-relaxed">
              {subtitle}
            </p>
          </div>
        </header>

        {/* Main Comparison Section */}
        <div className="grid lg:grid-cols-2 gap-8 mb-16">
          {comparisonData.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="group relative bg-white rounded-3xl border-2 border-slate-100 hover:border-blue-200 transition-all duration-500 overflow-hidden hover:shadow-2xl hover:shadow-blue-100/50"
              >
                {/* Card Number */}
                <div className="absolute top-6 right-6 text-7xl opacity-5 group-hover:opacity-10 transition-opacity duration-500">
                  {item.number}
                </div>

                <div className="p-8 relative">
                  {/* Icon & Category */}
                  <div className="flex items-start gap-4 mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-500">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="text-xs tracking-[0.2em] text-blue-600 uppercase mb-2">
                        {item.number}
                      </div>
                      <h3 className="text-2xl text-slate-900 tracking-tight">
                        {item.category}
                      </h3>
                    </div>
                  </div>

                  {/* Traditional vs TAC */}
                  <div className="space-y-6">
                    {/* Traditional */}
                    <div className="relative">
                      <div className="absolute -left-8 top-0 w-1 h-full bg-gradient-to-b from-slate-200 to-transparent rounded-full" />
                      <div className="text-xs tracking-[0.15em] text-slate-400 uppercase mb-2">
                        传统方式
                      </div>
                      <p className="text-slate-600 leading-relaxed">
                        {item.traditional}
                      </p>
                    </div>

                    {/* Divider */}
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-[1px] bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
                      <div className="w-2 h-2 rounded-full bg-blue-400" />
                      <div className="flex-1 h-[1px] bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
                    </div>

                    {/* TAC Elite */}
                    <div className="relative bg-gradient-to-br from-blue-50 to-transparent rounded-2xl p-5 -m-1 border border-blue-100">
                      <div className="absolute -left-8 top-0 w-1 h-full bg-gradient-to-b from-blue-400 to-blue-200 rounded-full" />
                      <div className="text-xs tracking-[0.15em] text-blue-600 uppercase mb-2 flex items-center gap-2">
                        <Sparkles className="w-3 h-3" />
                        TAC ELITE 差异化
                      </div>
                      <p className="text-blue-900 leading-relaxed">
                        {item.elite}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Hover Gradient Border Effect */}
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-blue-400/0 via-blue-500/0 to-blue-600/0 group-hover:from-blue-400/5 group-hover:via-blue-500/5 group-hover:to-blue-600/5 transition-all duration-500 pointer-events-none" />
              </div>
            );
          })}
        </div>

        {/* Bottom Statement - Magazine Pull Quote Style */}
        {showFooter && (
          <div className="mt-24 mb-16 relative">
            <div className="max-w-3xl mx-auto text-center relative">
              {/* Decorative Quotes */}
              <div className="absolute -top-8 -left-4 text-8xl text-blue-200 opacity-30 leading-none">"</div>
              <div className="absolute -bottom-12 -right-4 text-8xl text-blue-200 opacity-30 leading-none">"</div>
              
              <div className="relative bg-gradient-to-br from-slate-50 to-white rounded-3xl p-12 border border-slate-100 shadow-xl">
                <div className="mb-4 flex items-center justify-center gap-2">
                  <div className="w-8 h-[2px] bg-blue-600 rounded-full" />
                  <Sparkles className="w-5 h-5 text-blue-600" />
                  <div className="w-8 h-[2px] bg-blue-600 rounded-full" />
                </div>
                
                <p className="text-2xl lg:text-3xl text-slate-900 leading-relaxed tracking-tight mb-4">
                  专为未来领导者打造的
                </p>
                <p className="text-2xl lg:text-3xl bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent leading-relaxed tracking-tight">
                  咨询能力体系
                </p>
                
                <div className="mt-8 pt-6 border-t border-slate-200">
                  <p className="text-sm text-slate-500 tracking-wide">
                    The Future of Consulting Education
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer Accent */}
        {showFooter && (
          <div className="pt-12 border-t border-slate-200">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-xs tracking-[0.2em] text-slate-400 uppercase">
                    TAC Elite Program
                  </div>
                  <div className="text-sm text-slate-600">
                    Redefining Consulting Education
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2 text-xs tracking-[0.15em] text-slate-400 uppercase">
                <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                Innovation · Excellence · Future
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

