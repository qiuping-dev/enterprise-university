import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Layout } from './Layout';

export const ResearchReport: React.FC = () => {
  const { t } = useTranslation();
  const learningModeChartRef = useRef<HTMLCanvasElement>(null);
  const aiImpactChartRef = useRef<HTMLCanvasElement>(null);
  const reportContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load FontAwesome
    const link = document.createElement('link');
    link.href = 'https://cdn.jsdelivr.net/npm/font-awesome@4.7.0/css/font-awesome.min.css';
    link.rel = 'stylesheet';
    document.head.appendChild(link);

    // Load Chart.js
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.8/dist/chart.umd.min.js';
    script.async = true;
    script.onload = () => {
      // @ts-ignore
      if (window.Chart) {
        if (learningModeChartRef.current) {
          const labels = t('pages.researchReport.charts.learningMode.labels', { returnObjects: true }) as string[];
          // @ts-ignore
          new window.Chart(learningModeChartRef.current, {
            type: 'doughnut',
            data: {
              labels: labels,
              datasets: [{
                data: [42, 28, 15, 10, 5],
                backgroundColor: [
                  '#060d3d',
                  '#36CFC9',
                  '#52C41A',
                  '#FAAD14',
                  '#C9CDD4'
                ],
                borderWidth: 0,
                hoverOffset: 10
              }]
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: 'bottom',
                  labels: {
                    padding: 20,
                    font: {
                      size: 12
                    }
                  }
                },
                tooltip: {
                  callbacks: {
                    // @ts-ignore
                    label: function(context) {
                      return `${context.label}: ${context.raw}%`;
                    }
                  }
                }
              },
              cutout: '60%'
            }
          });
        }

        if (aiImpactChartRef.current) {
          const labels = t('pages.researchReport.charts.aiImpact.labels', { returnObjects: true }) as string[];
          // @ts-ignore
          new window.Chart(aiImpactChartRef.current, {
            type: 'bar',
            data: {
              labels: labels,
              datasets: [
                {
                  label: t('pages.researchReport.charts.aiImpact.aiAssisted'),
                  data: [85, 78, 92, 88, 72],
                  backgroundColor: '#060d3d',
                  borderRadius: 4
                },
                {
                  label: t('pages.researchReport.charts.aiImpact.traditional'),
                  data: [43, 50, 35, 52, 58],
                  backgroundColor: '#C9CDD4',
                  borderRadius: 4
                }
              ]
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              scales: {
                y: {
                  beginAtZero: true,
                  max: 100,
                  ticks: {
                    // @ts-ignore
                    callback: function(value) {
                      return value + '%';
                    }
                  }
                }
              },
              plugins: {
                legend: {
                  position: 'bottom',
                  labels: {
                    padding: 20,
                    font: {
                      size: 12
                    }
                  }
                },
                tooltip: {
                  callbacks: {
                    // @ts-ignore
                    label: function(context) {
                      return `${context.dataset.label}: ${context.raw}%`;
                    }
                  }
                }
              },
              barPercentage: 0.6,
              categoryPercentage: 0.7
            }
          });
        }
      }
    };
    document.body.appendChild(script);

    // Image Lazy Loading
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target as HTMLImageElement;
          img.classList.add('opacity-100');
          img.classList.remove('opacity-0');
          observer.unobserve(img);
        }
      });
    });

    const images = reportContainerRef.current?.querySelectorAll('img');
    images?.forEach(img => {
      img.classList.add('opacity-0', 'transition-opacity', 'duration-500');
      observer.observe(img);
    });

    return () => {
      document.head.removeChild(link);
      if (script.parentNode) script.parentNode.removeChild(script);
      observer.disconnect();
    };
  }, []);

  return (
    <Layout>
      <div ref={reportContainerRef} className="font-sans text-[#272E3B] min-h-screen bg-[#F5F7FA]">
      <style>{`
        .content-auto {
            content-visibility: auto;
        }
        .text-balance {
            text-wrap: balance;
        }
        .bg-gradient-subtle {
            background: linear-gradient(180deg, rgba(6, 13, 61, 0.03) 0%, rgba(54, 207, 201, 0.03) 100%);
        }
        .transition-transform-opacity {
            transition-property: transform, opacity;
        }
      `}</style>

      {/* 报告头部 */}
      <section className="bg-gradient-subtle py-30">
        <div className="container mx-auto px-4 md:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center space-x-3 mb-4">
              <span className="px-3 py-1 bg-[#060d3d]/10 text-[#060d3d] text-sm font-medium rounded-full">{t('pages.researchReport.hero.badge1')}</span>
              <span className="px-3 py-1 bg-[#36CFC9]/10 text-[#36CFC9] text-sm font-medium rounded-full">{t('pages.researchReport.hero.badge2')}</span>
            </div>
            <h1 className="text-[clamp(2rem,5vw,3.5rem)] font-bold text-[#1D2129] leading-tight mb-6 text-balance">
              {t('pages.researchReport.hero.title').split('\n').map((line, i) => (
                <React.Fragment key={i}>{line}{i === 0 && <br />}</React.Fragment>
              ))}
            </h1>
            <p className="text-lg md:text-xl text-[#4E5969] mb-8 max-w-3xl leading-relaxed">
              {t('pages.researchReport.hero.subtitle')}
            </p>
            <div className="flex flex-wrap items-center gap-4 mb-8">
              <div className="flex items-center space-x-2">
                <img src="https://picsum.photos/id/1005/40/40" alt="研究负责人" className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-elevation-1" />
                <div>
                  <p className="font-medium text-[#1D2129]">{t('pages.researchReport.hero.author.name')}</p>
                  <p className="text-sm text-[#4E5969]">{t('pages.researchReport.hero.author.role')}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2 text-[#4E5969]">
                <i className="fa fa-calendar-o"></i>
                <span>{t('pages.researchReport.hero.date')}</span>
              </div>
              <div className="flex items-center space-x-2 text-[#4E5969]">
                <i className="fa fa-file-pdf-o"></i>
                <span>{t('pages.researchReport.hero.fileInfo')}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-4">
              <button className="px-6 py-3 bg-[#060d3d] text-white font-medium rounded-lg shadow-elevation-1 hover:bg-[#060d3d]/90 hover:shadow-elevation-2 transition-all transform hover:-translate-y-0.5 flex items-center space-x-2">
                <i className="fa fa-download"></i>
                <span>{t('pages.researchReport.hero.downloadBtn')}</span>
              </button>
              <button className="px-6 py-3 bg-white text-[#060d3d] border border-[#060d3d] font-medium rounded-lg shadow-elevation-1 hover:bg-[#060d3d]/5 hover:shadow-elevation-2 transition-all transform hover:-translate-y-0.5 flex items-center space-x-2">
                <i className="fa fa-share-alt"></i>
                <span>{t('pages.researchReport.hero.shareBtn')}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 报告核心亮点 */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 md:px-8">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-[#1D2129] mb-12 text-center">{t('pages.researchReport.highlights.title')}</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {(t('pages.researchReport.highlights.items', { returnObjects: true }) as Array<{icon: string, title: string, description: string}>).map((item, index) => {
                const colors = [
                  { bg: 'bg-[#060d3d]/10', text: 'text-[#060d3d]' },
                  { bg: 'bg-[#36CFC9]/10', text: 'text-[#36CFC9]' },
                  { bg: 'bg-green-500/10', text: 'text-green-500' },
                  { bg: 'bg-purple-500/10', text: 'text-purple-500' },
                  { bg: 'bg-amber-500/10', text: 'text-amber-500' },
                  { bg: 'bg-red-500/10', text: 'text-red-500' },
                ];
                const color = colors[index % colors.length];
                return (
                  <div key={index} className="bg-[#F5F7FA] rounded-xl p-6 hover:shadow-elevation-2 transition-all duration-300 transform hover:-translate-y-1">
                    <div className={`w-12 h-12 ${color.bg} rounded-lg flex items-center justify-center ${color.text} mb-4`}>
                      <i className={`fa ${item.icon} text-xl`}></i>
                    </div>
                    <h3 className="text-xl font-semibold text-[#1D2129] mb-3">{item.title}</h3>
                    <p className="text-[#4E5969] leading-relaxed text-justify">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 报告章节预览 */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 md:px-8">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-[#1D2129] mb-12 text-center">{t('pages.researchReport.chapters.title')}</h2>
            
            <div className="space-y-8">
              {(t('pages.researchReport.chapters.items', { returnObjects: true }) as Array<{chapter: string, title: string, description: string, pages: string, charts: string, cases: string, viewSummary: string}>).map((chapter, index) => {
                const colorConfigs = [
                  { bg: 'bg-[#060d3d]', text: 'text-[#060d3d]', hover: 'hover:text-[#060d3d]/80' },
                  { bg: 'bg-[#36CFC9]', text: 'text-[#36CFC9]', hover: 'hover:text-[#36CFC9]/80' },
                  { bg: 'bg-green-500', text: 'text-green-500', hover: 'hover:text-green-500/80' },
                ];
                const colorConfig = colorConfigs[index % colorConfigs.length];
                const isEven = index % 2 === 1;
                const imageIds = [180, 15, 20];
                const alts = ['AI与教育融合', '可持续发展教育', '包容性学习生态'];
                
                return (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                    {!isEven && (
                      <div className="md:col-span-5">
                        <div className="relative rounded-xl overflow-hidden shadow-elevation-2">
                          <img src={`https://picsum.photos/id/${imageIds[index]}/600/400`} alt={alts[index]} className="w-full h-auto object-cover transition-transform duration-500 hover:scale-105" />
                          <div className={`absolute top-4 left-4 ${colorConfig.bg} text-white text-sm font-medium px-3 py-1 rounded-full`}>
                            {chapter.chapter}
                          </div>
                        </div>
                      </div>
                    )}
                    <div className={`md:col-span-7 ${isEven ? 'order-2 md:order-1' : ''}`}>
                      <h3 className="text-xl font-semibold text-[#1D2129] mb-3">{chapter.title}</h3>
                      <p className="text-[#4E5969] mb-4 leading-relaxed text-justify">
                        {chapter.description}
                      </p>
                      <div className="flex items-center space-x-4 text-sm text-[#4E5969] mb-4">
                        <span className="flex items-center space-x-1">
                          <i className={`fa fa-file-text-o ${colorConfig.text}`}></i>
                          <span>{chapter.pages}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <i className={`fa fa-bar-chart ${colorConfig.text}`}></i>
                          <span>{chapter.charts}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <i className={`fa fa-quote-left ${colorConfig.text}`}></i>
                          <span>{chapter.cases}</span>
                        </span>
                      </div>
                      <button className={`${colorConfig.text} ${colorConfig.hover} font-medium transition-colors flex items-center space-x-1`}>
                        <span>{chapter.viewSummary}</span>
                        <i className="fa fa-arrow-right"></i>
                      </button>
                    </div>
                    {isEven && (
                      <div className="md:col-span-7 order-1 md:order-2">
                        <div className="relative rounded-xl overflow-hidden shadow-elevation-2">
                          <img src={`https://picsum.photos/id/${imageIds[index]}/600/400`} alt={alts[index]} className="w-full h-auto object-cover transition-transform duration-500 hover:scale-105" />
                          <div className={`absolute top-4 left-4 ${colorConfig.bg} text-white text-sm font-medium px-3 py-1 rounded-full`}>
                            {chapter.chapter}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-12 text-center">
              <button className="px-8 py-3 bg-[#272E3B] text-white font-medium rounded-lg shadow-elevation-1 hover:bg-[#1D2129] hover:shadow-elevation-2 transition-all transform hover:-translate-y-0.5">
                {t('pages.researchReport.chapters.viewFullToc')}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 专家观点 */}
      <section className="py-16 bg-[#F5F7FA]">
        <div className="container mx-auto px-4 md:px-8">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-[#1D2129] mb-12 text-center">{t('pages.researchReport.experts.title')}</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {(t('pages.researchReport.experts.items', { returnObjects: true }) as Array<{quote: string, name: string, role: string}>).map((expert, index) => {
                const quoteColors = ['text-[#060d3d]/10', 'text-[#36CFC9]/10'];
                const imageIds = [1012, 1027];
                return (
                  <div key={index} className="bg-white rounded-xl p-6 shadow-elevation-1 relative">
                    <div className={`absolute -top-4 left-6 text-5xl ${quoteColors[index % quoteColors.length]}`}>
                      <i className="fa fa-quote-left"></i>
                    </div>
                    <p className="text-[#4E5969] mb-6 leading-relaxed pl-4 text-justify">
                      "{expert.quote}"
                    </p>
                    <div className="flex items-center space-x-4">
                      <img src={`https://picsum.photos/id/${imageIds[index]}/60/60`} alt="专家头像" className="w-12 h-12 rounded-full object-cover" />
                      <div>
                        <p className="font-semibold text-[#1D2129]">{expert.name}</p>
                        <p className="text-sm text-[#4E5969]">{expert.role}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 下载区域 */}
      <section className="py-16 bg-linear-to-r from-[#060d3d]/90 to-[#060d3d]">
        <div className="container mx-auto px-4 md:px-8">
          <div className="max-w-4xl mx-auto text-center text-white">
            <h2 className="text-2xl md:text-3xl font-bold mb-6">{t('pages.researchReport.download.title')}</h2>
            <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto leading-relaxed">
              {t('pages.researchReport.download.description')}
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <button className="px-8 py-4 bg-white text-[#060d3d] font-semibold rounded-lg shadow-elevation-2 hover:bg-[#F5F7FA] transition-all transform hover:-translate-y-0.5 flex items-center space-x-2">
                <i className="fa fa-download"></i>
                <span>{t('pages.researchReport.download.downloadPdf')}</span>
              </button>
              <button className="px-8 py-4 bg-transparent border-2 border-white text-white font-semibold rounded-lg hover:bg-white/10 transition-all transform hover:-translate-y-0.5 flex items-center space-x-2">
                <i className="fa fa-envelope"></i>
                <span>{t('pages.researchReport.download.emailReceive')}</span>
              </button>
            </div>
            <p className="text-white/70 text-sm mt-8">
              {t('pages.researchReport.download.privacy')}
            </p>
          </div>
        </div>
      </section>

      {/* 相关报告 */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 md:px-8">
          <div className="max-w-5xl mx-auto">
            <div className="flex justify-between items-end mb-12">
              <h2 className="text-2xl md:text-3xl font-bold text-[#1D2129]">{t('pages.researchReport.related.title')}</h2>
              <a href="#" className="text-[#060d3d] font-medium hover:text-[#060d3d]/80 transition-colors flex items-center space-x-1">
                <span>{t('pages.researchReport.related.viewAll')}</span>
                <i className="fa fa-angle-right"></i>
              </a>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {(t('pages.researchReport.related.items', { returnObjects: true }) as Array<{date: string, pages: string, title: string, description: string, learnMore: string}>).map((report, index) => {
                const colorConfigs = [
                  { bg: 'bg-[#060d3d]/10', text: 'text-[#060d3d]', hover: 'group-hover:text-[#060d3d]', buttonHover: 'hover:text-[#060d3d]/80' },
                  { bg: 'bg-[#36CFC9]/10', text: 'text-[#36CFC9]', hover: 'group-hover:text-[#36CFC9]', buttonHover: 'hover:text-[#36CFC9]/80' },
                  { bg: 'bg-green-500/10', text: 'text-green-500', hover: 'group-hover:text-green-500', buttonHover: 'hover:text-green-500/80' },
                ];
                const colorConfig = colorConfigs[index % colorConfigs.length];
                const imageIds = [48, 26, 60];
                return (
                  <div key={index} className="bg-[#F5F7FA] rounded-xl overflow-hidden hover:shadow-elevation-2 transition-all duration-300 group">
                    <div className="h-48 overflow-hidden">
                      <img src={`https://picsum.photos/id/${imageIds[index]}/600/400`} alt="相关报告封面" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    </div>
                    <div className="p-6">
                      <div className="flex items-center space-x-2 mb-3">
                        <span className={`text-xs ${colorConfig.bg} ${colorConfig.text} px-2 py-1 rounded`}>{report.date}</span>
                        <span className="text-xs text-[#4E5969]">{report.pages}</span>
                      </div>
                      <h3 className={`text-lg font-semibold text-[#1D2129] mb-3 ${colorConfig.hover} transition-colors`}>
                        {report.title}
                      </h3>
                      <p className="text-[#4E5969] text-sm mb-4 leading-relaxed text-justify">
                        {report.description}
                      </p>
                      <button className={`${colorConfig.text} font-medium text-sm ${colorConfig.buttonHover} transition-colors flex items-center space-x-1`}>
                        <span>{report.learnMore}</span>
                        <i className="fa fa-arrow-right"></i>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
      </div>
    </Layout>
  );
};

