import type { LocaleResourceMap } from "./types";

export const aiKnowledgeResources: LocaleResourceMap = {
  "zh-CN": {
    pages: {
      aiKnowledge: {
        header: {
          title: "课程与知识图谱",
          subtitle: "构建您的个性化知识网络",
        },
        categories: ["人工智能基础", "数据科学", "商业智能", "创新管理"],
        graph: {
          coreLabel: "AI Core",
          nodePrefix: "知识节点",
          mastered: "已掌握",
          locked: "待解锁",
        },
        courseList: {
          title: "推荐学习路径",
          nodeSuffix: "个知识点",
          progressPrefix: "已完成",
          button: "查看完整图谱",
        },
        courses: [
          { title: "机器学习导论", nodes: 12, level: "L1", progress: 100 },
          { title: "神经网络架构", nodes: 24, level: "L2", progress: 65 },
          { title: "强化学习应用", nodes: 18, level: "L3", progress: 0 },
          { title: "自然语言处理", nodes: 32, level: "L3", progress: 0 },
        ],
      },
    },
  },
  "en-US": {
    pages: {
      aiKnowledge: {
        header: {
          title: "Courses and Knowledge Graph",
          subtitle: "Build your personalized knowledge network",
        },
        categories: ["AI Fundamentals", "Data Science", "Business Intelligence", "Innovation Management"],
        graph: {
          coreLabel: "AI Core",
          nodePrefix: "Knowledge Node",
          mastered: "Mastered",
          locked: "Locked",
        },
        courseList: {
          title: "Recommended Learning Path",
          nodeSuffix: "knowledge points",
          progressPrefix: "Completed",
          button: "View Full Graph",
        },
        courses: [
          { title: "Introduction to Machine Learning", nodes: 12, level: "L1", progress: 100 },
          { title: "Neural Network Architecture", nodes: 24, level: "L2", progress: 65 },
          { title: "Reinforcement Learning Applications", nodes: 18, level: "L3", progress: 0 },
          { title: "Natural Language Processing", nodes: 32, level: "L3", progress: 0 },
        ],
      },
    },
  },
  "ms-MY": {
    pages: {
      aiKnowledge: {
        header: {
          title: "Kursus dan Graf Pengetahuan",
          subtitle: "Bina rangkaian pengetahuan peribadi anda",
        },
        categories: ["Asas AI", "Sains Data", "Kecerdasan Perniagaan", "Pengurusan Inovasi"],
        graph: {
          coreLabel: "Teras AI",
          nodePrefix: "Nod Pengetahuan",
          mastered: "Dikuasai",
          locked: "Belum Dibuka",
        },
        courseList: {
          title: "Laluan Pembelajaran Disyorkan",
          nodeSuffix: "titik pengetahuan",
          progressPrefix: "Selesai",
          button: "Lihat Graf Penuh",
        },
        courses: [
          { title: "Pengenalan kepada Pembelajaran Mesin", nodes: 12, level: "L1", progress: 100 },
          { title: "Seni Bina Rangkaian Neural", nodes: 24, level: "L2", progress: 65 },
          { title: "Aplikasi Pembelajaran Pengukuhan", nodes: 18, level: "L3", progress: 0 },
          { title: "Pemprosesan Bahasa Semula Jadi", nodes: 32, level: "L3", progress: 0 },
        ],
      },
    },
  },
};
