import type { LocaleResourceMap } from "./types";

export const newsInsightsResources: LocaleResourceMap = {
  "zh-CN": {
    newsInsights: {
      hero: {
        title: "新闻与洞察",
        subtitle: "追踪WCU全球动态、行业前沿趋势与专家深度观点，助力知识经济时代的持续成长",
      },
      announcements: {
        title: "最新公告",
        viewAll: "查看全部",
        items: [
          {
            category: "教学大纲更新",
            title: "《全球绿色领导力》专项教学大纲正式发布",
            description: "基于WCU\"可持续发展与绿色增长\"核心领域，联合12国专家打造，涵盖ESG战略、循环经济实践等前沿内容。",
            date: "2024年5月15日",
            viewDetails: "查看详情",
          },
          {
            category: "认证合作",
            title: "WCU与东南亚高等教育联盟达成认证互认协议",
            description: "双方将实现教学大纲标准、微证书体系互认，进一步扩大WCU在东南亚地区的教育影响力。",
            date: "2024年5月8日",
            viewDetails: "查看详情",
          },
          {
            category: "研究成果",
            title: "《2024全球企业学习趋势报告》重磅发布",
            description: "基于500+全球企业调研，揭示AI驱动学习、混合式培训等核心趋势，为组织人才发展提供数据支撑。",
            date: "2024年5月1日",
            viewDetails: "查看详情",
          },
        ],
      },
      events: {
        title: "活动预告",
        register: "预约报名",
        items: [
          {
            type: "线上研讨会",
            date: "6月5日 19:00",
            title: "AI如何重塑企业培训体系？实战案例解析",
            description: "邀请微软AI教育团队与WCU专家，分享AI在员工技能诊断、个性化学习路径设计中的应用。",
            button: "立即预约",
          },
          {
            type: "年度峰会",
            date: "7月18-20日",
            title: "2024全球知识经济峰会（迪拜站）",
            description: "聚焦\"可持续发展与数字化转型\"，汇聚30+全球行业领袖、500+参会者的跨国交流平台。",
            button: "查看议程",
          },
          {
            type: "实战工作坊",
            date: "6月22日 14:00",
            title: "微证书设计与企业人才认证体系搭建",
            description: "针对HR与培训管理者，手把手教学微证书开发流程，对接WCU全球认证标准。",
            button: "报名参与",
          },
        ],
      },
      insights: {
        title: "精选洞见",
        more: "更多观点",
        items: [
          {
            author: "马克·陈（WCU知识经济研究院院长）",
            date: "2024-04-25",
            title: "知识经济时代，企业如何构建\"终身学习型组织\"？",
            description: "在知识迭代加速的今天，传统培训模式已无法满足需求。企业需从\"一次性培训\"转向\"持续学习生态\"，结合微证书、AI学习路径与跨部门协作，让学习融入业务场景...",
            readMore: "阅读全文",
            imageAlt: "知识经济与人才发展",
          },
          {
            author: "李敏（WCU数字化学习实验室主任）",
            date: "2024-04-18",
            title: "混合式学习的下一个十年：从\"工具融合\"到\"体验重构\"",
            description: "混合式学习不再是\"线上+线下\"的简单叠加，而是通过VR实景模拟、AI互动辅导、社群协作等方式，构建沉浸式学习体验。WCU的实践表明，重构后的混合式学习能提升40%的知识留存率...",
            readMore: "阅读全文",
            imageAlt: "数字化学习趋势",
          },
        ],
      },
      newsletter: {
        title: "订阅WCU通讯",
        description: "第一时间获取最新研究报告、活动预告与行业洞察，助力您的专业成长与组织发展",
        emailPlaceholder: "请输入您的邮箱地址",
        subscribe: "立即订阅",
        privacy: "我们尊重您的隐私，不会向第三方分享您的信息",
      },
    },
  },
  "en-US": {
    newsInsights: {
      hero: {
        title: "News & Insights",
        subtitle: "Track WCU global dynamics, industry trends, and expert insights to support continuous growth in the knowledge economy era",
      },
      announcements: {
        title: "Latest Announcements",
        viewAll: "View All",
        items: [
          {
            category: "Curriculum Update",
            title: "Specialized Curriculum for 'Global Green Leadership' Officially Released",
            description: "Based on WCU's core area of 'Sustainable Development and Green Growth', developed in collaboration with experts from 12 countries, covering cutting-edge content such as ESG strategy and circular economy practices.",
            date: "May 15, 2024",
            viewDetails: "View Details",
          },
          {
            category: "Certification Partnership",
            title: "WCU Reaches Mutual Recognition Agreement with Southeast Asian Higher Education Alliance",
            description: "Both parties will achieve mutual recognition of curriculum standards and micro-credential systems, further expanding WCU's educational influence in Southeast Asia.",
            date: "May 8, 2024",
            viewDetails: "View Details",
          },
          {
            category: "Research Findings",
            title: "2024 Global Corporate Learning Trends Report Released",
            description: "Based on research from 500+ global enterprises, revealing core trends such as AI-driven learning and blended training, providing data support for organizational talent development.",
            date: "May 1, 2024",
            viewDetails: "View Details",
          },
        ],
      },
      events: {
        title: "Upcoming Events",
        register: "Register Now",
        items: [
          {
            type: "Online Webinar",
            date: "June 5, 19:00",
            title: "How AI Reshapes Corporate Training Systems? Case Study Analysis",
            description: "Inviting Microsoft AI Education Team and WCU experts to share applications of AI in employee skill diagnosis and personalized learning path design.",
            button: "Register Now",
          },
          {
            type: "Annual Summit",
            date: "July 18-20",
            title: "2024 Global Knowledge Economy Summit (Dubai)",
            description: "Focusing on 'Sustainable Development and Digital Transformation', bringing together 30+ global industry leaders and 500+ participants in a cross-border exchange platform.",
            button: "View Agenda",
          },
          {
            type: "Workshop",
            date: "June 22, 14:00",
            title: "Micro-Credential Design and Corporate Talent Certification System Development",
            description: "For HR and training managers, hands-on teaching of micro-credential development processes, aligned with WCU global certification standards.",
            button: "Register",
          },
        ],
      },
      insights: {
        title: "Featured Insights",
        more: "More Insights",
        items: [
          {
            author: "Mark Chen (Director, WCU Knowledge Economy Research Institute)",
            date: "2024-04-25",
            title: "How Can Enterprises Build 'Lifelong Learning Organizations' in the Knowledge Economy Era?",
            description: "In today's rapidly evolving knowledge landscape, traditional training models can no longer meet demands. Enterprises need to shift from 'one-time training' to 'continuous learning ecosystems', combining micro-credentials, AI learning paths, and cross-departmental collaboration to integrate learning into business scenarios...",
            readMore: "Read More",
            imageAlt: "Knowledge Economy and Talent Development",
          },
          {
            author: "Li Min (Director, WCU Digital Learning Laboratory)",
            date: "2024-04-18",
            title: "The Next Decade of Blended Learning: From 'Tool Integration' to 'Experience Reconstruction'",
            description: "Blended learning is no longer a simple combination of 'online + offline', but rather building immersive learning experiences through VR simulation, AI interactive tutoring, and community collaboration. WCU's practice shows that reconstructed blended learning can improve knowledge retention by 40%...",
            readMore: "Read More",
            imageAlt: "Digital Learning Trends",
          },
        ],
      },
      newsletter: {
        title: "Subscribe to WCU Newsletter",
        description: "Get the latest research reports, event announcements, and industry insights first, supporting your professional growth and organizational development",
        emailPlaceholder: "Enter your email address",
        subscribe: "Subscribe Now",
        privacy: "We respect your privacy and will not share your information with third parties",
      },
    },
  },
  "ms-MY": {
    newsInsights: {
      hero: {
        title: "Berita & Wawasan",
        subtitle: "Mengesan dinamik global WCU, trend industri, dan wawasan pakar untuk menyokong pertumbuhan berterusan dalam era ekonomi pengetahuan",
      },
      announcements: {
        title: "Pengumuman Terkini",
        viewAll: "Lihat Semua",
        items: [
          {
            category: "Kemaskini Kurikulum",
            title: "Kurikulum Khusus untuk 'Kepimpinan Hijau Global' Dikeluarkan Secara Rasmi",
            description: "Berdasarkan bidang teras WCU 'Pembangunan Mampan dan Pertumbuhan Hijau', dibangunkan dalam kerjasama dengan pakar dari 12 negara, merangkumi kandungan terkini seperti strategi ESG dan amalan ekonomi bulatan.",
            date: "15 Mei 2024",
            viewDetails: "Lihat Butiran",
          },
          {
            category: "Perkongsian Pensijilan",
            title: "WCU Mencapai Perjanjian Pengiktirafan Bersama dengan Perikatan Pendidikan Tinggi Asia Tenggara",
            description: "Kedua-dua pihak akan mencapai pengiktirafan bersama standard kurikulum dan sistem mikro-kredensial, seterusnya memperluas pengaruh pendidikan WCU di Asia Tenggara.",
            date: "8 Mei 2024",
            viewDetails: "Lihat Butiran",
          },
          {
            category: "Penemuan Penyelidikan",
            title: "Laporan Trend Pembelajaran Korporat Global 2024 Dikeluarkan",
            description: "Berdasarkan penyelidikan dari 500+ perusahaan global, mendedahkan trend teras seperti pembelajaran dipacu AI dan latihan bercampur, menyediakan sokongan data untuk pembangunan bakat organisasi.",
            date: "1 Mei 2024",
            viewDetails: "Lihat Butiran",
          },
        ],
      },
      events: {
        title: "Acara Akan Datang",
        register: "Daftar Sekarang",
        items: [
          {
            type: "Webinar Dalam Talian",
            date: "5 Jun, 19:00",
            title: "Bagaimana AI Membentuk Semula Sistem Latihan Korporat? Analisis Kajian Kes",
            description: "Menjemput Pasukan Pendidikan AI Microsoft dan pakar WCU untuk berkongsi aplikasi AI dalam diagnosis kemahiran pekerja dan reka bentuk laluan pembelajaran peribadi.",
            button: "Daftar Sekarang",
          },
          {
            type: "Persidangan Tahunan",
            date: "18-20 Julai",
            title: "Persidangan Ekonomi Pengetahuan Global 2024 (Dubai)",
            description: "Memfokuskan pada 'Pembangunan Mampan dan Transformasi Digital', menghimpunkan 30+ pemimpin industri global dan 500+ peserta dalam platform pertukaran rentas sempadan.",
            button: "Lihat Agenda",
          },
          {
            type: "Bengkel",
            date: "22 Jun, 14:00",
            title: "Reka Bentuk Mikro-Kredensial dan Pembangunan Sistem Pensijilan Bakat Korporat",
            description: "Untuk HR dan pengurus latihan, pengajaran hands-on proses pembangunan mikro-kredensial, selaras dengan standard pensijilan global WCU.",
            button: "Daftar",
          },
        ],
      },
      insights: {
        title: "Wawasan Pilihan",
        more: "Lebih Banyak Wawasan",
        items: [
          {
            author: "Mark Chen (Pengarah, Institut Penyelidikan Ekonomi Pengetahuan WCU)",
            date: "2024-04-25",
            title: "Bagaimana Perusahaan Boleh Membina 'Organisasi Pembelajaran Sepanjang Hayat' dalam Era Ekonomi Pengetahuan?",
            description: "Dalam landskap pengetahuan yang berkembang pesat hari ini, model latihan tradisional tidak lagi dapat memenuhi permintaan. Perusahaan perlu beralih dari 'latihan sekali' kepada 'ekosistem pembelajaran berterusan', menggabungkan mikro-kredensial, laluan pembelajaran AI, dan kolaborasi merentas jabatan untuk mengintegrasikan pembelajaran ke dalam senario perniagaan...",
            readMore: "Baca Lagi",
            imageAlt: "Ekonomi Pengetahuan dan Pembangunan Bakat",
          },
          {
            author: "Li Min (Pengarah, Makmal Pembelajaran Digital WCU)",
            date: "2024-04-18",
            title: "Dekad Seterusnya Pembelajaran Bercampur: Dari 'Integrasi Alat' kepada 'Pembinaan Semula Pengalaman'",
            description: "Pembelajaran bercampur bukan lagi gabungan mudah 'dalam talian + luar talian', tetapi membina pengalaman pembelajaran mendalam melalui simulasi VR, tutor interaktif AI, dan kolaborasi komuniti. Amalan WCU menunjukkan bahawa pembelajaran bercampur yang dibina semula boleh meningkatkan pengekalan pengetahuan sebanyak 40%...",
            readMore: "Baca Lagi",
            imageAlt: "Trend Pembelajaran Digital",
          },
        ],
      },
      newsletter: {
        title: "Langgan Buletin WCU",
        description: "Dapatkan laporan penyelidikan terkini, pengumuman acara, dan wawasan industri terlebih dahulu, menyokong pertumbuhan profesional dan pembangunan organisasi anda",
        emailPlaceholder: "Masukkan alamat e-mel anda",
        subscribe: "Langgan Sekarang",
        privacy: "Kami menghormati privasi anda dan tidak akan berkongsi maklumat anda dengan pihak ketiga",
      },
    },
  },
};
