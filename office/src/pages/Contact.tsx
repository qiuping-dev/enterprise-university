import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  Award,
  Book,
  Briefcase,
  CheckSquare,
  ChevronDown,
  FileText,
  Globe,
  LogIn,
  Mail,
  Puzzle,
  Users,
  Zap,
} from "lucide-react";

type ActiveTab = "individual" | "corporate" | "professor";

type ContactBenefit = {
  step: string;
  title: string;
  desc: string;
};

type ContactProcessStep = {
  step: string;
  title: string;
  desc: string;
};

type ContactAudience = {
  benefits: ContactBenefit[];
  processTitle: string;
  processSteps: ContactProcessStep[];
  accessTitle: string;
  accessDescription: string;
  tipText: string;
};

type ContactContent = {
  hero: {
    title: string;
    subtitle: string;
    primaryButton: string;
    secondaryButton: string;
    imageAlt: string;
  };
  join: {
    title: string;
    subtitle: string;
  };
  tabs: Record<ActiveTab, string>;
  accessAddressLabel: string;
  accessButton: string;
  tipLabel: string;
  help: {
    title: string;
    description: string;
  };
  audiences: Record<ActiveTab, ContactAudience>;
};

const TAB_KEYS: ActiveTab[] = ["individual", "corporate", "professor"];

const SUPPORT_EMAIL = "support@wcu.global";

const SYSTEM_CONFIG: Record<ActiveTab, { url: string; domain: string }> = {
  individual: {
    url: "https://user.wcu.corporate-advisory.cn/",
    domain: "user.wcu.corporate-advisory.cn",
  },
  corporate: {
    url: "https://company.wcu.corporate-advisory.cn/",
    domain: "company.wcu.corporate-advisory.cn",
  },
  professor: {
    url: "https://teacher.wcu.corporate-advisory.cn/",
    domain: "teacher.wcu.corporate-advisory.cn",
  },
};

const BENEFIT_META = {
  individual: [
    { icon: Book, bgColor: "#8BC34A" },
    { icon: CheckSquare, bgColor: "#26A69A" },
    { icon: Award, bgColor: "#26C6DA" },
    { icon: Briefcase, bgColor: "#42A5F5" },
    { icon: Users, bgColor: "#5C6BC0" },
  ],
  corporate: [
    { icon: Puzzle, bgColor: "#FF7043" },
    { icon: Zap, bgColor: "#FFA726" },
    { icon: CheckSquare, bgColor: "#FFCA28" },
    { icon: FileText, bgColor: "#D4E157" },
    { icon: Users, bgColor: "#9CCC65" },
  ],
  professor: [
    { icon: Book, bgColor: "#9C27B0" },
    { icon: FileText, bgColor: "#673AB7" },
    { icon: Award, bgColor: "#3F51B5" },
    { icon: Briefcase, bgColor: "#2196F3" },
    { icon: Globe, bgColor: "#00BCD4" },
  ],
} as const;

const getClipPath = (index: number, length: number, isDesktop: boolean) => {
  if (!isDesktop) {
    return "none";
  }

  if (index === 0) {
    return "polygon(0% 0%, 90% 0%, 100% 50%, 90% 100%, 0% 100%)";
  }

  if (index === length - 1) {
    return "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%, 10% 50%)";
  }

  return "polygon(0% 0%, 90% 0%, 100% 50%, 90% 100%, 0% 100%, 10% 50%)";
};

