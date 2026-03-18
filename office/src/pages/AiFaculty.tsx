import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Download, FileText, Search, Users, Video } from "lucide-react";
import { Layout } from "./Layout";

export function AiFaculty() {
  const { t, i18n } = useTranslation();
  const content = useMemo(
    () =>
      t("pages.aiFaculty", {
        returnObjects: true,
      }) as {
        header: {
          title: string;
          subtitle: string;
          searchPlaceholder: string;
        };
        facultySection: {
          title: string;
          faculty: Array<{
            name: string;
            title: string;
            field: string;
            img: string;
          }>;
        };
        resourcesSection: {
          title: string;
          resources: Array<{
            title: string;
            kind: "pdf" | "ppt" | "video";
            size: string;
            date: string;
          }>;
        };
        sidebar: {
          upload: {
            title: string;
            description: string;
            button: string;
          };
          announcements: {
            title: string;
            items: Array<{ date: string; text: string }>;
          };
        };
      },
    [i18n.resolvedLanguage, t],
  );

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 pt-32 pb-12">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{content.header.title}</h1>
              <p className="text-gray-500">{content.header.subtitle}</p>
            </div>
            <div className="relative">
              <input 
                type="text" 
                placeholder={content.header.searchPlaceholder}
                className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-full text-sm w-64 focus:outline-none focus:border-blue-500"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <section>
                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-600" /> {content.facultySection.title}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {content.facultySection.faculty.map((prof, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow"
                    >
                      <img src={prof.img} alt={prof.name} className="w-16 h-16 rounded-full object-cover" />
                      <div>
                        <h3 className="font-bold text-gray-900">{prof.name}</h3>
                        <p className="text-xs text-blue-600 font-medium mb-1">{prof.title}</p>
                        <p className="text-xs text-gray-400">{prof.field}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>

              <section>
                 <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-purple-600" /> {content.resourcesSection.title}
                </h2>
                <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                  {content.resourcesSection.resources.map((res, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          res.kind === "video" ? "bg-red-50 text-red-500" : 
                          res.kind === "ppt" ? "bg-orange-50 text-orange-500" : "bg-blue-50 text-blue-500"
                        }`}>
                          {res.kind === "video" ? <Video className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{res.title}</div>
                          <div className="text-xs text-gray-400">{res.date} · {res.size}</div>
                        </div>
                      </div>
                      <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                        <Download className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="space-y-6">
              <div className="bg-blue-900 text-white p-6 rounded-2xl">
                <h3 className="font-bold mb-4">{content.sidebar.upload.title}</h3>
                <p className="text-sm text-blue-200 mb-6">{content.sidebar.upload.description}</p>
                <button className="w-full py-2.5 bg-white text-blue-900 rounded-lg font-medium text-sm hover:bg-blue-50 transition-colors">
                  {content.sidebar.upload.button}
                </button>
              </div>
              
              <div className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm">
                <h3 className="font-bold text-gray-900 mb-4">{content.sidebar.announcements.title}</h3>
                <ul className="space-y-4">
                  {content.sidebar.announcements.items.map((item, index) => (
                    <li key={item.date} className={`text-sm text-gray-600 ${index === 0 ? "pb-4 border-b border-gray-50" : ""}`}>
                      <span className="block text-xs text-gray-400 mb-1">{item.date}</span>
                      {item.text}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}


















