import { useMemo } from "react";
import { useTranslation } from "react-i18next";

type GlobalBusinessResourcesContent = {
  hero: {
    titlePrefix: string;
    titleHighlight: string;
    description: string;
    searchPlaceholder: string;
    searchButton: string;
    quickTags: string[];
  };
  categories: {
    title: string;
    viewMore: string;
    items: Array<{
      title: string;
      description: string;
    }>;
  };
  features: {
    title: string;
    items: Array<{
      title: string;
      description: string;
    }>;
  };
  recommendations: {
    title: string;
    detailButton: string;
    moreButton: string;
    updatedAtLabel: string;
    items: Array<{
      tag: string;
      title: string;
      description: string;
      imageAlt: string;
      updatedAt: string;
    }>;
  };
};

const categoryVisuals = [
  {
    iconClass: "fa fa-file-text-o text-2xl",
    iconWrapperClass: "bg-[#165DFF]/10 text-[#165DFF]",
  },
  {
    iconClass: "fa fa-sitemap text-2xl",
    iconWrapperClass: "bg-[#36CFC9]/10 text-[#36CFC9]",
  },
  {
    iconClass: "fa fa-book text-2xl",
    iconWrapperClass: "bg-[#165DFF]/10 text-[#165DFF]",
  },
] as const;

const featureVisuals = [
  {
    iconClass: "fa fa-tags text-3xl",
    iconWrapperClass: "bg-[#165DFF]/10 text-[#165DFF]",
    animationDelay: "0.2s",
    floatDelay: undefined,
  },
  {
    iconClass: "fa fa-compass text-3xl",
    iconWrapperClass: "bg-[#36CFC9]/10 text-[#36CFC9]",
    animationDelay: "0.4s",
    floatDelay: "0.3s",
  },
  {
    iconClass: "fa fa-file-text text-3xl",
    iconWrapperClass: "bg-[#165DFF]/10 text-[#165DFF]",
    animationDelay: "0.6s",
    floatDelay: "0.6s",
  },
] as const;

const recommendationVisuals = [
  {
    imageSrc: "https://picsum.photos/600/400?random=1",
    tagClass: "text-[#165DFF] bg-[#165DFF]/10",
  },
  {
    imageSrc: "https://picsum.photos/600/400?random=2",
    tagClass: "text-[#36CFC9] bg-[#36CFC9]/10",
  },
  {
    imageSrc: "https://picsum.photos/600/400?random=3",
    tagClass: "text-[#165DFF] bg-[#165DFF]/10",
  },
] as const;

