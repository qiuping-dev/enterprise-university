import type { LocaleResourceMap } from "./types";

export const strategySimulationResources: LocaleResourceMap = {
  "zh-CN": {
    pages: {
      strategySimulation: {
        nav: {
          back: "返回 AI 图书馆",
          title: "商业战略 AI 推理",
        },
        hero: {
          titlePrefix: "商业战略",
          titleHighlight: "AI沙盘",
          description:
            "调整关键经营变量，AI即时推理不同战略组合的收益预期与风险水平。",
        },
        controls: {
          title: "决策变量控制",
          investmentLabel: "初期市场投入",
          investmentUnit: "万",
          investmentMin: "¥100万",
          investmentMax: "¥1000万",
          priceLabel: "核心产品定价",
          strategyLabel: "渠道扩张策略",
          strategies: [
            { key: "conservative", label: "保守" },
            { key: "steady", label: "稳健" },
            { key: "aggressive", label: "激进" },
          ],
          runButton: "运行模拟",
          runningButton: "AI 推理中...",
        },
        emptyState: "请调整左侧变量并点击“运行模拟”查看结果",
        result: {
          title: "AI 推演报告",
          subtitle: "基于 50,000+ 案例",
          roiLabel: "预计首年 ROI",
          riskLabel: "风险指数评估",
          chartLabels: ["第1月", "第6月", "第12月"],
          tooltipMonthPrefix: "第",
          tooltipMonthSuffix: "月",
          riskLevels: {
            high: {
              label: "高风险",
              description: "建议建立风险备用金与预警机制",
            },
            medium: {
              label: "中风险",
              description: "建议保持增长节奏并持续监控关键指标",
            },
            low: {
              label: "低风险",
              description: "当前策略处于安全稳健区间",
            },
          },
        },
      },
    },
  },
  "en-US": {
    pages: {
      strategySimulation: {
        nav: {
          back: "Back to AI Library",
          title: "AI Business Strategy Reasoning",
        },
        hero: {
          titlePrefix: "Business Strategy",
          titleHighlight: "AI Sandbox",
          description:
            "Adjust key operating variables and let AI instantly estimate returns and risk levels across different strategic combinations.",
        },
        controls: {
          title: "Decision Variable Controls",
          investmentLabel: "Initial Market Investment",
          investmentUnit: "",
          investmentMin: "¥1M",
          investmentMax: "¥10M",
          priceLabel: "Core Product Price",
          strategyLabel: "Channel Expansion Strategy",
          strategies: [
            { key: "conservative", label: "Conservative" },
            { key: "steady", label: "Steady" },
            { key: "aggressive", label: "Aggressive" },
          ],
          runButton: "Run Simulation",
          runningButton: "AI Reasoning...",
        },
        emptyState: "Adjust the variables on the left and click “Run Simulation” to view results.",
        result: {
          title: "AI Strategy Report",
          subtitle: "Based on 50,000+ cases",
          roiLabel: "Projected First-year ROI",
          riskLabel: "Risk Assessment",
          chartLabels: ["Month 1", "Month 6", "Month 12"],
          tooltipMonthPrefix: "Month ",
          tooltipMonthSuffix: "",
          riskLevels: {
            high: {
              label: "High",
              description: "Set up risk reserves and an early warning mechanism.",
            },
            medium: {
              label: "Medium",
              description: "Maintain growth pace and keep monitoring core indicators.",
            },
            low: {
              label: "Low",
              description: "The current strategy remains in a safe and stable range.",
            },
          },
        },
      },
    },
  },
  "ms-MY": {
    pages: {
      strategySimulation: {
        nav: {
          back: "Kembali ke Perpustakaan AI",
          title: "Penaakulan Strategi Perniagaan AI",
        },
        hero: {
          titlePrefix: "Strategi Perniagaan",
          titleHighlight: "Kotak Pasir AI",
          description:
            "Laraskan pemboleh ubah operasi utama dan biarkan AI menganggar pulangan serta tahap risiko bagi kombinasi strategi yang berbeza secara segera.",
        },
        controls: {
          title: "Kawalan Pemboleh Ubah Keputusan",
          investmentLabel: "Pelaburan Pasaran Awal",
          investmentUnit: "",
          investmentMin: "¥1J",
          investmentMax: "¥10J",
          priceLabel: "Harga Produk Teras",
          strategyLabel: "Strategi Pengembangan Saluran",
          strategies: [
            { key: "conservative", label: "Konservatif" },
            { key: "steady", label: "Stabil" },
            { key: "aggressive", label: "Agresif" },
          ],
          runButton: "Jalankan Simulasi",
          runningButton: "AI Sedang Menjana...",
        },
        emptyState:
          "Laraskan pemboleh ubah di sebelah kiri dan klik “Jalankan Simulasi” untuk melihat hasil.",
        result: {
          title: "Laporan Simulasi AI",
          subtitle: "Berdasarkan 50,000+ kes",
          roiLabel: "ROI Tahun Pertama Dijangka",
          riskLabel: "Penilaian Indeks Risiko",
          chartLabels: ["Bulan 1", "Bulan 6", "Bulan 12"],
          tooltipMonthPrefix: "Bulan ",
          tooltipMonthSuffix: "",
          riskLevels: {
            high: {
              label: "Tinggi",
              description:
                "Disyorkan membina rizab risiko dan mekanisme amaran awal.",
            },
            medium: {
              label: "Sederhana",
              description:
                "Disyorkan mengekalkan rentak pertumbuhan dan terus memantau penunjuk utama.",
            },
            low: {
              label: "Rendah",
              description:
                "Strategi semasa masih berada dalam julat yang selamat dan stabil.",
            },
          },
        },
      },
    },
  },
};
