import type { LocaleResourceMap } from "./types";

export const enterpriseModelResources: LocaleResourceMap = {
  "zh-CN": {
    pages: {
      enterpriseModel: {
        nav: {
          back: "返回 AI 图书馆",
          title: "个性化企业模型训练",
        },
        hero: {
          titlePrefix: "定制您的",
          titleHighlight: "专属AI大脑",
          description:
            "上传企业私有数据，我们在安全的沙箱环境中为您训练专属分析模型，让AI真正读懂您的业务逻辑。",
          startTraining: "开始模拟训练",
          deployedButton: "模型部署完成",
          deployedDescription:
            "您的专属模型 “Ent-Model-v1.0” 已上线，API接口已就绪。",
        },
        steps: [
          {
            title: "数据预处理",
            description: "清洗脱敏，特征工程构建",
          },
          {
            title: "模型训练与微调",
            description: "参数迭代，损失函数优化",
          },
          {
            title: "自动化部署",
            description: "生成API端点，即刻调用",
          },
        ],
        logs: {
          initializing: "Initializing training environment...",
          loadingDataset: "Loading dataset: enterprise_sales_2024.csv",
          epoch1: "Epoch 1/100 - loss: 0.4523 - accuracy: 0.782",
          epoch25: "Epoch 25/100 - loss: 0.3102 - accuracy: 0.854",
          epoch50: "Epoch 50/100 - loss: 0.1544 - accuracy: 0.912",
          epoch85: "Epoch 85/100 - loss: 0.0821 - accuracy: 0.965",
          finalizing: "Finalizing model weights...",
        },
      },
    },
  },
  "en-US": {
    pages: {
      enterpriseModel: {
        nav: {
          back: "Back to AI Library",
          title: "Personalized Enterprise Model Training",
        },
        hero: {
          titlePrefix: "Build Your",
          titleHighlight: "Dedicated AI Brain",
          description:
            "Upload enterprise private data and we will train a custom analysis model in a secure sandbox so AI can truly understand your business logic.",
          startTraining: "Start Simulated Training",
          deployedButton: "Model Deployment Complete",
          deployedDescription:
            "Your dedicated model “Ent-Model-v1.0” is now online and the API endpoint is ready.",
        },
        steps: [
          {
            title: "Data Preprocessing",
            description: "Data cleaning, anonymization, and feature engineering",
          },
          {
            title: "Model Training & Fine-tuning",
            description: "Parameter iteration and loss optimization",
          },
          {
            title: "Automated Deployment",
            description: "Generate API endpoints for immediate use",
          },
        ],
        logs: {
          initializing: "Initializing training environment...",
          loadingDataset: "Loading dataset: enterprise_sales_2024.csv",
          epoch1: "Epoch 1/100 - loss: 0.4523 - accuracy: 0.782",
          epoch25: "Epoch 25/100 - loss: 0.3102 - accuracy: 0.854",
          epoch50: "Epoch 50/100 - loss: 0.1544 - accuracy: 0.912",
          epoch85: "Epoch 85/100 - loss: 0.0821 - accuracy: 0.965",
          finalizing: "Finalizing model weights...",
        },
      },
    },
  },
  "ms-MY": {
    pages: {
      enterpriseModel: {
        nav: {
          back: "Kembali ke Perpustakaan AI",
          title: "Latihan Model Perusahaan Tersuai",
        },
        hero: {
          titlePrefix: "Bina",
          titleHighlight: "Otak AI Eksklusif",
          description:
            "Muat naik data peribadi perusahaan dan kami akan melatih model analisis tersuai dalam persekitaran kotak pasir yang selamat supaya AI benar-benar memahami logik perniagaan anda.",
          startTraining: "Mulakan Latihan Simulasi",
          deployedButton: "Penerapan Model Selesai",
          deployedDescription:
            "Model eksklusif anda “Ent-Model-v1.0” kini aktif dan titik akhir API sedia digunakan.",
        },
        steps: [
          {
            title: "Pra-pemprosesan Data",
            description: "Pembersihan data, penyamaran, dan pembinaan ciri",
          },
          {
            title: "Latihan & Penalaan Model",
            description: "Iterasi parameter dan pengoptimuman fungsi kehilangan",
          },
          {
            title: "Penerapan Automatik",
            description: "Menjana titik akhir API untuk penggunaan segera",
          },
        ],
        logs: {
          initializing: "Initializing training environment...",
          loadingDataset: "Loading dataset: enterprise_sales_2024.csv",
          epoch1: "Epoch 1/100 - loss: 0.4523 - accuracy: 0.782",
          epoch25: "Epoch 25/100 - loss: 0.3102 - accuracy: 0.854",
          epoch50: "Epoch 50/100 - loss: 0.1544 - accuracy: 0.912",
          epoch85: "Epoch 85/100 - loss: 0.0821 - accuracy: 0.965",
          finalizing: "Finalizing model weights...",
        },
      },
    },
  },
};