export function GlobalBusinessResources() {
  const { t, i18n } = useTranslation();
  const content = useMemo(
    () =>
      t("pages.globalBusinessResources", {
        returnObjects: true,
      }) as GlobalBusinessResourcesContent,
    [i18n.resolvedLanguage, t],
  );

  return (
  
      <div className="font-inter bg-[#F5F7FA] text-[#1D2129] min-h-screen">
        <style>{`
          .content-auto {
            content-visibility: auto;
          }
          .card-hover {
            transition: all 0.3s ease;
          }
          .card-hover:hover {
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
            transform: translateY(-0.5rem);
          }
          .text-gradient {
            background-clip: text;
            -webkit-background-clip: text;
            color: transparent;
            background-image: linear-gradient(to right, #165DFF, #36CFC9);
          }
          @keyframes fadeIn {
            0% { opacity: 0; transform: translateY(10px); }
            100% { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in {
            animation: fadeIn 0.8s ease-in-out;
          }
          @keyframes float {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-10px); }
          }
          .animate-float {
            animation: float 3s ease-in-out infinite;
          }
        `}</style>

        {/* 核心检索区 */}
        <section className="container mx-auto px-4 py-16 md:py-24 text-center">
          <div className="max-w-4xl mx-auto animate-fade-in">
            <h2 className="text-[clamp(2rem,5vw,3.5rem)] font-bold mb-4">
              {content.hero.titlePrefix}<span className="text-gradient">{content.hero.titleHighlight}</span>
            </h2>
            <p className="text-gray-600 text-lg mb-8">
              {content.hero.description}
            </p>
            
            {/* 检索框 */}
            <div className="relative mb-6">
              <input 
                type="text" 
                placeholder={content.hero.searchPlaceholder}
                className="w-full px-6 py-4 rounded-xl border border-gray-200 shadow-md focus:outline-none focus:ring-2 focus:ring-[#165DFF]/30 focus:border-[#165DFF] transition-all"
              />
              <button className="absolute right-2 top-2 bottom-2 px-6 bg-[#165DFF] text-white rounded-lg hover:bg-[#165DFF]/90 transition-colors">
                <i className="fa fa-search mr-2"></i>{content.hero.searchButton}
              </button>
            </div>
            
            {/* 快捷标签 */}
            <div className="flex flex-wrap justify-center gap-3">
              {content.hero.quickTags.map((tag) => (
                <span
                  key={tag}
                  className="px-4 py-2 bg-white rounded-full text-sm shadow-sm hover:shadow-md cursor-pointer transition-all"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 资源分类区 */}
        <section className="container mx-auto px-4 py-12 bg-white rounded-3xl shadow-lg mb-16">
          <h3 className="text-2xl font-bold mb-8 text-center">{content.categories.title}</h3>
          <div className="grid md:grid-cols-3 gap-6">
            {content.categories.items.map((item, index) => {
              const visual = categoryVisuals[index];
              return (
                <div key={item.title} className="bg-[#F5F7FA] rounded-xl p-6 card-hover">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${visual?.iconWrapperClass ?? ""}`}>
                    <i className={visual?.iconClass ?? "fa fa-file-text-o text-2xl"}></i>
                  </div>
                  <h4 className="text-xl font-semibold mb-2">{item.title}</h4>
                  <p className="text-gray-600">{item.description}</p>
                  <button className="mt-4 text-[#165DFF] font-medium hover:underline flex items-center">
                    {content.categories.viewMore} <i className="fa fa-arrow-right ml-1"></i>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* 核心功能区 */}
        <section className="container mx-auto px-4 py-12 mb-16">
          <h3 className="text-2xl font-bold mb-8 text-center">{content.features.title}</h3>
          <div className="grid md:grid-cols-3 gap-8">
            {content.features.items.map((item, index) => {
              const visual = featureVisuals[index];
              return (
                <div
                  key={item.title}
                  className="text-center p-6 animate-fade-in"
                  style={{ animationDelay: visual?.animationDelay }}
                >
                  <div
                    className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 animate-float ${visual?.iconWrapperClass ?? ""}`}
                    style={{ animationDelay: visual?.floatDelay }}
                  >
                    <i className={visual?.iconClass ?? "fa fa-tags text-3xl"}></i>
                  </div>
                  <h4 className="text-xl font-semibold mb-2">{item.title}</h4>
                  <p className="text-gray-600">{item.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 热门资源推荐 */}
        <section className="container mx-auto px-4 py-12 mb-16 bg-white rounded-3xl shadow-lg">
          <h3 className="text-2xl font-bold mb-8 text-center">{content.recommendations.title}</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {content.recommendations.items.map((item, index) => {
              const visual = recommendationVisuals[index];
              return (
                <div key={item.title} className="rounded-xl overflow-hidden shadow-md card-hover">
                  <div className="h-40 bg-gray-200 overflow-hidden">
                    <img
                      src={visual?.imageSrc ?? recommendationVisuals[0].imageSrc}
                      alt={item.imageAlt}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <div className={`text-xs px-2 py-1 rounded inline-block mb-3 ${visual?.tagClass ?? ""}`}>{item.tag}</div>
                    <h4 className="font-semibold text-lg mb-2">{item.title}</h4>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{item.description}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">
                        {content.recommendations.updatedAtLabel}{item.updatedAt}
                      </span>
                      <button className="text-[#165DFF] text-sm font-medium flex items-center">
                        {content.recommendations.detailButton} <i className="fa fa-angle-right ml-1"></i>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="text-center mt-8">
            <button className="px-6 py-3 border border-[#165DFF] text-[#165DFF] rounded-lg hover:bg-[#165DFF] hover:text-white transition-colors">
              {content.recommendations.moreButton}
            </button>
          </div>
        </section>
      </div>
    
  );
}

