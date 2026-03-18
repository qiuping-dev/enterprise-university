import type { LocaleResourceMap } from "./types";

export const professorBenefitDetailResources: LocaleResourceMap = {
  "zh-CN": {
    pages: {
      professorBenefitDetail: {
        hero: {
          backButton: "返回权益页面",
          title: "教授加入 WCU 可获得的具体权益",
          subtitle: "全方位的支持体系，助力您的学术事业迈向新高度",
          joinButton: "立即加入WCU",
        },
        benefits: [
          {
            kind: "visibility",
            title: "全球曝光与学术影响力提升",
            description: "加入WCU后，您的学术影响力将获得全方位的提升",
            overview:
              "通过WCU平台，您的学术成果和个人品牌将获得全球范围内的曝光机会，让您的名字出现在全球学习网络中，而不只是局限在教务系统里。",
            features: [
              "个人主页 + 讲师档案公开展示，提升个人品牌知名度",
              "全球企业大学、商学院、机构可搜索到您的课程领域",
              "有机会被邀请授课、论坛、讲座、研究共著",
              "您的名字，将出现在全球学习网络中，而不只是教务系统里",
            ],
            highlights: [
              {
                title: "全球可见性",
                desc: "您的课程和研究成果将被全球数千家机构搜索和发现",
              },
              {
                title: "品牌建设",
                desc: "专业的个人主页展示您的学术背景和教学成果",
              },
              {
                title: "合作机会",
                desc: "获得来自全球的授课邀请和研究合作机会",
              },
              {
                title: "影响力扩展",
                desc: "从单一院校扩展到全球教育网络的影响力",
              },
            ],
          },
          {
            kind: "coursePublishing",
            title: "发布课程·培训·学分制教学",
            description: "WCU为您提供完整的课程发布与教学支持体系",
            overview:
              "您专注于教学专业内容，WCU负责将您的知识体系化、国际化，并推广到全球市场。我们提供从课程设计到认证发证的完整支持。",
            table: [
              { you: "大纲、经验、研究成果", wcu: "转为可认证课程包" },
              { you: "教学视频 / 课堂内容", wcu: "WCU负责制作润色上架" },
              { you: "出题与评卷参与", wcu: "AI + WCU考试中心审核发证" },
            ],
            process: [
              {
                step: "1",
                title: "内容提交",
                desc: "您提供课程大纲、教学经验和研究成果",
              },
              {
                step: "2",
                title: "课程开发",
                desc: "WCU团队将内容转化为标准化、可认证的课程包",
              },
              {
                step: "3",
                title: "制作上架",
                desc: "专业的视频制作和内容润色，确保课程质量",
              },
              {
                step: "4",
                title: "认证发证",
                desc: "AI辅助的考试系统和WCU认证中心审核发证",
              },
            ],
            summary: "您负责教学专业，WCU负责体系化、国际上架、全球售课",
          },
          {
            kind: "researchIntegration",
            title: "学术研究 × 企业项目深度链接",
            description: "学术研究与产业实践深度融合，让研究成果产生实际价值",
            overview:
              "通过WCU平台，您的研究不再止于论文，而是转化为产业可落地的标准知识。与企业深度合作，实现产学研一体化。",
            features: [
              {
                icon: "handshake",
                title: "企业人才培养项目",
                desc: "参与企业人才培养计划，将学术理论应用于实践，培养符合企业需求的专业人才",
              },
              {
                icon: "arrowRight",
                title: "联合课题研究",
                desc: "与企业共同开展研究项目，实现产学研结合，研究成果直接服务于产业发展",
              },
              {
                icon: "graduationCap",
                title: "双导师体系",
                desc: "学术导师与企业导师共同指导，培养既懂理论又懂实践的复合型人才",
              },
              {
                icon: "book",
                title: "白皮书共署名",
                desc: "研究成果以白皮书形式发布，扩大影响力，建立行业权威性",
              },
            ],
            benefits: [
              "研究成果直接应用于产业实践",
              "获得企业资源和支持",
              "建立产学研合作网络",
              "提升研究的实际价值和影响力",
            ],
            summary: "研究不再止于论文，将成为产业可落地的标准知识",
          },
          {
            kind: "valueReturn",
            title: "价值回报体系",
            description: "多元化的价值实现方式，让您的知识创造持续影响力",
            overview:
              "通过多元化的价值实现方式，您的专业贡献将获得相应的认可与回报。WCU提供多种价值回报渠道，让您的教学和研究工作获得持续的价值认可。",
            revenueTypes: [
              {
                icon: "clock",
                title: "授课价值回报",
                desc: "按时长 / 项目计费，灵活的价值实现方式",
                details: "根据授课时长或项目规模，获得相应的价值认可",
              },
              {
                icon: "globe",
                title: "课程分享分成",
                desc: "学员越多、影响力越可持续，长期价值积累",
                details:
                  "课程上线后，每增加一名学员，您的专业影响力都将得到提升，实现长期价值积累",
              },
              {
                icon: "user",
                title: "导师指导回报",
                desc: "一对一指导、职涯辅导，个性化服务价值",
                details: "为学员提供个性化指导服务，按服务时长或项目获得相应回报",
              },
              {
                icon: "handshake",
                title: "合作价值回报",
                desc: "研究成果应用 + 贡献认可，知识价值实现",
                details: "研究成果转化为实际应用价值，获得合作认可和贡献回报",
              },
            ],
            summary: "知识价值得到充分认可，实现专业贡献的最大化",
          },
          {
            kind: "flexibleTeaching",
            title: "灵活授课时间，不受地域限制",
            description: "打破传统教学的时间与空间束缚，自由安排授课时间",
            overview:
              "WCU平台支持灵活的授课方式，让您摆脱传统教学的时间与空间限制。您可以自由安排授课时间，不受固定课表限制；支持在线教学，无论身处何地都能开展教学；课程采用录播 + 直播相结合的方式，让您的时间安排更加灵活。",
            features: [
              {
                icon: "clock",
                title: "自由安排授课时间",
                desc: "不受固定课表限制，您可以根据自己的节奏和安排，自由选择授课时间。无论是工作日还是周末，白天还是夜晚，都可以灵活安排。",
                details: "完全自主的时间管理，让教学与生活完美平衡",
              },
              {
                icon: "globe",
                title: "在线教学突破地域限制",
                desc: "支持在线教学，无论您身处何地，都能开展教学。无需到校，无需固定教室，真正实现“随时随地教学”。",
                details: "打破地理边界，让您的知识触达全球学员",
              },
              {
                icon: "book",
                title: "录播 + 直播灵活组合",
                desc: "课程采用录播 + 直播相结合的方式，您可以提前录制课程内容，也可以实时直播授课，时间安排更加自主。",
                details: "多种教学形式灵活切换，满足不同教学需求",
              },
              {
                icon: "user",
                title: "异步教学支持",
                desc: "学员可以随时学习，不受时间限制。您可以在方便的时候录制课程，学员在方便的时候学习，实现真正的异步教学。",
                details: "一次录制，多次复用，最大化时间价值",
              },
            ],
            benefits: [
              "完全自主的时间管理，教学与生活完美平衡",
              "不受地域限制，全球学员都能参与您的课程",
              "多种教学形式灵活切换，满足不同教学需求",
              "一次录制多次复用，最大化时间价值",
              "真正实现“我的时间我做主”",
            ],
            summary: "打破传统教学的时间与空间束缚，真正实现“我的时间我做主”",
          },
        ],
        sections: {
          coreBenefits: "核心权益",
          highlights: "亮点展示",
          collaborationFlow: "合作流程",
          detailedProcess: "详细流程",
          cooperationModels: "合作方式",
          coreAdvantages: "核心优势",
          valueReturnTypes: "价值回报类型",
          coreFunctions: "核心功能",
          tableYouProvide: "您提供",
          tableWcuSupport: "WCU支持",
        },
        cta: {
          title: "准备好加入WCU了吗？",
          description: "立即加入WCU，开启您的国际化教学与研究之旅",
          button: "立即加入WCU",
        },
      },
    },
  },
  "en-US": {
    pages: {
      professorBenefitDetail: {
        hero: {
          backButton: "Back to Benefits",
          title: "Detailed Benefits Professors Gain by Joining WCU",
          subtitle:
            "A full-spectrum support system to help your academic career reach new heights.",
          joinButton: "Join WCU Now",
        },
        benefits: [
          {
            kind: "visibility",
            title: "Global Visibility and Academic Influence",
            description:
              "Joining WCU elevates your academic influence in a comprehensive way.",
            overview:
              "Through the WCU platform, your academic achievements and personal brand gain worldwide exposure, placing your name in a global learning network rather than limiting it to an internal university system.",
            features: [
              "Showcase your personal homepage and faculty profile to strengthen your brand",
              "Make your course domains discoverable by global corporate universities, business schools, and institutions",
              "Unlock opportunities for invited teaching, forums, lectures, and research collaboration",
              "Let your name appear across a global learning network, not only inside campus administration systems",
            ],
            highlights: [
              {
                title: "Global Discoverability",
                desc: "Your courses and research can be found by thousands of institutions worldwide",
              },
              {
                title: "Brand Building",
                desc: "A professional profile highlights your academic background and teaching achievements",
              },
              {
                title: "Collaboration Opportunities",
                desc: "Receive invitations for teaching engagements and research partnerships from around the world",
              },
              {
                title: "Expanded Influence",
                desc: "Grow your impact from a single institution to a global education network",
              },
            ],
          },
          {
            kind: "coursePublishing",
            title: "Publish Courses, Training, and Credit-bearing Teaching",
            description:
              "WCU provides a complete course publishing and teaching support system.",
            overview:
              "You focus on your subject expertise while WCU systemizes your knowledge, internationalizes it, and promotes it globally. We support the full journey from course design to certification issuance.",
            table: [
              { you: "Syllabus, experience, and research outcomes", wcu: "Turned into certifiable course packages" },
              { you: "Teaching videos / classroom materials", wcu: "Produced, polished, and launched by WCU" },
              { you: "Participation in question design and grading", wcu: "Reviewed and certified by AI + WCU Exam Center" },
            ],
            process: [
              {
                step: "1",
                title: "Submit Content",
                desc: "You provide your syllabus, teaching experience, and research achievements",
              },
              {
                step: "2",
                title: "Course Development",
                desc: "The WCU team converts the material into standardized, certifiable course packages",
              },
              {
                step: "3",
                title: "Production and Launch",
                desc: "Professional video production and content refinement ensure course quality",
              },
              {
                step: "4",
                title: "Certification Issuance",
                desc: "AI-assisted assessment and WCU certification review complete the issuance process",
              },
            ],
            summary:
              "You bring the academic expertise. WCU handles systemization, global launch, and international course distribution.",
          },
          {
            kind: "researchIntegration",
            title: "Deep Integration of Academic Research and Enterprise Projects",
            description:
              "Fuse academic research with industry practice so your work creates tangible value.",
            overview:
              "Through WCU, your research no longer stops at papers. It becomes practical, industry-ready knowledge standards. By working closely with enterprises, you can realize true integration of academia, industry, and research.",
            features: [
              {
                icon: "handshake",
                title: "Enterprise Talent Development Programs",
                desc: "Join enterprise talent initiatives and apply academic theory in real practice to cultivate in-demand professionals",
              },
              {
                icon: "arrowRight",
                title: "Joint Research Projects",
                desc: "Partner with enterprises on research projects so outcomes directly serve industrial development",
              },
              {
                icon: "graduationCap",
                title: "Dual-mentor System",
                desc: "Academic and enterprise mentors guide together to develop talent strong in both theory and practice",
              },
              {
                icon: "book",
                title: "Co-authored White Papers",
                desc: "Publish research outcomes as white papers to expand influence and build industry authority",
              },
            ],
            benefits: [
              "Apply research outcomes directly in industry practice",
              "Gain enterprise resources and support",
              "Build a collaborative academia-industry network",
              "Increase the practical value and influence of your research",
            ],
            summary:
              "Your research no longer ends with papers. It becomes actionable knowledge standards for industry.",
          },
          {
            kind: "valueReturn",
            title: "Value Return System",
            description:
              "Diversified pathways for realizing the ongoing value of your expertise.",
            overview:
              "Through multiple value realization channels, your professional contributions receive appropriate recognition and return. WCU offers several pathways so your teaching and research work can gain sustained value acknowledgment.",
            revenueTypes: [
              {
                icon: "clock",
                title: "Teaching-based Return",
                desc: "Flexible value realization based on teaching hours or project scope",
                details: "Receive corresponding recognition based on teaching duration or the size of a project",
              },
              {
                icon: "globe",
                title: "Course Revenue Sharing",
                desc: "The more learners you reach, the more sustainable your long-term influence becomes",
                details:
                  "After your course goes live, every additional learner strengthens your professional impact and accumulates long-term value",
              },
              {
                icon: "user",
                title: "Mentorship Return",
                desc: "One-on-one mentoring and career coaching create personalized service value",
                details:
                  "Provide personalized guidance and receive corresponding returns based on service time or project engagement",
              },
              {
                icon: "handshake",
                title: "Collaboration-based Return",
                desc: "Research application plus contribution recognition helps realize knowledge value",
                details:
                  "Convert research outcomes into practical application value and receive recognition and return for your contribution",
              },
            ],
            summary:
              "Your knowledge receives full recognition so the value of your professional contribution can be maximized.",
          },
          {
            kind: "flexibleTeaching",
            title: "Flexible Teaching Schedule Without Geographic Limits",
            description:
              "Break free from traditional constraints of time and space and teach on your own schedule.",
            overview:
              "The WCU platform supports flexible teaching formats so you can move beyond traditional limitations of time and location. Arrange your schedule freely without a fixed timetable, teach online from anywhere, and combine recorded with live sessions for greater flexibility.",
            features: [
              {
                icon: "clock",
                title: "Arrange Teaching Time Freely",
                desc: "Without a fixed class timetable, you can choose teaching hours based on your own rhythm and availability, whether weekdays, weekends, daytime, or evenings.",
                details: "Take full control of your schedule and balance teaching with life",
              },
              {
                icon: "globe",
                title: "Online Teaching Beyond Geography",
                desc: "Teach from anywhere without going to campus or relying on a fixed classroom, making true anywhere-anytime teaching possible.",
                details: "Break geographic boundaries and reach learners worldwide",
              },
              {
                icon: "book",
                title: "Flexible Blend of Recorded and Live Sessions",
                desc: "Combine pre-recorded content with live sessions so you can prepare ahead or teach in real time as needed.",
                details: "Switch between formats flexibly to match different teaching needs",
              },
              {
                icon: "user",
                title: "Support for Asynchronous Teaching",
                desc: "Learners can study anytime, and you can record when convenient, enabling true asynchronous teaching.",
                details: "Record once, reuse many times, and maximize the value of your time",
              },
            ],
            benefits: [
              "Enjoy complete schedule autonomy and a better teaching-life balance",
              "Reach learners globally without geographic limitations",
              "Switch flexibly across teaching formats to fit different needs",
              "Reuse recorded content repeatedly and maximize time value",
              "Truly make your own time yours to control",
            ],
            summary:
              "Break the limits of traditional teaching time and space, and truly make your own time yours to control.",
          },
        ],
        sections: {
          coreBenefits: "Core Benefits",
          highlights: "Highlights",
          collaborationFlow: "Collaboration Flow",
          detailedProcess: "Detailed Process",
          cooperationModels: "Cooperation Models",
          coreAdvantages: "Core Advantages",
          valueReturnTypes: "Value Return Types",
          coreFunctions: "Core Features",
          tableYouProvide: "You Provide",
          tableWcuSupport: "WCU Support",
        },
        cta: {
          title: "Ready to Join WCU?",
          description:
            "Join WCU now and begin your international journey in teaching and research.",
          button: "Join WCU Now",
        },
      },
    },
  },
  "ms-MY": {
    pages: {
      professorBenefitDetail: {
        hero: {
          backButton: "Kembali ke Bahagian Manfaat",
          title: "Manfaat Terperinci untuk Profesor yang Menyertai WCU",
          subtitle:
            "Sistem sokongan menyeluruh untuk membantu kerjaya akademik anda mencapai tahap baharu.",
          joinButton: "Sertai WCU Sekarang",
        },
        benefits: [
          {
            kind: "visibility",
            title: "Pendedahan Global dan Pengaruh Akademik",
            description:
              "Menyertai WCU membantu meningkatkan pengaruh akademik anda secara menyeluruh.",
            overview:
              "Melalui platform WCU, pencapaian akademik dan jenama peribadi anda memperoleh pendedahan bertaraf global, menjadikan nama anda sebahagian daripada rangkaian pembelajaran dunia, bukan terhad kepada sistem pentadbiran universiti sahaja.",
            features: [
              "Pamerkan laman peribadi dan profil pensyarah untuk mengukuhkan jenama anda",
              "Bidang kursus anda boleh dicari oleh universiti korporat, sekolah perniagaan, dan institusi global",
              "Buka peluang untuk jemputan mengajar, forum, syarahan, dan kerjasama penyelidikan",
              "Letakkan nama anda dalam rangkaian pembelajaran global, bukan hanya dalam sistem dalaman kampus",
            ],
            highlights: [
              {
                title: "Kebolehlihatan Global",
                desc: "Kursus dan penyelidikan anda boleh ditemui oleh ribuan institusi di seluruh dunia",
              },
              {
                title: "Pembinaan Jenama",
                desc: "Profil profesional menyerlahkan latar belakang akademik dan pencapaian pengajaran anda",
              },
              {
                title: "Peluang Kerjasama",
                desc: "Terima jemputan mengajar dan bekerjasama dalam penyelidikan dari seluruh dunia",
              },
              {
                title: "Pengaruh yang Diperluas",
                desc: "Luaskan impak anda daripada satu institusi kepada rangkaian pendidikan global",
              },
            ],
          },
          {
            kind: "coursePublishing",
            title: "Terbitkan Kursus, Latihan, dan Pengajaran Berasaskan Kredit",
            description:
              "WCU menyediakan sistem lengkap untuk penerbitan kursus dan sokongan pengajaran.",
            overview:
              "Anda memberi tumpuan kepada kepakaran akademik anda, manakala WCU menyusun, mengantarabangsakan, dan mempromosikan ilmu anda ke pasaran global. Kami menyokong keseluruhan proses daripada reka bentuk kursus hingga pengeluaran pensijilan.",
            table: [
              { you: "Silibus, pengalaman, dan hasil penyelidikan", wcu: "Ditukar menjadi pakej kursus yang boleh diperakui" },
              { you: "Video pengajaran / bahan kelas", wcu: "Diterbitkan, diperhalus, dan dilancarkan oleh WCU" },
              { you: "Penyertaan dalam pembinaan soalan dan pemarkahan", wcu: "Disemak dan diperakui oleh AI + Pusat Peperiksaan WCU" },
            ],
            process: [
              {
                step: "1",
                title: "Hantar Kandungan",
                desc: "Anda menyediakan silibus, pengalaman pengajaran, dan hasil penyelidikan anda",
              },
              {
                step: "2",
                title: "Pembangunan Kursus",
                desc: "Pasukan WCU menukarkan bahan tersebut kepada pakej kursus standard yang boleh diperakui",
              },
              {
                step: "3",
                title: "Produksi dan Pelancaran",
                desc: "Produksi video profesional dan penghalusan kandungan memastikan kualiti kursus",
              },
              {
                step: "4",
                title: "Pengeluaran Pensijilan",
                desc: "Penilaian dibantu AI dan semakan pensijilan WCU melengkapkan proses pengeluaran",
              },
            ],
            summary:
              "Anda membawa kepakaran akademik. WCU mengurus sistemisasi, pelancaran antarabangsa, dan pengedaran kursus global.",
          },
          {
            kind: "researchIntegration",
            title: "Integrasi Mendalam antara Penyelidikan Akademik dan Projek Perusahaan",
            description:
              "Satukan penyelidikan akademik dengan amalan industri agar hasil anda mencipta nilai nyata.",
            overview:
              "Melalui WCU, penyelidikan anda tidak lagi terhenti pada kertas kajian. Ia menjadi standard pengetahuan yang praktikal dan sedia diguna oleh industri. Dengan kerjasama rapat bersama perusahaan, anda boleh merealisasikan integrasi sebenar antara akademia, industri, dan penyelidikan.",
            features: [
              {
                icon: "handshake",
                title: "Program Pembangunan Bakat Perusahaan",
                desc: "Sertai inisiatif bakat perusahaan dan aplikasikan teori akademik dalam amalan sebenar untuk membangunkan profesional yang diperlukan industri",
              },
              {
                icon: "arrowRight",
                title: "Projek Penyelidikan Bersama",
                desc: "Bekerjasama dengan perusahaan dalam projek penyelidikan supaya hasilnya terus menyokong pembangunan industri",
              },
              {
                icon: "graduationCap",
                title: "Sistem Mentor Berganda",
                desc: "Mentor akademik dan perusahaan membimbing bersama untuk membentuk bakat yang kukuh dari segi teori dan amalan",
              },
              {
                icon: "book",
                title: "White Paper Ditulis Bersama",
                desc: "Terbitkan hasil penyelidikan sebagai white paper untuk memperluas pengaruh dan membina autoriti industri",
              },
            ],
            benefits: [
              "Aplikasikan hasil penyelidikan secara langsung dalam amalan industri",
              "Peroleh sumber dan sokongan perusahaan",
              "Bina rangkaian kerjasama akademia-industri",
              "Tingkatkan nilai praktikal dan pengaruh penyelidikan anda",
            ],
            summary:
              "Penyelidikan anda tidak lagi berakhir pada kertas kajian. Ia menjadi standard pengetahuan yang boleh dilaksanakan dalam industri.",
          },
          {
            kind: "valueReturn",
            title: "Sistem Pulangan Nilai",
            description:
              "Pelbagai laluan untuk merealisasikan nilai berterusan daripada kepakaran anda.",
            overview:
              "Melalui pelbagai saluran realisasi nilai, sumbangan profesional anda menerima pengiktirafan dan pulangan yang sewajarnya. WCU menawarkan beberapa laluan supaya kerja pengajaran dan penyelidikan anda menerima pengiktirafan nilai secara berterusan.",
            revenueTypes: [
              {
                icon: "clock",
                title: "Pulangan Berasaskan Pengajaran",
                desc: "Realisasi nilai yang fleksibel berdasarkan jam mengajar atau skop projek",
                details: "Terima pengiktirafan yang sepadan berdasarkan tempoh pengajaran atau saiz projek",
              },
              {
                icon: "globe",
                title: "Perkongsian Hasil Kursus",
                desc: "Semakin ramai pelajar anda capai, semakin mampan pengaruh jangka panjang anda",
                details:
                  "Selepas kursus anda dilancarkan, setiap pelajar tambahan mengukuhkan impak profesional anda dan mengumpul nilai jangka panjang",
              },
              {
                icon: "user",
                title: "Pulangan Mentorship",
                desc: "Bimbingan satu-satu dan bimbingan kerjaya mencipta nilai perkhidmatan yang diperibadikan",
                details:
                  "Berikan panduan yang diperibadikan dan terima pulangan berdasarkan tempoh perkhidmatan atau penglibatan projek",
              },
              {
                icon: "handshake",
                title: "Pulangan Berasaskan Kerjasama",
                desc: "Aplikasi penyelidikan dan pengiktirafan sumbangan membantu merealisasikan nilai ilmu",
                details:
                  "Tukarkan hasil penyelidikan kepada nilai aplikasi sebenar dan terima pengiktirafan serta pulangan atas sumbangan anda",
              },
            ],
            summary:
              "Ilmu anda menerima pengiktirafan penuh supaya nilai sumbangan profesional anda dapat dimaksimumkan.",
          },
          {
            kind: "flexibleTeaching",
            title: "Jadual Pengajaran Fleksibel Tanpa Had Geografi",
            description:
              "Bebaskan diri daripada kekangan masa dan ruang tradisional serta mengajar mengikut jadual anda sendiri.",
            overview:
              "Platform WCU menyokong format pengajaran yang fleksibel supaya anda boleh melangkaui batasan tradisional masa dan lokasi. Susun jadual anda secara bebas tanpa jadual tetap, ajar secara dalam talian dari mana-mana sahaja, dan gabungkan sesi rakaman dengan siaran langsung untuk fleksibiliti lebih tinggi.",
            features: [
              {
                icon: "clock",
                title: "Atur Masa Mengajar Secara Bebas",
                desc: "Tanpa jadual kelas tetap, anda boleh memilih masa mengajar berdasarkan rentak dan ketersediaan anda sendiri, sama ada hari bekerja, hujung minggu, siang, atau malam.",
                details: "Kawal jadual anda sepenuhnya dan seimbangkan pengajaran dengan kehidupan",
              },
              {
                icon: "globe",
                title: "Pengajaran Dalam Talian Melangkaui Sempadan",
                desc: "Ajar dari mana-mana sahaja tanpa perlu ke kampus atau bergantung pada bilik darjah tetap, menjadikan pengajaran bila-bila masa dan di mana-mana benar-benar mungkin.",
                details: "Pecahkan sempadan geografi dan capai pelajar di seluruh dunia",
              },
              {
                icon: "book",
                title: "Gabungan Fleksibel antara Rakaman dan Siaran Langsung",
                desc: "Gabungkan kandungan pra-rakam dengan sesi langsung supaya anda boleh membuat persediaan awal atau mengajar secara masa nyata mengikut keperluan.",
                details: "Beralih antara format dengan fleksibel untuk memenuhi keperluan pengajaran yang berbeza",
              },
              {
                icon: "user",
                title: "Sokongan untuk Pengajaran Asinkron",
                desc: "Pelajar boleh belajar pada bila-bila masa, dan anda boleh merakam apabila sesuai, membolehkan pengajaran asinkron sebenar.",
                details: "Rakam sekali, guna semula berkali-kali, dan maksimumkan nilai masa anda",
              },
            ],
            benefits: [
              "Nikmati autonomi jadual sepenuhnya dan keseimbangan kerja-kehidupan yang lebih baik",
              "Capai pelajar global tanpa had geografi",
              "Beralih dengan fleksibel antara format pengajaran untuk pelbagai keperluan",
              "Gunakan semula kandungan rakaman berkali-kali dan maksimumkan nilai masa",
              "Benar-benar menjadikan masa anda di bawah kawalan anda sendiri",
            ],
            summary:
              "Pecahkan batasan masa dan ruang pengajaran tradisional, dan benar-benar kawal masa anda sendiri.",
          },
        ],
        sections: {
          coreBenefits: "Manfaat Teras",
          highlights: "Sorotan",
          collaborationFlow: "Aliran Kerjasama",
          detailedProcess: "Proses Terperinci",
          cooperationModels: "Model Kerjasama",
          coreAdvantages: "Kelebihan Teras",
          valueReturnTypes: "Jenis Pulangan Nilai",
          coreFunctions: "Fungsi Teras",
          tableYouProvide: "Anda Sediakan",
          tableWcuSupport: "Sokongan WCU",
        },
        cta: {
          title: "Bersedia untuk Menyertai WCU?",
          description:
            "Sertai WCU sekarang dan mulakan perjalanan antarabangsa anda dalam pengajaran dan penyelidikan.",
          button: "Sertai WCU Sekarang",
        },
      },
    },
  },
};
