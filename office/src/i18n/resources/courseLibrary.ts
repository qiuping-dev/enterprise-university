import type { LocaleResourceMap } from "./types";

export const courseLibraryResources: LocaleResourceMap = {
  "zh-CN": {
    pages: {
      courseLibrary: {
        hero: {
          title: "塑造未来领导力",
          highlight: "未来领导力",
          subtitle:
            "汇聚全球顶尖智慧，打造实战型高端课程，赋能个人与组织突破成长边界",
          primaryButton: "探索课程分类",
          secondaryButton: "精选推荐课程",
          imageAlt: "全球精英学习场景",
        },
        heroStats: [
          { value: "80+", label: "精品课程" },
          { value: "200+", label: "行业专家" },
          { value: "15k+", label: "精英学员" },
          { value: "50+", label: "合作企业" },
        ],
        categoriesSection: {
          title: "课程分类导航",
          subtitle:
            "聚焦8大核心领域，精准匹配现代企业发展需求，提供系统化能力提升方案",
        },
        categories: [
          {
            id: "leadership",
            title: "领导力与战略管理",
            desc: "培养具有全球视野、伦理意识和创新思维的复合型领导者",
            img: "https://picsum.photos/id/1071/800/600",
          },
          {
            id: "digital",
            title: "创新与数字化转型",
            desc: "掌握AI、大数据等前沿技术，驱动企业数字化转型与业务创新",
            img: "https://picsum.photos/id/1/800/600",
          },
          {
            id: "sustainability",
            title: "可持续发展与绿色转型",
            desc: "构建ESG体系，实现企业可持续发展与商业价值双赢",
            img: "https://picsum.photos/id/15/800/600",
          },
          {
            id: "global",
            title: "全球商业与经济情报",
            desc: "解析全球经济趋势，把握国际市场机遇，规避商业风险",
            img: "https://picsum.photos/id/28/800/600",
          },
          {
            id: "culture",
            title: "组织文化与人力资本",
            desc: "打造高绩效组织文化，优化人才管理体系，激发组织活力",
            img: "https://picsum.photos/id/1068/800/600",
          },
          {
            id: "entrepreneurship",
            title: "创业与创意经济",
            desc: "将创意转化为商业价值，构建可持续的创业生态系统",
            img: "https://picsum.photos/id/48/800/600",
          },
          {
            id: "education",
            title: "教育、AI与未来学习",
            desc: "探索AI赋能教育的新模式，构建未来学习生态系统",
            img: "https://picsum.photos/id/96/800/600",
          },
          {
            id: "social",
            title: "社会创新与公共价值",
            desc: "通过商业创新解决社会问题，创造可持续的公共价值",
            img: "https://picsum.photos/id/1059/800/600",
          },
        ],
        youthProgram: {
          badge: "创业与创意经济",
          title: "青年创业AI辅导班",
          description:
            'WCU 开办以"知识服务 + 资源撮合 + 商业生态"的青年创业 AI 辅导班，协助创业者解决真实痛点。通过系统性赋能，将青年个体创业行为转化为推动社会公平、产业升级和经济活力的集体动能。',
          headline: "知识服务 + 资源撮合 + 商业生态",
          items: [
            {
              label: "知识服务",
              value: "系统化创业知识体系，AI智能推荐学习路径",
            },
            {
              label: "资源撮合",
              value: "AI智能匹配投资机构、导师、合作伙伴",
            },
            {
              label: "商业生态",
              value: "从创意孵化到企业成长的闭环支持体系",
            },
          ],
          cycleTitle:
            "正向循环：培养创业者 → 创办企业 → 创造就业与创新 → 反哺社会与经济",
          cycleSubtitle: "形成社会创新的催化剂与经济增长的引擎",
          imageAlt: "青年创业AI辅导班",
        },
        featured: {
          title: "精选实战课程",
          subtitle:
            "由全球顶尖学者与行业专家联合打造，理论与实践深度融合，助您快速提升核心竞争力",
          filterOptions: [
            { value: "all", label: "全部课程" },
            { value: "leadership", label: "领导力" },
            { value: "digital", label: "数字化" },
            { value: "sustainability", label: "可持续发展" },
            { value: "global", label: "全球商业" },
          ],
          refreshButton: "换一批课程",
          loadingText: "正在加载课程...",
          studentUnit: "学员",
          achievementsTitle: "核心成果：",
          previewLink: "预览大纲",
          enrollButton: "立即报名",
          emptyTitle: "没有找到相关课程",
          emptyDescription: "请尝试其他筛选条件或查看全部课程",
          emptyAction: "查看全部课程",
          viewAll: "查看全部课程",
          browseCategoryLink: "浏览课程",
          instructorAvatarAlt: "导师头像",
        },
        courseBatches: {
          batch1: [
            {
              id: 1,
              title: "全球跨文化领导力实战营",
              categoryLabel: "领导力与战略管理",
              categorySlug: "leadership",
              duration: "12周 · 线上+直播",
              image: "https://picsum.photos/id/3/800/600",
              description:
                "针对跨国团队管理痛点，通过真实案例演练与跨文化沟通模拟，培养全球化领导能力",
              tags: ["实战项目", "行业导师", "全球认证"],
              highlights: [
                "掌握跨文化团队激励与冲突解决方法",
                "制定全球化业务扩张的领导力策略",
                "获得WCU跨文化领导力认证证书",
              ],
              instructor: "珍妮弗·李",
              instructorTitle: "前微软全球副总裁",
              rating: 4.9,
              students: 1250,
            },
            {
              id: 2,
              title: "AI驱动的企业数字化转型路径",
              categoryLabel: "创新与数字化转型",
              categorySlug: "digital",
              duration: "16周 · 混合式",
              image: "https://picsum.photos/id/160/800/600",
              description:
                "结合AI技术应用与业务场景落地，帮助企业突破转型阻力，构建数字化核心竞争力",
              tags: ["AI工具实操", "案例拆解", "企业定制"],
              highlights: [
                "设计企业AI数字化转型 roadmap",
                "解决数字化落地中的组织阻力问题",
                "获得WCU数字化转型专家认证",
              ],
              instructor: "迈克尔·陈",
              instructorTitle: "AI领域权威专家",
              rating: 4.8,
              students: 980,
            },
            {
              id: 3,
              title: "ESG战略与绿色企业构建",
              categoryLabel: "可持续发展与绿色转型",
              categorySlug: "sustainability",
              duration: "8周 · 线上",
              image: "https://picsum.photos/id/251/800/600",
              description:
                "系统讲解ESG框架与循环经济模型，帮助企业制定可持续发展战略，实现商业价值与社会价值统一",
              tags: ["政策解读", "ESG报告", "绿色创新"],
              highlights: [
                "构建企业ESG管理体系与评估模型",
                "制定绿色产品/服务创新策略",
                "获得WCU ESG专业认证证书",
              ],
              instructor: "安娜·威尔逊",
              instructorTitle: "联合国可持续发展顾问",
              rating: 4.9,
              students: 860,
            },
          ],
          batch2: [
            {
              id: 4,
              title: "全球市场进入策略与风险管控",
              categoryLabel: "全球商业与经济情报",
              categorySlug: "global",
              duration: "10周 · 线上+线下工作坊",
              image: "https://picsum.photos/id/28/800/600",
              description:
                "深度解析全球主要市场特征，教授科学的市场进入策略与风险管控方法，助力企业全球化布局",
              tags: ["市场分析", "风险管控", "实战模拟"],
              highlights: [
                "掌握全球主要市场进入模式与选择标准",
                "建立国际化风险评估与管控体系",
                "制定企业专属的全球市场扩张计划",
              ],
              instructor: "罗伯特·金",
              instructorTitle: "全球战略咨询专家",
              rating: 4.7,
              students: 750,
            },
            {
              id: 5,
              title: "高绩效组织文化建设与人才发展",
              categoryLabel: "组织文化与人力资本",
              categorySlug: "leadership",
              duration: "14周 · 混合式",
              image: "https://picsum.photos/id/1068/800/600",
              description:
                "打造具有凝聚力和创新力的组织文化，建立科学的人才发展体系，激发组织与个体潜能",
              tags: ["文化诊断", "人才梯队", "激励机制"],
              highlights: [
                "诊断组织文化现状并制定优化方案",
                "构建可持续的人才培养与发展体系",
                "设计有效的员工激励与保留机制",
              ],
              instructor: "萨拉·约翰逊",
              instructorTitle: "组织发展权威专家",
              rating: 4.8,
              students: 890,
            },
            {
              id: 6,
              title: "科技创业与风险投资实战",
              categoryLabel: "创业与创意经济",
              categorySlug: "digital",
              duration: "12周 · 线上+项目实战",
              image: "https://picsum.photos/id/48/800/600",
              description:
                "从创意产生到公司运营，从融资技巧到上市规划，全方位解析科技创业的成功要素",
              tags: ["商业计划书", "融资技巧", "创业导师"],
              highlights: [
                "完成可落地的商业计划书与融资方案",
                "掌握创业公司运营与管理核心技能",
                "对接顶级投资机构与创业资源",
              ],
              instructor: "大卫·张",
              instructorTitle: "连续创业者、知名投资人",
              rating: 4.9,
              students: 630,
            },
          ],
          batch3: [
            {
              id: 7,
              title: "AI赋能教育创新与未来学习设计",
              categoryLabel: "教育、AI与未来学习",
              categorySlug: "digital",
              duration: "9周 · 线上",
              image: "https://picsum.photos/id/96/800/600",
              description:
                "探索AI技术在教育领域的创新应用，学习未来学习生态设计方法，引领教育数字化转型",
              tags: ["AI教育", "教学设计", "未来学习"],
              highlights: [
                "掌握AI教育产品设计与应用方法",
                "设计个性化、智能化学习解决方案",
                "获得WCU未来教育创新认证",
              ],
              instructor: "李明哲",
              instructorTitle: "教育技术创新专家",
              rating: 4.7,
              students: 580,
            },
            {
              id: 8,
              title: "社会创新与影响力投资",
              categoryLabel: "社会创新与公共价值",
              categorySlug: "sustainability",
              duration: "11周 · 混合式",
              image: "https://picsum.photos/id/1059/800/600",
              description:
                "学习用商业手段解决社会问题，掌握影响力投资的核心方法，创造可持续的社会价值",
              tags: ["社会企业", "影响力投资", "跨界合作"],
              highlights: [
                "设计兼具社会价值与商业可行性的项目",
                "掌握影响力投资评估与管理方法",
                "建立社会创新资源网络",
              ],
              instructor: "艾米丽·罗德里格斯",
              instructorTitle: "社会创新领域权威",
              rating: 4.8,
              students: 450,
            },
            {
              id: 9,
              title: "企业战略风险管理与危机应对",
              categoryLabel: "领导力与战略管理",
              categorySlug: "leadership",
              duration: "10周 · 线上+案例研讨",
              image: "https://picsum.photos/id/1071/800/600",
              description:
                "系统学习企业战略风险识别、评估与管控方法，提升危机应对能力，保障企业持续发展",
              tags: ["风险管控", "危机公关", "战略韧性"],
              highlights: [
                "建立全面的企业风险评估与管控体系",
                "掌握危机应对与公关处理实战技巧",
                "提升企业战略韧性与抗风险能力",
              ],
              instructor: "克里斯托弗·布朗",
              instructorTitle: "风险管理权威专家",
              rating: 4.9,
              students: 720,
            },
          ],
        },
        learningOutcome: {
          title: "学习成果数据",
          subtitle: "WCU课程帮助学员与企业实现显著成长，用数据见证实力",
          radarTitle: "学员能力提升幅度",
          radarLegend: {
            before: "学习前",
            after: "学习后",
          },
          barTitle: "企业应用效果统计",
          barTooltip: "提升幅度",
          skillsData: [
            { subject: "领导力", before: 65, after: 88, fullMark: 100 },
            { subject: "创新思维", before: 60, after: 92, fullMark: 100 },
            { subject: "数字化能力", before: 55, after: 95, fullMark: 100 },
            { subject: "战略规划", before: 70, after: 90, fullMark: 100 },
            { subject: "沟通协作", before: 75, after: 93, fullMark: 100 },
            { subject: "问题解决", before: 68, after: 94, fullMark: 100 },
          ],
          impactData: [
            { name: "运营效率", value: 32 },
            { name: "创新能力", value: 45 },
            { name: "市场竞争力", value: 38 },
            { name: "员工满意度", value: 29 },
            { name: "客户满意度", value: 35 },
            { name: "盈利能力", value: 27 },
          ],
          stats: [
            { value: "92%", label: "学员表示课程内容超出预期" },
            { value: "87%", label: "学员在3个月内应用所学技能" },
            { value: "76%", label: "学员获得晋升或薪资提升" },
            { value: "95%", label: "合作企业持续采购WCU课程" },
          ],
        },
        testimonialsSection: {
          title: "学员见证",
          subtitle: "来自全球各地的精英学员分享他们的学习体验与成长收获",
          avatarAlt: "学员头像",
        },
        testimonials: [
          {
            quote:
              "WCU的全球跨文化领导力课程彻底改变了我管理国际团队的方式，所学的实战工具让我成功解决了多个跨国协作难题。",
            name: "马克·安德森",
            role: "某科技公司全球运营总监",
            avatar: "https://picsum.photos/id/64/100/100",
          },
          {
            quote:
              "ESG战略课程为我们企业提供了系统化的可持续发展解决方案，不仅提升了品牌形象，还带来了实实在在的商业价值。",
            name: "陈美玲",
            role: "某制造业集团可持续发展总监",
            avatar: "https://picsum.photos/id/65/100/100",
          },
          {
            quote:
              "数字化转型课程让我掌握了AI驱动业务创新的核心方法，帮助公司在激烈的市场竞争中脱颖而出，实现了30%的业绩增长。",
            name: "罗伯特·金",
            role: "某金融科技公司CTO",
            avatar: "https://picsum.photos/id/91/100/100",
          },
        ],
        cta: {
          title: "开启您的高端学习之旅",
          description:
            "订阅我们的课程资讯，获取最新课程动态、行业洞察与专属优惠，与全球精英共同成长",
          namePlaceholder: "您的姓名",
          emailPlaceholder: "您的邮箱",
          interestPlaceholder: "感兴趣的课程领域",
          interestOptions: [
            { value: "leadership", label: "领导力与战略管理" },
            { value: "digital", label: "创新与数字化转型" },
            { value: "sustainability", label: "可持续发展与绿色转型" },
            { value: "global", label: "全球商业与经济情报" },
          ],
          submitButton: "立即订阅",
          imageAlt: "高端学习体验",
        },
      },
    },
  },
  "en-US": {
    pages: {
      courseLibrary: {
        hero: {
          title: "Shape Future Leadership",
          highlight: "Future Leadership",
          subtitle:
            "Bringing together world-class expertise and practice-driven executive programs to help individuals and organizations break through their growth boundaries.",
          primaryButton: "Explore Categories",
          secondaryButton: "Featured Courses",
          imageAlt: "Global elite learning scene",
        },
        heroStats: [
          { value: "80+", label: "Premium Courses" },
          { value: "200+", label: "Industry Experts" },
          { value: "15k+", label: "Elite Learners" },
          { value: "50+", label: "Partner Enterprises" },
        ],
        categoriesSection: {
          title: "Course Category Navigator",
          subtitle:
            "Explore eight core domains aligned with modern enterprise needs and structured capability building.",
        },
        categories: [
          {
            id: "leadership",
            title: "Leadership and Strategic Management",
            desc:
              "Cultivate versatile leaders with global vision, ethical awareness, and innovative thinking.",
            img: "https://picsum.photos/id/1071/800/600",
          },
          {
            id: "digital",
            title: "Innovation and Digital Transformation",
            desc:
              "Master AI, big data, and frontier technologies to drive enterprise transformation and business innovation.",
            img: "https://picsum.photos/id/1/800/600",
          },
          {
            id: "sustainability",
            title: "Sustainability and Green Transition",
            desc:
              "Build ESG systems that create both sustainable growth and business value.",
            img: "https://picsum.photos/id/15/800/600",
          },
          {
            id: "global",
            title: "Global Business and Economic Intelligence",
            desc:
              "Decode global economic trends, capture international opportunities, and reduce commercial risk.",
            img: "https://picsum.photos/id/28/800/600",
          },
          {
            id: "culture",
            title: "Organizational Culture and Human Capital",
            desc:
              "Build high-performance cultures, optimize talent systems, and unlock organizational vitality.",
            img: "https://picsum.photos/id/1068/800/600",
          },
          {
            id: "entrepreneurship",
            title: "Entrepreneurship and the Creative Economy",
            desc:
              "Turn creativity into business value and build a sustainable entrepreneurial ecosystem.",
            img: "https://picsum.photos/id/48/800/600",
          },
          {
            id: "education",
            title: "Education, AI, and Future Learning",
            desc:
              "Explore AI-enabled education models and design the next-generation learning ecosystem.",
            img: "https://picsum.photos/id/96/800/600",
          },
          {
            id: "social",
            title: "Social Innovation and Public Value",
            desc:
              "Use business innovation to solve social challenges and create sustainable public value.",
            img: "https://picsum.photos/id/1059/800/600",
          },
        ],
        youthProgram: {
          badge: "Entrepreneurship and Creative Economy",
          title: "Youth Entrepreneurship AI Bootcamp",
          description:
            'WCU launches a youth entrepreneurship AI bootcamp built on "knowledge services + resource matching + business ecosystem" to help founders solve real challenges. Through systematic empowerment, individual entrepreneurial action is transformed into collective momentum for social equity, industrial upgrading, and economic vitality.',
          headline: "Knowledge Services + Resource Matching + Business Ecosystem",
          items: [
            {
              label: "Knowledge Services",
              value:
                "A structured entrepreneurship knowledge system with AI-powered learning path recommendations.",
            },
            {
              label: "Resource Matching",
              value:
                "AI-based matching of investors, mentors, and strategic partners.",
            },
            {
              label: "Business Ecosystem",
              value:
                "Closed-loop support from idea incubation to company growth.",
            },
          ],
          cycleTitle:
            "Positive cycle: nurture founders -> build companies -> create jobs and innovation -> give back to society and the economy",
          cycleSubtitle:
            "Becoming a catalyst for social innovation and an engine for economic growth",
          imageAlt: "Youth entrepreneurship AI bootcamp",
        },
        featured: {
          title: "Featured Practice-Driven Courses",
          subtitle:
            "Co-created by leading scholars and industry experts worldwide, blending theory and execution to accelerate your core capabilities.",
          filterOptions: [
            { value: "all", label: "All Courses" },
            { value: "leadership", label: "Leadership" },
            { value: "digital", label: "Digital" },
            { value: "sustainability", label: "Sustainability" },
            { value: "global", label: "Global Business" },
          ],
          refreshButton: "Refresh Courses",
          loadingText: "Loading courses...",
          studentUnit: "learners",
          achievementsTitle: "Key Outcomes:",
          previewLink: "Preview Syllabus",
          enrollButton: "Enroll Now",
          emptyTitle: "No matching courses found",
          emptyDescription:
            "Try another filter or switch back to all available courses.",
          emptyAction: "View All Courses",
          viewAll: "View All Courses",
          browseCategoryLink: "Browse Courses",
          instructorAvatarAlt: "Instructor avatar",
        },
        courseBatches: {
          batch1: [
            {
              id: 1,
              title: "Global Cross-Cultural Leadership Bootcamp",
              categoryLabel: "Leadership and Strategic Management",
              categorySlug: "leadership",
              duration: "12 weeks · Online + live sessions",
              image: "https://picsum.photos/id/3/800/600",
              description:
                "Address the real pain points of multinational team management through live cases and cross-cultural simulations to build global leadership capability.",
              tags: ["Hands-on Projects", "Industry Mentors", "Global Certification"],
              highlights: [
                "Master team motivation and conflict resolution across cultures",
                "Develop leadership strategies for global business expansion",
                "Earn the WCU Cross-Cultural Leadership Certificate",
              ],
              instructor: "Jennifer Lee",
              instructorTitle: "Former Global VP at Microsoft",
              rating: 4.9,
              students: 1250,
            },
            {
              id: 2,
              title: "AI-Driven Enterprise Digital Transformation Pathways",
              categoryLabel: "Innovation and Digital Transformation",
              categorySlug: "digital",
              duration: "16 weeks · Blended",
              image: "https://picsum.photos/id/160/800/600",
              description:
                "Combine AI applications with practical business scenarios to help organizations overcome transformation barriers and build digital advantage.",
              tags: ["AI Tool Practice", "Case Breakdown", "Enterprise Customization"],
              highlights: [
                "Design an enterprise AI transformation roadmap",
                "Resolve organizational resistance in digital adoption",
                "Earn the WCU Digital Transformation Expert Certification",
              ],
              instructor: "Michael Chen",
              instructorTitle: "Leading AI Authority",
              rating: 4.8,
              students: 980,
            },
            {
              id: 3,
              title: "ESG Strategy and Green Enterprise Building",
              categoryLabel: "Sustainability and Green Transition",
              categorySlug: "sustainability",
              duration: "8 weeks · Online",
              image: "https://picsum.photos/id/251/800/600",
              description:
                "Learn ESG frameworks and circular economy models to help enterprises shape sustainable strategies and align business and social value.",
              tags: ["Policy Insights", "ESG Reporting", "Green Innovation"],
              highlights: [
                "Build an ESG management and assessment system",
                "Create green product and service innovation strategies",
                "Earn the WCU ESG Professional Certificate",
              ],
              instructor: "Anna Wilson",
              instructorTitle: "UN Sustainability Advisor",
              rating: 4.9,
              students: 860,
            },
          ],
          batch2: [
            {
              id: 4,
              title: "Global Market Entry Strategy and Risk Control",
              categoryLabel: "Global Business and Economic Intelligence",
              categorySlug: "global",
              duration: "10 weeks · Online + on-site workshops",
              image: "https://picsum.photos/id/28/800/600",
              description:
                "Gain deep insight into major global markets and learn proven entry and risk-control methods for international expansion.",
              tags: ["Market Analysis", "Risk Control", "Simulation Practice"],
              highlights: [
                "Understand market entry models and selection criteria",
                "Build an international risk assessment framework",
                "Create a tailored global expansion plan for your business",
              ],
              instructor: "Robert King",
              instructorTitle: "Global Strategy Consultant",
              rating: 4.7,
              students: 750,
            },
            {
              id: 5,
              title: "High-Performance Culture Building and Talent Development",
              categoryLabel: "Organizational Culture and Human Capital",
              categorySlug: "leadership",
              duration: "14 weeks · Blended",
              image: "https://picsum.photos/id/1068/800/600",
              description:
                "Build a cohesive and innovative culture, establish scientific talent systems, and unlock organizational and individual potential.",
              tags: ["Culture Diagnosis", "Talent Pipeline", "Incentive Design"],
              highlights: [
                "Diagnose current culture and design improvement plans",
                "Build a sustainable talent development framework",
                "Design effective employee incentive and retention mechanisms",
              ],
              instructor: "Sarah Johnson",
              instructorTitle: "Organizational Development Expert",
              rating: 4.8,
              students: 890,
            },
            {
              id: 6,
              title: "Tech Entrepreneurship and Venture Capital in Practice",
              categoryLabel: "Entrepreneurship and the Creative Economy",
              categorySlug: "digital",
              duration: "12 weeks · Online + capstone project",
              image: "https://picsum.photos/id/48/800/600",
              description:
                "From ideation to company operations, from fundraising skills to IPO planning, this course unpacks the full startup journey.",
              tags: ["Business Plan", "Fundraising Skills", "Startup Mentors"],
              highlights: [
                "Complete a practical business and financing plan",
                "Master startup operations and management essentials",
                "Connect with top investors and entrepreneurial resources",
              ],
              instructor: "David Zhang",
              instructorTitle: "Serial Entrepreneur and Investor",
              rating: 4.9,
              students: 630,
            },
          ],
          batch3: [
            {
              id: 7,
              title: "AI-Powered Educational Innovation and Future Learning Design",
              categoryLabel: "Education, AI, and Future Learning",
              categorySlug: "digital",
              duration: "9 weeks · Online",
              image: "https://picsum.photos/id/96/800/600",
              description:
                "Explore innovative AI applications in education and learn how to design future learning ecosystems for digital transformation.",
              tags: ["AI in Education", "Instructional Design", "Future Learning"],
              highlights: [
                "Master AI education product design and application",
                "Design personalized and intelligent learning solutions",
                "Earn the WCU Future Education Innovation Certificate",
              ],
              instructor: "Mingzhe Li",
              instructorTitle: "Education Technology Innovator",
              rating: 4.7,
              students: 580,
            },
            {
              id: 8,
              title: "Social Innovation and Impact Investing",
              categoryLabel: "Social Innovation and Public Value",
              categorySlug: "sustainability",
              duration: "11 weeks · Blended",
              image: "https://picsum.photos/id/1059/800/600",
              description:
                "Learn to solve social challenges through business methods and master the foundations of impact investing to create sustainable value.",
              tags: ["Social Enterprise", "Impact Investing", "Cross-sector Collaboration"],
              highlights: [
                "Design projects with both social value and business feasibility",
                "Master impact investment evaluation and management",
                "Build a social innovation resource network",
              ],
              instructor: "Emily Rodriguez",
              instructorTitle: "Social Innovation Authority",
              rating: 4.8,
              students: 450,
            },
            {
              id: 9,
              title: "Strategic Risk Management and Crisis Response",
              categoryLabel: "Leadership and Strategic Management",
              categorySlug: "leadership",
              duration: "10 weeks · Online + case workshops",
              image: "https://picsum.photos/id/1071/800/600",
              description:
                "Systematically learn how to identify, assess, and mitigate strategic risk while improving crisis response for long-term resilience.",
              tags: ["Risk Control", "Crisis PR", "Strategic Resilience"],
              highlights: [
                "Build a comprehensive enterprise risk management system",
                "Master crisis response and communications techniques",
                "Improve strategic resilience and risk resistance",
              ],
              instructor: "Christopher Brown",
              instructorTitle: "Risk Management Expert",
              rating: 4.9,
              students: 720,
            },
          ],
        },
        learningOutcome: {
          title: "Learning Outcome Metrics",
          subtitle:
            "WCU programs help learners and enterprises achieve measurable growth backed by data.",
          radarTitle: "Capability Improvement of Learners",
          radarLegend: {
            before: "Before Learning",
            after: "After Learning",
          },
          barTitle: "Enterprise Application Impact",
          barTooltip: "Improvement",
          skillsData: [
            { subject: "Leadership", before: 65, after: 88, fullMark: 100 },
            { subject: "Innovation", before: 60, after: 92, fullMark: 100 },
            { subject: "Digital Skills", before: 55, after: 95, fullMark: 100 },
            { subject: "Strategic Planning", before: 70, after: 90, fullMark: 100 },
            { subject: "Collaboration", before: 75, after: 93, fullMark: 100 },
            { subject: "Problem Solving", before: 68, after: 94, fullMark: 100 },
          ],
          impactData: [
            { name: "Operational Efficiency", value: 32 },
            { name: "Innovation Capability", value: 45 },
            { name: "Market Competitiveness", value: 38 },
            { name: "Employee Satisfaction", value: 29 },
            { name: "Customer Satisfaction", value: 35 },
            { name: "Profitability", value: 27 },
          ],
          stats: [
            { value: "92%", label: "said the content exceeded expectations" },
            { value: "87%", label: "applied new skills within 3 months" },
            { value: "76%", label: "gained promotion or salary growth" },
            { value: "95%", label: "of partner enterprises repurchase WCU programs" },
          ],
        },
        testimonialsSection: {
          title: "Learner Stories",
          subtitle:
            "Elite learners from around the world share their experience and growth with WCU.",
          avatarAlt: "Learner avatar",
        },
        testimonials: [
          {
            quote:
              "WCU's cross-cultural leadership program completely changed the way I manage international teams. The practical tools helped me solve multiple cross-border collaboration challenges.",
            name: "Mark Anderson",
            role: "Global Operations Director, Tech Company",
            avatar: "https://picsum.photos/id/64/100/100",
          },
          {
            quote:
              "The ESG strategy program gave our company a systematic sustainability solution that improved both our brand and real business value.",
            name: "Meiling Chen",
            role: "Director of Sustainability, Manufacturing Group",
            avatar: "https://picsum.photos/id/65/100/100",
          },
          {
            quote:
              "The digital transformation course helped me master AI-driven innovation methods, enabling our company to stand out in a competitive market and achieve 30% growth.",
            name: "Robert King",
            role: "CTO, Fintech Company",
            avatar: "https://picsum.photos/id/91/100/100",
          },
        ],
        cta: {
          title: "Start Your Executive Learning Journey",
          description:
            "Subscribe to receive course updates, industry insights, and exclusive offers, and grow together with a global community of high achievers.",
          namePlaceholder: "Your name",
          emailPlaceholder: "Your email",
          interestPlaceholder: "Course area of interest",
          interestOptions: [
            { value: "leadership", label: "Leadership and Strategic Management" },
            { value: "digital", label: "Innovation and Digital Transformation" },
            { value: "sustainability", label: "Sustainability and Green Transition" },
            { value: "global", label: "Global Business and Economic Intelligence" },
          ],
          submitButton: "Subscribe Now",
          imageAlt: "Premium learning experience",
        },
      },
    },
  },
  "ms-MY": {
    pages: {
      courseLibrary: {
        hero: {
          title: "Membentuk Kepimpinan Masa Depan",
          highlight: "Kepimpinan Masa Depan",
          subtitle:
            "Menghimpunkan kebijaksanaan global terunggul dan program praktikal bertaraf tinggi untuk membantu individu serta organisasi menembusi sempadan pertumbuhan.",
          primaryButton: "Terokai Kategori Kursus",
          secondaryButton: "Kursus Pilihan",
          imageAlt: "Suasana pembelajaran elit global",
        },
        heroStats: [
          { value: "80+", label: "Kursus Premium" },
          { value: "200+", label: "Pakar Industri" },
          { value: "15k+", label: "Pelajar Elit" },
          { value: "50+", label: "Perusahaan Rakan" },
        ],
        categoriesSection: {
          title: "Navigasi Kategori Kursus",
          subtitle:
            "Fokus pada lapan bidang teras yang sejajar dengan keperluan perusahaan moden dan pembangunan keupayaan yang sistematik.",
        },
        categories: [
          {
            id: "leadership",
            title: "Kepimpinan dan Pengurusan Strategik",
            desc:
              "Membentuk pemimpin serba boleh dengan visi global, kesedaran etika, dan pemikiran inovatif.",
            img: "https://picsum.photos/id/1071/800/600",
          },
          {
            id: "digital",
            title: "Inovasi dan Transformasi Digital",
            desc:
              "Kuasai AI, data raya, dan teknologi termaju untuk memacu transformasi perusahaan dan inovasi perniagaan.",
            img: "https://picsum.photos/id/1/800/600",
          },
          {
            id: "sustainability",
            title: "Kelestarian dan Peralihan Hijau",
            desc:
              "Bina sistem ESG yang menggabungkan pertumbuhan lestari dengan nilai perniagaan.",
            img: "https://picsum.photos/id/15/800/600",
          },
          {
            id: "global",
            title: "Perisikan Perniagaan dan Ekonomi Global",
            desc:
              "Mentafsir trend ekonomi global, merebut peluang antarabangsa, dan mengurangkan risiko komersial.",
            img: "https://picsum.photos/id/28/800/600",
          },
          {
            id: "culture",
            title: "Budaya Organisasi dan Modal Insan",
            desc:
              "Membina budaya berprestasi tinggi, mengoptimumkan sistem bakat, dan mengaktifkan organisasi.",
            img: "https://picsum.photos/id/1068/800/600",
          },
          {
            id: "entrepreneurship",
            title: "Keusahawanan dan Ekonomi Kreatif",
            desc:
              "Menukar kreativiti menjadi nilai perniagaan dan membina ekosistem keusahawanan yang mampan.",
            img: "https://picsum.photos/id/48/800/600",
          },
          {
            id: "education",
            title: "Pendidikan, AI, dan Pembelajaran Masa Depan",
            desc:
              "Meneroka model pendidikan berasaskan AI dan mereka bentuk ekosistem pembelajaran generasi baharu.",
            img: "https://picsum.photos/id/96/800/600",
          },
          {
            id: "social",
            title: "Inovasi Sosial dan Nilai Awam",
            desc:
              "Menggunakan inovasi perniagaan untuk menyelesaikan cabaran sosial dan mencipta nilai awam yang lestari.",
            img: "https://picsum.photos/id/1059/800/600",
          },
        ],
        youthProgram: {
          badge: "Keusahawanan dan Ekonomi Kreatif",
          title: "Kelas Bimbingan AI Keusahawanan Belia",
          description:
            'WCU melancarkan kelas bimbingan AI keusahawanan belia berasaskan "perkhidmatan ilmu + padanan sumber + ekosistem perniagaan" untuk membantu pengasas menyelesaikan cabaran sebenar. Melalui pemerkasaan yang sistematik, tindakan keusahawanan individu diubah menjadi momentum kolektif untuk keadilan sosial, peningkatan industri, dan daya hidup ekonomi.',
          headline: "Perkhidmatan Ilmu + Padanan Sumber + Ekosistem Perniagaan",
          items: [
            {
              label: "Perkhidmatan Ilmu",
              value:
                "Sistem ilmu keusahawanan berstruktur dengan cadangan laluan pembelajaran pintar berasaskan AI.",
            },
            {
              label: "Padanan Sumber",
              value:
                "Padanan pintar AI untuk pelabur, mentor, dan rakan kerjasama.",
            },
            {
              label: "Ekosistem Perniagaan",
              value:
                "Sokongan gelung tertutup dari inkubasi idea hingga pertumbuhan syarikat.",
            },
          ],
          cycleTitle:
            "Kitaran positif: membina usahawan -> menubuhkan syarikat -> mewujudkan pekerjaan dan inovasi -> memberi semula kepada masyarakat dan ekonomi",
          cycleSubtitle:
            "Menjadi pemangkin inovasi sosial dan enjin pertumbuhan ekonomi",
          imageAlt: "Kelas bimbingan AI keusahawanan belia",
        },
        featured: {
          title: "Kursus Praktikal Pilihan",
          subtitle:
            "Dibangunkan bersama oleh sarjana dan pakar industri bertaraf dunia, menggabungkan teori dan pelaksanaan untuk mempercepat pembangunan keupayaan teras anda.",
          filterOptions: [
            { value: "all", label: "Semua Kursus" },
            { value: "leadership", label: "Kepimpinan" },
            { value: "digital", label: "Digital" },
            { value: "sustainability", label: "Kelestarian" },
            { value: "global", label: "Perniagaan Global" },
          ],
          refreshButton: "Tukar Kumpulan Kursus",
          loadingText: "Memuatkan kursus...",
          studentUnit: "pelajar",
          achievementsTitle: "Hasil Utama:",
          previewLink: "Pratonton Silibus",
          enrollButton: "Daftar Sekarang",
          emptyTitle: "Tiada kursus berkaitan ditemui",
          emptyDescription:
            "Cuba penapis lain atau kembali melihat semua kursus yang tersedia.",
          emptyAction: "Lihat Semua Kursus",
          viewAll: "Lihat Semua Kursus",
          browseCategoryLink: "Lihat Kursus",
          instructorAvatarAlt: "Avatar pengajar",
        },
        courseBatches: {
          batch1: [
            {
              id: 1,
              title: "Kem Kepimpinan Rentas Budaya Global",
              categoryLabel: "Kepimpinan dan Pengurusan Strategik",
              categorySlug: "leadership",
              duration: "12 minggu · Dalam talian + sesi langsung",
              image: "https://picsum.photos/id/3/800/600",
              description:
                "Menyelesaikan cabaran pengurusan pasukan multinasional melalui kes sebenar dan simulasi rentas budaya untuk membina kepimpinan global.",
              tags: ["Projek Praktikal", "Mentor Industri", "Pensijilan Global"],
              highlights: [
                "Kuasai motivasi pasukan dan penyelesaian konflik rentas budaya",
                "Rangka strategi kepimpinan untuk pengembangan perniagaan global",
                "Peroleh Sijil Kepimpinan Rentas Budaya WCU",
              ],
              instructor: "Jennifer Lee",
              instructorTitle: "Bekas Naib Presiden Global Microsoft",
              rating: 4.9,
              students: 1250,
            },
            {
              id: 2,
              title: "Laluan Transformasi Digital Perusahaan Dipacu AI",
              categoryLabel: "Inovasi dan Transformasi Digital",
              categorySlug: "digital",
              duration: "16 minggu · Hibrid",
              image: "https://picsum.photos/id/160/800/600",
              description:
                "Menggabungkan aplikasi AI dengan senario perniagaan sebenar untuk membantu organisasi mengatasi halangan transformasi dan membina kelebihan digital.",
              tags: ["Amali Alat AI", "Pecahan Kes", "Penyesuaian Perusahaan"],
              highlights: [
                "Mereka pelan hala tuju transformasi AI perusahaan",
                "Menyelesaikan rintangan organisasi dalam pelaksanaan digital",
                "Peroleh Pensijilan Pakar Transformasi Digital WCU",
              ],
              instructor: "Michael Chen",
              instructorTitle: "Pakar Autoriti AI",
              rating: 4.8,
              students: 980,
            },
            {
              id: 3,
              title: "Strategi ESG dan Pembinaan Perusahaan Hijau",
              categoryLabel: "Kelestarian dan Peralihan Hijau",
              categorySlug: "sustainability",
              duration: "8 minggu · Dalam talian",
              image: "https://picsum.photos/id/251/800/600",
              description:
                "Pelajari rangka kerja ESG dan model ekonomi kitaran untuk membantu perusahaan membentuk strategi mampan yang menyatukan nilai perniagaan dan sosial.",
              tags: ["Wawasan Polisi", "Pelaporan ESG", "Inovasi Hijau"],
              highlights: [
                "Bina sistem pengurusan dan penilaian ESG perusahaan",
                "Rangka strategi inovasi produk dan perkhidmatan hijau",
                "Peroleh Sijil Profesional ESG WCU",
              ],
              instructor: "Anna Wilson",
              instructorTitle: "Penasihat Kelestarian PBB",
              rating: 4.9,
              students: 860,
            },
          ],
          batch2: [
            {
              id: 4,
              title: "Strategi Kemasukan Pasaran Global dan Kawalan Risiko",
              categoryLabel: "Perisikan Perniagaan dan Ekonomi Global",
              categorySlug: "global",
              duration: "10 minggu · Dalam talian + bengkel fizikal",
              image: "https://picsum.photos/id/28/800/600",
              description:
                "Dapatkan pemahaman mendalam tentang pasaran utama global dan pelajari kaedah kemasukan serta kawalan risiko untuk pengembangan antarabangsa.",
              tags: ["Analisis Pasaran", "Kawalan Risiko", "Simulasi Praktikal"],
              highlights: [
                "Fahami model kemasukan pasaran dan kriteria pemilihan",
                "Bina rangka kerja penilaian risiko antarabangsa",
                "Sediakan pelan pengembangan global khusus untuk organisasi anda",
              ],
              instructor: "Robert King",
              instructorTitle: "Perunding Strategi Global",
              rating: 4.7,
              students: 750,
            },
            {
              id: 5,
              title: "Pembinaan Budaya Berprestasi Tinggi dan Pembangunan Bakat",
              categoryLabel: "Budaya Organisasi dan Modal Insan",
              categorySlug: "leadership",
              duration: "14 minggu · Hibrid",
              image: "https://picsum.photos/id/1068/800/600",
              description:
                "Bina budaya yang bersatu dan inovatif, wujudkan sistem bakat saintifik, dan aktifkan potensi organisasi serta individu.",
              tags: ["Diagnosis Budaya", "Saluran Bakat", "Reka Bentuk Insentif"],
              highlights: [
                "Mendiagnosis budaya semasa dan merangka pelan penambahbaikan",
                "Membina rangka kerja pembangunan bakat yang lestari",
                "Mereka bentuk mekanisme insentif dan pengekalan pekerja yang berkesan",
              ],
              instructor: "Sarah Johnson",
              instructorTitle: "Pakar Pembangunan Organisasi",
              rating: 4.8,
              students: 890,
            },
            {
              id: 6,
              title: "Keusahawanan Teknologi dan Modal Teroka Praktikal",
              categoryLabel: "Keusahawanan dan Ekonomi Kreatif",
              categorySlug: "digital",
              duration: "12 minggu · Dalam talian + projek kemuncak",
              image: "https://picsum.photos/id/48/800/600",
              description:
                "Daripada idea hingga operasi syarikat, daripada kemahiran pengumpulan dana hingga perancangan IPO, kursus ini menghuraikan perjalanan penuh startup.",
              tags: ["Pelan Perniagaan", "Kemahiran Pengumpulan Dana", "Mentor Startup"],
              highlights: [
                "Siapkan pelan perniagaan dan pembiayaan yang praktikal",
                "Kuasai asas operasi dan pengurusan startup",
                "Berhubung dengan pelabur utama dan sumber keusahawanan",
              ],
              instructor: "David Zhang",
              instructorTitle: "Usahawan Bersiri dan Pelabur",
              rating: 4.9,
              students: 630,
            },
          ],
          batch3: [
            {
              id: 7,
              title: "Inovasi Pendidikan Dipacu AI dan Reka Bentuk Pembelajaran Masa Depan",
              categoryLabel: "Pendidikan, AI, dan Pembelajaran Masa Depan",
              categorySlug: "digital",
              duration: "9 minggu · Dalam talian",
              image: "https://picsum.photos/id/96/800/600",
              description:
                "Terokai aplikasi inovatif AI dalam pendidikan dan pelajari cara mereka bentuk ekosistem pembelajaran masa depan untuk transformasi digital.",
              tags: ["AI dalam Pendidikan", "Reka Bentuk Instruksional", "Pembelajaran Masa Depan"],
              highlights: [
                "Kuasai reka bentuk produk pendidikan AI dan aplikasinya",
                "Mereka bentuk penyelesaian pembelajaran yang peribadi dan pintar",
                "Peroleh Sijil Inovasi Pendidikan Masa Depan WCU",
              ],
              instructor: "Mingzhe Li",
              instructorTitle: "Inovator Teknologi Pendidikan",
              rating: 4.7,
              students: 580,
            },
            {
              id: 8,
              title: "Inovasi Sosial dan Pelaburan Impak",
              categoryLabel: "Inovasi Sosial dan Nilai Awam",
              categorySlug: "sustainability",
              duration: "11 minggu · Hibrid",
              image: "https://picsum.photos/id/1059/800/600",
              description:
                "Belajar menyelesaikan cabaran sosial melalui kaedah perniagaan dan kuasai asas pelaburan impak untuk mencipta nilai yang lestari.",
              tags: ["Perusahaan Sosial", "Pelaburan Impak", "Kerjasama Rentas Sektor"],
              highlights: [
                "Mereka projek yang mempunyai nilai sosial dan kebolehlaksanaan perniagaan",
                "Kuasai penilaian dan pengurusan pelaburan impak",
                "Bina rangkaian sumber inovasi sosial",
              ],
              instructor: "Emily Rodriguez",
              instructorTitle: "Autoriti Inovasi Sosial",
              rating: 4.8,
              students: 450,
            },
            {
              id: 9,
              title: "Pengurusan Risiko Strategik dan Tindak Balas Krisis",
              categoryLabel: "Kepimpinan dan Pengurusan Strategik",
              categorySlug: "leadership",
              duration: "10 minggu · Dalam talian + bengkel kes",
              image: "https://picsum.photos/id/1071/800/600",
              description:
                "Pelajari secara sistematik cara mengenal pasti, menilai, dan mengurangkan risiko strategik sambil meningkatkan tindak balas krisis demi daya tahan jangka panjang.",
              tags: ["Kawalan Risiko", "PR Krisis", "Daya Tahan Strategik"],
              highlights: [
                "Bina sistem pengurusan risiko perusahaan yang menyeluruh",
                "Kuasai teknik tindak balas krisis dan komunikasi",
                "Tingkatkan daya tahan strategik dan keupayaan menghadapi risiko",
              ],
              instructor: "Christopher Brown",
              instructorTitle: "Pakar Pengurusan Risiko",
              rating: 4.9,
              students: 720,
            },
          ],
        },
        learningOutcome: {
          title: "Data Hasil Pembelajaran",
          subtitle:
            "Program WCU membantu pelajar dan perusahaan mencapai pertumbuhan yang boleh diukur melalui data.",
          radarTitle: "Peningkatan Keupayaan Pelajar",
          radarLegend: {
            before: "Sebelum Belajar",
            after: "Selepas Belajar",
          },
          barTitle: "Impak Aplikasi Perusahaan",
          barTooltip: "Peningkatan",
          skillsData: [
            { subject: "Kepimpinan", before: 65, after: 88, fullMark: 100 },
            { subject: "Inovasi", before: 60, after: 92, fullMark: 100 },
            { subject: "Kemahiran Digital", before: 55, after: 95, fullMark: 100 },
            { subject: "Perancangan Strategik", before: 70, after: 90, fullMark: 100 },
            { subject: "Kerjasama", before: 75, after: 93, fullMark: 100 },
            { subject: "Penyelesaian Masalah", before: 68, after: 94, fullMark: 100 },
          ],
          impactData: [
            { name: "Kecekapan Operasi", value: 32 },
            { name: "Keupayaan Inovasi", value: 45 },
            { name: "Daya Saing Pasaran", value: 38 },
            { name: "Kepuasan Pekerja", value: 29 },
            { name: "Kepuasan Pelanggan", value: 35 },
            { name: "Keuntungan", value: 27 },
          ],
          stats: [
            { value: "92%", label: "menyatakan kandungan melebihi jangkaan" },
            { value: "87%", label: "mengaplikasikan kemahiran baharu dalam 3 bulan" },
            { value: "76%", label: "mendapat kenaikan pangkat atau gaji" },
            { value: "95%", label: "perusahaan rakan terus membeli program WCU" },
          ],
        },
        testimonialsSection: {
          title: "Testimoni Pelajar",
          subtitle:
            "Pelajar elit dari seluruh dunia berkongsi pengalaman dan pertumbuhan mereka bersama WCU.",
          avatarAlt: "Avatar pelajar",
        },
        testimonials: [
          {
            quote:
              "Program kepimpinan rentas budaya WCU benar-benar mengubah cara saya mengurus pasukan antarabangsa. Alat praktikal yang dipelajari membantu saya menyelesaikan banyak cabaran kerjasama rentas sempadan.",
            name: "Mark Anderson",
            role: "Pengarah Operasi Global, Syarikat Teknologi",
            avatar: "https://picsum.photos/id/64/100/100",
          },
          {
            quote:
              "Kursus strategi ESG memberi syarikat kami penyelesaian kelestarian yang sistematik, bukan sahaja meningkatkan jenama tetapi juga nilai perniagaan sebenar.",
            name: "Meiling Chen",
            role: "Pengarah Kelestarian, Kumpulan Pembuatan",
            avatar: "https://picsum.photos/id/65/100/100",
          },
          {
            quote:
              "Kursus transformasi digital membantu saya menguasai kaedah inovasi perniagaan dipacu AI, membolehkan syarikat kami menonjol dalam pasaran yang sengit dan mencapai pertumbuhan 30%.",
            name: "Robert King",
            role: "CTO, Syarikat Fintech",
            avatar: "https://picsum.photos/id/91/100/100",
          },
        ],
        cta: {
          title: "Mulakan Perjalanan Pembelajaran Eksekutif Anda",
          description:
            "Langgan untuk menerima kemas kini kursus, wawasan industri, dan tawaran eksklusif sambil berkembang bersama komuniti global yang berprestasi tinggi.",
          namePlaceholder: "Nama anda",
          emailPlaceholder: "E-mel anda",
          interestPlaceholder: "Bidang kursus yang diminati",
          interestOptions: [
            { value: "leadership", label: "Kepimpinan dan Pengurusan Strategik" },
            { value: "digital", label: "Inovasi dan Transformasi Digital" },
            { value: "sustainability", label: "Kelestarian dan Peralihan Hijau" },
            { value: "global", label: "Perisikan Perniagaan dan Ekonomi Global" },
          ],
          submitButton: "Langgan Sekarang",
          imageAlt: "Pengalaman pembelajaran premium",
        },
      },
    },
  },
};
