import type { LocaleResourceMap } from "./types";

export const caseStudyDetailResources: LocaleResourceMap = {
  "zh-CN": {
    pages: {
      caseStudyDetail: {
        notFoundTitle: "未找到案例",
        backHome: "返回企业服务",
        backToList: "返回案例列表",
        durationLabel: "项目周期：",
        challengeTitle: "项目背景与挑战",
        solutionTitle: "WCU 解决方案",
        resultsTitle: "核心成果数据",
        ctaTitle: "面临类似的挑战？",
        ctaDescription: "预约专家咨询，定制您的企业增长方案",
        ctaButton: "立即咨询",
        caseStudies: {
          "global-tech": {
            title: "跨越文化的领导力重塑：一家全球科技巨头的本地化突围",
            company: "Global Tech Solutions",
            industry: "科技互联网",
            location: "总部：硅谷 | 实施地：亚太区",
            duration: "18个月",
            bgImage:
              "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1920&auto=format&fit=crop",
            challenge: {
              summary:
                "随着亚太业务的爆发式增长，该企业发现其外派高管难以融入本地文化，而本地提拔的管理者又缺乏全球视野，导致决策链条脱节，新市场拓展速度比预期滞后40%。",
              points: [
                "跨文化沟通障碍导致团队协作效率低下",
                "本地管理层缺乏对全球战略的深刻理解",
                "人才流失率在并购后激增至25%",
              ],
            },
            solution: {
              summary:
                "WCU 定制了名为“Global Bridge”的混合式领导力发展项目，结合了线上哈佛案例教学与线下跨国轮岗实践。",
              modules: [
                {
                  title: "全球思维重塑",
                  desc:
                    "由WCU商学院教授主导，通过对标全球最佳实践，重塑管理者的战略思维框架。",
                },
                {
                  title: "跨文化实战模拟",
                  desc:
                    "引入VR情境模拟技术，还原高难度的跨文化谈判与冲突管理场景。",
                },
                {
                  title: "影子计划 (Shadow Program)",
                  desc:
                    "安排潜力人才在总部高管身边进行为期3个月的影子学习，直接参与高层决策。",
                },
              ],
            },
            results: [
              { label: "业务增长率", value: "+30%", desc: "亚太区在新财年实现的营收增长" },
              { label: "领导力就绪度", value: "25%", desc: "经第三方评估的管理者能力提升幅度" },
              { label: "团队满意度", value: "+40%", desc: "跨区域团队协作评分显著提高" },
              { label: "人才留存率", value: "95%", desc: "项目参与者在随后两年的留存率" },
            ],
            testimonial: {
              quote:
                "WCU 不仅仅是提供课程，他们真正理解我们的业务痛点。\"Global Bridge\" 项目成为了我们连接全球战略与本地执行的关键纽带。",
              author: "Sarah Chen",
              role: "亚太区人力资源副总裁",
            },
          },
          "manufacturing-group": {
            title: "大象起舞：传统制造业集团的数字化转身",
            company: "Apex Manufacturing Group",
            industry: "智能制造",
            location: "总部：德国 | 实施地：全球工厂",
            duration: "24个月",
            bgImage:
              "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=1920&auto=format&fit=crop",
            challenge: {
              summary:
                "面对工业4.0的浪潮，该集团拥有世界一流的硬件设施，但员工的数字化技能严重滞后。新引进的智能系统被闲置，数据孤岛现象严重，生产效率未见提升反而因系统磨合期而下降。",
              points: [
                "一线员工对新技术产生严重的抵触情绪",
                "中层管理者缺乏数据驱动决策的能力",
                "数字化人才缺口达300人以上",
              ],
            },
            solution: {
              summary:
                "WCU 联合德国弗劳恩霍夫协会专家，设计了全员数字化赋能计划“Digital Forge”。",
              modules: [
                {
                  title: "数字思维觉醒",
                  desc:
                    "针对高管层开展数字化转型工作坊，统一认知，确立转型路线图。",
                },
                {
                  title: "技能分层认证",
                  desc:
                    "建立初、中、高三级数字化技能认证体系，与晋升通道直接挂钩。",
                },
                {
                  title: "黑客松创新大赛",
                  desc:
                    "鼓励一线员工利用低代码工具解决实际生产问题，激发全员创新活力。",
                },
              ],
            },
            results: [
              { label: "生产效率", value: "+28%", desc: "单位时间产出显著提升" },
              { label: "产品不良率", value: "-15%", desc: "通过数据预测维护降低了次品率" },
              { label: "技能普及率", value: "85%", desc: "从原本的35%大幅提升" },
              { label: "部署速度", value: "+40%", desc: "新技术落地周期大幅缩短" },
            ],
            testimonial: {
              quote:
                "这场培训改变了我们的基因。现在的车间里，工人不再只是操作机器，他们开始讨论数据、流程优化。这是我们数字化转型最宝贵的资产。",
              author: "Hans Weber",
              role: "首席运营官",
            },
          },
          "ngo-org": {
            title: "从分散到聚合：国际NGO组织的标准化效能革命",
            company: "Global Care Alliance",
            industry: "非营利组织",
            location: "覆盖全球12个国家",
            duration: "12个月",
            bgImage:
              "https://images.unsplash.com/photo-1573164713988-8665fc963095?q=80&w=1920&auto=format&fit=crop",
            challenge: {
              summary:
                "作为一家在12个国家开展援助项目的NGO，由于各地团队各自为政，项目执行标准千差万别。这导致服务质量参差不齐，捐赠人信心受损，且难以进行全球范围内的影响力评估。",
              points: [
                "各区域培训教材版本多达20余种，内容冲突",
                "志愿者上岗前培训通过率差异巨大",
                "缺乏统一的数字化学习管理平台",
              ],
            },
            solution: {
              summary:
                "WCU 协助搭建了“One Alliance”全球学习中心，实现了标准的统一与知识的共享。",
              modules: [
                {
                  title: "核心标准统一",
                  desc:
                    "梳理全球最佳实践，制定标准化的SOP操作手册与配套视频课程。",
                },
                {
                  title: "本土化适配",
                  desc:
                    "在保持核心标准不变的前提下，支持各区域进行语言与案例的本土化微调。",
                },
                {
                  title: "移动微学习",
                  desc:
                    "开发支持离线访问的移动端App，适应欠发达地区不稳定的网络环境。",
                },
              ],
            },
            results: [
              { label: "执行一致性", value: "+60%", desc: "全球项目SOP执行合规率" },
              { label: "能力达标率", value: "92%", desc: "全职员工与志愿者考核通过率" },
              { label: "培训成本", value: "-45%", desc: "通过数字化替代线下集训节省的费用" },
              { label: "服务满意度", value: "+35%", desc: "受助人群对服务的评价提升" },
            ],
            testimonial: {
              quote:
                "WCU 不仅帮我们统一了标准，更重要的是，他们帮我们建立了一种共享学习的文化。现在，非洲团队的经验可以迅速被南美团队复用。",
              author: "Elena Rodriguez",
              role: "全球项目总监",
            },
          },
        },
      },
    },
  },
  "en-US": {
    pages: {
      caseStudyDetail: {
        notFoundTitle: "Case Study Not Found",
        backHome: "Back to Enterprise Services",
        backToList: "Back to Case Studies",
        durationLabel: "Project Duration: ",
        challengeTitle: "Project Background & Challenges",
        solutionTitle: "WCU Solution",
        resultsTitle: "Core Results",
        ctaTitle: "Facing a similar challenge?",
        ctaDescription: "Book an expert consultation and tailor your enterprise growth plan.",
        ctaButton: "Contact Us Now",
        caseStudies: {
          "global-tech": {
            title:
              "Reframing Leadership Across Cultures: How a Global Tech Giant Broke Through with Localization",
            company: "Global Tech Solutions",
            industry: "Technology & Internet",
            location: "Headquarters: Silicon Valley | Delivery: APAC",
            duration: "18 months",
            bgImage:
              "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1920&auto=format&fit=crop",
            challenge: {
              summary:
                "As its APAC business scaled explosively, the company found expatriate executives struggling to integrate into local culture, while locally promoted managers lacked global perspective. The result was a broken decision chain, with new market expansion lagging 40% behind target.",
              points: [
                "Cross-cultural communication barriers reduced team collaboration efficiency",
                "Local managers lacked a deep understanding of global strategy",
                "Talent attrition surged to 25% after acquisitions",
              ],
            },
            solution: {
              summary:
                "WCU designed a blended leadership development program called \"Global Bridge,\" combining Harvard-style online case teaching with offline international rotation practice.",
              modules: [
                {
                  title: "Global Mindset Reframing",
                  desc:
                    "Led by WCU business school faculty, this module benchmarked global best practices to rebuild leaders' strategic thinking frameworks.",
                },
                {
                  title: "Cross-cultural Scenario Simulation",
                  desc:
                    "VR-based immersive simulations recreated high-stakes cross-cultural negotiations and conflict management scenarios.",
                },
                {
                  title: "Shadow Program",
                  desc:
                    "High-potential talent spent three months shadowing headquarters executives and participating directly in senior decision-making.",
                },
              ],
            },
            results: [
              { label: "Business Growth", value: "+30%", desc: "Revenue growth achieved in APAC during the new fiscal year" },
              { label: "Leadership Readiness", value: "25%", desc: "Capability uplift measured by an independent third-party assessment" },
              { label: "Team Satisfaction", value: "+40%", desc: "Marked improvement in cross-regional collaboration scores" },
              { label: "Talent Retention", value: "95%", desc: "Retention rate of program participants over the following two years" },
            ],
            testimonial: {
              quote:
                "WCU did far more than deliver courses. They truly understood our business pain points. The Global Bridge program became the critical link between our global strategy and local execution.",
              author: "Sarah Chen",
              role: "VP of HR, APAC",
            },
          },
          "manufacturing-group": {
            title:
              "When an Industrial Giant Dances: The Digital Reinvention of a Traditional Manufacturing Group",
            company: "Apex Manufacturing Group",
            industry: "Smart Manufacturing",
            location: "Headquarters: Germany | Delivery: Global Plants",
            duration: "24 months",
            bgImage:
              "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=1920&auto=format&fit=crop",
            challenge: {
              summary:
                "Facing the wave of Industry 4.0, the group had world-class hardware facilities, but employee digital capability lagged badly. Newly deployed smart systems sat idle, data silos persisted, and production efficiency actually declined during the transition.",
              points: [
                "Frontline employees showed strong resistance to new technologies",
                "Middle managers lacked data-driven decision-making capability",
                "The digital talent gap exceeded 300 people",
              ],
            },
            solution: {
              summary:
                "Together with experts from Germany's Fraunhofer Society, WCU built a company-wide digital empowerment initiative called \"Digital Forge.\"",
              modules: [
                {
                  title: "Digital Mindset Awakening",
                  desc:
                    "Executive workshops aligned leadership understanding of digital transformation and established the transformation roadmap.",
                },
                {
                  title: "Tiered Skills Certification",
                  desc:
                    "A three-level digital skills certification system was created and directly linked to promotion pathways.",
                },
                {
                  title: "Hackathon Innovation Challenge",
                  desc:
                    "Frontline employees were encouraged to solve real production problems with low-code tools, unlocking organization-wide innovation.",
                },
              ],
            },
            results: [
              { label: "Production Efficiency", value: "+28%", desc: "Output per unit of time improved significantly" },
              { label: "Defect Rate", value: "-15%", desc: "Predictive maintenance reduced product defects" },
              { label: "Skills Adoption", value: "85%", desc: "Up sharply from the original 35%" },
              { label: "Deployment Speed", value: "+40%", desc: "Technology rollout cycles were dramatically shortened" },
            ],
            testimonial: {
              quote:
                "This program changed our DNA. On the shop floor, workers no longer just operate machines. They now discuss data and process optimization. That is the most valuable asset of our digital transformation.",
              author: "Hans Weber",
              role: "Chief Operating Officer",
            },
          },
          "ngo-org": {
            title:
              "From Fragmentation to Alignment: A Standardization-led Effectiveness Revolution for an International NGO",
            company: "Global Care Alliance",
            industry: "Non-profit",
            location: "Operating across 12 countries",
            duration: "12 months",
            bgImage:
              "https://images.unsplash.com/photo-1573164713988-8665fc963095?q=80&w=1920&auto=format&fit=crop",
            challenge: {
              summary:
                "As an NGO running aid programs in 12 countries, each regional team had developed its own way of working. Execution standards varied sharply, service quality became inconsistent, donor confidence weakened, and global impact measurement was nearly impossible.",
              points: [
                "More than 20 training material versions were in circulation across regions, often with conflicting content",
                "Volunteer pre-service pass rates varied dramatically by location",
                "There was no unified digital learning management platform",
              ],
            },
            solution: {
              summary:
                "WCU helped launch the \"One Alliance\" global learning hub to unify standards and enable shared knowledge across the organization.",
              modules: [
                {
                  title: "Unified Core Standards",
                  desc:
                    "Global best practices were distilled into standardized SOP manuals and supporting video courses.",
                },
                {
                  title: "Localized Adaptation",
                  desc:
                    "Regional teams could localize language and examples while keeping the core standards unchanged.",
                },
                {
                  title: "Mobile Microlearning",
                  desc:
                    "An offline-capable mobile app was developed to support unstable network conditions in underserved regions.",
                },
              ],
            },
            results: [
              { label: "Execution Consistency", value: "+60%", desc: "Increase in global SOP compliance across projects" },
              { label: "Capability Pass Rate", value: "92%", desc: "Assessment pass rate among employees and volunteers" },
              { label: "Training Cost", value: "-45%", desc: "Savings achieved by replacing offline bootcamps with digital learning" },
              { label: "Service Satisfaction", value: "+35%", desc: "Improvement in beneficiary satisfaction scores" },
            ],
            testimonial: {
              quote:
                "WCU didn't just help us standardize. More importantly, they helped us build a culture of shared learning. Now experience from our Africa teams can be rapidly reused by colleagues in South America.",
              author: "Elena Rodriguez",
              role: "Global Programs Director",
            },
          },
        },
      },
    },
  },
  "ms-MY": {
    pages: {
      caseStudyDetail: {
        notFoundTitle: "Kajian Kes Tidak Ditemui",
        backHome: "Kembali ke Perkhidmatan Perusahaan",
        backToList: "Kembali ke Senarai Kajian Kes",
        durationLabel: "Tempoh Projek: ",
        challengeTitle: "Latar Belakang & Cabaran Projek",
        solutionTitle: "Penyelesaian WCU",
        resultsTitle: "Data Hasil Utama",
        ctaTitle: "Menghadapi cabaran yang serupa?",
        ctaDescription: "Tempah konsultasi pakar dan sesuaikan pelan pertumbuhan perusahaan anda.",
        ctaButton: "Hubungi Sekarang",
        caseStudies: {
          "global-tech": {
            title:
              "Membentuk Semula Kepimpinan Merentas Budaya: Penembusan Pelokalan Sebuah Gergasi Teknologi Global",
            company: "Global Tech Solutions",
            industry: "Teknologi & Internet",
            location: "Ibu pejabat: Silicon Valley | Pelaksanaan: APAC",
            duration: "18 bulan",
            bgImage:
              "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1920&auto=format&fit=crop",
            challenge: {
              summary:
                "Apabila perniagaan APAC berkembang pesat, syarikat mendapati eksekutif ekspatriat sukar menyesuaikan diri dengan budaya tempatan, manakala pengurus tempatan yang dinaikkan pangkat pula kurang perspektif global. Akibatnya, rantaian keputusan terputus dan peluasan pasaran baharu ketinggalan 40% daripada sasaran.",
              points: [
                "Halangan komunikasi rentas budaya menurunkan kecekapan kolaborasi pasukan",
                "Pengurusan tempatan kurang memahami strategi global secara mendalam",
                "Kadar kehilangan bakat melonjak ke 25% selepas pengambilalihan",
              ],
            },
            solution: {
              summary:
                "WCU mereka bentuk program pembangunan kepimpinan campuran bernama \"Global Bridge\" yang menggabungkan pengajaran kes gaya Harvard secara dalam talian dengan latihan putaran antarabangsa secara bersemuka.",
              modules: [
                {
                  title: "Penyusunan Semula Minda Global",
                  desc:
                    "Diketuai oleh fakulti sekolah perniagaan WCU, modul ini menanda aras amalan terbaik global untuk membina semula kerangka pemikiran strategik pemimpin.",
                },
                {
                  title: "Simulasi Senario Rentas Budaya",
                  desc:
                    "Simulasi imersif berasaskan VR digunakan untuk mencipta semula rundingan rentas budaya dan pengurusan konflik berisiko tinggi.",
                },
                {
                  title: "Program Shadow",
                  desc:
                    "Bakat berpotensi tinggi mengikuti eksekutif ibu pejabat selama tiga bulan dan terlibat secara langsung dalam pembuatan keputusan kanan.",
                },
              ],
            },
            results: [
              { label: "Pertumbuhan Perniagaan", value: "+30%", desc: "Pertumbuhan hasil yang dicapai di APAC dalam tahun fiskal baharu" },
              { label: "Kesediaan Kepimpinan", value: "25%", desc: "Peningkatan keupayaan yang diukur oleh penilaian pihak ketiga bebas" },
              { label: "Kepuasan Pasukan", value: "+40%", desc: "Peningkatan ketara dalam skor kolaborasi rentas wilayah" },
              { label: "Pengekalan Bakat", value: "95%", desc: "Kadar pengekalan peserta program dalam tempoh dua tahun berikutnya" },
            ],
            testimonial: {
              quote:
                "WCU melakukan lebih daripada sekadar menyampaikan kursus. Mereka benar-benar memahami titik kesakitan perniagaan kami. Program Global Bridge menjadi penghubung kritikal antara strategi global dan pelaksanaan tempatan kami.",
              author: "Sarah Chen",
              role: "Naib Presiden HR, APAC",
            },
          },
          "manufacturing-group": {
            title:
              "Apabila Gergasi Industri Menari: Penciptaan Semula Digital Sebuah Kumpulan Pembuatan Tradisional",
            company: "Apex Manufacturing Group",
            industry: "Pembuatan Pintar",
            location: "Ibu pejabat: Jerman | Pelaksanaan: Kilang Global",
            duration: "24 bulan",
            bgImage:
              "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=1920&auto=format&fit=crop",
            challenge: {
              summary:
                "Berhadapan gelombang Industri 4.0, kumpulan ini mempunyai kemudahan perkakasan bertaraf dunia tetapi keupayaan digital pekerja jauh ketinggalan. Sistem pintar yang baru diperkenalkan tidak dimanfaatkan, silo data berterusan, dan kecekapan pengeluaran malah menurun ketika tempoh peralihan.",
              points: [
                "Pekerja barisan hadapan menunjukkan tentangan kuat terhadap teknologi baharu",
                "Pengurus pertengahan kurang keupayaan membuat keputusan berasaskan data",
                "Jurang bakat digital melebihi 300 orang",
              ],
            },
            solution: {
              summary:
                "Bersama pakar daripada Fraunhofer Society Jerman, WCU membina inisiatif pemerkasaan digital seluruh syarikat bernama \"Digital Forge.\"",
              modules: [
                {
                  title: "Kebangkitan Minda Digital",
                  desc:
                    "Bengkel eksekutif menyelaraskan pemahaman kepimpinan tentang transformasi digital dan menetapkan peta jalan transformasi.",
                },
                {
                  title: "Pensijilan Kemahiran Berperingkat",
                  desc:
                    "Sistem pensijilan kemahiran digital tiga peringkat diwujudkan dan dihubungkan terus kepada laluan kenaikan pangkat.",
                },
                {
                  title: "Cabaran Inovasi Hackathon",
                  desc:
                    "Pekerja barisan hadapan digalakkan menyelesaikan masalah pengeluaran sebenar menggunakan alat low-code untuk mencetuskan inovasi seluruh organisasi.",
                },
              ],
            },
            results: [
              { label: "Kecekapan Pengeluaran", value: "+28%", desc: "Output per unit masa meningkat dengan ketara" },
              { label: "Kadar Kecacatan", value: "-15%", desc: "Penyelenggaraan ramalan mengurangkan kecacatan produk" },
              { label: "Penggunaan Kemahiran", value: "85%", desc: "Meningkat tinggi daripada 35% asal" },
              { label: "Kelajuan Pelaksanaan", value: "+40%", desc: "Kitaran pelancaran teknologi dipendekkan dengan ketara" },
            ],
            testimonial: {
              quote:
                "Program ini mengubah DNA kami. Di lantai kilang, pekerja tidak lagi hanya mengendalikan mesin. Kini mereka berbincang tentang data dan pengoptimuman proses. Itulah aset paling bernilai dalam transformasi digital kami.",
              author: "Hans Weber",
              role: "Ketua Pegawai Operasi",
            },
          },
          "ngo-org": {
            title:
              "Daripada Berpecah kepada Selaras: Revolusi Keberkesanan Berasaskan Penyeragaman untuk NGO Antarabangsa",
            company: "Global Care Alliance",
            industry: "Bukan untung",
            location: "Beroperasi di 12 negara",
            duration: "12 bulan",
            bgImage:
              "https://images.unsplash.com/photo-1573164713988-8665fc963095?q=80&w=1920&auto=format&fit=crop",
            challenge: {
              summary:
                "Sebagai sebuah NGO yang menjalankan program bantuan di 12 negara, setiap pasukan serantau telah membangunkan cara kerja sendiri. Standard pelaksanaan sangat berbeza, kualiti perkhidmatan menjadi tidak konsisten, keyakinan penderma terjejas, dan pengukuran impak global hampir mustahil.",
              points: [
                "Lebih 20 versi bahan latihan beredar antara wilayah dan kerap bercanggah antara satu sama lain",
                "Kadar lulus latihan awal sukarelawan berbeza secara ketara mengikut lokasi",
                "Tiada platform pengurusan pembelajaran digital yang bersatu",
              ],
            },
            solution: {
              summary:
                "WCU membantu melancarkan hab pembelajaran global \"One Alliance\" untuk menyatukan standard dan membolehkan perkongsian pengetahuan merentas organisasi.",
              modules: [
                {
                  title: "Penyatuan Standard Teras",
                  desc:
                    "Amalan terbaik global diringkaskan ke dalam manual SOP standard bersama kursus video sokongan.",
                },
                {
                  title: "Penyesuaian Setempat",
                  desc:
                    "Pasukan serantau boleh menyesuaikan bahasa dan contoh tempatan tanpa mengubah standard teras.",
                },
                {
                  title: "Mikropembelajaran Mudah Alih",
                  desc:
                    "Aplikasi mudah alih yang menyokong akses luar talian dibangunkan untuk menangani keadaan rangkaian yang tidak stabil di kawasan kurang membangun.",
                },
              ],
            },
            results: [
              { label: "Konsistensi Pelaksanaan", value: "+60%", desc: "Peningkatan pematuhan SOP global merentas projek" },
              { label: "Kadar Kelulusan Keupayaan", value: "92%", desc: "Kadar lulus penilaian dalam kalangan kakitangan dan sukarelawan" },
              { label: "Kos Latihan", value: "-45%", desc: "Penjimatan hasil menggantikan kem luar talian dengan pembelajaran digital" },
              { label: "Kepuasan Perkhidmatan", value: "+35%", desc: "Peningkatan skor kepuasan penerima manfaat" },
            ],
            testimonial: {
              quote:
                "WCU bukan sahaja membantu kami menyeragamkan kerja. Lebih penting lagi, mereka membantu kami membina budaya pembelajaran bersama. Kini pengalaman daripada pasukan Afrika kami boleh digunakan semula dengan pantas oleh rakan sekerja di Amerika Selatan.",
              author: "Elena Rodriguez",
              role: "Pengarah Program Global",
            },
          },
        },
      },
    },
  },
};
