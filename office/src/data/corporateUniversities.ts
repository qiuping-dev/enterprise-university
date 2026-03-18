import googleImg from '../assets/images/goodle.jpg';
import huaweiImg from '../assets/images/huawei.png';
import guiguImg from '../assets/images/guigu.png';
import kfImg from '../assets/images/k.jpg';
import kfPngImg from '../assets/images/kf.png';
import { buildImageUrl } from '../utils/imageExtractor';
import type { CustomWebsiteConfig } from '../api/customWebsite';
import i18n from '../i18n/react';
import type { AppLocale } from '../i18n/shared-locale';
export type CorporateUniversity = {
  id: string;
  title: string;
  program: string;
  description: string;
  image: string;
  tag: string;
  url: string; // 企业大学官方网站链接，可用于"访问官网"功能
  heroCaption: string;
  overview: string;
  highlights: string[];
  metrics: { label: string; value: string }[];
  playbooks: { title: string; description: string }[];
  gallery: string[];
  // 新增字段用于卡片展示
  domain?: string; // 领域分类
  hasCertificate?: boolean; // 是否有证书
  isNew?: boolean; // 是否为新课程
  heroImage?: string; // 详情页首页图片，如果未设置则使用 image
  imageFit?: 'cover' | 'contain'; // 图片显示方式：cover 裁剪填充，contain 完整显示
  routePath?: string; // 自定义路由路径（用于自定义网站）
};

export type DomainGroup = {
  id: string;
  name: string;
  description: string;
  icon?: string;
  universities: CorporateUniversity[];
};

type CorporateUniversityLocaleOverride = Partial<
  Omit<CorporateUniversity, 'metrics' | 'playbooks'>
> & {
  metrics?: CorporateUniversity['metrics'];
  playbooks?: CorporateUniversity['playbooks'];
};

type DomainLocaleOverride = Pick<DomainGroup, 'name' | 'description'>;

function resolveCurrentLocale(): AppLocale {
  const language = (i18n.resolvedLanguage || i18n.language || 'zh-CN').toLowerCase();
  if (language.startsWith('en')) return 'en-US';
  if (language.startsWith('ms') || language.startsWith('my')) return 'ms-MY';
  return 'zh-CN';
}

const DOMAIN_TRANSLATIONS: Record<
  string,
  Partial<Record<AppLocale, DomainLocaleOverride>>
> = {
  ca: {
    'en-US': {
      name: 'C&A',
      description:
        'Build critical skills and strategy to keep your organization competitive in the digital economy.',
    },
    'ms-MY': {
      name: 'C&A',
      description:
        'Membina kemahiran utama dan strategi agar organisasi anda kekal berdaya saing dalam ekonomi digital.',
    },
  },
  retail: {
    'en-US': {
      name: 'Retail & FMCG',
      description:
        'Build critical skills and strategy to keep your organization competitive in the digital economy.',
    },
    'ms-MY': {
      name: 'Runcit & FMCG',
      description:
        'Membina kemahiran utama dan strategi agar organisasi anda kekal berdaya saing dalam ekonomi digital.',
    },
  },
  manufacturing: {
    'en-US': {
      name: 'Manufacturing & Industry',
      description:
        'Build critical skills and strategy to keep your organization competitive in the digital economy.',
    },
    'ms-MY': {
      name: 'Pembuatan & Industri',
      description:
        'Membina kemahiran utama dan strategi agar organisasi anda kekal berdaya saing dalam ekonomi digital.',
    },
  },
  technology: {
    'en-US': {
      name: 'Digital Technology',
      description:
        'Build critical skills and strategy to keep your organization competitive in the digital economy.',
    },
    'ms-MY': {
      name: 'Teknologi Digital',
      description:
        'Membina kemahiran utama dan strategi agar organisasi anda kekal berdaya saing dalam ekonomi digital.',
    },
  },
  finance: {
    'en-US': {
      name: 'Finance & Banking',
      description:
        'Build critical skills and strategy to keep your organization competitive in the digital economy.',
    },
    'ms-MY': {
      name: 'Kewangan & Perbankan',
      description:
        'Membina kemahiran utama dan strategi agar organisasi anda kekal berdaya saing dalam ekonomi digital.',
    },
  },
  healthcare: {
    'en-US': {
      name: 'Healthcare & Pharma',
      description:
        'Build critical skills and strategy to keep your organization competitive in the digital economy.',
    },
    'ms-MY': {
      name: 'Penjagaan Kesihatan & Farmaseutikal',
      description:
        'Membina kemahiran utama dan strategi agar organisasi anda kekal berdaya saing dalam ekonomi digital.',
    },
  },
  logistics: {
    'en-US': {
      name: 'Logistics & Transport',
      description:
        'Build critical skills and strategy to keep your organization competitive in the digital economy.',
    },
    'ms-MY': {
      name: 'Logistik & Pengangkutan',
      description:
        'Membina kemahiran utama dan strategi agar organisasi anda kekal berdaya saing dalam ekonomi digital.',
    },
  },
  energy: {
    'en-US': {
      name: 'Energy & Chemicals',
      description:
        'Build critical skills and strategy to keep your organization competitive in the digital economy.',
    },
    'ms-MY': {
      name: 'Tenaga & Kimia',
      description:
        'Membina kemahiran utama dan strategi agar organisasi anda kekal berdaya saing dalam ekonomi digital.',
    },
  },
  government: {
    'en-US': {
      name: 'Government & Defense',
      description:
        'Build critical skills and strategy to keep your organization competitive in the digital economy.',
    },
    'ms-MY': {
      name: 'Kerajaan & Pertahanan',
      description:
        'Membina kemahiran utama dan strategi agar organisasi anda kekal berdaya saing dalam ekonomi digital.',
    },
  },
};

const UNIVERSITY_TRANSLATIONS: Record<
  string,
  Partial<Record<AppLocale, CorporateUniversityLocaleOverride>>
> = {
  klemu: {
    'en-US': {
      title: 'Klemu Charity Coffee & Tea - Corporate University',
      program: 'Corporate University',
      description:
        'A corporate university that helps ordinary people grow from barista to global partner.',
      tag: 'Charity Training',
      heroCaption: 'One cup, one system, changing a person and a city',
      overview:
        'A systematic, standardized, and replicable growth pathway covering 38,717 townships so everyone can change their future through learning. End-to-end courses from foundation to mastery, visible career progression, blended online/offline practical training, and industry-recognized certification.',
      highlights: [
        'End-to-end progression map from barista to global partner',
        'Credit bank + industry certification with cross-brand recognition',
        'Red Book / Blue Book / White Paper as three core knowledge bases',
        '3-minute micro-courses in short-form learning rhythm',
        'Flagship teaching stores + training corners for practice-based learning',
        'Woodpecker + Eagle Eye audit system with AI + human evaluation',
        'Dandelion Program: 10% of revenue reinvested into public welfare',
      ],
      metrics: [
        { label: 'Course Completion Rate', value: '85%' },
        { label: 'Certification Pass Rate', value: '88%' },
        { label: 'Annual Paid Learners', value: '3000+' },
        { label: 'Enterprise Partnerships', value: '100+' },
      ],
      playbooks: [
        {
          title: 'L1-L2: Barista Skills',
          description:
            'Core skills including fundamentals, service etiquette, coffee preparation, and customer communication.',
        },
        {
          title: 'L3-L4: Store Manager',
          description:
            'Store management capabilities across people, product, operations, and finance.',
        },
        {
          title: 'L5-L6: Regional Management',
          description:
            'Regional operations skills including performance, auditing standards, and team leadership.',
        },
        {
          title: 'L7-L8: Regional Head & VP',
          description:
            'Executive capabilities in strategy, market expansion, global operations, and regional growth.',
        },
      ],
    },
    'ms-MY': {
      title: 'Klemu Amal Kopi & Teh - Universiti Korporat',
      program: 'Universiti Korporat',
      description:
        'Universiti korporat yang membantu orang biasa berkembang daripada barista kepada rakan kongsi global.',
      tag: 'Latihan Kebajikan',
      heroCaption: 'Secawan kopi, satu sistem, mengubah individu dan komuniti',
      overview:
        'Laluan pertumbuhan yang sistematik, standard dan boleh diulang merangkumi 38,717 pekan agar semua orang boleh mengubah masa depan melalui pembelajaran.',
      highlights: [
        'Peta kenaikan kerjaya menyeluruh daripada barista ke rakan kongsi global',
        'Bank kredit + pensijilan industri dengan pengiktirafan merentas jenama',
        'Tiga pangkalan ilmu teras: Buku Merah / Biru / Kertas Putih',
        'Mikro-kursus 3 minit dengan rentak pembelajaran gaya video pendek',
        'Kedai pengajaran utama + sudut latihan, gabungan teori dan amali',
        'Sistem audit Woodpecker + Eagle Eye dengan penilaian AI + manusia',
        'Program Dandelion: 10% hasil disalurkan semula kepada kebajikan',
      ],
      metrics: [
        { label: 'Kadar Tamat Kursus', value: '85%' },
        { label: 'Kadar Lulus Pensijilan', value: '88%' },
        { label: 'Peserta Berbayar Tahunan', value: '3000+' },
        { label: 'Jumlah Kerjasama Syarikat', value: '100+' },
      ],
      playbooks: [
        {
          title: 'L1-L2: Kemahiran Barista',
          description:
            'Kemahiran asas merangkumi operasi asas, etika perkhidmatan, penyediaan kopi dan komunikasi pelanggan.',
        },
        {
          title: 'L3-L4: Pengurus Kedai',
          description:
            'Keupayaan pengurusan kedai merentas manusia, produk, operasi dan kewangan.',
        },
        {
          title: 'L5-L6: Pengurusan Wilayah',
          description:
            'Kemahiran pengurusan wilayah termasuk prestasi, standard audit dan pembinaan pasukan.',
        },
        {
          title: 'L7-L8: Ketua Wilayah & VP',
          description:
            'Keupayaan pengurusan peringkat tinggi dalam strategi, pengembangan pasaran dan operasi global.',
        },
      ],
    },
  },
};

function localizeUniversity(
  university: CorporateUniversity,
  locale: AppLocale,
): CorporateUniversity {
  const localeOverride = UNIVERSITY_TRANSLATIONS[university.id]?.[locale];
  if (localeOverride) {
    return {
      ...university,
      ...localeOverride,
      metrics: localeOverride.metrics ?? university.metrics,
      playbooks: localeOverride.playbooks ?? university.playbooks,
      highlights: localeOverride.highlights ?? university.highlights,
    };
  }
  if (locale === 'zh-CN') {
    return university;
  }
  return buildFallbackLocalizedUniversity(university, locale);
}

function containsChineseText(value: string): boolean {
  return /[\u3400-\u9fff]/.test(value);
}

