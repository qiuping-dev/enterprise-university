import type { LocaleResourceMap } from "./types";

export const aiFacultyResources: LocaleResourceMap = {
  "zh-CN": {
    pages: {
      aiFaculty: {
        header: {
          title: "教授与教学资源",
          subtitle: "链接全球顶尖智力资源",
          searchPlaceholder: "搜索教授或资源...",
        },
        facultySection: {
          title: "授课专家团队",
          faculty: [
            {
              name: "Dr. Sarah Chen",
              title: "AI 伦理学首席教授",
              field: "Artificial Intelligence",
              img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop",
            },
            {
              name: "Prof. James Wilson",
              title: "数据科学系主任",
              field: "Big Data Analytics",
              img: "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=200&auto=format&fit=crop",
            },
            {
              name: "Dr. Elena Rodriguez",
              title: "认知计算研究员",
              field: "Cognitive Science",
              img: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=200&auto=format&fit=crop",
            },
          ],
        },
        resourcesSection: {
          title: "精选教学资源",
          resources: [
            { title: "2024 人工智能发展白皮书", kind: "pdf", size: "12MB", date: "2024-03-10" },
            { title: "深度学习算法导论 - 教学课件", kind: "ppt", size: "45MB", date: "2024-03-05" },
            { title: "神经网络基础架构解析", kind: "video", size: "1.2GB", date: "2024-02-28" },
            { title: "大语言模型微调实战指南", kind: "pdf", size: "8MB", date: "2024-02-15" },
          ],
        },
        sidebar: {
          upload: {
            title: "资源上传通道",
            description: "教授和助教可以通过此通道上传课程资料、录像及补充阅读材料。",
            button: "上传新资源",
          },
          announcements: {
            title: "最新公告",
            items: [
              {
                date: "2024-03-20",
                text: "本周五 James Wilson 教授将进行《大数据伦理》公开讲座。",
              },
              {
                date: "2024-03-18",
                text: "系统维护通知：教学资源库将于今晚 22:00 进行升级。",
              },
            ],
          },
        },
      },
    },
  },
  "en-US": {
    pages: {
      aiFaculty: {
        header: {
          title: "Faculty and Teaching Resources",
          subtitle: "Connect with top-tier global academic resources",
          searchPlaceholder: "Search faculty or resources...",
        },
        facultySection: {
          title: "Teaching Experts",
          faculty: [
            {
              name: "Dr. Sarah Chen",
              title: "Chief Professor of AI Ethics",
              field: "Artificial Intelligence",
              img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop",
            },
            {
              name: "Prof. James Wilson",
              title: "Head of Data Science",
              field: "Big Data Analytics",
              img: "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=200&auto=format&fit=crop",
            },
            {
              name: "Dr. Elena Rodriguez",
              title: "Cognitive Computing Researcher",
              field: "Cognitive Science",
              img: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=200&auto=format&fit=crop",
            },
          ],
        },
        resourcesSection: {
          title: "Featured Teaching Resources",
          resources: [
            { title: "2024 Artificial Intelligence Development White Paper", kind: "pdf", size: "12MB", date: "2024-03-10" },
            { title: "Introduction to Deep Learning Algorithms - Lecture Slides", kind: "ppt", size: "45MB", date: "2024-03-05" },
            { title: "Neural Network Architecture Explained", kind: "video", size: "1.2GB", date: "2024-02-28" },
            { title: "Hands-on Guide to Fine-Tuning Large Language Models", kind: "pdf", size: "8MB", date: "2024-02-15" },
          ],
        },
        sidebar: {
          upload: {
            title: "Resource Upload Portal",
            description: "Professors and teaching assistants can upload course materials, recordings, and supplementary readings here.",
            button: "Upload New Resource",
          },
          announcements: {
            title: "Latest Announcements",
            items: [
              {
                date: "2024-03-20",
                text: "Professor James Wilson will deliver a public lecture on Big Data Ethics this Friday.",
              },
              {
                date: "2024-03-18",
                text: "System maintenance notice: the teaching resource library will be upgraded tonight at 22:00.",
              },
            ],
          },
        },
      },
    },
  },
  "ms-MY": {
    pages: {
      aiFaculty: {
        header: {
          title: "Pensyarah dan Sumber Pengajaran",
          subtitle: "Menghubungkan sumber intelektual terbaik dunia",
          searchPlaceholder: "Cari pensyarah atau sumber...",
        },
        facultySection: {
          title: "Pasukan Pakar Pengajar",
          faculty: [
            {
              name: "Dr. Sarah Chen",
              title: "Profesor Utama Etika AI",
              field: "Artificial Intelligence",
              img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop",
            },
            {
              name: "Prof. James Wilson",
              title: "Ketua Jabatan Sains Data",
              field: "Big Data Analytics",
              img: "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=200&auto=format&fit=crop",
            },
            {
              name: "Dr. Elena Rodriguez",
              title: "Penyelidik Pengkomputeran Kognitif",
              field: "Cognitive Science",
              img: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=200&auto=format&fit=crop",
            },
          ],
        },
        resourcesSection: {
          title: "Sumber Pengajaran Pilihan",
          resources: [
            { title: "Kertas Putih Pembangunan Kecerdasan Buatan 2024", kind: "pdf", size: "12MB", date: "2024-03-10" },
            { title: "Pengenalan kepada Algoritma Pembelajaran Mendalam - Slaid Pengajaran", kind: "ppt", size: "45MB", date: "2024-03-05" },
            { title: "Penjelasan Seni Bina Asas Rangkaian Neural", kind: "video", size: "1.2GB", date: "2024-02-28" },
            { title: "Panduan Praktikal Penalaan Halus Model Bahasa Besar", kind: "pdf", size: "8MB", date: "2024-02-15" },
          ],
        },
        sidebar: {
          upload: {
            title: "Saluran Muat Naik Sumber",
            description: "Pensyarah dan pembantu pengajar boleh memuat naik bahan kursus, rakaman, dan bahan bacaan tambahan melalui saluran ini.",
            button: "Muat Naik Sumber Baharu",
          },
          announcements: {
            title: "Pengumuman Terkini",
            items: [
              {
                date: "2024-03-20",
                text: "Prof. James Wilson akan menyampaikan syarahan umum bertajuk Etika Data Raya pada hari Jumaat ini.",
              },
              {
                date: "2024-03-18",
                text: "Notis penyelenggaraan sistem: perpustakaan sumber pengajaran akan dinaik taraf malam ini pada jam 22:00.",
              },
            ],
          },
        },
      },
    },
  },
};
