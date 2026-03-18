import type { LocaleResourceMap } from "./types";

export const professorPlatformResources: LocaleResourceMap = {
  "zh-CN": {
    pages: {
      professorPlatform: {
        heroTitle: "站上全球讲台，传递影响力",
        heroSubtitle:
          "拓展学术与声望的新维度，让您的知识跨越地域界限，创造持久价值",
        ctaJoin: "加入WCU",
        ctaLearn: "了解更多",
        coreValuesSection: {
          eyebrow: "核心价值",
          title: "教授加入 WCU 所获得的核心价值",
          description:
            "我们为教授提供全方位的支持，让您的学术成果获得更广泛的认可与应用",
          items: [
            {
              title: "全球影响力与认证",
              description: "连接世界学员，获得国际认证与全球合作机会",
            },
            {
              title: "知识资产化",
              description: "教学成果转化为可认证、可复用的标准化课程资产",
            },
            {
              title: "产业落地",
              description: "融入企业真实场景，让知识成果产生社会影响",
            },
            {
              title: "个人品牌建设",
              description:
                "打造学术IP与专业形象，提升行业影响力与知名度，建立长期个人品牌价值",
            },
          ],
        },
        limitationsSection: {
          title: "教授的知识不再被局限",
          description: "WCU让您的学术成果走向世界，突破传统学术传播的边界",
          challengeTitle: "学术与教学常常面临的挑战",
          challenges: [
            {
              title: "研究成果传播有限",
              description: "研究成果发表后难以被持续传播，影响力局限于学术圈内",
            },
            {
              title: "优质课程应用受限",
              description: "优质课程只在一所学校内应用，无法惠及更广泛的学习者群体",
            },
            {
              title: "价值转化困难",
              description: "学术能力难转化为产业影响与经济价值，知识变现渠道有限",
            },
          ],
          pathTitle: "WCU提供的新路径",
          pathDescription:
            "您的课程、知识、研究将以结构化Syllabus→标准化课程→国际认证教学资源方式，被全球机构、企业、高校长期采用与复用。",
          checklist: [
            "结构化课程设计与开发支持",
            "国际标准认证与质量把控",
            "全球渠道分发与推广",
            "长期复用与持续收益模式",
          ],
          quote: "你不只是教书，你将留下时代的教学作品。",
        },
        ecosystemSection: {
          title: "教授企业授课生态系统",
          subtitle: "连接全球企业与学员 · 灵活自主安排时间 · 价值持续提升",
          overviewStats: {
            universitiesLabel: "顶级企业大学",
            studentsLabel: "全球活跃学员",
            valueIndexLabel: "综合价值指数",
            timeFlexValue: "自主",
            timeFlexLabel: "灵活安排时间",
          },
          universities: [
            { id: 1, name: "华为大学", students: 156, color: "#3b82f6" },
            { id: 2, name: "腾讯学院", students: 203, color: "#8b5cf6" },
            { id: 3, name: "阿里商学院", students: 189, color: "#ec4899" },
            { id: 4, name: "字节教育", students: 167, color: "#f59e0b" },
            { id: 5, name: "京东培训中心", students: 142, color: "#10b981" },
            { id: 6, name: "百度学院", students: 178, color: "#06b6d4" },
            { id: 7, name: "美团大学", students: 134, color: "#f97316" },
            { id: 8, name: "滴滴学院", students: 165, color: "#14b8a6" },
            { id: 9, name: "小米学院", students: 148, color: "#a855f7" },
          ],
          network: {
            title: "多企业授课网络",
            professorTitle: "教授",
            coreNode: "核心节点",
            studentUnit: "学员",
            stats: {
              enterprises: "合作企业",
              students: "总学员数",
              averageStudents: "平均学员",
            },
          },
          globalStudentsTitle: "学员遍布全球",
          globalStudents: [
            { id: 1, region: "北美地区", count: 156, x: 20, y: 35, delay: 0 },
            { id: 2, region: "南美地区", count: 78, x: 28, y: 65, delay: 0.15 },
            { id: 3, region: "欧洲地区", count: 198, x: 50, y: 28, delay: 0.3 },
            { id: 4, region: "非洲地区", count: 92, x: 52, y: 58, delay: 0.45 },
            { id: 5, region: "亚太地区", count: 425, x: 75, y: 42, delay: 0.6 },
            { id: 6, region: "大洋洲", count: 108, x: 82, y: 70, delay: 0.75 },
          ],
        },
        timeSection: {
          title: "时间自主安排",
          description: "教授可根据自身情况灵活安排授课时段，与企业协商确定最佳时间",
          exampleLabel: "示例",
          slots: [
            { time: "09:00-11:00", day: "周一/三", color: "from-blue-500 to-blue-600", icon: "🌅" },
            { time: "14:00-16:00", day: "周二/四", color: "from-purple-500 to-purple-600", icon: "☀️" },
            { time: "19:00-21:00", day: "周五/六", color: "from-amber-500 to-amber-600", icon: "🌙" },
          ],
        },
        brandSection: {
          title: "个人品牌影响力",
          description:
            "多维度展示个人品牌价值，构建学术IP与专业形象，提升行业影响力",
          dimensions: [
            { label: "学术影响力", value: 85 },
            { label: "行业知名度", value: 78 },
            { label: "课程质量", value: 92 },
            { label: "学员评价", value: 88 },
            { label: "媒体曝光", value: 75 },
            { label: "合作机会", value: 82 },
          ],
          metrics: [
            { label: "品牌指数", value: "8.6", color: "#6366f1" },
            { label: "影响力", value: "92%", color: "#8b5cf6" },
            { label: "知名度", value: "78%", color: "#ec4899" },
          ],
        },
        benefitsSection: {
          title: "教授加入 WCU 可获得的具体权益",
          description: "全方位的支持体系，助力您的学术事业迈向新高度",
          button: "查看详情",
          cards: [
            {
              title: "全球曝光与学术影响力提升",
              description:
                "个人品牌展示，全球机构搜索，受邀授课与研究合作机会。加入WCU后，您的学术影响力将获得全方位的提升，让您的名字出现在全球学习网络中。",
              alt: "全球曝光与学术影响力提升",
            },
            {
              title: "发布课程·培训·学分制教学",
              description:
                "您提供专业内容，WCU负责体系化、国际认证与全球推广。我们提供从课程设计到认证发证的完整支持，让您的教学成果转化为可认证、可复用的标准化课程资产。",
              alt: "发布课程·培训·学分制教学",
            },
            {
              title: "学术研究 × 企业项目深度链接",
              description:
                "企业人才培养、联合课题研究、双导师体系、白皮书共署名。学术研究与产业实践深度融合，让研究成果产生实际价值，研究不再止于论文，将成为产业可落地的标准知识。",
              alt: "学术研究 × 企业项目深度链接",
            },
            {
              title: "个人品牌建设与影响力提升",
              description:
                "系统化构建您的学术IP与专业形象，通过多平台曝光、内容输出、行业发声等方式，持续提升个人品牌影响力。建立权威专家形象，扩大行业知名度，让您的专业价值获得更广泛的认可与传播，实现个人品牌的长期价值积累。",
              alt: "个人品牌建设",
            },
            {
              title: "灵活授课时间，不受地域限制",
              description:
                "打破传统教学的时间与空间束缚，自由安排授课时间，随时随地开展教学",
              alt: "灵活授课时间",
            },
          ],
        },
        careerSection: {
          title: "职业发展路径",
          description: "WCU成长体系，助力您成为国际学术标杆",
          button: "查看完整职业路径详情",
          footerText: "成为行业学术标杆，影响世界的新方式",
          paths: [
            {
              level: "L1",
              title: "WCU Certified Lecturer",
              subtitle: "讲师",
              features: ["教学资格认证", "课程开设", "班级管理"],
              slug: "lecturer",
              description: "成为WCU认证讲师，开启全球教学之旅",
            },
            {
              level: "L2",
              title: "Senior Global Instructor",
              subtitle: "资深讲师",
              features: ["课程开发主导", "教学团队组建", "教材编写参与", "收益分成提升"],
              slug: "senior-instructor",
              description: "进阶为资深讲师，扩大教学影响力",
            },
            {
              level: "L3",
              title: "WCU Academic Chair",
              subtitle: "学术主席",
              features: ["领域建设负责", "教材开发主导", "认证标准制定", "行业标杆塑造"],
              slug: "academic-chair",
              description: "成为学术主席，引领行业发展",
            },
          ],
        },
        finalCta: {
          title: "加入WCU，拓展您的学术影响力",
          description:
            "您获得的不是一份身份，是更大的舞台、更长的作品寿命、更广的学术能见度。\n讲台不止在校园，学生不止在您面前，您的知识可以被世界需要 —— WCU让它发生。",
          button: "立即加入",
          stats: {
            professors: "全球合作教授",
            courses: "精品课程数量",
            institutions: "合作院校机构",
            countries: "覆盖国家地区",
          },
        },
      },
      careerPathDetail: {
        backToCareerPath: "返回职业路径",
        hero: {
          title: "完整职业发展路径",
          description: "WCU成长体系，从认证讲师到学术主席，助力您成为国际学术标杆",
          joinButton: "立即加入WCU",
        },
        paths: [
          {
            level: "L1",
            title: "WCU Certified Lecturer",
            subtitle: "讲师",
            description: "成为WCU认证讲师，开启全球教学之旅",
            features: ["教学资格认证", "课程开设", "班级管理"],
            details: {
              overview: "作为WCU认证讲师，您将获得专业的教学资格认证，可以在全球范围内开设课程，管理学习班级，开启您的国际化教学之路。这是您进入WCU教育生态系统的第一步，也是建立个人教学品牌的重要起点。",
              requirements: [
                "具备相关领域的学术背景或专业经验",
                "通过WCU教学能力评估",
                "完成平台教学培训课程",
                "提交教学计划并获得审核通过",
                "具备良好的沟通能力和教学热情",
              ],
              benefits: [
                "获得WCU官方认证讲师资格",
                "可自主开设在线课程",
                "享受课程收益分成（基础比例50%）",
                "获得教学工具和技术支持",
                "参与全球教学社区",
                "获得学员反馈和评价系统",
                "享受平台营销推广支持",
              ],
              growth: "从认证讲师起步，通过持续的教学实践和学员反馈，您可以逐步提升教学水平，积累教学经验，为晋升到更高层级打下坚实基础。通常需要完成至少10门课程，获得4.5分以上评分，学员总数超过1000人后，即可申请晋升为资深讲师。",
            },
          },
          {
            level: "L2",
            title: "Senior Global Instructor",
            subtitle: "资深讲师",
            description: "进阶为资深讲师，扩大教学影响力",
            features: ["课程开发主导", "教学团队组建", "教材编写参与", "收益分成提升"],
            details: {
              overview: "作为资深讲师，您将主导课程开发工作，组建和管理教学团队，参与教材编写，并获得更高的收益分成比例。这是您教学影响力的重要提升阶段，您将从个人教学者转变为教育项目的领导者，影响更多学员的学习体验。",
              requirements: [
                "作为L1讲师完成至少10门课程",
                "课程评分达到4.5分以上",
                "学员总数超过1000人",
                "通过高级教学能力评估",
                "具备课程开发和管理经验",
                "展示团队协作和领导能力",
              ],
              benefits: [
                "主导课程开发项目",
                "组建和管理教学团队（最多10人）",
                "参与教材编写和标准制定",
                "收益分成比例提升至60%",
                "获得课程开发专项支持",
                "优先参与平台重要项目",
                "获得团队管理培训和支持",
                "享受更高级别的技术支持",
              ],
              growth: "通过主导课程开发和团队管理，您将建立更广泛的教学影响力，为成为学术主席做好准备。这一阶段是您从个人教学者向教育领导者转变的关键时期。通常需要作为资深讲师至少2年，成功开发并运营至少5个课程系列，教学团队规模达到20人以上，即可申请晋升为学术主席。",
            },
          },
          {
            level: "L3",
            title: "WCU Academic Chair",
            subtitle: "学术主席",
            description: "成为学术主席，引领行业发展",
            features: ["领域建设负责", "教材开发主导", "认证标准制定", "行业标杆塑造"],
            details: {
              overview: "作为学术主席，您将负责特定领域的建设与发展，主导教材开发工作，制定国际认证标准，成为行业内的学术标杆。这是WCU体系中的最高学术职位，您不仅是教学者，更是教育领域的领导者，将塑造行业标准，影响全球教育发展。",
              requirements: [
                "作为L2资深讲师至少2年",
                "成功开发并运营至少5个课程系列",
                "教学团队规模达到20人以上",
                "在领域内具有显著学术影响力",
                "通过学术主席综合评估",
                "展示战略思维和行业洞察力",
                "具备跨文化沟通和协作能力",
              ],
              benefits: [
                "负责领域整体建设和发展",
                "主导教材和标准开发",
                "制定国际认证标准",
                "成为行业学术标杆",
                "收益分成比例提升至70%",
                "获得平台最高级别支持",
                "参与平台战略决策",
                "享受专属学术资源和支持",
                "获得国际学术会议和活动邀请",
                "建立个人学术品牌和影响力",
              ],
              growth: "作为学术主席，您不仅是教学者，更是教育领域的领导者。您将塑造行业标准，影响全球教育发展，成为真正的国际学术标杆。这是您影响世界的新方式，您的知识和经验将通过WCU平台传播到世界各地，影响无数学习者的成长和发展。",
            },
          },
        ],
        sections: {
          requirements: "任职要求",
          benefits: "核心权益",
          growth: "发展路径",
        },
        cta: {
          title: "准备好开始您的职业发展之旅了吗？",
          description: "加入WCU，开启您的国际化教学之路，从认证讲师起步，逐步成长为影响世界的教育者",
          button: "立即加入WCU",
        },
      },
    },
  },
  "en-US": {
    pages: {
      professorPlatform: {
        heroTitle: "Stand on the Global Stage and Share Your Impact",
        heroSubtitle:
          "Expand your academic reach and reputation so your knowledge creates lasting value across borders.",
        ctaJoin: "Join WCU",
        ctaLearn: "Learn More",
        coreValuesSection: {
          eyebrow: "Core Value",
          title: "What Professors Gain by Joining WCU",
          description:
            "We provide end-to-end support so your academic work can gain wider recognition and application.",
          items: [
            {
              title: "Global Reach and Accreditation",
              description:
                "Connect with learners worldwide and unlock international recognition and collaboration.",
            },
            {
              title: "Knowledge as an Asset",
              description:
                "Turn teaching outcomes into certifiable, reusable, and standardized course assets.",
            },
            {
              title: "Industry Impact",
              description:
                "Bring knowledge into real enterprise scenarios and create meaningful social impact.",
            },
            {
              title: "Personal Brand Building",
              description:
                "Shape your academic identity and professional image to build long-term brand value.",
            },
          ],
        },
        limitationsSection: {
          title: "Your Knowledge Should Not Stay Limited",
          description:
            "WCU helps your academic work reach the world and break the boundaries of traditional academic dissemination.",
          challengeTitle: "Common Challenges in Teaching and Research",
          challenges: [
            {
              title: "Limited Research Dissemination",
              description:
                "After publication, research outcomes are often hard to sustain beyond academic circles.",
            },
            {
              title: "Restricted Application of Great Courses",
              description:
                "High-quality courses may only serve one institution instead of a broader learner base.",
            },
            {
              title: "Difficult Value Conversion",
              description:
                "Academic capability is often hard to convert into industry impact or economic value.",
            },
          ],
          pathTitle: "A New Path with WCU",
          pathDescription:
            "Your courses, knowledge, and research can become structured syllabi, standardized programs, and internationally accredited teaching resources adopted worldwide.",
          checklist: [
            "Structured curriculum design and development support",
            "International accreditation and quality assurance",
            "Global distribution and promotion channels",
            "Reusable assets with sustainable returns",
          ],
          quote: "You do more than teach. You leave behind teaching works for your era.",
        },
        ecosystemSection: {
          title: "Professor-Enterprise Teaching Ecosystem",
          subtitle:
            "Connecting global enterprises and learners with flexible scheduling and sustained value growth",
          overviewStats: {
            universitiesLabel: "Top Enterprise Universities",
            studentsLabel: "Active Global Learners",
            valueIndexLabel: "Composite Value Index",
            timeFlexValue: "Flexible",
            timeFlexLabel: "Self-managed Schedule",
          },
          universities: [
            { id: 1, name: "Huawei University", students: 156, color: "#3b82f6" },
            { id: 2, name: "Tencent Academy", students: 203, color: "#8b5cf6" },
            { id: 3, name: "Alibaba Business School", students: 189, color: "#ec4899" },
            { id: 4, name: "ByteDance Education", students: 167, color: "#f59e0b" },
            { id: 5, name: "JD Training Center", students: 142, color: "#10b981" },
            { id: 6, name: "Baidu Academy", students: 178, color: "#06b6d4" },
            { id: 7, name: "Meituan University", students: 134, color: "#f97316" },
            { id: 8, name: "DiDi Academy", students: 165, color: "#14b8a6" },
            { id: 9, name: "Xiaomi Academy", students: 148, color: "#a855f7" },
          ],
          network: {
            title: "Multi-enterprise Teaching Network",
            professorTitle: "Professor",
            coreNode: "Core Node",
            studentUnit: "students",
            stats: {
              enterprises: "Partner Enterprises",
              students: "Total Learners",
              averageStudents: "Average Learners",
            },
          },
          globalStudentsTitle: "Learners Across the Globe",
          globalStudents: [
            { id: 1, region: "North America", count: 156, x: 20, y: 35, delay: 0 },
            { id: 2, region: "South America", count: 78, x: 28, y: 65, delay: 0.15 },
            { id: 3, region: "Europe", count: 198, x: 50, y: 28, delay: 0.3 },
            { id: 4, region: "Africa", count: 92, x: 52, y: 58, delay: 0.45 },
            { id: 5, region: "Asia Pacific", count: 425, x: 75, y: 42, delay: 0.6 },
            { id: 6, region: "Oceania", count: 108, x: 82, y: 70, delay: 0.75 },
          ],
        },
        timeSection: {
          title: "Flexible Time Scheduling",
          description:
            "Professors can arrange teaching windows based on their own availability and coordinate the best timing with enterprises.",
          exampleLabel: "Sample",
          slots: [
            { time: "09:00-11:00", day: "Mon / Wed", color: "from-blue-500 to-blue-600", icon: "🌅" },
            { time: "14:00-16:00", day: "Tue / Thu", color: "from-purple-500 to-purple-600", icon: "☀️" },
            { time: "19:00-21:00", day: "Fri / Sat", color: "from-amber-500 to-amber-600", icon: "🌙" },
          ],
        },
        brandSection: {
          title: "Personal Brand Influence",
          description:
            "Showcase your value across multiple dimensions, build an academic IP, and strengthen industry influence.",
          dimensions: [
            { label: "Academic Influence", value: 85 },
            { label: "Industry Visibility", value: 78 },
            { label: "Course Quality", value: 92 },
            { label: "Learner Feedback", value: 88 },
            { label: "Media Exposure", value: 75 },
            { label: "Collaboration", value: 82 },
          ],
          metrics: [
            { label: "Brand Index", value: "8.6", color: "#6366f1" },
            { label: "Influence", value: "92%", color: "#8b5cf6" },
            { label: "Recognition", value: "78%", color: "#ec4899" },
          ],
        },
        benefitsSection: {
          title: "Concrete Benefits for Professors Joining WCU",
          description:
            "A full-spectrum support system to help your academic career reach new heights.",
          button: "View Details",
          cards: [
            {
              title: "Global Visibility and Academic Influence",
              description:
                "Showcase your personal brand, increase discoverability by global institutions, and gain invitations for teaching and research collaboration.",
              alt: "Global visibility and academic influence",
            },
            {
              title: "Publish Courses, Training, and Credit-bearing Teaching",
              description:
                "You contribute the expertise while WCU handles systemization, accreditation, and global promotion.",
              alt: "Publish courses and training",
            },
            {
              title: "Deep Integration of Research and Enterprise Projects",
              description:
                "Connect academic research with enterprise practice through talent programs, joint projects, dual mentoring, and co-authored white papers.",
              alt: "Research and enterprise integration",
            },
            {
              title: "Personal Brand Building and Influence Growth",
              description:
                "Build your authority and professional presence through structured exposure, content output, and industry voice.",
              alt: "Personal brand building",
            },
            {
              title: "Flexible Teaching Without Geographic Limits",
              description:
                "Break time and location constraints so you can teach whenever and wherever fits you best.",
              alt: "Flexible teaching schedule",
            },
          ],
        },
        careerSection: {
          title: "Career Development Path",
          description:
            "The WCU growth system helps you become an internationally recognized academic benchmark.",
          button: "View Full Career Path",
          footerText: "A new way to become an academic benchmark and influence the world",
          paths: [
            {
              level: "L1",
              title: "WCU Certified Lecturer",
              subtitle: "Lecturer",
              features: ["Teaching qualification", "Course delivery", "Class management"],
              slug: "lecturer",
              description: "Begin your global teaching journey as a WCU certified lecturer.",
            },
            {
              level: "L2",
              title: "Senior Global Instructor",
              subtitle: "Senior Instructor",
              features: ["Lead course development", "Build teaching teams", "Contribute to materials", "Higher revenue share"],
              slug: "senior-instructor",
              description: "Advance your impact as a senior global instructor.",
            },
            {
              level: "L3",
              title: "WCU Academic Chair",
              subtitle: "Academic Chair",
              features: ["Lead the discipline", "Drive curriculum development", "Define accreditation standards", "Shape industry benchmarks"],
              slug: "academic-chair",
              description: "Lead the field as a WCU Academic Chair.",
            },
          ],
        },
        finalCta: {
          title: "Join WCU and Expand Your Academic Influence",
          description:
            "What you gain is not just a title, but a bigger stage, longer life for your work, and wider academic visibility.\nYour classroom is no longer limited to campus, and your students are no longer only those in front of you.",
          button: "Join Now",
          stats: {
            professors: "Global Partner Professors",
            courses: "Featured Courses",
            institutions: "Partner Institutions",
            countries: "Countries and Regions",
          },
        },
      },
      careerPathDetail: {
        backToCareerPath: "Back to Career Path",
        hero: {
          title: "Complete Career Development Path",
          description: "WCU growth system, from certified lecturer to academic chair, helping you become an international academic benchmark",
          joinButton: "Join WCU Now",
        },
        paths: [
          {
            level: "L1",
            title: "WCU Certified Lecturer",
            subtitle: "Lecturer",
            description: "Become a WCU certified lecturer and start your global teaching journey",
            features: ["Teaching Qualification", "Course Delivery", "Class Management"],
            details: {
              overview: "As a WCU certified lecturer, you will receive professional teaching qualification certification, can deliver courses globally, manage learning classes, and begin your international teaching journey. This is your first step into the WCU education ecosystem and an important starting point for building your personal teaching brand.",
              requirements: [
                "Have academic background or professional experience in relevant fields",
                "Pass WCU teaching competency assessment",
                "Complete platform teaching training courses",
                "Submit teaching plan and pass review",
                "Have good communication skills and teaching passion",
              ],
              benefits: [
                "Obtain WCU official certified lecturer qualification",
                "Can independently deliver online courses",
                "Enjoy course revenue sharing (base rate 50%)",
                "Receive teaching tools and technical support",
                "Participate in global teaching community",
                "Get student feedback and evaluation system",
                "Enjoy platform marketing and promotion support",
              ],
              growth: "Starting as a certified lecturer, through continuous teaching practice and student feedback, you can gradually improve your teaching level, accumulate teaching experience, and lay a solid foundation for promotion to higher levels. Typically, you need to complete at least 10 courses, achieve a rating of 4.5 or above, and have a total of more than 1000 students before you can apply for promotion to senior instructor.",
            },
          },
          {
            level: "L2",
            title: "Senior Global Instructor",
            subtitle: "Senior Instructor",
            description: "Advance to senior instructor and expand teaching influence",
            features: ["Lead Course Development", "Build Teaching Team", "Participate in Material Writing", "Higher Revenue Share"],
            details: {
              overview: "As a senior instructor, you will lead course development work, build and manage teaching teams, participate in material writing, and receive a higher revenue sharing ratio. This is an important stage for enhancing your teaching influence, transforming you from an individual teacher to a leader of educational projects, impacting more students' learning experiences.",
              requirements: [
                "Complete at least 10 courses as L1 lecturer",
                "Course ratings reach 4.5 or above",
                "Total students exceed 1000",
                "Pass advanced teaching competency assessment",
                "Have course development and management experience",
                "Demonstrate teamwork and leadership skills",
              ],
              benefits: [
                "Lead course development projects",
                "Build and manage teaching teams (up to 10 people)",
                "Participate in material writing and standard setting",
                "Revenue sharing ratio increases to 60%",
                "Receive course development specialized support",
                "Priority participation in platform important projects",
                "Receive team management training and support",
                "Enjoy higher level technical support",
              ],
              growth: "By leading course development and team management, you will establish broader teaching influence and prepare to become an academic chair. This stage is a critical period for your transformation from an individual teacher to an educational leader. Typically, you need to be a senior instructor for at least 2 years, successfully develop and operate at least 5 course series, and have a teaching team size of more than 20 people before you can apply for promotion to academic chair.",
            },
          },
          {
            level: "L3",
            title: "WCU Academic Chair",
            subtitle: "Academic Chair",
            description: "Become an academic chair and lead industry development",
            features: ["Field Development Responsibility", "Lead Material Development", "Set Accreditation Standards", "Shape Industry Benchmarks"],
            details: {
              overview: "As an academic chair, you will be responsible for the construction and development of specific fields, lead material development work, set international accreditation standards, and become an academic benchmark in the industry. This is the highest academic position in the WCU system. You are not only a teacher but also a leader in the education field, shaping industry standards and influencing global education development.",
              requirements: [
                "Be an L2 senior instructor for at least 2 years",
                "Successfully develop and operate at least 5 course series",
                "Teaching team size reaches more than 20 people",
                "Have significant academic influence in the field",
                "Pass comprehensive academic chair assessment",
                "Demonstrate strategic thinking and industry insight",
                "Have cross-cultural communication and collaboration skills",
              ],
              benefits: [
                "Responsible for overall field construction and development",
                "Lead material and standard development",
                "Set international accreditation standards",
                "Become an industry academic benchmark",
                "Revenue sharing ratio increases to 70%",
                "Receive platform highest level support",
                "Participate in platform strategic decisions",
                "Enjoy exclusive academic resources and support",
                "Receive invitations to international academic conferences and events",
                "Build personal academic brand and influence",
              ],
              growth: "As an academic chair, you are not only a teacher but also a leader in the education field. You will shape industry standards, influence global education development, and become a true international academic benchmark. This is your new way to influence the world. Your knowledge and experience will spread to all corners of the world through the WCU platform, influencing the growth and development of countless learners.",
            },
          },
        ],
        sections: {
          requirements: "Requirements",
          benefits: "Core Benefits",
          growth: "Growth Path",
        },
        cta: {
          title: "Ready to Start Your Career Development Journey?",
          description: "Join WCU, start your international teaching journey, begin as a certified lecturer, and gradually grow into an educator who influences the world",
          button: "Join WCU Now",
        },
      },
    },
  },
  "ms-MY": {
    pages: {
      professorPlatform: {
        heroTitle: "Berdiri di Pentas Global dan Sebarkan Pengaruh Anda",
        heroSubtitle:
          "Luaskan reputasi akademik anda supaya ilmu anda mencipta nilai jangka panjang merentas sempadan.",
        ctaJoin: "Sertai WCU",
        ctaLearn: "Ketahui Lagi",
        coreValuesSection: {
          eyebrow: "Nilai Teras",
          title: "Nilai Teras yang Diperoleh Profesor Bersama WCU",
          description:
            "Kami menyediakan sokongan menyeluruh agar hasil akademik anda menerima pengiktirafan dan aplikasi yang lebih luas.",
          items: [
            {
              title: "Pengaruh Global dan Akreditasi",
              description:
                "Berhubung dengan pelajar di seluruh dunia dan buka peluang pengiktirafan serta kerjasama antarabangsa.",
            },
            {
              title: "Pengetahuan sebagai Aset",
              description:
                "Tukar hasil pengajaran kepada aset kursus yang standard, boleh diperakui, dan boleh digunakan semula.",
            },
            {
              title: "Impak Industri",
              description:
                "Bawa ilmu ke senario perusahaan sebenar dan hasilkan impak sosial yang bermakna.",
            },
            {
              title: "Pembinaan Jenama Peribadi",
              description:
                "Bina identiti akademik dan imej profesional anda untuk nilai jenama jangka panjang.",
            },
          ],
        },
        limitationsSection: {
          title: "Ilmu Profesor Tidak Lagi Terhad",
          description:
            "WCU membantu hasil akademik anda sampai ke peringkat dunia dan melangkaui batas penyebaran akademik tradisional.",
          challengeTitle: "Cabaran Lazim dalam Pengajaran dan Penyelidikan",
          challenges: [
            {
              title: "Penyebaran Penyelidikan Terhad",
              description:
                "Selepas diterbitkan, hasil penyelidikan sukar untuk terus tersebar di luar komuniti akademik.",
            },
            {
              title: "Aplikasi Kursus Berkualiti Masih Terhad",
              description:
                "Kursus yang baik sering hanya digunakan di satu institusi dan tidak sampai kepada lebih ramai pelajar.",
            },
            {
              title: "Penukaran Nilai yang Sukar",
              description:
                "Keupayaan akademik sukar diterjemahkan kepada impak industri atau nilai ekonomi.",
            },
          ],
          pathTitle: "Laluan Baharu Bersama WCU",
          pathDescription:
            "Kursus, pengetahuan, dan penyelidikan anda boleh menjadi silibus berstruktur, program standard, dan sumber pengajaran yang diakreditasi antarabangsa untuk digunakan di seluruh dunia.",
          checklist: [
            "Sokongan reka bentuk dan pembangunan kurikulum berstruktur",
            "Akreditasi antarabangsa dan jaminan kualiti",
            "Saluran promosi dan pengedaran global",
            "Aset boleh guna semula dengan pulangan berterusan",
          ],
          quote: "Anda bukan sekadar mengajar, anda meninggalkan karya pengajaran untuk zaman ini.",
        },
        ecosystemSection: {
          title: "Ekosistem Pengajaran Profesor-Perusahaan",
          subtitle:
            "Menghubungkan perusahaan global dan pelajar dengan masa yang fleksibel serta peningkatan nilai berterusan",
          overviewStats: {
            universitiesLabel: "Universiti Perusahaan Terkemuka",
            studentsLabel: "Pelajar Global Aktif",
            valueIndexLabel: "Indeks Nilai Komposit",
            timeFlexValue: "Fleksibel",
            timeFlexLabel: "Atur Masa Sendiri",
          },
          universities: [
            { id: 1, name: "Universiti Huawei", students: 156, color: "#3b82f6" },
            { id: 2, name: "Akademi Tencent", students: 203, color: "#8b5cf6" },
            { id: 3, name: "Sekolah Perniagaan Alibaba", students: 189, color: "#ec4899" },
            { id: 4, name: "Pendidikan ByteDance", students: 167, color: "#f59e0b" },
            { id: 5, name: "Pusat Latihan JD", students: 142, color: "#10b981" },
            { id: 6, name: "Akademi Baidu", students: 178, color: "#06b6d4" },
            { id: 7, name: "Universiti Meituan", students: 134, color: "#f97316" },
            { id: 8, name: "Akademi DiDi", students: 165, color: "#14b8a6" },
            { id: 9, name: "Akademi Xiaomi", students: 148, color: "#a855f7" },
          ],
          network: {
            title: "Rangkaian Pengajaran Pelbagai Perusahaan",
            professorTitle: "Profesor",
            coreNode: "Nod Teras",
            studentUnit: "pelajar",
            stats: {
              enterprises: "Perusahaan Kerjasama",
              students: "Jumlah Pelajar",
              averageStudents: "Purata Pelajar",
            },
          },
          globalStudentsTitle: "Pelajar di Seluruh Dunia",
          globalStudents: [
            { id: 1, region: "Amerika Utara", count: 156, x: 20, y: 35, delay: 0 },
            { id: 2, region: "Amerika Selatan", count: 78, x: 28, y: 65, delay: 0.15 },
            { id: 3, region: "Eropah", count: 198, x: 50, y: 28, delay: 0.3 },
            { id: 4, region: "Afrika", count: 92, x: 52, y: 58, delay: 0.45 },
            { id: 5, region: "Asia Pasifik", count: 425, x: 75, y: 42, delay: 0.6 },
            { id: 6, region: "Oceania", count: 108, x: 82, y: 70, delay: 0.75 },
          ],
        },
        timeSection: {
          title: "Susunan Masa Fleksibel",
          description:
            "Profesor boleh mengatur slot pengajaran mengikut keadaan sendiri dan menyelaraskan masa terbaik bersama perusahaan.",
          exampleLabel: "Contoh",
          slots: [
            { time: "09:00-11:00", day: "Isnin / Rabu", color: "from-blue-500 to-blue-600", icon: "🌅" },
            { time: "14:00-16:00", day: "Selasa / Khamis", color: "from-purple-500 to-purple-600", icon: "☀️" },
            { time: "19:00-21:00", day: "Jumaat / Sabtu", color: "from-amber-500 to-amber-600", icon: "🌙" },
          ],
        },
        brandSection: {
          title: "Pengaruh Jenama Peribadi",
          description:
            "Paparkan nilai anda dari pelbagai dimensi, bina IP akademik, dan tingkatkan pengaruh industri.",
          dimensions: [
            { label: "Pengaruh Akademik", value: 85 },
            { label: "Keterlihatan Industri", value: 78 },
            { label: "Kualiti Kursus", value: 92 },
            { label: "Maklum Balas Pelajar", value: 88 },
            { label: "Pendedahan Media", value: 75 },
            { label: "Peluang Kerjasama", value: 82 },
          ],
          metrics: [
            { label: "Indeks Jenama", value: "8.6", color: "#6366f1" },
            { label: "Pengaruh", value: "92%", color: "#8b5cf6" },
            { label: "Pengiktirafan", value: "78%", color: "#ec4899" },
          ],
        },
        benefitsSection: {
          title: "Manfaat Khusus untuk Profesor yang Menyertai WCU",
          description:
            "Sistem sokongan menyeluruh untuk membantu kerjaya akademik anda mencapai tahap baharu.",
          button: "Lihat Butiran",
          cards: [
            {
              title: "Pendedahan Global dan Pengaruh Akademik",
              description:
                "Paparkan jenama peribadi anda, tingkatkan kebolehcarian oleh institusi global, dan peroleh peluang mengajar serta kerjasama penyelidikan.",
              alt: "Pendedahan global dan pengaruh akademik",
            },
            {
              title: "Terbitkan Kursus, Latihan, dan Pengajaran Berasaskan Kredit",
              description:
                "Anda menyediakan kepakaran, manakala WCU mengurus sistemisasi, akreditasi, dan promosi global.",
              alt: "Penerbitan kursus dan latihan",
            },
            {
              title: "Integrasi Mendalam Penyelidikan dan Projek Perusahaan",
              description:
                "Hubungkan penyelidikan akademik dengan amalan perusahaan melalui program bakat, projek bersama, bimbingan berganda, dan white paper bersama.",
              alt: "Integrasi penyelidikan dan perusahaan",
            },
            {
              title: "Pembinaan Jenama Peribadi dan Pertumbuhan Pengaruh",
              description:
                "Bina autoriti dan imej profesional anda melalui pendedahan berstruktur, penghasilan kandungan, dan suara industri.",
              alt: "Pembinaan jenama peribadi",
            },
            {
              title: "Pengajaran Fleksibel Tanpa Had Geografi",
              description:
                "Atasi kekangan masa dan lokasi supaya anda boleh mengajar pada bila-bila masa dan di mana sahaja yang sesuai.",
              alt: "Jadual pengajaran fleksibel",
            },
          ],
        },
        careerSection: {
          title: "Laluan Pembangunan Kerjaya",
          description:
            "Sistem pertumbuhan WCU membantu anda menjadi penanda aras akademik bertaraf antarabangsa.",
          button: "Lihat Laluan Kerjaya Penuh",
          footerText: "Cara baharu untuk menjadi penanda aras akademik dan mempengaruhi dunia",
          paths: [
            {
              level: "L1",
              title: "WCU Certified Lecturer",
              subtitle: "Pensyarah",
              features: ["Kelayakan mengajar", "Penyampaian kursus", "Pengurusan kelas"],
              slug: "lecturer",
              description: "Mulakan perjalanan pengajaran global anda sebagai pensyarah bertauliah WCU.",
            },
            {
              level: "L2",
              title: "Senior Global Instructor",
              subtitle: "Pensyarah Kanan",
              features: ["Memimpin pembangunan kursus", "Membina pasukan pengajar", "Menyumbang bahan", "Perkongsian hasil lebih tinggi"],
              slug: "senior-instructor",
              description: "Luaskan pengaruh anda sebagai pengajar global kanan.",
            },
            {
              level: "L3",
              title: "WCU Academic Chair",
              subtitle: "Pengerusi Akademik",
              features: ["Memimpin bidang", "Mendorong pembangunan kurikulum", "Menetapkan piawaian akreditasi", "Membentuk penanda aras industri"],
              slug: "academic-chair",
              description: "Pimpin bidang anda sebagai Pengerusi Akademik WCU.",
            },
          ],
        },
        finalCta: {
          title: "Sertai WCU dan Luaskan Pengaruh Akademik Anda",
          description:
            "Apa yang anda peroleh bukan sekadar gelaran, tetapi pentas yang lebih besar, hayat kerja yang lebih panjang, dan keterlihatan akademik yang lebih luas.\nRuang kuliah anda tidak lagi terhad kepada kampus, dan pelajar anda tidak lagi hanya mereka yang berada di hadapan anda.",
          button: "Sertai Sekarang",
          stats: {
            professors: "Profesor Rakan Global",
            courses: "Kursus Pilihan",
            institutions: "Institusi Rakan",
            countries: "Negara dan Wilayah",
          },
        },
      },
      careerPathDetail: {
        backToCareerPath: "Kembali ke Laluan Kerjaya",
        hero: {
          title: "Laluan Pembangunan Kerjaya Lengkap",
          description: "Sistem pertumbuhan WCU, daripada pensyarah bertauliah hingga pengerusi akademik, membantu anda menjadi penanda aras akademik antarabangsa",
          joinButton: "Sertai WCU Sekarang",
        },
        paths: [
          {
            level: "L1",
            title: "WCU Certified Lecturer",
            subtitle: "Pensyarah",
            description: "Menjadi pensyarah bertauliah WCU dan mulakan perjalanan pengajaran global anda",
            features: ["Kelayakan Mengajar", "Penyampaian Kursus", "Pengurusan Kelas"],
            details: {
              overview: "Sebagai pensyarah bertauliah WCU, anda akan menerima pensijilan kelayakan mengajar profesional, boleh menyampaikan kursus di peringkat global, mengurus kelas pembelajaran, dan memulakan perjalanan pengajaran antarabangsa anda. Ini adalah langkah pertama anda ke dalam ekosistem pendidikan WCU dan titik permulaan penting untuk membina jenama pengajaran peribadi anda.",
              requirements: [
                "Mempunyai latar belakang akademik atau pengalaman profesional dalam bidang yang berkaitan",
                "Lulus penilaian kecekapan mengajar WCU",
                "Melengkapkan kursus latihan pengajaran platform",
                "Menyerahkan rancangan pengajaran dan lulus semakan",
                "Mempunyai kemahiran komunikasi yang baik dan semangat mengajar",
              ],
              benefits: [
                "Memperoleh kelayakan pensyarah bertauliah rasmi WCU",
                "Boleh menyampaikan kursus dalam talian secara bebas",
                "Menikmati perkongsian hasil kursus (kadar asas 50%)",
                "Menerima alat pengajaran dan sokongan teknikal",
                "Menyertai komuniti pengajaran global",
                "Mendapat sistem maklum balas dan penilaian pelajar",
                "Menikmati sokongan pemasaran dan promosi platform",
              ],
              growth: "Bermula sebagai pensyarah bertauliah, melalui amalan pengajaran berterusan dan maklum balas pelajar, anda boleh meningkatkan tahap pengajaran secara beransur-ansur, mengumpul pengalaman mengajar, dan meletakkan asas yang kukuh untuk kenaikan pangkat ke peringkat yang lebih tinggi. Biasanya, anda perlu melengkapkan sekurang-kurangnya 10 kursus, mencapai penilaian 4.5 atau lebih tinggi, dan mempunyai jumlah lebih daripada 1000 pelajar sebelum anda boleh memohon kenaikan pangkat kepada pensyarah kanan.",
            },
          },
          {
            level: "L2",
            title: "Senior Global Instructor",
            subtitle: "Pensyarah Kanan",
            description: "Maju ke pensyarah kanan dan kembangkan pengaruh pengajaran",
            features: ["Memimpin Pembangunan Kursus", "Membina Pasukan Pengajar", "Menyumbang kepada Penulisan Bahan", "Perkongsian Hasil Lebih Tinggi"],
            details: {
              overview: "Sebagai pensyarah kanan, anda akan memimpin kerja pembangunan kursus, membina dan mengurus pasukan pengajar, menyumbang kepada penulisan bahan, dan menerima nisbah perkongsian hasil yang lebih tinggi. Ini adalah peringkat penting untuk meningkatkan pengaruh pengajaran anda, mengubah anda daripada guru individu kepada pemimpin projek pendidikan, mempengaruhi pengalaman pembelajaran lebih ramai pelajar.",
              requirements: [
                "Melengkapkan sekurang-kurangnya 10 kursus sebagai pensyarah L1",
                "Penilaian kursus mencapai 4.5 atau lebih tinggi",
                "Jumlah pelajar melebihi 1000",
                "Lulus penilaian kecekapan mengajar lanjutan",
                "Mempunyai pengalaman pembangunan dan pengurusan kursus",
                "Menunjukkan kemahiran kerjasama pasukan dan kepimpinan",
              ],
              benefits: [
                "Memimpin projek pembangunan kursus",
                "Membina dan mengurus pasukan pengajar (sehingga 10 orang)",
                "Menyumbang kepada penulisan bahan dan penetapan piawaian",
                "Nisbah perkongsian hasil meningkat kepada 60%",
                "Menerima sokongan khusus pembangunan kursus",
                "Penyertaan keutamaan dalam projek penting platform",
                "Menerima latihan dan sokongan pengurusan pasukan",
                "Menikmati sokongan teknikal peringkat lebih tinggi",
              ],
              growth: "Dengan memimpin pembangunan kursus dan pengurusan pasukan, anda akan mewujudkan pengaruh pengajaran yang lebih luas dan bersedia untuk menjadi pengerusi akademik. Peringkat ini adalah tempoh kritikal untuk transformasi anda daripada guru individu kepada pemimpin pendidikan. Biasanya, anda perlu menjadi pensyarah kanan sekurang-kurangnya 2 tahun, berjaya membangunkan dan mengendalikan sekurang-kurangnya 5 siri kursus, dan mempunyai saiz pasukan pengajar lebih daripada 20 orang sebelum anda boleh memohon kenaikan pangkat kepada pengerusi akademik.",
            },
          },
          {
            level: "L3",
            title: "WCU Academic Chair",
            subtitle: "Pengerusi Akademik",
            description: "Menjadi pengerusi akademik dan memimpin pembangunan industri",
            features: ["Tanggungjawab Pembangunan Bidang", "Memimpin Pembangunan Bahan", "Menetapkan Piawaian Akreditasi", "Membentuk Penanda Aras Industri"],
            details: {
              overview: "Sebagai pengerusi akademik, anda akan bertanggungjawab untuk pembinaan dan pembangunan bidang tertentu, memimpin kerja pembangunan bahan, menetapkan piawaian akreditasi antarabangsa, dan menjadi penanda aras akademik dalam industri. Ini adalah jawatan akademik tertinggi dalam sistem WCU. Anda bukan sahaja seorang guru tetapi juga pemimpin dalam bidang pendidikan, membentuk piawaian industri dan mempengaruhi pembangunan pendidikan global.",
              requirements: [
                "Menjadi pensyarah kanan L2 sekurang-kurangnya 2 tahun",
                "Berjaya membangunkan dan mengendalikan sekurang-kurangnya 5 siri kursus",
                "Saiz pasukan pengajar mencapai lebih daripada 20 orang",
                "Mempunyai pengaruh akademik yang ketara dalam bidang",
                "Lulus penilaian komprehensif pengerusi akademik",
                "Menunjukkan pemikiran strategik dan wawasan industri",
                "Mempunyai kemahiran komunikasi dan kerjasama rentas budaya",
              ],
              benefits: [
                "Bertanggungjawab untuk pembinaan dan pembangunan bidang keseluruhan",
                "Memimpin pembangunan bahan dan piawaian",
                "Menetapkan piawaian akreditasi antarabangsa",
                "Menjadi penanda aras akademik industri",
                "Nisbah perkongsian hasil meningkat kepada 70%",
                "Menerima sokongan peringkat tertinggi platform",
                "Menyertai keputusan strategik platform",
                "Menikmati sumber dan sokongan akademik eksklusif",
                "Menerima jemputan ke persidangan dan acara akademik antarabangsa",
                "Membina jenama dan pengaruh akademik peribadi",
              ],
              growth: "Sebagai pengerusi akademik, anda bukan sahaja seorang guru tetapi juga pemimpin dalam bidang pendidikan. Anda akan membentuk piawaian industri, mempengaruhi pembangunan pendidikan global, dan menjadi penanda aras akademik antarabangsa yang sebenar. Ini adalah cara baharu anda untuk mempengaruhi dunia. Pengetahuan dan pengalaman anda akan tersebar ke seluruh dunia melalui platform WCU, mempengaruhi pertumbuhan dan pembangunan pelajar yang tidak terkira.",
            },
          },
        ],
        sections: {
          requirements: "Keperluan",
          benefits: "Faedah Teras",
          growth: "Laluan Pertumbuhan",
        },
        cta: {
          title: "Bersedia untuk Memulakan Perjalanan Pembangunan Kerjaya Anda?",
          description: "Sertai WCU, mulakan perjalanan pengajaran antarabangsa anda, bermula sebagai pensyarah bertauliah, dan berkembang secara beransur-ansur menjadi pendidik yang mempengaruhi dunia",
          button: "Sertai WCU Sekarang",
        },
      },
    },
  },
};
