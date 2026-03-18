import type { LocaleResourceMap } from "./types";

export const dataAnalysisResources: LocaleResourceMap = {
  "zh-CN": {
    pages: {
      dataAnalysis: {
        nav: {
          back: "返回 AI 图书馆",
          title: "商业数据智能解析",
        },
        hero: {
          titlePrefix: "商业数据",
          titleHighlight: "智能解析",
          titleSuffix: "与可视化",
          description:
            "上传脱敏数据，AI结合行业基准做交叉分析，挖掘趋势与潜在关联，自动生成洞察结论。",
          uploadCta: "上传演示数据",
          viewSampleCta: "查看示例报告",
          uploadingLabel: "数据解析中...",
          uploadingHint: "正在进行数据清洗与特征提取...",
          completedBadge: "分析完成",
          completedDescription: "已为您生成深度分析报告，请在下方查看详情。",
        },
        report: {
          title: "2025 Q3 销售数据分析报告",
          exportPdf: "导出PDF",
          share: "分享",
          chartTitle: "销售趋势预测",
          chartMonths: ["1月", "3月", "6月", "9月", "12月"],
          insightsTitle: "AI 智能洞察",
          viewFullSuggestions: "查看完整建议",
          metrics: [
            {
              title: "总营收 (Revenue)",
              value: "¥4,285,000",
              trendText: "环比增长 12.5%",
              isUp: true,
            },
            {
              title: "客单价 (ARPU)",
              value: "¥328.5",
              trendText: "环比下降 2.1%",
              isUp: false,
            },
            {
              title: "转化率 (Conversion)",
              value: "4.8%",
              trendText: "同比提升 0.8%",
              isUp: true,
            },
          ],
          insights: [
            "第二季度营销支出过高，建议优化广告投放渠道，重点关注移动端转化。",
            "高净值用户流失率略有上升，建议启动VIP专属关怀计划。",
            "新品类“智能家居”增长势头强劲，建议下季度增加20%库存备货。",
          ],
        },
      },
    },
  },
  "en-US": {
    pages: {
      dataAnalysis: {
        nav: {
          back: "Back to AI Library",
          title: "Intelligent Business Data Analysis",
        },
        hero: {
          titlePrefix: "Business Data",
          titleHighlight: "Intelligent Analysis",
          titleSuffix: "and Visualization",
          description:
            "Upload anonymized data and let AI cross-analyze it against industry benchmarks to uncover trends, hidden relationships, and actionable insights.",
          uploadCta: "Upload Demo Data",
          viewSampleCta: "View Sample Report",
          uploadingLabel: "Analyzing data...",
          uploadingHint: "Cleaning data and extracting features...",
          completedBadge: "Analysis Complete",
          completedDescription:
            "A deep analysis report has been generated for you. See the details below.",
        },
        report: {
          title: "2025 Q3 Sales Data Analysis Report",
          exportPdf: "Export PDF",
          share: "Share",
          chartTitle: "Sales Trend Forecast",
          chartMonths: ["Jan", "Mar", "Jun", "Sep", "Dec"],
          insightsTitle: "AI Insights",
          viewFullSuggestions: "View Full Suggestions",
          metrics: [
            {
              title: "Revenue",
              value: "¥4,285,000",
              trendText: "Up 12.5% month over month",
              isUp: true,
            },
            {
              title: "ARPU",
              value: "¥328.5",
              trendText: "Down 2.1% month over month",
              isUp: false,
            },
            {
              title: "Conversion",
              value: "4.8%",
              trendText: "Up 0.8% year over year",
              isUp: true,
            },
          ],
          insights: [
            "Marketing spend in Q2 was too high. Optimize ad channels and prioritize mobile conversion.",
            "Churn among high-value users is rising slightly. Launch a dedicated VIP care program.",
            "The smart home category is growing strongly. Consider increasing inventory by 20% next quarter.",
          ],
        },
      },
    },
  },
  "ms-MY": {
    pages: {
      dataAnalysis: {
        nav: {
          back: "Kembali ke Perpustakaan AI",
          title: "Analisis Data Perniagaan Pintar",
        },
        hero: {
          titlePrefix: "Data Perniagaan",
          titleHighlight: "Analisis Pintar",
          titleSuffix: "dan Visualisasi",
          description:
            "Muat naik data yang dinyahkenal pasti, dan AI akan membuat analisis silang dengan penanda aras industri untuk menemui trend, hubungan tersembunyi, dan cerapan penting.",
          uploadCta: "Muat Naik Data Demo",
          viewSampleCta: "Lihat Laporan Contoh",
          uploadingLabel: "Sedang menganalisis data...",
          uploadingHint: "Sedang membersihkan data dan mengekstrak ciri...",
          completedBadge: "Analisis Selesai",
          completedDescription:
            "Laporan analisis mendalam telah dijana untuk anda. Lihat butiran di bawah.",
        },
        report: {
          title: "Laporan Analisis Data Jualan S3 2025",
          exportPdf: "Eksport PDF",
          share: "Kongsi",
          chartTitle: "Ramalan Trend Jualan",
          chartMonths: ["Jan", "Mac", "Jun", "Sep", "Dis"],
          insightsTitle: "Cerapan AI",
          viewFullSuggestions: "Lihat Cadangan Penuh",
          metrics: [
            {
              title: "Jumlah Hasil",
              value: "¥4,285,000",
              trendText: "Naik 12.5% berbanding bulan lalu",
              isUp: true,
            },
            {
              title: "ARPU",
              value: "¥328.5",
              trendText: "Turun 2.1% berbanding bulan lalu",
              isUp: false,
            },
            {
              title: "Kadar Penukaran",
              value: "4.8%",
              trendText: "Naik 0.8% berbanding tahun lalu",
              isUp: true,
            },
          ],
          insights: [
            "Perbelanjaan pemasaran pada suku kedua terlalu tinggi. Optimumkan saluran iklan dan beri tumpuan kepada penukaran mudah alih.",
            "Kadar kehilangan pengguna bernilai tinggi meningkat sedikit. Disyorkan memulakan program penjagaan VIP khusus.",
            "Kategori rumah pintar berkembang pesat. Disyorkan menambah stok inventori sebanyak 20% pada suku seterusnya.",
          ],
        },
      },
    },
  },
};
