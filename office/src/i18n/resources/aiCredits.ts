import type { LocaleResourceMap } from "./types";

export const aiCreditsResources: LocaleResourceMap = {
  "zh-CN": {
    pages: {
      aiCredits: {
        header: {
          title: "学时与学分管理",
          subtitle: "实时追踪您的学习足迹与学术成就",
        },
        stats: [
          { label: "累计学时", value: "328", unit: "小时" },
          { label: "已修学分", value: "42.5", unit: "分" },
          { label: "课程完成", value: "12", unit: "门" },
          { label: "当前排名", value: "Top 5%", unit: "" },
        ],
        historySection: {
          title: "修读记录",
          creditSuffix: "学分",
          hourSuffix: "h",
          items: [
            {
              course: "人工智能基础与伦理",
              credit: 3.0,
              hours: 48,
              date: "2024-03-15",
              status: "已完成",
              statusKey: "completed",
            },
            {
              course: "高级深度学习实战",
              credit: 4.5,
              hours: 72,
              date: "2024-02-20",
              status: "已完成",
              statusKey: "completed",
            },
            {
              course: "商业数据分析",
              credit: 2.0,
              hours: 32,
              date: "2024-01-10",
              status: "已完成",
              statusKey: "completed",
            },
            {
              course: "数字化转型策略",
              credit: 3.0,
              hours: 48,
              date: "进行中",
              status: "进行中",
              statusKey: "inProgress",
            },
          ],
        },
        progressCard: {
          title: "毕业进度",
          description: "距离获得高级证书还需 12.5 学分",
          percentage: "75%",
          button: "查看培养方案",
        },
      },
    },
  },
  "en-US": {
    pages: {
      aiCredits: {
        header: {
          title: "Credit and Learning Hour Management",
          subtitle: "Track your learning journey and academic achievements in real time",
        },
        stats: [
          { label: "Total Learning Hours", value: "328", unit: "hrs" },
          { label: "Credits Earned", value: "42.5", unit: "pts" },
          { label: "Courses Completed", value: "12", unit: "courses" },
          { label: "Current Ranking", value: "Top 5%", unit: "" },
        ],
        historySection: {
          title: "Study Record",
          creditSuffix: "credits",
          hourSuffix: "h",
          items: [
            {
              course: "AI Fundamentals and Ethics",
              credit: 3.0,
              hours: 48,
              date: "2024-03-15",
              status: "Completed",
              statusKey: "completed",
            },
            {
              course: "Advanced Deep Learning Practice",
              credit: 4.5,
              hours: 72,
              date: "2024-02-20",
              status: "Completed",
              statusKey: "completed",
            },
            {
              course: "Business Data Analysis",
              credit: 2.0,
              hours: 32,
              date: "2024-01-10",
              status: "Completed",
              statusKey: "completed",
            },
            {
              course: "Digital Transformation Strategy",
              credit: 3.0,
              hours: 48,
              date: "In Progress",
              status: "In Progress",
              statusKey: "inProgress",
            },
          ],
        },
        progressCard: {
          title: "Graduation Progress",
          description: "You still need 12.5 credits to earn the advanced certificate",
          percentage: "75%",
          button: "View Program Plan",
        },
      },
    },
  },
  "ms-MY": {
    pages: {
      aiCredits: {
        header: {
          title: "Pengurusan Jam Pembelajaran dan Kredit",
          subtitle: "Jejaki perjalanan pembelajaran dan pencapaian akademik anda secara masa nyata",
        },
        stats: [
          { label: "Jumlah Jam Pembelajaran", value: "328", unit: "jam" },
          { label: "Kredit Diperoleh", value: "42.5", unit: "mata" },
          { label: "Kursus Selesai", value: "12", unit: "kursus" },
          { label: "Kedudukan Semasa", value: "Top 5%", unit: "" },
        ],
        historySection: {
          title: "Rekod Pengajian",
          creditSuffix: "kredit",
          hourSuffix: "j",
          items: [
            {
              course: "Asas dan Etika AI",
              credit: 3.0,
              hours: 48,
              date: "2024-03-15",
              status: "Selesai",
              statusKey: "completed",
            },
            {
              course: "Amali Pembelajaran Mendalam Lanjutan",
              credit: 4.5,
              hours: 72,
              date: "2024-02-20",
              status: "Selesai",
              statusKey: "completed",
            },
            {
              course: "Analisis Data Perniagaan",
              credit: 2.0,
              hours: 32,
              date: "2024-01-10",
              status: "Selesai",
              statusKey: "completed",
            },
            {
              course: "Strategi Transformasi Digital",
              credit: 3.0,
              hours: 48,
              date: "Sedang Berjalan",
              status: "Sedang Berjalan",
              statusKey: "inProgress",
            },
          ],
        },
        progressCard: {
          title: "Kemajuan Graduasi",
          description: "Anda masih memerlukan 12.5 kredit untuk memperoleh sijil lanjutan",
          percentage: "75%",
          button: "Lihat Pelan Pengajian",
        },
      },
    },
  },
};