export function Contact() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("individual");
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 768 : true,
  );
  const location = useLocation();
  const { t } = useTranslation();

  const content = t("contact", { returnObjects: true }) as ContactContent;
  const activeAudience = content.audiences[activeTab];
  const activeSystem = SYSTEM_CONFIG[activeTab];
  const benefitCards = activeAudience.benefits.map((item, index) => ({
    ...item,
    ...BENEFIT_META[activeTab][index],
  }));

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 768);
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const type = params.get("type");

    if (type === "individual" || type === "corporate" || type === "professor") {
      setActiveTab(type);
      const timer = window.setTimeout(() => {
        const element = document.getElementById("join");
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);

      return () => {
        window.clearTimeout(timer);
      };
    }

    window.scrollTo(0, 0);

    return undefined;
  }, [location]);

  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" as const },
    },
  };

  return (
    <div className="font-sans bg-neutral-100 text-neutral-800 antialiased">
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://picsum.photos/id/1059/1920/1080"
            alt={content.hero.imageAlt}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#0F2E5A]/70 backdrop-blur-sm" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <motion.h1
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="text-[clamp(2.5rem,5vw,4rem)] font-bold text-white mb-6 leading-tight drop-shadow-lg whitespace-pre-line"
          >
            {content.hero.title}
          </motion.h1>
          <motion.p
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            transition={{ delay: 0.2 }}
            className="text-[clamp(1rem,2vw,1.25rem)] text-white/90 max-w-3xl mx-auto mb-10"
          >
            {content.hero.subtitle}
          </motion.p>
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            transition={{ delay: 0.4 }}
            className="flex flex-col sm:flex-row justify-center gap-4"
          >
            <a
              href="#join"
              className="bg-[#D4AF37] text-[#0F172A] px-8 py-3 rounded-md font-semibold hover:bg-[#D4AF37]/90 transition-all shadow-lg"
            >
              {content.hero.primaryButton}
            </a>
            <a
              href="#benefits"
              className="bg-white/10 backdrop-blur-sm text-white border border-white/30 px-8 py-3 rounded-md font-semibold hover:bg-white/20 transition-all"
            >
              {content.hero.secondaryButton}
            </a>
          </motion.div>
        </div>

        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="absolute bottom-10 left-1/2 transform -translate-x-1/2 text-white"
        >
          <ChevronDown size={32} />
        </motion.div>
      </section>

      <section id="join" className="py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-[clamp(1.8rem,3vw,2.5rem)] font-bold text-[#0F172A] mb-4">
              {content.join.title}
            </h2>
            <p className="text-gray-600 text-lg">{content.join.subtitle}</p>
          </div>

          <div id="benefits" className="max-w-6xl mx-auto mb-12">
            <div className="flex flex-wrap justify-center border-b border-gray-200 mb-8">
              {TAB_KEYS.map((tabKey) => (
                <button
                  key={tabKey}
                  onClick={() => setActiveTab(tabKey)}
                  className={`px-6 py-4 text-lg font-medium transition-colors ${
                    activeTab === tabKey
                      ? "text-[#0F2E5A] border-b-2 border-[#0F2E5A]"
                      : "text-gray-500 hover:text-[#0F2E5A]"
                  }`}
                >
                  {content.tabs[tabKey]}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="relative"
              >
                <div className="flex flex-col md:flex-row w-full">
                  {benefitCards.map((item, idx, arr) => {
                    const Icon = item.icon;

                    return (
                      <div
                        key={`${activeTab}-${item.step}`}
                        className="relative flex-1 min-h-[280px] md:min-h-[320px] p-6 text-white transition-transform hover:-translate-y-2 duration-300 z-0 hover:z-10"
                        style={{
                          backgroundColor: item.bgColor,
                          clipPath: getClipPath(idx, arr.length, isDesktop),
                          marginLeft: isDesktop && idx > 0 ? "-2%" : "0",
                          marginBottom: isDesktop ? "0" : "1rem",
                          borderRadius: isDesktop ? "0" : "1rem",
                        }}
                      >
                        <div className="mb-8">
                          <div className="p-3 bg-white/20 rounded-full w-fit backdrop-blur-sm">
                            <Icon size={28} className="text-white" />
                          </div>
                        </div>

                        <div className="text-center md:text-left relative z-10">
                          <h3 className="text-lg md:text-xl font-bold mb-2 uppercase tracking-wider">
                            {item.title}
                          </h3>

                          <div className="flex items-center justify-center md:justify-start space-x-3 my-4">
                            <span className="text-5xl font-black text-white/30 select-none">
                              {item.step}
                            </span>
                            <div className="h-px w-12 bg-white/50" />
                          </div>

                          <p className="text-sm md:text-base font-medium text-white/90 leading-relaxed">
                            {item.desc}
                          </p>
                        </div>

                        <div className="absolute right-4 bottom-4 opacity-20">
                          <div className="w-24 h-24 rounded-full border-4 border-white/30" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200">
            <div className="grid grid-cols-1 lg:grid-cols-2">
              <div className="bg-[#0F2E5A] p-8 sm:p-10 lg:p-12">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.4 }}
                  >
                    <h3 className="text-2xl lg:text-3xl font-bold text-white mb-8">
                      {activeAudience.processTitle}
                    </h3>
                    <div className="space-y-6">
                      {activeAudience.processSteps.map((item) => (
                        <div
                          key={`${activeTab}-process-${item.step}`}
                          className="flex items-start space-x-4"
                        >
                          <div className="shrink-0">
                            <div className="w-12 h-12 rounded-full bg-[#D4AF37] flex items-center justify-center text-[#0F2E5A] font-bold text-lg">
                              {item.step}
                            </div>
                          </div>
                          <div className="flex-1 pt-1">
                            <h4 className="text-lg font-semibold text-white mb-2">
                              {item.title}
                            </h4>
                            <p className="text-white/80 text-sm leading-relaxed">
                              {item.desc}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-10 pt-8 border-t border-white/20">
                      <h4 className="text-white font-semibold mb-3">{content.help.title}</h4>
                      <p className="text-white/80 mb-4 text-sm">
                        {content.help.description}
                      </p>
                      <a
                        href={`mailto:${SUPPORT_EMAIL}`}
                        className="text-[#D4AF37] hover:text-[#D4AF37]/80 flex items-center text-sm"
                      >
                        <Mail className="mr-2" size={18} />
                        <span>{SUPPORT_EMAIL}</span>
                      </a>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="p-8 sm:p-10 lg:p-12 flex flex-col justify-center items-center bg-linear-to-br from-gray-50 to-white">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.4 }}
                    className="w-full max-w-md text-center"
                  >
                    <div className="mb-8">
                      <div className="w-20 h-20 bg-[#0F2E5A] rounded-full flex items-center justify-center mx-auto mb-6">
                        <LogIn className="text-white" size={40} />
                      </div>
                      <h3 className="text-2xl lg:text-3xl font-bold text-[#0F172A] mb-4">
                        {activeAudience.accessTitle}
                      </h3>
                      <p className="text-gray-600 text-lg mb-2">
                        {activeAudience.accessDescription}
                      </p>
                      <p className="text-sm text-gray-500">
                        {content.accessAddressLabel}
                        {activeSystem.domain}
                      </p>
                    </div>

                    <a
                      href={activeSystem.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full bg-[#0F2E5A] text-white py-4 px-8 rounded-lg font-semibold hover:bg-[#0F2E5A]/90 transition-all shadow-lg flex items-center justify-center text-lg group"
                    >
                      <span className="mr-2">{content.accessButton}</span>
                      <ArrowRight
                        className="group-hover:translate-x-1 transition-transform"
                        size={20}
                      />
                    </a>

                    <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-sm text-gray-700">
                        <strong className="text-[#0F2E5A]">{content.tipLabel}</strong>
                        {activeAudience.tipText}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
