
import { Link } from 'react-router-dom';

export function DynamicTracking() {
  return (
  
      <div className="font-sans text-[#1D2129] bg-white min-h-screen selection:bg-red-100 selection:text-red-900">
        <style>{`
          .content-auto { content-visibility: auto; }
          .text-shadow { text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1); }
          .bg-gradient-hero { background: linear-gradient(135deg, #FEE2E2 0%, #FEF2F2 100%); }
          .bg-gradient-card { background: linear-gradient(180deg, #FFFFFF 0%, #FFF5F5 100%); }
          
          @keyframes fadeIn {
            0% { opacity: 0; transform: translateY(10px); }
            100% { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in { animation: fadeIn 0.8s ease-in-out; }
          
          @keyframes pulse-soft {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.8; }
          }
          .animate-pulse-soft { animation: pulse-soft 3s infinite ease-in-out; }
          
          .hover-card-lift { transition: transform 0.3s ease, box-shadow 0.3s ease; }
          .hover-card-lift:hover { transform: translateY(-5px); box-shadow: 0 10px 20px rgba(220, 38, 38, 0.1); }
        `}</style>

        {/* Hero Section */}
        <section className="relative overflow-hidden bg-[#FEF2F2] pt-20 pb-16 md:pt-32 md:pb-24">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-red-50 to-transparent -z-10"></div>
          <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-red-100/50 rounded-full blur-3xl -z-10"></div>
          
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-center gap-12">
              <div className="w-full md:w-1/2 animate-fade-in">
                <div className="inline-flex items-center px-3 py-1 rounded-full bg-red-100 text-red-600 text-sm font-medium mb-6">
                  <span className="flex h-2 w-2 rounded-full bg-red-500 mr-2 animate-pulse"></span>
                  实时智能监控
                </div>
                <h1 className="text-[clamp(2rem,4vw,3.5rem)] font-bold leading-tight text-gray-900 mb-6">
                  动态追踪与<span className="text-red-600">风险预警</span>
                </h1>
                <p className="text-gray-600 text-lg md:text-xl mb-8 leading-relaxed">
                  基于AI大模型的全网情报监测系统，实时追踪政策法规、技术突破与市场动态。
                  <br className="hidden md:block" />
                  智能识别潜在风险，自动生成影响评估报告，助您化被动为主动。
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <button className="bg-red-600 text-white px-8 py-3 rounded-lg font-medium shadow-lg shadow-red-200 hover:bg-red-700 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center">
                    <i className="fa fa-bell-o mr-2"></i> 开启监控
                  </button>
                  <button className="bg-white text-red-600 border border-red-200 px-8 py-3 rounded-lg font-medium hover:bg-red-50 hover:border-red-300 transition-all duration-300 flex items-center justify-center">
                    <i className="fa fa-file-text-o mr-2"></i> 查看演示报告
                  </button>
                </div>
              </div>
              
              <div className="w-full md:w-1/2 relative animate-fade-in" style={{ animationDelay: '0.2s' }}>
                <div className="relative bg-white rounded-2xl shadow-2xl shadow-red-100/50 border border-gray-100 p-6 md:p-8 z-10">
                  {/* Dashboard Mockup */}
                  <div className="flex items-center justify-between mb-6 border-b border-gray-100 pb-4">
                    <div>
                      <h3 className="font-bold text-lg">今日风险概览</h3>
                      <p className="text-xs text-gray-400">更新时间: 刚刚</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-1 bg-green-100 text-green-600 text-xs rounded">市场平稳</span>
                      <span className="px-2 py-1 bg-red-100 text-red-600 text-xs rounded animate-pulse">2条紧急预警</span>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-start p-3 rounded-lg bg-red-50 border border-red-100">
                      <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-500 shrink-0 mt-0.5">
                        <i className="fa fa-exclamation-triangle"></i>
                      </div>
                      <div className="ml-3">
                        <h4 className="text-sm font-bold text-gray-900">欧盟电池法案更新</h4>
                        <p className="text-xs text-gray-600 mt-1">涉及碳足迹声明要求变更，预计影响出口成本上涨15%。</p>
                        <div className="mt-2 flex items-center text-xs text-red-600 font-medium cursor-pointer hover:underline">
                          查看影响评估 <i className="fa fa-angle-right ml-1"></i>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-start p-3 rounded-lg bg-orange-50 border border-orange-100">
                      <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-500 shrink-0 mt-0.5">
                        <i className="fa fa-bolt"></i>
                      </div>
                      <div className="ml-3">
                        <h4 className="text-sm font-bold text-gray-900">竞争对手技术专利公示</h4>
                        <p className="text-xs text-gray-600 mt-1">某头部企业申请了新型固态电池专利，可能改变市场格局。</p>
                      </div>
                    </div>
                    
                     <div className="flex items-start p-3 rounded-lg hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-500 shrink-0 mt-0.5">
                        <i className="fa fa-newspaper-o"></i>
                      </div>
                      <div className="ml-3">
                        <h4 className="text-sm font-bold text-gray-900">行业季度增长报告发布</h4>
                        <p className="text-xs text-gray-600 mt-1">Q3全球新能源市场增长放缓，东南亚市场逆势上涨。</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Decorative Elements */}
                <div className="absolute -top-6 -right-6 w-24 h-24 bg-red-500/10 rounded-xl rotate-12 blur-lg"></div>
                <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-orange-500/10 rounded-full blur-xl"></div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Features Grid */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16 max-w-3xl mx-auto">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">全维度智能监测体系</h2>
              <p className="text-gray-500 text-lg">构建"监测-分析-预警-建议"闭环，让决策总是快人一步</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="group p-8 rounded-2xl bg-white border border-gray-100 hover:border-red-100 shadow-sm hover:shadow-xl hover:shadow-red-100/50 transition-all duration-300">
                <div className="w-14 h-14 rounded-xl bg-red-50 text-red-600 flex items-center justify-center text-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
                  <i className="fa fa-radar"></i>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">全网实时监测</h3>
                <p className="text-gray-500 leading-relaxed mb-4">
                  7x24小时监控全球政府官网、权威媒体、专利库及社交平台。覆盖政策法规、技术动态、市场舆情三大维度。
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center"><i className="fa fa-check text-red-500 mr-2"></i> 多语言自动翻译</li>
                  <li className="flex items-center"><i className="fa fa-check text-red-500 mr-2"></i> 情感倾向分析</li>
                </ul>
              </div>

              <div className="group p-8 rounded-2xl bg-white border border-gray-100 hover:border-red-100 shadow-sm hover:shadow-xl hover:shadow-red-100/50 transition-all duration-300">
                <div className="w-14 h-14 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center text-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
                  <i className="fa fa-flash"></i>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">智能风险评估</h3>
                <p className="text-gray-500 leading-relaxed mb-4">
                  识别到关键信息后，AI自动结合企业业务模型，推演该信息对供应链、合规性及市场份额的潜在影响。
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center"><i className="fa fa-check text-orange-500 mr-2"></i> 影响范围量化</li>
                  <li className="flex items-center"><i className="fa fa-check text-orange-500 mr-2"></i> 风险等级自动标注</li>
                </ul>
              </div>

              <div className="group p-8 rounded-2xl bg-white border border-gray-100 hover:border-red-100 shadow-sm hover:shadow-xl hover:shadow-red-100/50 transition-all duration-300">
                <div className="w-14 h-14 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
                  <i className="fa fa-paper-plane-o"></i>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">精准情报推送</h3>
                <p className="text-gray-500 leading-relaxed mb-4">
                  告别信息过载，仅推送高相关度情报。支持日报、周报及紧急事件即时弹窗，确保关键信息不遗漏。
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center"><i className="fa fa-check text-blue-500 mr-2"></i> 个性化订阅设置</li>
                  <li className="flex items-center"><i className="fa fa-check text-blue-500 mr-2"></i> 多渠道触达</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Demo Section */}
        <section className="py-20 bg-gray-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row items-center gap-16">
               <div className="w-full lg:w-1/2 order-2 lg:order-1">
                <div className="relative rounded-xl overflow-hidden shadow-2xl border-4 border-white">
                  <img src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80" alt="Data Analysis Dashboard" className="w-full" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-8">
                    <div className="text-white">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="bg-red-600 text-xs px-2 py-1 rounded font-medium">AI生成</span>
                        <span className="text-sm opacity-80">风险评估报告示例</span>
                      </div>
                      <p className="font-medium">系统自动生成针对"碳关税新规"的企业应对策略建议书</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="w-full lg:w-1/2 order-1 lg:order-2">
                <h2 className="text-3xl font-bold text-gray-900 mb-6">不仅仅是预警，<br />更是<span className="text-red-600">行动指南</span></h2>
                <p className="text-gray-600 text-lg mb-8 leading-relaxed">
                  当监测到重大风险事件时，WCU AI不仅会发出警报，还会立即检索知识库中的类似历史案例与应对策略，为您生成一份初步的行动建议方案。
                </p>
                
                <div className="space-y-6">
                  <div className="flex items-start">
                    <div className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center shadow-sm shrink-0 text-red-500">
                      <span className="font-bold text-lg">1</span>
                    </div>
                    <div className="ml-4">
                      <h4 className="text-lg font-bold text-gray-900">事件捕捉</h4>
                      <p className="text-gray-500 text-sm">监测到"某原材料出口管制"政策发布</p>
                    </div>
                  </div>
                  <div className="w-0.5 h-8 bg-gray-200 ml-5"></div>
                  <div className="flex items-start">
                     <div className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center shadow-sm shrink-0 text-orange-500">
                      <span className="font-bold text-lg">2</span>
                    </div>
                    <div className="ml-4">
                      <h4 className="text-lg font-bold text-gray-900">影响计算</h4>
                      <p className="text-gray-500 text-sm">预测未来3个月生产成本将上涨20%，供应链面临中断风险</p>
                    </div>
                  </div>
                  <div className="w-0.5 h-8 bg-gray-200 ml-5"></div>
                  <div className="flex items-start">
                     <div className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center shadow-sm shrink-0 text-green-500">
                      <span className="font-bold text-lg">3</span>
                    </div>
                    <div className="ml-4">
                      <h4 className="text-lg font-bold text-gray-900">策略生成</h4>
                      <p className="text-gray-500 text-sm">推荐3家替代供应商名单，并生成库存调整建议方案</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Recent Alerts Ticker/List */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-end mb-10">
               <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">最近预警案例</h2>
                <p className="text-gray-500">实时更新的全球商业风险动态</p>
              </div>
              <Link to="/news-insights" className="text-red-600 font-medium hover:text-red-700 flex items-center">
                查看全部动态 <i className="fa fa-arrow-right ml-2"></i>
              </Link>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  tag: '政策法规',
                  title: '欧盟AI法案正式通过，合规门槛提升',
                  desc: '对高风险AI系统的透明度与数据治理提出新要求，建议立即启动自查流程。',
                  time: '2小时前',
                  level: 'high'
                },
                {
                  tag: '市场动态',
                  title: '主要竞争对手发布Q3财报，业绩超预期',
                  desc: '其新产品线增长迅猛，正在抢占下沉市场份额，需关注其定价策略。',
                  time: '5小时前',
                  level: 'medium'
                },
                {
                  tag: '技术突破',
                  title: '新型生物基材料研发取得关键进展',
                  desc: '成本有望降低30%，可能对现有供应链造成冲击，建议关注后续量产计划。',
                  time: '1天前',
                  level: 'medium'
                }
              ].map((item, index) => (
                <div key={index} className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-all duration-300 group">
                  <div className="flex justify-between items-start mb-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      item.level === 'high' ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'
                    }`}>
                      {item.level === 'high' ? '高风险' : '中风险'}
                    </span>
                    <span className="text-xs text-gray-400">{item.time}</span>
                  </div>
                  <h3 className="font-bold text-lg text-gray-900 mb-2 group-hover:text-red-600 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-gray-500 text-sm mb-4 line-clamp-2">
                    {item.desc}
                  </p>
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-50">
                    <span className="text-xs text-gray-400">#{item.tag}</span>
                    <button className="text-sm text-gray-900 font-medium hover:text-red-600 transition-colors">
                      详情
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-[#1D2129] text-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">不仅是看见风险，更要掌控未来</h2>
            <p className="text-gray-400 text-lg mb-10 max-w-2xl mx-auto">
              立即加入WCU企业会员，开启您的专属商业情报雷达，让每一次决策都更有底气。
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="bg-red-600 text-white px-8 py-4 rounded-lg font-medium shadow-lg shadow-red-900/20 hover:bg-red-500 transition-all duration-300">
                申请试用
              </button>
              <button className="bg-transparent border border-gray-600 text-white px-8 py-4 rounded-lg font-medium hover:bg-white/10 transition-all duration-300">
                联系顾问
              </button>
            </div>
          </div>
        </section>
      </div>
   
  );
}

