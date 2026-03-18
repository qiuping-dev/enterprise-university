import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Layout } from "./Layout";
import {
  ArrowRight,
  Bot,
  Check,
  ChevronDown,
  Crown,
  ExternalLink,
  Globe,
  HandHeart,
  Lightbulb,
  Quote,
  RefreshCw,
  Rocket,
  Search,
  Sprout,
  Star,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const colors = {
  primary: "#0F4C81",
  secondary: "#1E6BB8",
};

type CategoryId =
  | "leadership"
  | "digital"
  | "sustainability"
  | "global"
  | "culture"
  | "entrepreneurship"
  | "education"
  | "social";
type CourseCategorySlug =
  | "leadership"
  | "digital"
  | "sustainability"
  | "global";
type FilterValue = "all" | CourseCategorySlug;
type BatchKey = "batch1" | "batch2" | "batch3";

type HeroStat = {
  value: string;
  label: string;
};

type CategoryContent = {
  id: CategoryId;
  title: string;
  desc: string;
  img: string;
};

type YouthProgramItem = {
  label: string;
  value: string;
};

type FeaturedFilterOption = {
  value: FilterValue;
  label: string;
};

type CourseItem = {
  id: number;
  title: string;
  categoryLabel: string;
  categorySlug: CourseCategorySlug;
  duration: string;
  image: string;
  description: string;
  tags: string[];
  highlights: string[];
  instructor: string;
  instructorTitle: string;
  rating: number;
  students: number;
};

type SkillDatum = {
  subject: string;
  before: number;
  after: number;
  fullMark: number;
};

type ImpactDatum = {
  name: string;
  value: number;
};

type MetricStat = {
  value: string;
  label: string;
};

type Testimonial = {
  quote: string;
  name: string;
  role: string;
  avatar: string;
};

type InterestOption = {
  value: string;
  label: string;
};

type CourseLibraryPageContent = {
  hero: {
    title: string;
    highlight: string;
    subtitle: string;
    primaryButton: string;
    secondaryButton: string;
    imageAlt: string;
  };
  heroStats: HeroStat[];
  categoriesSection: {
    title: string;
    subtitle: string;
  };
  categories: CategoryContent[];
  youthProgram: {
    badge: string;
    title: string;
    description: string;
    headline: string;
    items: YouthProgramItem[];
    cycleTitle: string;
    cycleSubtitle: string;
    imageAlt: string;
  };
  featured: {
    title: string;
    subtitle: string;
    filterOptions: FeaturedFilterOption[];
    refreshButton: string;
    loadingText: string;
    studentUnit: string;
    achievementsTitle: string;
    previewLink: string;
    enrollButton: string;
    emptyTitle: string;
    emptyDescription: string;
    emptyAction: string;
    viewAll: string;
    browseCategoryLink: string;
    instructorAvatarAlt: string;
  };
  courseBatches: Record<BatchKey, CourseItem[]>;
  learningOutcome: {
    title: string;
    subtitle: string;
    radarTitle: string;
    radarLegend: {
      before: string;
      after: string;
    };
    barTitle: string;
    barTooltip: string;
    skillsData: SkillDatum[];
    impactData: ImpactDatum[];
    stats: MetricStat[];
  };
  testimonialsSection: {
    title: string;
    subtitle: string;
    avatarAlt: string;
  };
  testimonials: Testimonial[];
  cta: {
    title: string;
    description: string;
    namePlaceholder: string;
    emailPlaceholder: string;
    interestPlaceholder: string;
    interestOptions: InterestOption[];
    submitButton: string;
    imageAlt: string;
  };
};

const CATEGORY_META: Record<
  CategoryId,
  { icon: LucideIcon; bgClass: string; color: string }
> = {
  leadership: {
    icon: Crown,
    bgClass: "bg-primary/10 text-primary",
    color: colors.primary,
  },
  digital: {
    icon: Rocket,
    bgClass: "bg-sky-600/10 text-sky-600",
    color: colors.secondary,
  },
  sustainability: {
    icon: Sprout,
    bgClass: "bg-green-600/10 text-green-600",
    color: "#16a34a",
  },
  global: {
    icon: Globe,
    bgClass: "bg-blue-600/10 text-blue-600",
    color: "#2563eb",
  },
  culture: {
    icon: Users,
    bgClass: "bg-purple-600/10 text-purple-600",
    color: "#9333ea",
  },
  entrepreneurship: {
    icon: Lightbulb,
    bgClass: "bg-orange-500/10 text-orange-500",
    color: "#f97316",
  },
  education: {
    icon: Bot,
    bgClass: "bg-teal-500/10 text-teal-500",
    color: "#14b8a6",
  },
  social: {
    icon: HandHeart,
    bgClass: "bg-red-500/10 text-red-500",
    color: "#ef4444",
  },
};

export function CourseLibraryPage() {
  const { t, i18n } = useTranslation();
  const content = useMemo(
    () =>
      t("pages.courseLibrary", {
        returnObjects: true,
      }) as CourseLibraryPageContent,
    [i18n.resolvedLanguage, t],
  );

  const [currentBatch, setCurrentBatch] = useState<1 | 2 | 3>(1);
  const [filter, setFilter] = useState<FilterValue>("all");
  const [loading, setLoading] = useState(false);
  const [displayedCourses, setDisplayedCourses] = useState<CourseItem[]>([]);

  useEffect(() => {
    setLoading(true);

    const timer = window.setTimeout(() => {
      const batchKey = `batch${currentBatch}` as BatchKey;
      const courses = content.courseBatches[batchKey] ?? [];
      const filteredCourses =
        filter === "all"
          ? courses
          : courses.filter((course) => course.categorySlug === filter);

      setDisplayedCourses(filteredCourses);
      setLoading(false);
    }, 600);

    return () => {
      window.clearTimeout(timer);
    };
  }, [content, currentBatch, filter]);

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilter(e.target.value as FilterValue);
  };

  const handleRefresh = () => {
    setCurrentBatch((prev) => (prev === 3 ? 1 : ((prev + 1) as 1 | 2 | 3)));
  };

  return (
    <Layout>
      <div className="font-sans antialiased text-[#121A29] bg-[#F5F7FA]">
        <style>{`
          .text-shadow-xl { text-shadow: 0 6px 12px rgba(0,0,0,0.2); }
          .shadow-elegant { box-shadow: 0 15px 35px -10px rgba(15, 76, 129, 0.12); }
          .shadow-hover { box-shadow: 0 25px 40px -15px rgba(15, 76, 129, 0.18); }
          .hover-lift:hover { transform: translateY(-5px); }
          .bg-blur { backdrop-filter: blur(8px); }
        `}</style>

        <header className="relative h-screen flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img
              src="https://picsum.photos/id/1076/1920/1080"
              alt={content.hero.imageAlt}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-b from-[#0F4C81]/80 via-[#0F4C81]/70 to-[#0F4C81]/90" />
            <div className="absolute top-20 left-20 w-64 h-64 rounded-full bg-[#FFD700]/20 blur-3xl" />
            <div className="absolute bottom-20 right-20 w-80 h-80 rounded-full bg-[#1E6BB8]/20 blur-3xl" />
          </div>

          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <h1 className="font-bold text-[clamp(3rem,8vw,5rem)] text-white leading-tight text-shadow-xl mb-6 animate-in slide-in-from-bottom-10 fade-in duration-700">
              {content.hero.title.replace(content.hero.highlight, "")}
              <span className="text-[#FFD700]">{content.hero.highlight}</span>
            </h1>
            <p className="text-[clamp(1.1rem,2vw,1.4rem)] text-white/90 max-w-3xl mx-auto mb-10 animate-in slide-in-from-bottom-10 fade-in duration-700 delay-300">
              {content.hero.subtitle}
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-6 animate-in slide-in-from-bottom-10 fade-in duration-700 delay-500">
              <a
                href="#courseCategories"
                className="px-10 py-4 bg-[#FFD700] text-[#0F4C81] font-semibold text-lg rounded-lg hover:bg-[#FFD700]/90 transition-all shadow-xl hover:shadow-2xl transform hover:-translate-y-1 duration-300"
              >
                {content.hero.primaryButton}
              </a>
              <a
                href="#featuredCourses"
                className="px-10 py-4 bg-white/10 bg-blur text-white border border-white/30 font-medium text-lg rounded-lg hover:bg-white/20 transition-all transform hover:-translate-y-1 duration-300"
              >
                {content.hero.secondaryButton}
              </a>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-20 animate-in fade-in duration-1000 delay-700">
              {content.heroStats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-4xl md:text-5xl font-bold text-white mb-2">
                    {stat.value}
                  </div>
                  <div className="text-white/80">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 text-white/70 animate-bounce">
            <ChevronDown className="w-8 h-8" />
          </div>
        </header>

        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <section id="courseCategories" className="mb-32">
            <div className="text-center mb-16">
              <h2 className="font-bold text-[clamp(2rem,4vw,3rem)] text-[#0F4C81] mb-6">
                {content.categoriesSection.title}
              </h2>
              <p className="text-[#8A94A6] text-lg max-w-2xl mx-auto">
                {content.categoriesSection.subtitle}
              </p>
              <div className="w-24 h-1 bg-[#FFD700] mx-auto mt-8" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {content.categories.map((category) => {
                const meta = CATEGORY_META[category.id];
                const Icon = meta.icon;

                return (
                  <div
                    key={category.id}
                    className="bg-white rounded-2xl overflow-hidden shadow-elegant hover:shadow-hover hover-lift transition-all group duration-300"
                  >
                    <div className="h-48 overflow-hidden">
                      <img
                        src={category.img}
                        alt={category.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    </div>
                    <div className="p-8">
                      <div
                        className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 ${meta.bgClass}`}
                      >
                        <Icon className="w-7 h-7" />
                      </div>
                      <h3
                        className="font-semibold text-xl mb-3 transition-colors"
                        style={{ color: meta.color }}
                      >
                        {category.title}
                      </h3>
                      <p className="text-[#8A94A6] text-sm mb-6">
                        {category.desc}
                      </p>
                      <a
                        href="#featuredCourses"
                        className="inline-flex items-center text-[#0F4C81] font-medium hover:text-[#1E6BB8] transition-colors"
                      >
                        {content.featured.browseCategoryLink}
                        <ArrowRight className="ml-2 w-4 h-4 group-hover:ml-3 transition-all" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section id="youth-entrepreneurship" className="mb-32">
            <div className="bg-white rounded-2xl shadow-elegant overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-2">
                <div className="relative">
                  <img
                    src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80"
                    alt={content.youthProgram.imageAlt}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-10 md:p-14 flex flex-col justify-center bg-white">
                  <span className="inline-block w-fit px-4 py-1.5 bg-orange-500 text-white text-xs font-bold tracking-wider uppercase mb-6">
                    {content.youthProgram.badge}
                  </span>

                  <h2 className="font-bold text-[clamp(2rem,4vw,2.8rem)] text-[#0F4C81] mb-6 leading-tight tracking-tight">
                    {content.youthProgram.title}
                  </h2>

                  <p className="text-base text-gray-700 leading-relaxed mb-8 max-w-lg">
                    {content.youthProgram.description}
                  </p>

                  <div className="mb-8 space-y-4">
                    <h3 className="font-bold text-lg text-[#0F4C81] mb-4">
                      {content.youthProgram.headline}
                    </h3>
                    <div className="space-y-3">
                      {content.youthProgram.items.map((item) => (
                        <div key={item.label} className="flex items-start">
                          <span className="w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3 flex-shrink-0" />
                          <div>
                            <span className="font-semibold text-[#0F4C81]">
                              {item.label}:
                            </span>
                            <span className="text-gray-600 text-sm ml-1">
                              {item.value}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-6 border-t-2 border-orange-500">
                    <p className="text-[#0F4C81] font-bold text-base leading-relaxed">
                      {content.youthProgram.cycleTitle}
                    </p>
                    <p className="text-gray-600 text-sm mt-3 leading-relaxed">
                      {content.youthProgram.cycleSubtitle}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section id="featuredCourses" className="mb-32">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16">
              <div>
                <h2 className="font-bold text-[clamp(2rem,4vw,3rem)] text-[#0F4C81] mb-6">
                  {content.featured.title}
                </h2>
                <p className="text-[#8A94A6] text-lg max-w-2xl">
                  {content.featured.subtitle}
                </p>
                <div className="w-24 h-1 bg-[#FFD700] mt-8" />
              </div>
              <div className="flex flex-wrap items-center gap-4 mt-8 md:mt-0">
                <div className="relative">
                  <select
                    id="courseFilter"
                    className="appearance-none bg-white border border-gray-200 text-[#121A29] rounded-lg px-5 py-3 pr-10 focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/50 focus:border-[#0F4C81]"
                    value={filter}
                    onChange={handleFilterChange}
                  >
                    {content.featured.filterOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-[#8A94A6]">
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </div>
                <button
                  onClick={handleRefresh}
                  className="bg-[#0F4C81] text-white rounded-lg px-5 py-3 hover:bg-[#1E6BB8] transition-colors flex items-center gap-2 shadow-lg hover:shadow-xl"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>{content.featured.refreshButton}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 min-h-[400px]">
              {loading ? (
                <div className="col-span-full flex flex-col items-center justify-center py-10">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#0F4C81]" />
                  <p className="mt-4 text-[#8A94A6]">
                    {content.featured.loadingText}
                  </p>
                </div>
              ) : displayedCourses.length > 0 ? (
                displayedCourses.map((course) => (
                  <div
                    key={course.id}
                    className="bg-white rounded-2xl overflow-hidden shadow-elegant hover:shadow-hover hover-lift transition-all group"
                  >
                    <div className="relative h-56 overflow-hidden">
                      <img
                        src={course.image}
                        alt={course.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute top-4 left-4 bg-[#0F4C81] text-white text-xs font-semibold px-3 py-1 rounded-full">
                        {course.categoryLabel}
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/70 to-transparent p-4">
                        <div className="flex items-center text-white/90 text-sm">
                          <Star className="w-4 h-4 text-[#FFD700] mr-1 fill-current" />
                          <span>{course.rating}</span>
                          <span className="mx-2">•</span>
                          <span>
                            {course.students}+ {content.featured.studentUnit}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="p-8">
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="font-semibold text-xl text-[#0F4C81] group-hover:text-[#1E6BB8] transition-colors line-clamp-2 h-14">
                          {course.title}
                        </h3>
                      </div>
                      <div className="mb-4">
                        <span className="text-sm font-medium text-[#0F4C81] bg-[#0F4C81]/10 px-3 py-1 rounded-full inline-block">
                          {course.duration}
                        </span>
                      </div>
                      <p className="text-[#8A94A6] text-sm mb-6 line-clamp-3 h-[60px]">
                        {course.description}
                      </p>
                      <div className="flex flex-wrap gap-2 mb-6">
                        {course.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center mb-6">
                        <img
                          src={`https://picsum.photos/id/${course.id * 10}/100/100`}
                          alt={`${course.instructor} ${content.featured.instructorAvatarAlt}`}
                          className="w-10 h-10 rounded-full object-cover mr-3"
                        />
                        <div>
                          <p className="text-sm font-medium text-[#0F4C81]">
                            {course.instructor}
                          </p>
                          <p className="text-xs text-[#8A94A6]">
                            {course.instructorTitle}
                          </p>
                        </div>
                      </div>
                      <div className="mb-6">
                        <h4 className="text-sm font-medium text-gray-700 mb-2">
                          {content.featured.achievementsTitle}
                        </h4>
                        <ul className="text-xs text-[#8A94A6] space-y-1">
                          {course.highlights.map((highlight) => (
                            <li key={highlight} className="flex items-start">
                              <Check className="w-3 h-3 text-green-500 mt-1 mr-2" />
                              <span>{highlight}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="flex justify-between items-center">
                        <a
                          href="#"
                          className="text-[#0F4C81] font-medium text-sm hover:text-[#1E6BB8] transition-colors flex items-center"
                        >
                          {content.featured.previewLink}
                          <ExternalLink className="ml-1 w-3 h-3" />
                        </a>
                        <a
                          href="#"
                          className="px-5 py-2 bg-[#0F4C81] text-white text-sm rounded-lg hover:bg-[#1E6BB8] transition-colors shadow-md hover:shadow-lg"
                        >
                          {content.featured.enrollButton}
                        </a>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full text-center py-16">
                  <div className="text-[#8A94A6] text-5xl mb-4 flex justify-center">
                    <Search className="w-12 h-12" />
                  </div>
                  <h3 className="text-xl font-semibold text-[#0F4C81] mb-2">
                    {content.featured.emptyTitle}
                  </h3>
                  <p className="text-[#8A94A6] mb-6">
                    {content.featured.emptyDescription}
                  </p>
                  <button
                    onClick={() => setFilter("all")}
                    className="px-6 py-2 bg-[#0F4C81] text-white rounded-lg hover:bg-[#1E6BB8] transition-colors"
                  >
                    {content.featured.emptyAction}
                  </button>
                </div>
              )}
            </div>

            <div className="text-center mt-16">
              <a
                href="#"
                className="inline-flex items-center justify-center px-10 py-4 border-2 border-[#0F4C81] text-[#0F4C81] font-semibold rounded-lg hover:bg-[#0F4C81] hover:text-white transition-all duration-300"
              >
                {content.featured.viewAll}
                <ArrowRight className="ml-3 w-5 h-5" />
              </a>
            </div>
          </section>

          <section className="mb-32 bg-white rounded-3xl shadow-elegant p-8 md:p-12">
            <div className="text-center mb-16">
              <h2 className="font-bold text-[clamp(2rem,4vw,3rem)] text-[#0F4C81] mb-6">
                {content.learningOutcome.title}
              </h2>
              <p className="text-[#8A94A6] text-lg max-w-2xl mx-auto">
                {content.learningOutcome.subtitle}
              </p>
              <div className="w-24 h-1 bg-[#FFD700] mx-auto mt-8" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="bg-[#F5F7FA] rounded-2xl p-6 shadow-sm">
                <h3 className="font-semibold text-xl text-[#0F4C81] mb-6">
                  {content.learningOutcome.radarTitle}
                </h3>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart
                      cx="50%"
                      cy="50%"
                      outerRadius="80%"
                      data={content.learningOutcome.skillsData}
                    >
                      <PolarGrid />
                      <PolarAngleAxis
                        dataKey="subject"
                        tick={{ fill: "#8A94A6", fontSize: 12 }}
                      />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
                      <Radar
                        name={content.learningOutcome.radarLegend.before}
                        dataKey="before"
                        stroke="#0F4C81"
                        strokeOpacity={0.8}
                        fill="#0F4C81"
                        fillOpacity={0.2}
                      />
                      <Radar
                        name={content.learningOutcome.radarLegend.after}
                        dataKey="after"
                        stroke="#FFD700"
                        strokeOpacity={0.8}
                        fill="#FFD700"
                        fillOpacity={0.4}
                      />
                      <Legend />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-[#F5F7FA] rounded-2xl p-6 shadow-sm">
                <h3 className="font-semibold text-xl text-[#0F4C81] mb-6">
                  {content.learningOutcome.barTitle}
                </h3>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={content.learningOutcome.impactData}
                      layout="vertical"
                      margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                      <XAxis
                        type="number"
                        domain={[0, 50]}
                        tickFormatter={(value) => `${value}%`}
                      />
                      <YAxis
                        dataKey="name"
                        type="category"
                        width={100}
                        tick={{ fontSize: 12 }}
                      />
                      <Tooltip
                        formatter={(value) => [
                          `${value}%`,
                          content.learningOutcome.barTooltip,
                        ]}
                        contentStyle={{
                          backgroundColor: "#fff",
                          borderRadius: "8px",
                          border: "none",
                          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                        }}
                      />
                      <Bar
                        dataKey="value"
                        fill="#0F4C81"
                        radius={[0, 4, 4, 0]}
                        barSize={24}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mt-16">
              {content.learningOutcome.stats.map((stat) => (
                <div key={stat.label} className="text-center p-6 bg-[#0F4C81]/5 rounded-2xl">
                  <div className="text-4xl md:text-5xl font-bold text-[#0F4C81] mb-3">
                    {stat.value}
                  </div>
                  <p className="text-[#8A94A6]">{stat.label}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-32">
            <div className="text-center mb-16">
              <h2 className="font-bold text-[clamp(2rem,4vw,3rem)] text-[#0F4C81] mb-6">
                {content.testimonialsSection.title}
              </h2>
              <p className="text-[#8A94A6] text-lg max-w-2xl mx-auto">
                {content.testimonialsSection.subtitle}
              </p>
              <div className="w-24 h-1 bg-[#FFD700] mx-auto mt-8" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {content.testimonials.map((testimonial) => (
                <div
                  key={`${testimonial.name}-${testimonial.role}`}
                  className="bg-white rounded-2xl p-8 shadow-elegant hover:shadow-hover transition-all"
                >
                  <div className="text-[#FFD700] mb-6">
                    <Quote className="w-10 h-10 fill-current" />
                  </div>
                  <p className="text-[#8A94A6] mb-8 italic">"{testimonial.quote}"</p>
                  <div className="flex items-center">
                    <img
                      src={testimonial.avatar}
                      alt={content.testimonialsSection.avatarAlt}
                      className="w-14 h-14 rounded-full object-cover mr-4"
                    />
                    <div>
                      <h4 className="font-semibold text-[#0F4C81]">
                        {testimonial.name}
                      </h4>
                      <p className="text-[#8A94A6] text-sm">{testimonial.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[#0F4C81] rounded-3xl overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-2">
              <div className="p-12 md:p-16 flex flex-col justify-center">
                <h2 className="font-bold text-[clamp(1.8rem,3vw,2.5rem)] text-white mb-6">
                  {content.cta.title}
                </h2>
                <p className="text-white/80 text-lg mb-10 max-w-xl">
                  {content.cta.description}
                </p>
                <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <input
                        type="text"
                        placeholder={content.cta.namePlaceholder}
                        className="w-full px-6 py-4 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-[#FFD700] focus:border-transparent"
                      />
                    </div>
                    <div>
                      <input
                        type="email"
                        placeholder={content.cta.emailPlaceholder}
                        className="w-full px-6 py-4 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-[#FFD700] focus:border-transparent"
                      />
                    </div>
                  </div>
                  <div>
                    <select
                      defaultValue=""
                      className="w-full px-6 py-4 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-[#FFD700] focus:border-transparent [&>option]:text-[#121A29]"
                    >
                      <option value="" disabled>
                        {content.cta.interestPlaceholder}
                      </option>
                      {content.cta.interestOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full md:w-auto px-10 py-4 bg-[#FFD700] text-[#0F4C81] font-semibold text-lg rounded-lg hover:bg-[#FFD700]/90 transition-all shadow-xl hover:shadow-2xl"
                  >
                    {content.cta.submitButton}
                  </button>
                </form>
              </div>
              <div className="h-80 lg:h-auto relative">
                <img
                  src="https://picsum.photos/id/1060/800/1000"
                  alt={content.cta.imageAlt}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-r from-[#0F4C81] to-transparent" />
              </div>
            </div>
          </section>
        </main>
      </div>
    </Layout>
  );
}
