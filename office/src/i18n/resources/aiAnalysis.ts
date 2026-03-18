import type { LocaleResourceMap } from "./types";

export const aiAnalysisResources: LocaleResourceMap = {
  "zh-CN": {
    pages: {
      aiAnalysis: {
        header: {
          title: "全息智脑分析",
          subtitle: "基于深度学习算法的个人能力多维评估系统",
        },
        metrics: [
          { label: "本周学习时长", value: "28.5h", change: "+12%" },
          { label: "知识点掌握", value: "142个", change: "+5%" },
          { label: "专注度指数", value: "92.8", change: "+2.4%" },
          { label: "综合能力评分", value: "S级", change: "Top 5%" },
        ],
        learningTrend: {
          title: "学习投入与效率趋势",
          options: ["本周", "本月", "本学期"],
          scoreName: "学习效率",
          focusName: "专注度",
          data: [
            { name: "周一", hours: 2.5, score: 85, focus: 75 },
            { name: "周二", hours: 3.8, score: 88, focus: 82 },
            { name: "周三", hours: 4.2, score: 92, focus: 88 },
            { name: "周四", hours: 1.5, score: 82, focus: 65 },
            { name: "周五", hours: 5.0, score: 95, focus: 92 },
            { name: "周六", hours: 6.5, score: 98, focus: 95 },
            { name: "周日", hours: 4.0, score: 90, focus: 85 },
          ],
        },
        radar: {
          title: "六维能力模型",
          seriesName: "能力值",
          data: [
            { subject: "逻辑思维", A: 120, fullMark: 150 },
            { subject: "专注力", A: 98, fullMark: 150 },
            { subject: "记忆力", A: 86, fullMark: 150 },
            { subject: "创新能力", A: 99, fullMark: 150 },
            { subject: "知识广度", A: 85, fullMark: 150 },
            { subject: "执行力", A: 65, fullMark: 150 },
          ],
        },
        subjects: {
          title: "学科掌握度详情",
          scoreSuffix: "分",
          data: [
            { subject: "数学", score: 88, progress: 75 },
            { subject: "物理", score: 92, progress: 82 },
            { subject: "化学", score: 85, progress: 68 },
            { subject: "英语", score: 95, progress: 90 },
            { subject: "编程", score: 98, progress: 95 },
          ],
        },
        suggestions: {
          title: "AI 智能诊断建议",
          button: "生成详细诊断报告",
          items: [
            {
              title: "逻辑思维显著提升",
              description:
                "通过最近的数理逻辑训练，您的逻辑推演能力提升了 15%，建议继续保持“函数与方程”模块的强化练习。",
            },
            {
              title: "英语阅读专注度波动",
              description:
                "监测到周四下午的英语阅读训练中专注度下降，建议尝试“番茄工作法”，或调整到精力更充沛的时段进行。",
            },
          ],
        },
      },
    },
  },
  "en-US": {
    pages: {
      aiAnalysis: {
        header: {
          title: "Holographic AI Analysis",
          subtitle: "A multidimensional personal capability evaluation system powered by deep learning",
        },
        metrics: [
          { label: "Weekly Study Hours", value: "28.5h", change: "+12%" },
          { label: "Knowledge Points Mastered", value: "142", change: "+5%" },
          { label: "Focus Index", value: "92.8", change: "+2.4%" },
          { label: "Overall Capability Rating", value: "Grade S", change: "Top 5%" },
        ],
        learningTrend: {
          title: "Learning Investment and Efficiency Trend",
          options: ["This Week", "This Month", "This Semester"],
          scoreName: "Learning Efficiency",
          focusName: "Focus",
          data: [
            { name: "Mon", hours: 2.5, score: 85, focus: 75 },
            { name: "Tue", hours: 3.8, score: 88, focus: 82 },
            { name: "Wed", hours: 4.2, score: 92, focus: 88 },
            { name: "Thu", hours: 1.5, score: 82, focus: 65 },
            { name: "Fri", hours: 5.0, score: 95, focus: 92 },
            { name: "Sat", hours: 6.5, score: 98, focus: 95 },
            { name: "Sun", hours: 4.0, score: 90, focus: 85 },
          ],
        },
        radar: {
          title: "Six-Dimension Capability Model",
          seriesName: "Capability Score",
          data: [
            { subject: "Logical Thinking", A: 120, fullMark: 150 },
            { subject: "Focus", A: 98, fullMark: 150 },
            { subject: "Memory", A: 86, fullMark: 150 },
            { subject: "Innovation", A: 99, fullMark: 150 },
            { subject: "Knowledge Breadth", A: 85, fullMark: 150 },
            { subject: "Execution", A: 65, fullMark: 150 },
          ],
        },
        subjects: {
          title: "Subject Mastery Details",
          scoreSuffix: " pts",
          data: [
            { subject: "Mathematics", score: 88, progress: 75 },
            { subject: "Physics", score: 92, progress: 82 },
            { subject: "Chemistry", score: 85, progress: 68 },
            { subject: "English", score: 95, progress: 90 },
            { subject: "Programming", score: 98, progress: 95 },
          ],
        },
        suggestions: {
          title: "AI Diagnostic Suggestions",
          button: "Generate Detailed Diagnostic Report",
          items: [
            {
              title: "Logical Thinking Improved Significantly",
              description:
                "Your logical reasoning ability has improved by 15% through recent mathematical logic training. Keep strengthening the Functions and Equations module.",
            },
            {
              title: "Focus Fluctuation in English Reading",
              description:
                "A drop in focus was detected during Thursday afternoon English reading practice. Try the Pomodoro technique or move this task to a more energetic time slot.",
            },
          ],
        },
      },
    },
  },
  "ms-MY": {
    pages: {
      aiAnalysis: {
        header: {
          title: "Analisis AI Holografik",
          subtitle: "Sistem penilaian keupayaan peribadi pelbagai dimensi berasaskan pembelajaran mendalam",
        },
        metrics: [
          { label: "Jam Belajar Mingguan", value: "28.5h", change: "+12%" },
          { label: "Titik Pengetahuan Dikuasai", value: "142", change: "+5%" },
          { label: "Indeks Fokus", value: "92.8", change: "+2.4%" },
          { label: "Skor Keupayaan Menyeluruh", value: "Gred S", change: "Top 5%" },
        ],
        learningTrend: {
          title: "Trend Pelaburan Pembelajaran dan Kecekapan",
          options: ["Minggu Ini", "Bulan Ini", "Semester Ini"],
          scoreName: "Kecekapan Pembelajaran",
          focusName: "Fokus",
          data: [
            { name: "Isn", hours: 2.5, score: 85, focus: 75 },
            { name: "Sel", hours: 3.8, score: 88, focus: 82 },
            { name: "Rab", hours: 4.2, score: 92, focus: 88 },
            { name: "Kha", hours: 1.5, score: 82, focus: 65 },
            { name: "Jum", hours: 5.0, score: 95, focus: 92 },
            { name: "Sab", hours: 6.5, score: 98, focus: 95 },
            { name: "Ahd", hours: 4.0, score: 90, focus: 85 },
          ],
        },
        radar: {
          title: "Model Keupayaan Enam Dimensi",
          seriesName: "Skor Keupayaan",
          data: [
            { subject: "Pemikiran Logik", A: 120, fullMark: 150 },
            { subject: "Fokus", A: 98, fullMark: 150 },
            { subject: "Ingatan", A: 86, fullMark: 150 },
            { subject: "Inovasi", A: 99, fullMark: 150 },
            { subject: "Keluasan Ilmu", A: 85, fullMark: 150 },
            { subject: "Pelaksanaan", A: 65, fullMark: 150 },
          ],
        },
        subjects: {
          title: "Butiran Penguasaan Subjek",
          scoreSuffix: " mata",
          data: [
            { subject: "Matematik", score: 88, progress: 75 },
            { subject: "Fizik", score: 92, progress: 82 },
            { subject: "Kimia", score: 85, progress: 68 },
            { subject: "Bahasa Inggeris", score: 95, progress: 90 },
            { subject: "Pengaturcaraan", score: 98, progress: 95 },
          ],
        },
        suggestions: {
          title: "Cadangan Diagnostik AI",
          button: "Jana Laporan Diagnostik Terperinci",
          items: [
            {
              title: "Pemikiran Logik Meningkat Dengan Ketara",
              description:
                "Keupayaan penaakulan logik anda meningkat sebanyak 15% melalui latihan logik matematik terkini. Disyorkan untuk terus mengukuhkan modul Fungsi dan Persamaan.",
            },
            {
              title: "Fokus Bacaan Bahasa Inggeris Tidak Stabil",
              description:
                "Penurunan fokus dikesan semasa latihan bacaan Bahasa Inggeris pada petang Khamis. Disyorkan mencuba teknik Pomodoro atau menukar waktu latihan ke masa yang lebih bertenaga.",
            },
          ],
        },
      },
    },
  },
};
