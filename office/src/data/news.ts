export type NewsArticleContentBlock = {
  heading: string;
  body: string[];
};

export type NewsArticle = {
  slug: string;
  title: string;
  date: string;
  category: string;
  gradient: string;
  image: string;
  summary: string;
  author: string;
  authorTitle: string;
  readTime: string;
  tags: string[];
  location?: string;
  quote?: {
    text: string;
    author: string;
    role: string;
  };
  stats?: {
    label: string;
    value: string;
  }[];
  highlights: string[];
  content: NewsArticleContentBlock[];
};

export const newsArticles: NewsArticle[] = [
  {
    slug: 'wcu-global-summit-2025',
    title: 'WCU 全球峰会 2025',
    date: '2025年3月15日',
    category: '活动',
    gradient: 'from-blue-600 to-cyan-600',
    image:
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMGNvbmZlcmVuY2V8ZW58MXx8fHwxNzYyOTc0MjQ0fDA&ixlib=rb-4.1.0&q=80&w=1080',
    summary:
      'WCU 全球峰会 2025 将在新加坡启幕，来自 40 余个国家的 3000+ 企业学习领袖将围绕“学习引擎驱动企业增长”的主题，一同探索未来十年的组织人才战略。',
    author: '梁宇辰',
    authorTitle: '世界企业大学 首席学习官',
    readTime: '6 分钟',
    location: '新加坡滨海湾金沙会议中心',
    tags: ['全球峰会', '企业学习', '人才战略'],
    quote: {
      text: '学习不再是后台支持，而是推动业务增长的核心引擎。这届峰会的每一场对话，都是企业面向未来十年的战略彩排。',
      author: '梁宇辰',
      role: '世界企业大学 首席学习官',
    },
    stats: [
      { label: '参会国家', value: '40+' },
      { label: '主题工作坊', value: '28' },
      { label: '行业案例发布', value: '120+' },
    ],
    highlights: [
      'AI 赋能的全球知识图谱首次发布',
      '跨行业“学习即业务”最佳实践对话',
      '可持续发展与学习投资回报率专场',
    ],
    content: [
      {
        heading: '峰会亮点前瞻',
        body: [
          '今年的峰会将聚焦“学习引擎驱动企业增长”的主线，邀请来自金融、制造、科技、能源等 12 个行业的 80 位嘉宾带来实战案例。主旨演讲将从全球视角分析企业大学的战略升级路径。',
          '首次引入的“实时战略共创实验室”，将利用 WCU 自研的学习数据分析平台，帮助参会企业在 48 小时内构建个性化的组织增长蓝图。',
        ],
      },
      {
        heading: '重点议题设置',
        body: [
          '学习与业务共振：如何将学习成果与业务指标直接挂钩？来自 Fortune 500 的企业大学负责人将分享他们的仪表盘实践。',
          '技术驱动的学习体验：生成式 AI、混合现实内容、数据预测体系在企业培训场景中的落地案例。',
          '全球化人才与本地化协同：如何在分布式组织中保持统一的学习节奏与价值观传递。',
        ],
      },
      {
        heading: '可持续的影响力',
        body: [
          '峰会将设立“社会影响力学习奖”，表彰在 ESG 与社会责任维度做出突出贡献的企业学习项目。',
          '所有主会场内容将通过 WCU 全球直播平台实时同步，帮助更多合作伙伴参与讨论并持续获取资源。',
        ],
      },
    ],
  },
  {
    slug: 'ai-learning-transformation',
    title: '人工智能时代的学习变革',
    date: '2025年3月10日',
    category: '洞察',
    gradient: 'from-purple-600 to-pink-600',
    image:
      'https://images.unsplash.com/photo-1496096265110-f83ad7f96608?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpbm5vdmF0aW9uJTIwdGVjaG5vbG9neXxlbnwxfHx8fDE3NjI5NDA2MzZ8MA&ixlib=rb-4.1.0&q=80&w=1080',
    summary:
      '生成式 AI 正在重塑企业学习的全链路：从内容生产、运营管理到数据决策。本文总结了 2024 年 WCU 与 60 家头部企业共创的七大关键观察。',
    author: '王甄',
    authorTitle: 'WCU 数字学习研究院 院长',
    readTime: '8 分钟',
    tags: ['人工智能', '学习技术', '组织转型'],
    highlights: [
      '内容智能化生产让课程开发周期缩短 60%',
      '学习画像与业务指标实现实时联动',
      'AI 教练为管理者提供决策支持',
    ],
    content: [
      {
        heading: 'AI 驱动的内容生产革命',
        body: [
          '通过生成式 AI 能力，企业可将知识库文档一键转化为多模态内容，包含微课、场景化模拟及知识测验。我们观测到内容迭代速度显著提高，传统的 6 周开发周期被压缩到 2 周内完成。',
          '引入智能审核后，内容质量得到更高保障。AI 模型通过行业语料适配，实现术语审校、风险提示与合规建议的自动化输出。',
        ],
      },
      {
        heading: '学习数据的智能治理',
        body: [
          '实时学习画像成为企业人才盘点的重要依据。系统将学习行为、业务绩效、团队协作数据打通，给出可行动的技能雷达图与进阶建议。',
          '我们建议企业搭建跨部门数据治理小组，确保隐私与安全的前提下，推动数据驱动的学习运营决策。',
        ],
      },
      {
        heading: 'AI 教练的典型场景',
        body: [
          '在 WCU 与头部零售企业的共创项目中，AI 教练通过语音互动帮助一线经理进行晨会准备、销售策略复盘以及团队激励提示，平均节省 30% 的准备时间。',
          'AI 教练并非替代管理者，而是赋能其做出更及时的决策。关键在于将行业知识、企业价值观与模型能力深度融合。',
        ],
      },
    ],
  },
  {
    slug: 'enterprise-training-new-paradigm',
    title: '企业培训新范式',
    date: '2025年3月5日',
    category: '研究',
    gradient: 'from-orange-600 to-red-600',
    image:
      'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb3Jwb3JhdGUlMjB0cmFpbmluZ3xlbnwxfHx8fDE3NjI4OTkwNjR8MA&ixlib=rb-4.1.0&q=80&w=1080',
    summary:
      'WCU 联合全球 120 家企业发布《2025 企业学习能力指数》，提出跨业务、跨文化的培训新范式：以业务挑战为起点、以项目成果为检验。',
    author: '沈洛',
    authorTitle: 'WCU 全球研究中心 负责人',
    readTime: '7 分钟',
    tags: ['研究报告', '培训模式', '组织发展'],
    highlights: [
      '86% 的企业将“业务驱动型学习”列为优先级',
      '跨文化学习设计成为新常态',
      '学习成果与业务 KPI 同步监测',
    ],
    content: [
      {
        heading: '指数模型与方法论',
        body: [
          '指数基于 5 大维度 20 项指标构建，涵盖战略联动、学习设计、技术支撑、业务协同与人才生态。通过对 120 家企业大学的调研，我们构建了具有行业可比性的评价框架。',
          '研究显示，能够将学习目标与业务增长指标直接关联的企业，其培训项目 ROI 平均高出 2.4 倍。',
        ],
      },
      {
        heading: '跨文化与混合式体验',
        body: [
          '随着企业全球化布局加速，跨文化协作能力被提升至人才策略核心。报告建议采用“全球骨架 + 本地肌理”的项目设计模式，在统一的核心价值观下实现本地化创新。',
          '混合式学习继续深化：线上数据驱动的预热与复盘、线下项目制挑战赛、沉浸式体验式培训等组合，显著提升学习迁移率。',
        ],
      },
      {
        heading: '未来三年的行动建议',
        body: [
          '建立“业务场景池”，让各条线的真实痛点成为学习项目立项依据。',
          '完善学习成果追踪机制，将业务指标、行为变革与团队反馈纳入统一仪表盘。',
          '打造面向生态伙伴的开放式学习平台，形成可持续的价值共创网络。',
        ],
      },
    ],
  },
];

export const getNewsBySlug = (slug: string) =>
  newsArticles.find((article) => article.slug === slug);

