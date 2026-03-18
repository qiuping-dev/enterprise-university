import type { LocaleResourceMap } from "./types";

export const aiAssessmentResources: LocaleResourceMap = {
  "zh-CN": {
    pages: {
      aiAssessment: {
        header: {
          title: "评测与认证中心",
          subtitle: "权威的能力评估与区块链证书体系",
        },
        assessmentCard: {
          title: "能力评测",
          description:
            "通过 AI 自适应测试系统，全方位评估您的专业技能与综合素质。支持代码实战、逻辑推演及案例分析。",
          tests: ["Python 进阶编程", "商业数据分析 L2", "AI 产品经理基础"],
          button: "开始测试",
        },
        certificationCard: {
          title: "我的证书",
          description: "基于区块链技术确权的数字证书，支持一键分享至 LinkedIn 等职业社交平台。",
          certificateTitle: "高级数据分析师认证",
          issueDate: "颁发日期: 2024/01/15",
          share: "分享",
          viewAll: "查看所有证书",
        },
      },
    },
  },
  "en-US": {
    pages: {
      aiAssessment: {
        header: {
          title: "Assessment and Certification Center",
          subtitle: "An authoritative capability evaluation and blockchain certificate system",
        },
        assessmentCard: {
          title: "Capability Assessment",
          description:
            "Use the AI adaptive testing system to comprehensively assess your professional skills and overall competence. Supports coding practice, logical reasoning, and case analysis.",
          tests: ["Advanced Python Programming", "Business Data Analysis L2", "AI Product Manager Fundamentals"],
          button: "Start Test",
        },
        certificationCard: {
          title: "My Certificates",
          description:
            "Digitally verified certificates secured by blockchain technology, with one-click sharing to professional networks such as LinkedIn.",
          certificateTitle: "Senior Data Analyst Certification",
          issueDate: "Issued on: 2024/01/15",
          share: "Share",
          viewAll: "View All Certificates",
        },
      },
    },
  },
  "ms-MY": {
    pages: {
      aiAssessment: {
        header: {
          title: "Pusat Penilaian dan Pensijilan",
          subtitle: "Sistem penilaian keupayaan dan sijil blockchain yang berwibawa",
        },
        assessmentCard: {
          title: "Penilaian Keupayaan",
          description:
            "Melalui sistem ujian adaptif AI, nilai kemahiran profesional dan keupayaan menyeluruh anda secara menyeluruh. Menyokong amali kod, penaakulan logik, dan analisis kes.",
          tests: ["Pengaturcaraan Python Lanjutan", "Analisis Data Perniagaan L2", "Asas Pengurus Produk AI"],
          button: "Mula Ujian",
        },
        certificationCard: {
          title: "Sijil Saya",
          description:
            "Sijil digital yang disahkan melalui teknologi blockchain dan boleh dikongsi ke platform profesional seperti LinkedIn dengan satu klik.",
          certificateTitle: "Pensijilan Penganalisis Data Kanan",
          issueDate: "Tarikh dikeluarkan: 2024/01/15",
          share: "Kongsi",
          viewAll: "Lihat Semua Sijil",
        },
      },
    },
  },
};