function fromIdToDisplayName(id: string): string {
  return id
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function sanitizeText(value: string, fallback: string): string {
  if (!value || containsChineseText(value)) {
    return fallback;
  }
  return value;
}

function buildFallbackLocalizedUniversity(
  university: CorporateUniversity,
  locale: AppLocale,
): CorporateUniversity {
  const displayName = fromIdToDisplayName(university.id);
  const isEnglish = locale === 'en-US';
  const titleFallback = isEnglish
    ? `${displayName} - Corporate University`
    : `${displayName} - Universiti Korporat`;
  const programFallback = isEnglish
    ? 'Professional Development Program'
    : 'Program Pembangunan Profesional';
  const descriptionFallback = isEnglish
    ? 'Build strategic capabilities and practical skills through enterprise learning programs.'
    : 'Membina keupayaan strategik dan kemahiran praktikal melalui program pembelajaran korporat.';
  const heroCaptionFallback = isEnglish
    ? 'A practical learning pathway for business growth'
    : 'Laluan pembelajaran praktikal untuk pertumbuhan perniagaan';
  const overviewFallback = isEnglish
    ? 'This program combines core knowledge modules, practical workshops, and operational playbooks to improve team capabilities and business execution.'
    : 'Program ini menggabungkan modul ilmu teras, bengkel praktikal, dan panduan operasi untuk meningkatkan keupayaan pasukan serta pelaksanaan perniagaan.';
  const defaultHighlights = isEnglish
    ? [
        'Scenario-based learning for real business applications',
        'Actionable frameworks and reusable playbooks',
        'Progress tracking and measurable outcomes',
      ]
    : [
        'Pembelajaran berasaskan senario untuk aplikasi perniagaan sebenar',
        'Rangka kerja boleh guna terus dan panduan boleh ulang guna',
        'Penjejakan kemajuan serta hasil yang boleh diukur',
      ];
  const defaultMetrics: CorporateUniversity['metrics'] = isEnglish
    ? [
        { label: 'Annual Learners', value: '1000+' },
        { label: 'Coverage', value: 'Global' },
        { label: 'Program Satisfaction', value: '90%+' },
      ]
    : [
        { label: 'Peserta Tahunan', value: '1000+' },
        { label: 'Liputan', value: 'Global' },
        { label: 'Kepuasan Program', value: '90%+' },
      ];
  const defaultPlaybooks: CorporateUniversity['playbooks'] = isEnglish
    ? [
        {
          title: 'Core Module',
          description: 'Strengthen key competencies through structured learning modules.',
        },
        {
          title: 'Practical Workshop',
          description: 'Apply concepts with scenario drills and collaborative practice.',
        },
        {
          title: 'Execution Sprint',
          description: 'Translate learning outcomes into measurable business actions.',
        },
      ]
    : [
        {
          title: 'Modul Teras',
          description: 'Perkukuh kompetensi utama melalui modul pembelajaran berstruktur.',
        },
        {
          title: 'Bengkel Praktikal',
          description: 'Aplikasikan konsep melalui simulasi senario dan latihan kolaboratif.',
        },
        {
          title: 'Pecutan Pelaksanaan',
          description: 'Terjemahkan hasil pembelajaran kepada tindakan perniagaan yang terukur.',
        },
      ];

  return {
    ...university,
    title: sanitizeText(university.title, titleFallback),
    program: sanitizeText(university.program, programFallback),
    description: sanitizeText(university.description, descriptionFallback),
    tag: sanitizeText(
      university.tag,
      isEnglish ? 'Professional Training' : 'Latihan Profesional',
    ),
    heroCaption: sanitizeText(university.heroCaption, heroCaptionFallback),
    overview: sanitizeText(university.overview, overviewFallback),
    highlights:
      university.highlights.length > 0 &&
      university.highlights.every((item) => !containsChineseText(item))
        ? university.highlights
        : defaultHighlights,
    metrics:
      university.metrics.length > 0 &&
      university.metrics.every((item) => !containsChineseText(item.label))
        ? university.metrics
        : defaultMetrics,
    playbooks:
      university.playbooks.length > 0 &&
      university.playbooks.every(
        (item) =>
          !containsChineseText(item.title) && !containsChineseText(item.description),
      )
        ? university.playbooks
        : defaultPlaybooks,
  };
}

export const corporateUniversities: CorporateUniversity[] = [
  {
    id: 'google',
    title: '谷歌 — 企业大学',
    program: 'AI 共创实验室',
    description:
      '谷歌企业大学通过 AI 研究院与产品工作坊的组合，将工程、设计与运营团队纳入同一套学习路径，反哺全球产品发布节奏。',
    image: googleImg,
    tag: '前沿研发',
    url: 'https://digitaltalent.googlecnapps.cn/home/index',
    heroCaption: '打造跨域 AI 驱动的产品迭代闭环',
    overview:
      'AI 共创实验室以 TensorFlow、Vertex AI 与 MLOps 工具链为底座，将算法研究成果与产品路线图协同管理。课程覆盖提示词设计、可信AI审核、AI 加速实验评审等模块，帮助团队在十周内完成从概念到灰度上线的闭环验证。',
    highlights: [
      '以真实产品里程碑为学习节点，沉浸式实作。',
      '科研导师与产品负责人双导师机制，保证策略落地。',
      '每期建立 3-5 个共享模型资产，供全球复用。',
    ],
    metrics: [
      { label: '跨域团队', value: '120+' },
      { label: '实验提速', value: '↑45%' },
      { label: '复用资产', value: '300+ 模块' },
    ],
    playbooks: [
      {
        title: 'AI 产品冲刺营',
        description:
          '基于设计冲刺结构，将问题拆解、原型训练与上线监控串为 96 小时快节奏冲刺。',
      },
      {
        title: '模型可信度工作坊',
        description:
          '引入公平性、可解释性与能耗监控三套评估面板，形成上线前必过清单。',
      },
      {
        title: '全球展示日',
        description:
          '对接高管与生态伙伴，现场评审体验指标与商业化路径，筛选进入下一批孵化的项目。',
      },
    ],
    gallery: [
      'https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=1400&q=80',
      googleImg,
    ],
  },
  {
    id: 'huawei',
    title: '华为 — 企业大学',
    program: '5G+Cloud 领导力',
    description:
      '华为企业大学依托 ICT 学院与全球实验网，围绕 5G、算力与云安全搭建端到端课程，帮助团队磨练交付与运营能力。',
    image: huaweiImg,
    tag: '算力网络',
    url: 'https://e.huawei.com/cn/talent/ict-academy',
    heroCaption: '面向云网融合的实战型领导力训练',
    overview:
      '课程依托鄂尔多斯、深圳、迪拜三大实验基地，覆盖 5G 私网规划、分布式云原生、可信供应链治理等 18 个模块。通过「场景化沙盘 + 工程值班室 + 客户共创营」复刻真实交付情境。',
    highlights: [
      'R&D、销售、交付 3 条学习路径共享同一客户案例库。',
      '每期输出算力与能源双碳联合方案模板。',
      '联合高校与客户 CTO 共建教研委员会。',
    ],
    metrics: [
      { label: '覆盖国家', value: '45' },
      { label: '年度学员', value: '6,800+' },
      { label: '可复用方案', value: '210 套' },
    ],
    playbooks: [
      {
        title: '5G 场景共创营',
        description:
          '学员以客户需求书开局，48 小时内完成架构、算力、商业三位一体方案并接受客户评审。',
      },
      {
        title: '云原生运维演练',
        description:
          '使用真实告警数据模拟跨地域故障，要求团队在 90 分钟内完成根因定位与变更回滚。',
      },
      {
        title: '极限交付领导力',
        description:
          '采用军团制小组，聚焦冲突调解、现场排兵布阵与跨国资源协调能力。',
      },
    ],
    gallery: [
      'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=80',
      huaweiImg,
    ],
  },
  {
    id: 'mcdonalds',
    title: '麦当劳 — 企业大学',
    program: '全球营运学院',
    description:
      '麦当劳企业大学通过沉浸式门店仿真与服务体验剧场，帮助各区域团队同步运营标准与顾客旅程。',
    image:
      'https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=800&q=80',
    tag: '零售洞察',
    url: 'https://www.mcdonalds.com/us/en-us/community/hamburger-university.html',
    heroCaption: '统一体验语言的沉浸式营运训练',
    overview:
      '学院将"数字化厨房""顾客体验剧场"与"区域经营战情室"串联，帮助学员在 6 周内完成门店效率、产品组合与顾客体验三条改造方案。通过物联网与销售点数据实时反馈，指导现场优化。',
    highlights: [
      '仿真厨房支持 22 种高峰场景测压。',
      '多国家团队共享统一 KPI 面板。',
      '顾客旅程被拆解为 17 个触点逐一优化。',
    ],
    metrics: [
      { label: '门店效率提升', value: '↑18%' },
      { label: '学员满意度', value: '4.8/5' },
      { label: '体验剧场', value: '12 个城市' },
    ],
    playbooks: [
      {
        title: '数字厨房调度赛',
        description:
          '以 5 分钟一轮的节奏调整产线配置，观察产能、工时、投诉的实时变化。',
      },
      {
        title: '顾客旅程漫画',
        description:
          '用视觉化手册呈现顾客情绪曲线，帮助各部门快速共识关键痛点。',
      },
      {
        title: '区域经营黑客松',
        description:
          '将供应链、营运、营销三类角色组队，48 小时设计新区域的产品上市节奏。',
      },
    ],
    gallery: [
      'https://images.unsplash.com/photo-1520072959219-c595dc870360?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1556912172-45b7e8f7c0c1?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    id: 'mckinsey',
    title: '麦肯锡 — 企业大学',
    program: '战略导航',
    description:
      '麦肯锡企业大学汇集咨询方法论、行业案例与领导力沙盘，支持客户高管层迭代战略与变革路径。',
    image:
      'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=800&q=80',
    tag: '管理咨询',
    url: 'https://www.mckinsey.com/capabilities/mckinsey-academy',
    heroCaption: '面向高管层的战略驱动学习引擎',
    overview:
      '学院将行业基准、价值树分析与领导力教练融合为一体化路径。首席财务官、首席运营官、首席人力资源官等角色依照"洞察-对赌-组织"三条轨迹并行，确保战略与执行同步被验证。',
    highlights: [
      '案例库覆盖 30+ 行业与 400+ 真实项目。',
      '动态价值树工具实时测算 EBITDA 影响。',
      '引入组织网络分析，量化变革阻力点。',
    ],
    metrics: [
      { label: '平均战略周期', value: '12 周' },
      { label: '高管参与度', value: '92%' },
      { label: '组织粘性提升', value: '↑27%' },
    ],
    playbooks: [
      {
        title: '价值曲线对赌',
        description:
          '基于行业未来情景，高管层在 4 小时内完成三种资本配置方案并互评。',
      },
      {
        title: '组织流沙盘',
        description:
          '用系统动力学模拟组织沟通阻力，帮助学员识别关键倡导者。',
      },
      {
        title: '数字双胞胎实验室',
        description:
          '把财务模型、客户情景和运营指标整合，实时观察战略举措的连环效应。',
      },
    ],
    gallery: [
      'https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    id: 'silicon-valley',
    title: '硅谷 — 企业大学',
    program: '创始人工作室',
    description:
      '硅谷企业大学连接独角兽创始人与顶级 VC，透过开源生态、产品增长与资本策略模块为创业者赋能。',
    image: guiguImg,
    tag: '创业加速',
    url: 'https://svbi.org/about ',
    heroCaption: '兼具资本与产品的创始人操作系统',
    overview:
      '工作室采用 6+6 结构：前 6 周聚焦产品、技术、增长，后 6 周聚焦融资、治理与国际化。每位创始人会获得资深创业者、产品顾问与资本合伙人三位教练的支持。',
    highlights: [
      'GitHub/增长快照定期复盘产品势能。',
      '资本拍卖日帮助创始人与 30+ 机构匹配。',
      '社区运营模块拆解操作系统社群、产品驱动增长机制。',
    ],
    metrics: [
      { label: '毕业估值增幅', value: '↑2.4x' },
      { label: '导师资源', value: '300+ 人' },
      { label: '开放源计划', value: '80 个' },
    ],
    playbooks: [
      {
        title: '北极星指标黑客松',
        description:
          '聚焦留存、活跃、变现三大指标，拆解北极星与子指标映射关系。',
      },
      {
        title: '全球发布周',
        description:
          '模拟三大市场（美洲、亚太、欧洲）的出海策略，完成新闻稿常见问题与定价策略。',
      },
      {
        title: '董事会冲刺室',
        description:
          '用虚拟董事会格式练习汇报，反复打磨故事线与风险应对方案。',
      },
    ],
    gallery: [
      'https://images.unsplash.com/photo-1517430816045-df4b7de11d1d?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1531497865144-0464ef8fb9a9?auto=format&fit=crop&w=1400&q=80',
      guiguImg,
    ],
  },
  {
    id: 'ibm',
    title: 'IBM — 企业大学',
    program: '混合云学院',
    description:
      'IBM 企业大学围绕混合云治理、自动化运维与 AIOps，构建可落地的企业架构实训链路。',
    image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
    tag: '云与安全',
    url: 'https://www.ibm.com/training/cloud',
    heroCaption: '零信任时代的混合云指挥系统',
    overview:
      '学院把 Red Hat OpenShift、Turbonomic、Instana 等产品打包成沙盘环境，让架构师在统一的可观测性面板下练习容量管理与合规审计，解决多云治理难题。',
    highlights: [
      '提供一键复制的混合云参考架构模版。',
      'AIOps 实验室使用真实匿名工单训练模型。',
      '与客户 CIO 共建「云三会」治理机制脚本。',
    ],
    metrics: [
      { label: '自动化脚本库', value: '1,200+' },
      { label: '平均故障恢复', value: '↓38%' },
      { label: '行业实验室', value: '9 个' },
    ],
    playbooks: [
      {
        title: '多云指挥沙盘',
        description:
          '模拟合规审计、新业务上线与突发故障三类情境，考察资源编排策略。',
      },
      {
        title: 'AIOps 蓝图诊所',
        description:
          '以真实日志与告警训练异常检测模型，并在课堂上验证准确率。',
      },
      {
        title: '零信任攻防演练',
        description:
          '结合 IAM、微分段与密钥管理，构建 DevSecOps 的全流程守护。',
      },
    ],
    gallery: [
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1497493292307-31c376b6e479?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    id: 'taobao',
    title: '淘宝 — 企业大学',
    program: '数智增长学院',
    description:
      '淘宝企业大学以数据中台与用户运营实验室为底座，帮助品牌构建人群洞察、货品策略与直播链路。',
    image:
      'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&q=80',
    tag: '电商体验',
    url: 'https://daxue.taobao.com/',
    heroCaption: '驱动 GMV 的数据资产孵化营',
    overview:
      '学院用「人群-内容-货品-场域」四维度拆解增长策略。每个品牌将自己的数据资产导入中台沙箱，得到实时洞察并同步设计直播脚本与货盘策略。',
    highlights: [
      '提供 30+ DMP 模板，快速分层触达客群。',
      '直播实验室复盘脚本、转化与履约数据。',
      '联合阿里妈妈形成投放-内容联动机制。',
    ],
    metrics: [
      { label: '平均 GMV 增幅', value: '↑35%' },
      { label: '数据资产孵化', value: '220 份' },
      { label: '直播脚本库', value: '480+' },
    ],
    playbooks: [
      {
        title: '人群资产工坊',
        description:
          '现场建模核心人群标签，并设计个性化触达链路。',
      },
      {
        title: '货盘效率评估',
        description:
          '用库存、毛利与履约数据构建货盘诊断雷达图，找出高潜组合。',
      },
      {
        title: '直播共创夜',
        description:
          '主播、策划与商家共同调整节奏、福利与场景脚本，实现实时优化。',
      },
    ],
    gallery: [
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    id: 'fuyao',
    title: '福耀 — 企业大学',
    program: '智造跃迁学院',
    description:
      '福耀科技大学把材料工程、工业互联网与精益运营贯通，打造研发-制造-交付一体化人才体系。',
    image:
      'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80',
    tag: '工业智造',
    url: 'http://fyust.edu.cn ',
    heroCaption: '材料到交付的一体化数字工厂沙盘',
    overview:
      '学院通过「材料配方工作室 + 工业互联网作战室 + 供应链指挥中心」的组合，指导团队完成新材料导入与工厂节拍优化，全链路沉浸。',
    highlights: [
      '材料实验数据实时回传 MES 与 PLM 系统。',
      '工业互联网大屏模拟设备状态与能耗。',
      '供应链沙盘支持跨洲工厂协同演练。',
    ],
    metrics: [
      { label: '新材料导入周期', value: '↓25%' },
      { label: '良率提升', value: '↑6.4pt' },
      { label: '学员工厂覆盖', value: '18 座' },
    ],
    playbooks: [
      {
        title: '材料-制造共创营',
        description:
          '研发与制造工程师共同验算配方更改对工艺窗口的影响。',
      },
      {
        title: '工业互联网诊断',
        description:
          '用数字孪生模型模拟产线阻塞，实时计算 WIP 与能耗变化。',
      },
      {
        title: '供应链指挥推演',
        description:
          '在全球发运场景下演练关务风险、库存策略与客户并行交付。',
      },
    ],
    gallery: [
      'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    id: 'apple',
    title: '苹果 — 企业大学',
    program: '体验设计实验室',
    description:
      '苹果企业大学融合设计、人因与供应链演练，沉浸式打磨软硬件一体体验语言。',
    image:
      'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80',
    tag: '设计思维',
    url: 'https://www.apple.com/leadership/',
    heroCaption: '软硬件一体化体验语言的孵化场',
    overview:
      '实验室把原型同款工艺线、用户研究剧场与供应链协同指挥室连成闭环。设计师、工程师、运营与市场以"体验基因"作为唯一评审标准，反复打磨故事线。',
    highlights: [
      '体验语言字典定义 60+ 核心原则。',
      '用户研究剧场支持多感官测试与生理数据采集。',
      '供应链沙盘同步验证 BOM、产能与可持续指标。',
    ],
    metrics: [
      { label: '跨职能 Sprint', value: '200/年' },
      { label: '体验原则复用度', value: '↑85%' },
      { label: '原型转量产周期', value: '↓30%' },
    ],
    playbooks: [
      {
        title: '体验语言共创',
        description:
          '通过故事板与材料切片同步迭代视觉、听觉与触觉反馈。',
      },
      {
        title: '多感官测试剧场',
        description:
          '邀请真实用户在沉浸空间中体验原型，采集眼动、脑波与情绪数据。',
      },
      {
        title: '供应链逆向推演',
        description:
          '从体验亮点倒推产线、良率与碳足迹要求，形成协同计划。',
      },
    ],
    gallery: [
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80',
    ],
  },
];

export function getCorporateUniversityById(id: string) {
  const locale = resolveCurrentLocale();
  const localizedUniversities = getAllCorporateUniversities();
  // 先从按语言生成的数据中查找
  const found = localizedUniversities.find((uni) => uni.id === id);
  if (found) {
    return found;
  }
  // 如果没找到，再从旧数组中查找（向后兼容）
  const fallback = corporateUniversities.find((uni) => uni.id === id);
  if (!fallback) {
    return undefined;
  }
  return localizeUniversity(fallback, locale);
}

// 按领域分组的企业大学数据
const baseDomainGroups: DomainGroup[] = [
  {
    id: 'ca',
    name: 'C&A',
    description: '培养关键技能和策略，使您和您的组织在数字经济中保持竞争力。',
    universities: [
      {
        id: 'klemu',
        title: '克来姆公益咖啡与茶 — 企业大学',
        program: '企业大学',
        description: '一个能让普通人从"咖啡师"走到"全球合伙人"的企业大学',
        image: kfImg,
        heroImage: kfPngImg,
        tag: '公益培训',
        url: '#',
        heroCaption: '一杯咖啡，一套体系，改变一个人、一座城',
        overview: '系统、标准化、可复制的成长路径，覆盖38717个乡镇，让每个人都能通过学习改变命运。从入门到精通的全链路课程体系，清晰可见的职业晋升通道，线上线下结合的实战训练平台，行业认可的专业技能认证。',
        imageFit: 'contain',
        highlights: [
          '从咖啡师到全球合伙人的全景晋升地图',
          '学分银行 + 行业认证，跨品牌认证通用',
          '红宝书/蓝宝书/白皮书三大核心知识库',
          '3分钟微课，抖音式学习节奏',
          '旗舰教学店 + 实训角，理论结合实践',
          '啄木鸟+鹰眼稽核体系，AI+人工双重评估',
          '蒲公英计划，10%收益反哺公益',
        ],
        metrics: [
          { label: '完课率', value: '85%' },
          { label: '认证通过率', value: '88%' },
          { label: '年度付费人数', value: '3000+' },
          { label: '企业合作数量', value: '100+' },
        ],
        playbooks: [
          { title: 'L1-L2：咖啡师技能课', description: '基础操作、服务礼仪、咖啡制作、客户沟通等核心技能培训，快速上手成为专业咖啡师' },
          { title: 'L3-L4：店经理课', description: '人货场财全维度门店管理知识，掌握人员管理、库存管理、营销推广、财务管理等核心能力' },
          { title: 'L5-L6：区域管理课', description: '绩效管控、稽核标准、区域运营、团队建设等区域管理核心技能，提升多门店管理能力' },
          { title: 'L7-L8：大区与VP课程', description: '战略规划、市场拓展、出海业务、区域经营等高层管理能力，迈向全球合伙人' },
        ],
        gallery: [],
        domain: 'ca',
        hasCertificate: true,
        isNew: true,
      },
      // {
      //   id: 'tac-elite',
      //   title: 'TAC ELITE 新锐菁英研修计划',
      //   program: '精英人才培养计划（C&A 旗下）',
      //   description: 'TAC ELITE 新锐菁英研修计划致力于培养高端人才，通过系统化的培训体系和实战项目，打造行业精英。',
      //   image: tPngImg,
      //   tag: '精英培养',
      //   url: '#',
      //   heroCaption: '打造行业精英，成就卓越未来',
      //   overview: 'TAC ELITE 企业大学作为 C&A 集团旗下的人才培养平台，专注于高端人才的系统化培养。通过理论与实践相结合的教学模式，结合行业前沿知识和实战项目，为学员提供全方位的成长支持。',
      //   highlights: [
      //     '系统化的精英人才培养体系，覆盖全职业生命周期。',
      //     '行业顶尖导师团队，提供一对一指导与专业咨询。',
      //     '实战项目驱动，将学习成果直接转化为业务价值。',
      //     '全球视野与本土实践相结合，培养国际化人才。',
      //     '完善的职业发展通道，助力学员实现职业跃迁。',
      //   ],
      //   metrics: [{ label: '培养学员', value: '5000+' }, { label: '职业晋升率', value: '↑78%' }, { label: '项目成功率', value: '↑92%' }],
      //   playbooks: [{ title: '精英成长路径', description: '从基础能力建设到高级战略思维，构建完整的职业发展路径图，每个阶段都有明确的学习目标和评估标准。' }],
      //   gallery: [],
      //   domain: 'ca',
      //   hasCertificate: true,
      //   isNew: true,
      // },
    ],
  },
  {
    id: 'retail',
    name: '零售快消',
    description: '培养关键技能和策略，使您和您的组织在数字经济中保持竞争力。',
    universities: [
      {
        id: 'mcdonalds',
        title: '麦当劳 — 汉堡大学',
        program: '全球营运学院',
        description: '通过沉浸式门店仿真和客户体验，培养领导零售转型的战略洞察力和技能。',
        image: 'https://k.sinaimg.cn/n/sinakd20230519s/584/w830h554/20230519/dbb5-bb81b09873a2edef43f4c5d75a3e3057.png/w700d1q75cms.jpg?by=cms_fixed_width',
        tag: '零售洞察',
        url: 'https://www.mcdonalds.com/us/en-us/community/hamburger-university.html',
        heroCaption: '统一体验语言的沉浸式营运训练',
        overview: '学院将"数字化厨房""顾客体验剧场"与"区域经营战情室"串联，帮助学员在 6 周内完成门店效率、产品组合与顾客体验三条改造方案。',
        highlights: ['仿真厨房支持 22 种高峰场景测压。', '多国家团队共享统一 KPI 面板。', '顾客旅程被拆解为 17 个触点逐一优化。'],
        metrics: [{ label: '门店效率提升', value: '↑18%' }, { label: '学员满意度', value: '4.8/5' }, { label: '体验剧场', value: '12 个城市' }],
        playbooks: [{ title: '数字厨房调度赛', description: '以 5 分钟一轮的节奏调整产线配置，观察产能、工时、投诉的实时变化。' }],
        gallery: [],
        domain: 'retail',
        hasCertificate: true,
        isNew: true,
      },
      {
        id: 'starbucks',
        title: '星巴克 — 星巴克全球学院',
        program: '咖啡学院',
        description: '建立对咖啡卓越和全球运营客户体验策略的基础理解。',
        image: 'https://tse1.mm.bing.net/th/id/OIP.qTo1IKQJpW7nGLhyaCnVAgHaE8?rs=1&pid=ImgDetMain&o=7&rm=3',
        tag: '零售洞察',
        url: 'https://www.starbucks.com/careers/working-at-starbucks/education',
        heroCaption: '咖啡文化与全球运营的融合',
        overview: '星巴克全球学院专注于咖啡知识、顾客体验和门店运营管理。',
        highlights: ['全球统一的咖啡制作标准', '顾客体验优化方法论', '门店运营效率提升'],
        metrics: [{ label: '门店覆盖', value: '30,000+' }, { label: '年度学员', value: '50,000+' }],
        playbooks: [{ title: '咖啡大师认证', description: '从基础到高级的完整咖啡知识体系' }],
        gallery: [],
        domain: 'retail',
        hasCertificate: true,
      },
      {
        id: 'disney',
        title: '迪士尼 — 迪士尼大学',
        program: '娱乐卓越',
        description: '探索数字平台的独特属性、机遇和风险，制定可扩展的策略以推动增长并获得竞争优势。',
        image: 'https://p8.itc.cn/q_70/images03/20221206/bfc0426c78554411b0531429e840f949.png',
        tag: '文旅体验',
        url: 'https://disneyuniversity.disney.com',
        heroCaption: '创造魔法体验的运营艺术',
        overview: '迪士尼大学专注于客户服务、运营管理和创意内容开发。',
        highlights: ['客户服务卓越标准', '运营流程优化', '创意内容开发'],
        metrics: [{ label: '年度培训', value: '100,000+' }, { label: '主题公园', value: '12 个' }],
        playbooks: [{ title: '魔法服务培训', description: '打造世界级的客户体验' }],
        gallery: [],
        domain: 'retail',
        hasCertificate: true,
      },
      {
        id: 'walmart',
        title: '沃尔玛 — 沃尔玛学院',
        program: '零售运营',
        description: '培养战略洞察力和技能，以道德、有效和规模化地领导零售转型。',
        image: 'https://xqimg.imedao.com/16df27c80871e043fe409228.jpg!800.jpg',
        tag: '零售洞察',
        url: 'https://corporate.walmart.com/careers/associates/walmart-academy',
        heroCaption: '零售运营与供应链管理的卓越实践',
        overview: '沃尔玛学院专注于零售运营、供应链管理和数字化转型。',
        highlights: ['供应链优化', '零售运营效率', '数字化转型'],
        metrics: [{ label: '门店数量', value: '10,000+' }, { label: '年度学员', value: '200,000+' }],
        playbooks: [{ title: '供应链优化', description: '端到端的供应链管理最佳实践' }],
        gallery: [],
        domain: 'retail',
        hasCertificate: true,
      },
      {
        id: 'marriott',
        title: '万豪酒店 — 万豪学院',
        program: '酒店服务卓越',
        description: '培养酒店管理和卓越客户服务的关键技能和策略。',
        image: 'https://th.bing.com/th/id/R.f87339824dde6056038c36c536d932e2?rik=DedqQIV9cBS0JA&pid=ImgRaw&r=0',
        tag: '文旅体验',
        url: 'https://th.bing.com/th/id/R.f87339824dde6056038c36c536d932e2?rik=DedqQIV9cBS0JA&pid=ImgRaw&r=0',
        heroCaption: '酒店管理与客户服务的卓越标准',
        overview: '万豪学院专注于酒店运营、客户服务和领导力发展。',
        highlights: ['客户服务标准', '酒店运营管理', '领导力发展'],
        metrics: [{ label: '酒店数量', value: '7,000+' }, { label: '年度培训', value: '150,000+' }],
        playbooks: [{ title: '卓越服务培训', description: '打造世界级的酒店服务体验' }],
        gallery: [],
        domain: 'retail',
        hasCertificate: true,
      },
      {
        id: 'hilton',
        title: '希尔顿酒店 — 希尔顿全球大学',
        program: '酒店领导力',
        description: '建立对酒店管理的基础理解，培养提供卓越客户体验的技能。',
        image: 'https://www.hilton.com.cn/file/images/20160829/20160829171230735XofdtLm_thum_mid.jpg',
        tag: '文旅体验',
        url: 'https://www.hilton.com/en/corporate/learning',
        heroCaption: '酒店业领导力与运营卓越',
        overview: '希尔顿全球大学专注于酒店管理、客户服务和运营优化。',
        highlights: ['酒店运营管理', '客户体验优化', '领导力培养'],
        metrics: [{ label: '酒店数量', value: '6,000+' }, { label: '年度学员', value: '120,000+' }],
        playbooks: [{ title: '运营卓越计划', description: '提升酒店运营效率和客户满意度' }],
        gallery: [],
        domain: 'retail',
        hasCertificate: true,
      },
      {
        id: '7eleven',
        title: '7-Eleven — 7-Eleven 大学',
        program: '便利零售',
        description: '制定便利零售运营和客户体验优化的策略。',
        image: 'https://pic1.zhimg.com/v2-2e7eb5cf7973252d6faa849d20ce5a88_r.jpg',
        tag: '零售洞察',
        url: 'https://www.7-eleven.com',
        heroCaption: '便利零售的运营艺术',
        overview: '7-Eleven大学专注于便利零售运营、库存管理和客户服务。',
        highlights: ['库存管理优化', '便利零售运营', '客户体验提升'],
        metrics: [{ label: '门店数量', value: '70,000+' }, { label: '年度培训', value: '80,000+' }],
        playbooks: [{ title: '库存优化', description: '高效的库存管理和补货策略' }],
        gallery: [],
        domain: 'retail',
        hasCertificate: true,
      },
      {
        id: 'cocacola',
        title: '可口可乐 — 可口可乐大学',
        program: '品牌卓越',
        description: '探索品牌管理策略，培养建立和维护全球品牌影响力的技能。',
        image: 'https://n.sinaimg.cn/sinakd20230215s/198/w1080h718/20230215/fa41-dcee10a080439ef1156313fba4611667.jpg',
        tag: '快消品牌',
        url: 'https://www.coca-cola.com',
        heroCaption: '全球品牌管理与营销卓越',
        overview: '可口可乐大学专注于品牌管理、营销策略和供应链优化。',
        highlights: ['品牌管理', '营销策略', '供应链优化'],
        metrics: [{ label: '全球市场', value: '200+' }, { label: '年度学员', value: '100,000+' }],
        playbooks: [{ title: '品牌管理', description: '打造和维护全球品牌形象' }],
        gallery: [],
        domain: 'retail',
        hasCertificate: true,
      },
      {
        id: 'yum',
        title: '百胜集团 — 百胜全球大学',
        program: '餐厅运营',
        description: '培养餐厅运营、特许经营管理和卓越客户体验的技能。',
        image: 'https://bkimg.cdn.bcebos.com/pic/b17eca8065380cd79123d26caa1dba345982b3b72ba3?x-bce-process=image/format,f_auto/resize,m_lfit,limit_1,h_960',
        tag: '餐饮运营',
        url: 'https://www.yum.com',
        heroCaption: '餐饮连锁运营与品牌管理',
        overview: '百胜全球大学专注于餐饮运营、特许经营管理和品牌发展。',
        highlights: ['餐饮运营管理', '特许经营管理', '品牌发展'],
        metrics: [{ label: '餐厅数量', value: '50,000+' }, { label: '年度培训', value: '200,000+' }],
        playbooks: [{ title: '运营卓越', description: '提升餐厅运营效率和客户满意度' }],
        gallery: [],
        domain: 'retail',
        hasCertificate: true,
      },
    ],
  },
  {
    id: 'manufacturing',
    name: '制造工业',
    description: '培养关键技能和策略，使您和您的组织在数字经济中保持竞争力。',
    universities: [
      {
        id: 'ge',
        title: '通用电气 GE — 克劳顿领导力学院',
        program: '领导力发展',
        description: '培养战略洞察力和技能，以道德、有效和规模化地领导工业转型。',
        image: 'https://www.bigorangemedia.com/wp-content/uploads/2015/07/8_11.jpg',
        tag: '工业领导力',
        url: 'https://www.ge.com',
        heroCaption: '工业领导力与数字化转型',
        overview: 'GE Crotonville专注于领导力发展、工业数字化转型和运营卓越。',
        highlights: ['领导力发展', '数字化转型', '运营卓越'],
        metrics: [{ label: '年度学员', value: '10,000+' }, { label: '覆盖国家', value: '180+' }],
        playbooks: [{ title: '领导力发展', description: '培养工业领域的卓越领导者' }],
        gallery: [],
        domain: 'manufacturing',
        hasCertificate: true,
        isNew: true,
      },
      {
        id: 'toyota',
        title: '丰田 — 丰田大学',
        program: '精益制造',
        description: '建立对精益制造的基础理解，培养将其应用于组织的技能。',
        image: 'https://www.bing.com/th/id/OIP.JgIClGNOTUI2Nh1wldMmUwHaDT?w=330&h=156&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '精益制造',
        url: 'https://www.toyota.com',
        heroCaption: '精益制造与持续改进',
        overview: '丰田大学专注于精益制造、质量管理和持续改进方法。',
        highlights: ['精益制造', '质量管理', '持续改进'],
        metrics: [{ label: '年度培训', value: '50,000+' }, { label: '工厂数量', value: '50+' }],
        playbooks: [{ title: '精益制造', description: '丰田生产系统的核心方法论' }],
        gallery: [],
        domain: 'manufacturing',
        hasCertificate: true,
      },
      {
        id: 'bmw',
        title: '宝马 — 宝马培训学院',
        program: '汽车卓越',
        description: '探索汽车制造策略，制定可扩展的方法以推动增长。',
        image: 'https://www.bing.com/th/id/OIP.q2l9NI_-Rb2PKdf_6gcP5AHaFj?w=224&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '汽车制造',
        url: 'https://www.bmw.com',
        heroCaption: '汽车制造与质量卓越',
        overview: '宝马培训学院专注于汽车制造、质量管理和技术培训。',
        highlights: ['汽车制造', '质量管理', '技术培训'],
        metrics: [{ label: '年度培训', value: '30,000+' }, { label: '培训中心', value: '15+' }],
        playbooks: [{ title: '质量卓越', description: '宝马质量管理的核心方法' }],
        gallery: [],
        domain: 'manufacturing',
        hasCertificate: true,
      },
      {
        id: 'volkswagen',
        title: '大众汽车 — 大众集团学院',
        program: '汽车创新',
        description: '培养汽车创新和制造卓越的技能。',
        image: 'https://www.bing.com/th/id/OIP.aJVLuIoOoffYnlugINl4dwHaE7?w=246&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '汽车制造',
        url: 'https://www.volkswagen.com',
        heroCaption: '汽车创新与制造卓越',
        overview: '大众集团学院专注于汽车创新、制造工艺和数字化转型。',
        highlights: ['汽车创新', '制造工艺', '数字化转型'],
        metrics: [{ label: '年度培训', value: '40,000+' }, { label: '品牌数量', value: '12+' }],
        playbooks: [{ title: '创新管理', description: '推动汽车行业创新' }],
        gallery: [],
        domain: 'manufacturing',
        hasCertificate: true,
      },
      {
        id: 'airbus',
        title: '空客 — 空客领导力大学',
        program: '航空航天卓越',
        description: '建立对航空航天制造的基础理解，培养领导力技能。',
        image: 'https://www.bing.com/th/id/OIP.x_4J3gyzE9SLqgQ2WerPTQHaE7?w=279&h=186&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '航空航天',
        url: 'https://www.airbus.com',
        heroCaption: '航空航天制造与领导力',
        overview: '空客领导力大学专注于航空航天制造、质量管理和领导力发展。',
        highlights: ['航空航天制造', '质量管理', '领导力发展'],
        metrics: [{ label: '年度培训', value: '20,000+' }, { label: '工厂数量', value: '20+' }],
        playbooks: [{ title: '领导力发展', description: '培养航空航天领域的领导者' }],
        gallery: [],
        domain: 'manufacturing',
        hasCertificate: true,
      },
      {
        id: 'johndeere',
        title: '约翰迪尔 — 约翰迪尔大学',
        program: '农业机械',
        description: '培养农业机械制造和服务卓越的技能。',
        image: 'https://www.bing.com/th/id/OIP.rez91zQ1wTGMaYhLGFwbmAHaE8?w=233&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '农业机械',
        url: 'https://www.deere.com',
        heroCaption: '农业机械制造与服务',
        overview: '约翰迪尔大学专注于农业机械制造、服务管理和技术创新。',
        highlights: ['农业机械制造', '服务管理', '技术创新'],
        metrics: [{ label: '年度培训', value: '15,000+' }, { label: '服务中心', value: '1,000+' }],
        playbooks: [{ title: '服务卓越', description: '提升农业机械服务质量' }],
        gallery: [],
        domain: 'manufacturing',
        hasCertificate: true,
      },
      {
        id: '3m',
        title: '3M — 3M 大学',
        program: '创新与制造',
        description: '探索创新策略，培养制造卓越的技能。',
        image: 'https://www.bing.com/th/id/OIP.dZ4aK0lrwc7-jIpj0r-6owHaF0?w=217&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '创新制造',
        url: 'https://www.3m.com',
        heroCaption: '创新与制造卓越',
        overview: '3M大学专注于创新管理、制造工艺和产品开发。',
        highlights: ['创新管理', '制造工艺', '产品开发'],
        metrics: [{ label: '年度培训', value: '25,000+' }, { label: '产品线', value: '60,000+' }],
        playbooks: [{ title: '创新管理', description: '3M创新方法论' }],
        gallery: [],
        domain: 'manufacturing',
        hasCertificate: true,
      },
      {
        id: 'caterpillar',
        title: '卡特彼勒 — 卡特彼勒大学',
        program: '重型机械',
        description: '培养重型机械制造和服务卓越的技能。',
        image: 'https://www.bing.com/th/id/OIP.Io6IbRsQacEJ4jKWSdoVygHaFj?w=190&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '重型机械',
        url: 'https://www.cat.com',
        heroCaption: '重型机械制造与服务',
        overview: '卡特彼勒大学专注于重型机械制造、服务管理和运营优化。',
        highlights: ['重型机械制造', '服务管理', '运营优化'],
        metrics: [{ label: '年度培训', value: '20,000+' }, { label: '服务中心', value: '1,500+' }],
        playbooks: [{ title: '运营优化', description: '提升重型机械运营效率' }],
        gallery: [],
        domain: 'manufacturing',
        hasCertificate: true,
      },
    ],
  },
  {
    id: 'technology',
    name: '数字科技',
    description: '培养关键技能和策略，使您和您的组织在数字经济中保持竞争力。',
    universities: [
      {
        id: 'apple',
        title: '苹果 — 企业大学',
        program: '体验设计实验室',
        description: '苹果企业大学融合设计、人因与供应链演练，沉浸式打磨软硬件一体体验语言。',
        image: 'https://th.bing.com/th/id/R.9db43d6516c0f6db04275e854ffd82d9?rik=ehgRPa%2fgCiGQIw&riu=http%3a%2f%2fnews.mydrivers.com%2fImg%2f20100226%2f08583274.jpg&ehk=73pBdRffEeWbbPcuYH2zRaGL9lcp6ZOztHkWolhe1ME%3d&risl=&pid=ImgRaw&r=0',
        tag: '设计思维',
        url: 'https://www.apple.com/leadership/',
        heroCaption: '软硬件一体化体验语言的孵化场',
        overview: '实验室把原型同款工艺线、用户研究剧场与供应链协同指挥室连成闭环。',
        highlights: ['体验语言字典定义 60+ 核心原则。', '用户研究剧场支持多感官测试与生理数据采集。', '供应链沙盘同步验证 BOM、产能与可持续指标。'],
        metrics: [{ label: '跨职能 Sprint', value: '200/年' }, { label: '体验原则复用度', value: '↑85%' }, { label: '原型转量产周期', value: '↓30%' }],
        playbooks: [{ title: '体验语言共创', description: '通过故事板与材料切片同步迭代视觉、听觉与触觉反馈。' }],
        gallery: [],
        domain: 'technology',
        hasCertificate: true,
        isNew: true,
      },
      {
        id: 'google',
        title: '谷歌 — 企业大学',
        program: 'AI 共创实验室',
        description: '谷歌企业大学通过 AI 研究院与产品工作坊的组合，将工程、设计与运营团队纳入同一套学习路径。',
        image: googleImg,
        tag: '前沿研发',
        url: 'https://digitaltalent.googlecnapps.cn/home/index',
        heroCaption: '打造跨域 AI 驱动的产品迭代闭环',
        overview: 'AI 共创实验室以 TensorFlow、Vertex AI 与 MLOps 工具链为底座，将算法研究成果与产品路线图协同管理。',
        highlights: ['以真实产品里程碑为学习节点，沉浸式实作。', '科研导师与产品负责人双导师机制，保证策略落地。', '每期建立 3-5 个共享模型资产，供全球复用。'],
        metrics: [{ label: '跨域团队', value: '120+' }, { label: '实验提速', value: '↑45%' }, { label: '复用资产', value: '300+ 模块' }],
        playbooks: [{ title: 'AI 产品冲刺营', description: '基于设计冲刺结构，将问题拆解、原型训练与上线监控串为 96 小时快节奏冲刺。' }],
        gallery: [],
        domain: 'technology',
        hasCertificate: true,
      },
      {
        id: 'intel',
        title: '英特尔 — 英特尔网络构建者大学',
        program: '半导体创新',
        description: '建立对半导体技术的基础理解，培养创新技能。',
        image: 'https://www.bing.com/th/id/OIP.A1muFfR45Bc_M_W_mqPYrgHaEr?w=262&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '半导体',
        url: 'https://www.intel.com',
        heroCaption: '半导体创新与技术卓越',
        overview: '英特尔网络构建者大学专注于半导体技术、创新管理和产品开发。',
        highlights: ['半导体技术', '创新管理', '产品开发'],
        metrics: [{ label: '年度培训', value: '30,000+' }, { label: '技术专利', value: '100,000+' }],
        playbooks: [{ title: '技术创新', description: '推动半导体行业创新' }],
        gallery: [],
        domain: 'technology',
        hasCertificate: true,
      },
      {
        id: 'microsoft',
        title: '微软 — 微软学习学院',
        program: '云计算与AI',
        description: '培养推动数字化转型的云计算和 AI 技术技能。',
        image: 'https://www.bing.com/th/id/OIP.NfhaiHqlEwt0NblomuailwHaE8?w=260&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '云计算',
        url: 'https://www.microsoft.com',
        heroCaption: '云计算与AI技术卓越',
        overview: '微软学习学院专注于云计算、AI技术和数字化转型。',
        highlights: ['云计算', 'AI技术', '数字化转型'],
        metrics: [{ label: '年度学员', value: '500,000+' }, { label: '课程数量', value: '1,000+' }],
        playbooks: [{ title: '云技术', description: 'Azure云平台核心技术' }],
        gallery: [],
        domain: 'technology',
        hasCertificate: true,
      },
      {
        id: 'meta',
        title: 'Meta / Facebook — Meta 大学计划',
        program: '社交技术',
        description: '探索社交技术策略，培养平台创新技能。',
        image: 'https://www.bing.com/th/id/OIP._RPyQMZiHLDj5EGXgFseQQHaD4?w=330&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '社交科技',
        url: 'https://www.meta.com',
        heroCaption: '社交技术与平台创新',
        overview: 'Meta大学专注于社交技术、平台创新和用户体验设计。',
        highlights: ['社交技术', '平台创新', '用户体验设计'],
        metrics: [{ label: '年度培训', value: '40,000+' }, { label: '用户数量', value: '3B+' }],
        playbooks: [{ title: '平台创新', description: '推动社交平台创新' }],
        gallery: [],
        domain: 'technology',
        hasCertificate: true,
      },
      {
        id: 'ibm',
        title: 'IBM — IBM 全球大学计划',
        program: '混合云学院',
        description: 'IBM 企业大学围绕混合云治理、自动化运维与 AIOps，构建可落地的企业架构实训链路。',
        image: 'https://www.bing.com/th/id/OIP.4hucSaw01d1NJ8O3K4ZgMgHaE6?w=250&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '云与安全',
        url: 'https://www.ibm.com/training/cloud',
        heroCaption: '零信任时代的混合云指挥系统',
        overview: '学院把 Red Hat OpenShift、Turbonomic、Instana 等产品打包成沙盘环境。',
        highlights: ['提供一键复制的混合云参考架构模版。', 'AIOps 实验室使用真实匿名工单训练模型。', '与客户 CIO 共建「云三会」治理机制脚本。'],
        metrics: [{ label: '自动化脚本库', value: '1,200+' }, { label: '平均故障恢复', value: '↓38%' }, { label: '行业实验室', value: '9 个' }],
        playbooks: [{ title: '多云指挥沙盘', description: '模拟合规审计、新业务上线与突发故障三类情境，考察资源编排策略。' }],
        gallery: [],
        domain: 'technology',
        hasCertificate: true,
      },
      {
        id: 'cisco',
        title: '思科 — 思科网络学院',
        program: '网络技术',
        description: '建立对网络技术的基础理解，培养网络设计技能。',
        image: 'https://www.bing.com/th/id/OIP.BTX2r_BJ9RIBmtT2mpxatgHaEK?w=280&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '网络技术',
        url: 'https://www.cisco.com',
        heroCaption: '网络技术与解决方案',
        overview: '思科网络学院专注于网络技术、安全解决方案和数字化转型。',
        highlights: ['网络技术', '安全解决方案', '数字化转型'],
        metrics: [{ label: '年度学员', value: '1,000,000+' }, { label: '覆盖国家', value: '180+' }],
        playbooks: [{ title: '网络技术', description: '思科网络技术核心课程' }],
        gallery: [],
        domain: 'technology',
        hasCertificate: true,
      },
      {
        id: 'oracle',
        title: '甲骨文 — 甲骨文大学',
        program: '数据库与云计算',
        description: '培养数据库管理和云计算技术技能。',
        image: 'https://www.bing.com/th/id/OIP.VRjHYhDJ8_lMT34KMg3RvgHaFp?w=297&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '数据库',
        url: 'https://www.oracle.com',
        heroCaption: '数据库与云计算技术',
        overview: '甲骨文大学专注于数据库管理、云计算和企业应用。',
        highlights: ['数据库管理', '云计算', '企业应用'],
        metrics: [{ label: '年度培训', value: '200,000+' }, { label: '认证数量', value: '500,000+' }],
        playbooks: [{ title: '数据库管理', description: 'Oracle数据库核心技术' }],
        gallery: [],
        domain: 'technology',
        hasCertificate: true,
      },
      {
        id: 'huawei',
        title: '华为 — 企业大学',
        program: '5G+Cloud 领导力',
        description: '华为企业大学依托 ICT 学院与全球实验网，围绕 5G、算力与云安全搭建端到端课程。',
        image: huaweiImg,
        tag: '算力网络',
        url: 'https://e.huawei.com/cn/talent/ict-academy',
        heroCaption: '面向云网融合的实战型领导力训练',
        overview: '课程依托鄂尔多斯、深圳、迪拜三大实验基地，覆盖 5G 私网规划、分布式云原生、可信供应链治理等 18 个模块。',
        highlights: ['R&D、销售、交付 3 条学习路径共享同一客户案例库。', '每期输出算力与能源双碳联合方案模板。', '联合高校与客户 CTO 共建教研委员会。'],
        metrics: [{ label: '覆盖国家', value: '45' }, { label: '年度学员', value: '6,800+' }, { label: '可复用方案', value: '210 套' }],
        playbooks: [{ title: '5G 场景共创营', description: '学员以客户需求书开局，48 小时内完成架构、算力、商业三位一体方案并接受客户评审。' }],
        gallery: [],
        domain: 'technology',
        hasCertificate: true,
      },
      {
        id: 'zte',
        title: '中兴 — 中兴大学',
        program: '通信技术',
        description: '培养通信技术和网络解决方案技能。',
        image: 'https://www.bing.com/th/id/OIP.OuTqKgIPf8dfPpBEtyU9ZgHaEY?w=273&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '通信技术',
        url: 'https://www.zte.com.cn',
        heroCaption: '通信技术与网络解决方案',
        overview: '中兴大学专注于通信技术、网络解决方案和5G创新。',
        highlights: ['通信技术', '网络解决方案', '5G创新'],
        metrics: [{ label: '年度培训', value: '15,000+' }, { label: '覆盖国家', value: '160+' }],
        playbooks: [{ title: '5G技术', description: '5G核心技术与发展趋势' }],
        gallery: [],
        domain: 'technology',
        hasCertificate: true,
      },
    ],
  },
  {
    id: 'finance',
    name: '金融银行',
    description: '培养关键技能和策略，使您和您的组织在数字经济中保持竞争力。',
    universities: [
      {
        id: 'morganstanley',
        title: '摩根士丹利 — 摩根士丹利大学',
        program: '金融服务',
        description: '培养战略洞察力和技能，以道德、有效和规模化地领导金融转型。',
        image: 'https://www.chnfund.com/upload/article/wechat/2025/01/22/c682c830f4780c45aa043abd8cda75081b18fddc.png',
        tag: '投资银行',
        url: 'https://www.morganstanley.com',
        heroCaption: '投资银行与财富管理卓越',
        overview: '摩根士丹利大学专注于投资银行、财富管理和风险管理。',
        highlights: ['投资银行', '财富管理', '风险管理'],
        metrics: [{ label: '年度培训', value: '20,000+' }, { label: '覆盖国家', value: '40+' }],
        playbooks: [{ title: '投资银行', description: '投资银行核心业务技能' }],
        gallery: [],
        domain: 'finance',
        hasCertificate: true,
        isNew: true,
      },
      {
        id: 'jpmorgan',
        title: '摩根大通 — 企业大学',
        program: '银行卓越',
        description: '建立对银行运营的基础理解，培养金融服务技能。',
        image: 'https://th.bing.com/th/id/R.2e7e494cdb7454a7cea4357e85f1a5f3?rik=gNCUPpmnBvhJzQ&riu=http%3a%2f%2fi5.hexun.com%2f2022-09-12%2f206747387.jpg&ehk=ugv5l7PuuyoinTIQQxzKBXUb1iigkp%2fRGtkbkrnPKHo%3d&risl=&pid=ImgRaw&r=0',
        tag: '商业银行',
        url: 'https://www.jpmorgan.com',
        heroCaption: '商业银行与金融服务',
        overview: '摩根大通企业大学专注于商业银行、投资银行和风险管理。',
        highlights: ['商业银行', '投资银行', '风险管理'],
        metrics: [{ label: '年度培训', value: '50,000+' }, { label: '员工数量', value: '250,000+' }],
        playbooks: [{ title: '银行运营', description: '商业银行核心业务' }],
        gallery: [],
        domain: 'finance',
        hasCertificate: true,
      },
      {
        id: 'goldmansachs',
        title: '高盛 — 高盛大学',
        program: '投资银行',
        description: '探索投资银行策略，培养金融卓越技能。',
        image: 'https://www.bing.com/th/id/OIP.3Kirs3UlFD5Vyf0nk-ie9wAAAA?w=206&h=169&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '投资银行',
        url: 'https://www.goldmansachs.com',
        heroCaption: '投资银行与交易卓越',
        overview: '高盛大学专注于投资银行、交易和风险管理。',
        highlights: ['投资银行', '交易', '风险管理'],
        metrics: [{ label: '年度培训', value: '15,000+' }, { label: '覆盖国家', value: '30+' }],
        playbooks: [{ title: '交易技能', description: '交易核心技能与方法' }],
        gallery: [],
        domain: 'finance',
        hasCertificate: true,
      },
      {
        id: 'amex',
        title: '美国运通 — 美国运通大学',
        program: '支付服务',
        description: '培养支付服务和卓越客户体验的技能。',
        image: 'https://www.bing.com/th/id/OIP.JuS1lRT7nRkQuY1bgy7SBQHaEH?w=310&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '支付服务',
        url: 'https://www.americanexpress.com',
        heroCaption: '支付服务与客户体验',
        overview: '美国运通大学专注于支付服务、客户体验和风险管理。',
        highlights: ['支付服务', '客户体验', '风险管理'],
        metrics: [{ label: '年度培训', value: '25,000+' }, { label: '持卡人', value: '100M+' }],
        playbooks: [{ title: '客户体验', description: '提升支付服务客户体验' }],
        gallery: [],
        domain: 'finance',
        hasCertificate: true,
      },
      {
        id: 'citi',
        title: '花旗集团 — 花旗学习大学',
        program: '全球银行',
        description: '建立对全球银行的基础理解，培养国际业务技能。',
        image: 'https://www.bing.com/th/id/OIP.dFpnqOul9n2ylW6xNRcASAHaE8?w=213&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '全球银行',
        url: 'https://www.citi.com',
        heroCaption: '全球银行与金融服务',
        overview: '花旗学习大学专注于全球银行、国际业务和风险管理。',
        highlights: ['全球银行', '国际业务', '风险管理'],
        metrics: [{ label: '年度培训', value: '40,000+' }, { label: '覆盖国家', value: '160+' }],
        playbooks: [{ title: '国际业务', description: '全球银行业务核心技能' }],
        gallery: [],
        domain: 'finance',
        hasCertificate: true,
      },
      {
        id: 'hsbc',
        title: '汇丰银行 — 汇丰大学',
        program: '国际银行',
        description: '培养国际银行和跨境金融服务技能。',
        image: 'https://www.bing.com/th/id/OIP.7gWupZ3VSZW8iCvR3jH4fwHaE8?w=257&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '国际银行',
        url: 'https://www.hsbc.com',
        heroCaption: '国际银行与跨境服务',
        overview: '汇丰大学专注于国际银行、跨境服务和财富管理。',
        highlights: ['国际银行', '跨境服务', '财富管理'],
        metrics: [{ label: '年度培训', value: '30,000+' }, { label: '覆盖国家', value: '64+' }],
        playbooks: [{ title: '跨境服务', description: '跨境金融服务核心技能' }],
        gallery: [],
        domain: 'finance',
        hasCertificate: true,
      },
      {
        id: 'icbc',
        title: '中国工商银行 — 工行大学',
        program: '商业银行',
        description: '培养商业银行运营和金融服务技能。',
        image: 'https://www.bing.com/th/id/OIP.VKJfj9UT7B6BYSD6OWCyfAHaFj?w=245&h=184&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '商业银行',
        url: 'https://www.icbc.com.cn',
        heroCaption: '商业银行与金融服务',
        overview: '工行大学专注于商业银行、金融科技和风险管理。',
        highlights: ['商业银行', '金融科技', '风险管理'],
        metrics: [{ label: '年度培训', value: '100,000+' }, { label: '员工数量', value: '400,000+' }],
        playbooks: [{ title: '金融科技', description: '金融科技创新与应用' }],
        gallery: [],
        domain: 'finance',
        hasCertificate: true,
      },
      {
        id: 'pingan',
        title: '平安集团 — 平安大学',
        program: '金融服务',
        description: '建立对综合金融服务的基础理解，培养创新技能。',
        image: 'https://www.bing.com/th/id/OIP.QsBd1fpk6alsK9B4fbZTzwHaFj?w=196&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '综合金融',
        url: 'https://www.pingan.com',
        heroCaption: '综合金融服务与科技创新',
        overview: '平安大学专注于综合金融、科技创新和风险管理。',
        highlights: ['综合金融', '科技创新', '风险管理'],
        metrics: [{ label: '年度培训', value: '80,000+' }, { label: '客户数量', value: '200M+' }],
        playbooks: [{ title: '科技创新', description: '金融科技创新方法论' }],
        gallery: [],
        domain: 'finance',
        hasCertificate: true,
      },
      {
        id: 'ccb',
        title: '中国建设银行 — 建行大学',
        program: '银行运营',
        description: '培养银行运营和金融服务卓越的技能。',
        image: 'https://www.bing.com/th/id/OIP.6fq4GIu7u-8oFZi-W6PomgHaFO?w=240&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '商业银行',
        url: 'https://www.ccb.com',
        heroCaption: '商业银行运营与金融服务',
        overview: '建行大学专注于商业银行运营、金融科技和客户服务。',
        highlights: ['商业银行运营', '金融科技', '客户服务'],
        metrics: [{ label: '年度培训', value: '90,000+' }, { label: '员工数量', value: '350,000+' }],
        playbooks: [{ title: '银行运营', description: '商业银行运营核心技能' }],
        gallery: [],
        domain: 'finance',
        hasCertificate: true,
      },
    ],
  },
  {
    id: 'healthcare',
    name: '医疗制药',
    description: '培养关键技能和策略，使您和您的组织在数字经济中保持竞争力。',
    universities: [
      {
        id: 'pfizer',
        title: '辉瑞 — 辉瑞学习学院',
        program: '制药创新',
        description: '培养战略洞察力和技能，以道德、有效和规模化地领导制药创新。',
        image: 'https://pub.lbkrs.com/uploads/2023/7f98ae8207f178d5b77069064f08ae3d?x-oss-process=style/lg',
        tag: '制药创新',
        url: 'https://www.pfizer.com',
        heroCaption: '制药创新与研发卓越',
        overview: '辉瑞学习学院专注于药物研发、临床试验和监管合规。',
        highlights: ['药物研发', '临床试验', '监管合规'],
        metrics: [{ label: '年度培训', value: '30,000+' }, { label: '研发投入', value: '$10B+' }],
        playbooks: [{ title: '药物研发', description: '新药研发核心流程' }],
        gallery: [],
        domain: 'healthcare',
        hasCertificate: true,
        isNew: true,
      },
      {
        id: 'jnj',
        title: '强生 — 强生大学',
        program: '医疗创新',
        description: '建立对医疗创新的基础理解，培养产品开发技能。',
        image: 'https://www.bing.com/th/id/OIP.nZMOUXYwkU3-lryxGjx0jAHaE8?w=229&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '医疗创新',
        url: 'https://www.jnj.com',
        heroCaption: '医疗创新与产品开发',
        overview: '强生大学专注于医疗创新、产品开发和质量管理。',
        highlights: ['医疗创新', '产品开发', '质量管理'],
        metrics: [{ label: '年度培训', value: '40,000+' }, { label: '产品线', value: '1,000+' }],
        playbooks: [{ title: '产品开发', description: '医疗产品开发流程' }],
        gallery: [],
        domain: 'healthcare',
        hasCertificate: true,
      },
      {
        id: 'novartis',
        title: '诺华 — 诺华学习学院',
        program: '制药卓越',
        description: '探索制药策略，培养药物开发技能。',
        image: 'https://www.bing.com/th/id/OIP.I2JPZrLiR0M--CmDfc8ETgHaEJ?w=305&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '制药卓越',
        url: 'https://www.novartis.com',
        heroCaption: '制药卓越与研发创新',
        overview: '诺华学习学院专注于药物研发、临床试验和监管事务。',
        highlights: ['药物研发', '临床试验', '监管事务'],
        metrics: [{ label: '年度培训', value: '25,000+' }, { label: '研发投入', value: '$8B+' }],
        playbooks: [{ title: '临床试验', description: '临床试验管理核心技能' }],
        gallery: [],
        domain: 'healthcare',
        hasCertificate: true,
      },
      {
        id: 'roche',
        title: '罗氏 — 罗氏制药学习大学',
        program: '制药创新',
        description: '培养制药创新和研发卓越的技能。',
        image: 'https://www.bing.com/th/id/OIP.3gysA5rc5N4wQiVy8QarNwHaEK?w=325&h=183&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '制药创新',
        url: 'https://www.roche.com',
        heroCaption: '制药创新与研发卓越',
        overview: '罗氏制药学习大学专注于药物研发、精准医疗和临床试验。',
        highlights: ['药物研发', '精准医疗', '临床试验'],
        metrics: [{ label: '年度培训', value: '20,000+' }, { label: '研发投入', value: '$12B+' }],
        playbooks: [{ title: '精准医疗', description: '精准医疗核心技术与应用' }],
        gallery: [],
        domain: 'healthcare',
        hasCertificate: true,
      },
      {
        id: 'medtronic',
        title: '美敦力 — 美敦力领导力学院',
        program: '医疗器械',
        description: '建立对医疗器械创新的基础理解，培养领导力技能。',
        image: 'https://www.bing.com/th/id/OIP.SlG4r4yOl1daSUqd8ztTWAHaER?w=231&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '医疗器械',
        url: 'https://www.medtronic.com',
        heroCaption: '医疗器械创新与领导力',
        overview: '美敦力领导力学院专注于医疗器械创新、质量管理和领导力发展。',
        highlights: ['医疗器械创新', '质量管理', '领导力发展'],
        metrics: [{ label: '年度培训', value: '15,000+' }, { label: '产品线', value: '500+' }],
        playbooks: [{ title: '医疗器械创新', description: '医疗器械创新方法论' }],
        gallery: [],
        domain: 'healthcare',
        hasCertificate: true,
      },
      {
        id: 'merck',
        title: '默克 — 默克全球学习学院',
        program: '制药研发',
        description: '培养制药研发卓越的技能。',
        image: 'https://www.bing.com/th/id/OIP.-93LsgKmDP891HDMZ-w68AHaES?w=300&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '制药研发',
        url: 'https://www.merck.com',
        heroCaption: '制药研发与创新',
        overview: '默克全球学习学院专注于药物研发、临床试验和监管合规。',
        highlights: ['药物研发', '临床试验', '监管合规'],
        metrics: [{ label: '年度培训', value: '18,000+' }, { label: '研发投入', value: '$7B+' }],
        playbooks: [{ title: '研发管理', description: '药物研发管理核心技能' }],
        gallery: [],
        domain: 'healthcare',
        hasCertificate: true,
      },
    ],
  },
  {
    id: 'logistics',
    name: '物流交通',
    description: '培养关键技能和策略，使您和您的组织在数字经济中保持竞争力。',
    universities: [
      {
        id: 'ups',
        title: 'UPS — UPS大学',
        program: '物流卓越',
        description: '培养战略洞察力和技能，以道德、有效和规模化地领导物流转型。',
        image: 'https://res.by56.com/upload/Upload/News/2022/a2aed6a9-2f28-4db3-be66-9c5ff0c09eae.jpg',
        tag: '物流卓越',
        url: 'https://www.ups.com',
        heroCaption: '物流运营与供应链管理',
        overview: 'UPS大学专注于物流运营、供应链管理和客户服务。',
        highlights: ['物流运营', '供应链管理', '客户服务'],
        metrics: [{ label: '年度培训', value: '50,000+' }, { label: '包裹数量', value: '20B+' }],
        playbooks: [{ title: '物流运营', description: '物流运营核心技能' }],
        gallery: [],
        domain: 'logistics',
        hasCertificate: true,
        isNew: true,
      },
      {
        id: 'fedex',
        title: 'FedEx — FedEx学习大学',
        program: '快递物流',
        description: '建立对快递物流的基础理解，培养运营卓越技能。',
        image: 'https://www.bing.com/th/id/OIP.WLpHdoE913OzZgHaCqtnWAHaEp?w=250&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '快递物流',
        url: 'https://www.fedex.com',
        heroCaption: '快递物流与运营卓越',
        overview: 'FedEx学习大学专注于快递物流、运营管理和客户服务。',
        highlights: ['快递物流', '运营管理', '客户服务'],
        metrics: [{ label: '年度培训', value: '45,000+' }, { label: '包裹数量', value: '15B+' }],
        playbooks: [{ title: '运营管理', description: '快递运营管理核心技能' }],
        gallery: [],
        domain: 'logistics',
        hasCertificate: true,
      },
      {
        id: 'dhl',
        title: 'DHL — DHL快递认证国际专家',
        program: '国际物流',
        description: '探索国际物流策略，培养跨境运营技能。',
        image: 'https://www.bing.com/th/id/OIP.-9e-pRxVKdmiVDTTI8HjawHaEr?w=282&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '国际物流',
        url: 'https://www.dhl.com',
        heroCaption: '国际物流与跨境服务',
        overview: 'DHL认证国际专家学院专注于国际物流、跨境服务和供应链管理。',
        highlights: ['国际物流', '跨境服务', '供应链管理'],
        metrics: [{ label: '年度培训', value: '40,000+' }, { label: '覆盖国家', value: '220+' }],
        playbooks: [{ title: '跨境服务', description: '跨境物流核心技能' }],
        gallery: [],
        domain: 'logistics',
        hasCertificate: true,
      },
      {
        id: 'boeing',
        title: '波音 — 波音学习中心',
        program: '航空航天制造',
        description: '培养航空航天制造和质量卓越的技能。',
        image: 'https://n.sinaimg.cn/finance/transform/250/w630h420/20221028/281b-9b971e88080dc43258b08e30f8f4e3fe.png',
        tag: '航空航天',
        url: 'https://www.boeing.com',
        heroCaption: '航空航天制造与质量',
        overview: '波音学习中心专注于航空航天制造、质量管理和安全标准。',
        highlights: ['航空航天制造', '质量管理', '安全标准'],
        metrics: [{ label: '年度培训', value: '35,000+' }, { label: '飞机交付', value: '400+' }],
        playbooks: [{ title: '质量管理', description: '航空航天质量管理核心技能' }],
        gallery: [],
        domain: 'logistics',
        hasCertificate: true,
      },
    ],
  },
  {
    id: 'energy',
    name: '能源化工',
    description: '培养关键技能和策略，使您和您的组织在数字经济中保持竞争力。',
    universities: [
      {
        id: 'shell',
        title: '壳牌 — 壳牌开放大学',
        program: '能源创新',
        description: '培养战略洞察力和技能，以道德、有效和规模化地领导能源转型。',
        image: 'https://youjia.cdn.bcebos.com/wenda_pics/1660892811870930a656.png@!default_youjia',
        tag: '能源创新',
        url: 'https://www.shell.com',
        heroCaption: '能源转型与可持续发展',
        overview: '壳牌开放大学专注于能源转型、可持续发展和运营卓越。',
        highlights: ['能源转型', '可持续发展', '运营卓越'],
        metrics: [{ label: '年度培训', value: '30,000+' }, { label: '覆盖国家', value: '70+' }],
        playbooks: [{ title: '能源转型', description: '能源转型核心策略' }],
        gallery: [],
        domain: 'energy',
        hasCertificate: true,
        isNew: true,
      },
      {
        id: 'exxonmobil',
        title: '埃克森美孚 — 埃克森美孚全球学习',
        program: '能源运营',
        description: '建立对能源运营的基础理解，培养卓越技能。',
        image: 'https://tse1.mm.bing.net/th/id/OIP.aHANhmxQAosm7j9Q7MNcTwHaEG?rs=1&pid=ImgDetMain&o=7&rm=3',
        tag: '能源运营',
        url: 'https://www.exxonmobil.com',
        heroCaption: '能源运营与生产卓越',
        overview: '埃克森美孚全球学习专注于能源运营、生产管理和安全标准。',
        highlights: ['能源运营', '生产管理', '安全标准'],
        metrics: [{ label: '年度培训', value: '25,000+' }, { label: '覆盖国家', value: '50+' }],
        playbooks: [{ title: '生产管理', description: '能源生产管理核心技能' }],
        gallery: [],
        domain: 'energy',
        hasCertificate: true,
      },
      {
        id: 'veolia',
        title: '威立雅 — 威立雅大学',
        program: '环境服务',
        description: '探索环境服务策略，培养可持续发展技能。',
        image: 'https://www.bing.com/th/id/OIP.rPTXcyKJ-sThNQVU6LUGSAHaEo?w=273&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '环境服务',
        url: 'https://www.veolia.com',
        heroCaption: '环境服务与可持续发展',
        overview: '威立雅大学专注于环境服务、水资源管理和可持续发展。',
        highlights: ['环境服务', '水资源管理', '可持续发展'],
        metrics: [{ label: '年度培训', value: '20,000+' }, { label: '覆盖国家', value: '40+' }],
        playbooks: [{ title: '可持续发展', description: '可持续发展核心策略' }],
        gallery: [],
        domain: 'energy',
        hasCertificate: true,
      },
      {
        id: 'abb',
        title: 'ABB — ABB大学',
        program: '工业自动化',
        description: '培养工业自动化和能效管理技能。',
        image: 'https://www.bing.com/th/id/OIP.S2xo6cWZRS_MqcL79uRmDwHaD3?w=297&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '工业自动化',
        url: 'https://www.abb.com',
        heroCaption: '工业自动化与能效',
        overview: 'ABB大学专注于工业自动化、能效管理和数字化转型。',
        highlights: ['工业自动化', '能效管理', '数字化转型'],
        metrics: [{ label: '年度培训', value: '15,000+' }, { label: '覆盖国家', value: '100+' }],
        playbooks: [{ title: '工业自动化', description: '工业自动化核心技能' }],
        gallery: [],
        domain: 'energy',
        hasCertificate: true,
      },
      {
        id: 'petrochina',
        title: '中国石油 — 中国石油大学',
        program: '能源运营',
        description: '建立对能源运营的基础理解，培养卓越技能。',
        image: 'https://www.bing.com/th/id/OIP.DJzmgr5WIPzHjhJxMDjToAHaF6?w=219&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '能源运营',
        url: 'https://www.petrochina.com.cn',
        heroCaption: '能源运营与生产管理',
        overview: '中石油大学专注于能源运营、生产管理和安全标准。',
        highlights: ['能源运营', '生产管理', '安全标准'],
        metrics: [{ label: '年度培训', value: '100,000+' }, { label: '员工数量', value: '500,000+' }],
        playbooks: [{ title: '生产管理', description: '能源生产管理核心技能' }],
        gallery: [],
        domain: 'energy',
        hasCertificate: true,
      },
      {
        id: 'stategrid',
        title: '国家电网 — 国家电网大学',
        program: '电网运营',
        description: '培养电网运营和能源管理技能。',
        image: 'https://www.bing.com/th/id/OIP.mxCrU4BAMoDkCAX-LXU_XQHaEK?w=311&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '电网运营',
        url: 'https://www.sgcc.com.cn',
        heroCaption: '电网运营与能源管理',
        overview: '国家电网大学专注于电网运营、能源管理和智能电网。',
        highlights: ['电网运营', '能源管理', '智能电网'],
        metrics: [{ label: '年度培训', value: '150,000+' }, { label: '员工数量', value: '900,000+' }],
        playbooks: [{ title: '智能电网', description: '智能电网核心技术' }],
        gallery: [],
        domain: 'energy',
        hasCertificate: true,
      },
      {
        id: 'csg',
        title: '南方电网 — 南方电网大学',
        program: '电网管理',
        description: '培养电网管理和能效优化技能。',
        image: 'https://www.bing.com/th/id/OIP.oTOJA5iBlINHduvaVx6yUAHaEK?w=305&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '电网管理',
        url: 'https://www.csg.cn',
        heroCaption: '电网管理与能效优化',
        overview: '南网大学专注于电网管理、能效优化和数字化转型。',
        highlights: ['电网管理', '能效优化', '数字化转型'],
        metrics: [{ label: '年度培训', value: '80,000+' }, { label: '员工数量', value: '300,000+' }],
        playbooks: [{ title: '能效优化', description: '电网能效优化核心技能' }],
        gallery: [],
        domain: 'energy',
        hasCertificate: true,
      },
    ],
  },
  {
    id: 'government',
    name: '政府国防',
    description: '培养关键技能和策略，使您和您的组织在数字经济中保持竞争力。',
    universities: [
      {
        id: 'dau',
        title: '美国国防部 — 国防采购大学',
        program: '国防采购',
        description: '培养战略洞察力和技能，以道德、有效和规模化地领导国防采购。',
        image: 'https://th.bing.com/th/id/R.5091521899a74e267c2fbfc0474a6223?rik=dAGRmRA4vVf3Gw&riu=http%3a%2f%2fn.sinaimg.cn%2fsinakd10101%2f141%2fw630h311%2f20210115%2f91d2-khstaxs1424019.png&ehk=A%2bvpWzSjPLbr1ph1CyCug5wuBRwKAJRKHoNYhnxOztU%3d&risl=&pid=ImgRaw&r=0',
        tag: '国防采购',
        url: 'https://www.dau.edu',
        heroCaption: '国防采购与项目管理',
        overview: '国防采购大学专注于国防采购、项目管理和合同管理。',
        highlights: ['国防采购', '项目管理', '合同管理'],
        metrics: [{ label: '年度培训', value: '200,000+' }, { label: '课程数量', value: '500+' }],
        playbooks: [{ title: '采购管理', description: '国防采购核心流程' }],
        gallery: [],
        domain: 'government',
        hasCertificate: true,
        isNew: true,
      },
      {
        id: 'nasa',
        title: 'NASA — NASA学院与领导力大学',
        program: '航天技术',
        description: '建立对航天技术的基础理解，培养领导力技能。',
        image: 'https://tse1.mm.bing.net/th/id/OIP.Yt99KvhzCJNdk5rBoiZm8gHaEo?rs=1&pid=ImgDetMain&o=7&rm=3',
        tag: '航天技术',
        url: 'https://www.nasa.gov',
        heroCaption: '航天技术与领导力',
        overview: 'NASA学院专注于航天技术、项目管理和领导力发展。',
        highlights: ['航天技术', '项目管理', '领导力发展'],
        metrics: [{ label: '年度培训', value: '10,000+' }, { label: '任务数量', value: '100+' }],
        playbooks: [{ title: '航天技术', description: '航天技术核心技能' }],
        gallery: [],
        domain: 'government',
        hasCertificate: true,
      },
      {
        id: 'singapore',
        title: '新加坡政府 — 公务员学院',
        program: '公共管理',
        description: '探索公共管理策略，培养治理卓越技能。',
        image: 'https://www.bing.com/th/id/OIP.sDkekjmOmnUefhsVmTxd-gHaD3?w=314&h=180&c=7&r=0&o=7&pid=1.7&rm=3',
        tag: '公共管理',
        url: 'https://www.csc.gov.sg',
        heroCaption: '公共管理与治理',
        overview: '新加坡公务员学院专注于公共管理、政策制定和治理创新。',
        highlights: ['公共管理', '政策制定', '治理创新'],
        metrics: [{ label: '年度培训', value: '15,000+' }, { label: '课程数量', value: '200+' }],
        playbooks: [{ title: '公共管理', description: '公共管理核心技能' }],
        gallery: [],
        domain: 'government',
        hasCertificate: true,
      },
      {
        id: 'china-admin',
        title: '中国政府培训体系 — 国家行政学院',
        program: '公共管理',
        description: '培养公共管理和治理卓越技能。',
        image: 'https://p2.img.cctvpic.com/photoworkspace/contentimg/2021/03/12/2021031221041414790.jpg',
        tag: '公共管理',
        url: 'https://www.nsa.gov.cn',
        heroCaption: '公共管理与治理创新',
        overview: '国家行政学院专注于公共管理、政策研究和治理创新。',
        highlights: ['公共管理', '政策研究', '治理创新'],
        metrics: [{ label: '年度培训', value: '50,000+' }, { label: '课程数量', value: '300+' }],
        playbooks: [{ title: '治理创新', description: '公共治理创新方法论' }],
        gallery: [],
        domain: 'government',
        hasCertificate: true,
      },
    ],
  },
];

// 更新主数组，包含所有企业大学
export function getDomainGroups(): DomainGroup[] {
  const locale = resolveCurrentLocale();
  return baseDomainGroups.map((group) => {
    const groupOverride = DOMAIN_TRANSLATIONS[group.id]?.[locale];
    return {
      ...group,
      name: groupOverride?.name ?? group.name,
      description: groupOverride?.description ?? group.description,
      universities: group.universities.map((university) =>
        localizeUniversity(university, locale),
      ),
    };
  });
}

export const domainGroups: DomainGroup[] = getDomainGroups();

export function getAllCorporateUniversities(): CorporateUniversity[] {
  return getDomainGroups().flatMap((group) => group.universities);
}

export const allCorporateUniversities: CorporateUniversity[] = getAllCorporateUniversities();

/**
 * 将 CustomWebsiteConfig 转换为 CorporateUniversity 格式
 * 使用 coverImage 字段作为封面图片（不是从 JSON 配置中提取）
 */
export function convertCustomWebsiteToCorporateUniversity(config: CustomWebsiteConfig): CorporateUniversity {
  // 构建封面图片 URL，使用 ImagePreviewModal 相同的方式
  const previewBaseUrl = 'https://doc.corporate-advisory.cn/';
  let coverImageUrl = '';
  
  if (config.coverImage) {
    // 如果 coverImage 已经是完整 URL，直接使用
    if (config.coverImage.startsWith('http://') || config.coverImage.startsWith('https://')) {
      coverImageUrl = config.coverImage;
    } else {
      // 否则使用 buildImageUrl 构建完整 URL（与 ImagePreviewModal 逻辑一致）
      coverImageUrl = buildImageUrl(config.coverImage, previewBaseUrl);
    }
  }

  return {
    id: `custom-website-${config.id}`, // 使用唯一ID
    title: config.pageName || `网站 ${config.id}`,
    program: '自定义网站',
    description: config.description || '企业专属网站解决方案',
    image: coverImageUrl, // 使用 coverImage 字段
    tag: '自定义网站',
    url: '#',
    heroCaption: config.pageName || `网站 ${config.id}`,
    overview: config.description || '',
    highlights: [],
    metrics: [],
    playbooks: [],
    gallery: [],
    domain: 'ca', // 归类到 C&A 领域
    imageFit: 'cover' as const, // 使用 cover 以保持宽高比并填充容器，避免图片变形
    routePath: config.routePath, // 保存接口返回的路由路径
  };
}


