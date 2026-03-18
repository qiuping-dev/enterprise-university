import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Bot,
  Brain,
  CheckCircle2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Download,
  FileCode,
  FileText,
  HelpCircle,
  Image,
  MessageSquare,
  Mic,
  Moon,
  Music,
  Network,
  Pause,
  Play,
  Presentation,
  Search,
  Send,
  Sparkles,
  Sun,
  Target,
  TrendingUp,
  Upload,
  Video,
  X,
  Zap,
} from "lucide-react";
import { Layout } from "./Layout";

type StageKey = "pre" | "during" | "post";
type MessageFormat = "text" | "video" | "audio" | "ppt" | "mindmap" | "document" | "infographic";
type FormatId = Exclude<MessageFormat, "text">;

interface Message {
  role: "user" | "assistant";
  content: string;
  format?: MessageFormat;
  metadata?: {
    title?: string;
    duration?: number;
    slides?: any[];
    nodes?: any[];
    sections?: any[];
    stats?: any[];
    chartTitle?: string;
    chartData?: number[];
    chartLabels?: string[];
    [key: string]: any;
  };
}

interface DocumentItem {
  id: string;
  name: string;
  type: string;
  size: string;
  icon: any;
  color: string;
  bgColor: string;
  isCustom?: boolean;
}

const stageIconMap = {
  pre: BookOpen,
  during: Mic,
  post: Brain,
} as const;

const stageToolIconMap = {
  pre: [Target, Sun, CheckSquare],
  during: [FileText, HelpCircle, MessageSquare],
  post: [Sparkles, Moon, TrendingUp],
} as const;

const stageStyleMap = {
  pre: {
    gradient: "from-blue-500 to-cyan-400",
    bgGradient: "from-blue-50 to-cyan-50",
    toolIconClass: "bg-blue-100 text-blue-600",
    blobOneClass: "bg-blue-200",
    blobTwoClass: "bg-blue-300",
    sparkleTextClass: "text-blue-500",
  },
  during: {
    gradient: "from-purple-500 to-pink-400",
    bgGradient: "from-purple-50 to-pink-50",
    toolIconClass: "bg-purple-100 text-purple-600",
    blobOneClass: "bg-purple-200",
    blobTwoClass: "bg-pink-300",
    sparkleTextClass: "text-purple-500",
  },
  post: {
    gradient: "from-emerald-500 to-teal-400",
    bgGradient: "from-emerald-50 to-teal-50",
    toolIconClass: "bg-emerald-100 text-emerald-600",
    blobOneClass: "bg-emerald-200",
    blobTwoClass: "bg-teal-300",
    sparkleTextClass: "text-emerald-500",
  },
} as const;

const formatAppearanceMap = {
  video: {
    icon: Video,
    bgColor: "bg-linear-to-br from-sky-50 to-blue-50",
    iconColor: "text-sky-600",
    borderColor: "border-sky-200",
    activeColor: "from-sky-500 to-blue-500",
  },
  ppt: {
    icon: Presentation,
    bgColor: "bg-linear-to-br from-amber-50 to-orange-50",
    iconColor: "text-amber-600",
    borderColor: "border-amber-200",
    activeColor: "from-amber-500 to-orange-500",
  },
  mindmap: {
    icon: Network,
    bgColor: "bg-linear-to-br from-cyan-50 to-teal-50",
    iconColor: "text-cyan-600",
    borderColor: "border-cyan-200",
    activeColor: "from-cyan-500 to-teal-500",
  },
  audio: {
    icon: Music,
    bgColor: "bg-linear-to-br from-emerald-50 to-green-50",
    iconColor: "text-emerald-600",
    borderColor: "border-emerald-200",
    activeColor: "from-emerald-500 to-green-500",
  },
  document: {
    icon: FileText,
    bgColor: "bg-linear-to-br from-slate-50 to-gray-50",
    iconColor: "text-slate-600",
    borderColor: "border-slate-200",
    activeColor: "from-slate-500 to-gray-500",
  },
  infographic: {
    icon: Image,
    bgColor: "bg-linear-to-br from-blue-50 to-cyan-50",
    iconColor: "text-blue-600",
    borderColor: "border-blue-200",
    activeColor: "from-blue-500 to-cyan-500",
  },
} as const;

export function AiAssistant() {
  const { t, i18n } = useTranslation();
  const content = useMemo(
    () =>
      t("pages.aiAssistant", {
        returnObjects: true,
      }) as any,
    [i18n.resolvedLanguage, t],
  );

  const [activeStage, setActiveStage] = useState<StageKey>("pre");
  const [isActive, setIsActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [selectedFormat, setSelectedFormat] = useState<FormatId>("video");
  const [inputText, setInputText] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);

  const getFileAppearance = (ext: string) => {
    const typeLabels = content.library.typeLabels;

    switch (ext) {
      case "pdf":
        return { type: typeLabels.pdf, icon: FileText, color: "text-blue-600", bgColor: "bg-blue-50" };
      case "xlsx":
      case "xls":
        return { type: typeLabels.xlsx, icon: FileCode, color: "text-emerald-600", bgColor: "bg-emerald-50" };
      case "pptx":
      case "ppt":
        return { type: typeLabels.pptx, icon: Presentation, color: "text-amber-600", bgColor: "bg-amber-50" };
      case "txt":
        return { type: typeLabels.txt, icon: FileText, color: "text-sky-600", bgColor: "bg-sky-50" };
      case "docx":
      case "doc":
        return { type: typeLabels.docx, icon: FileText, color: "text-cyan-600", bgColor: "bg-cyan-50" };
      case "png":
      case "jpg":
      case "jpeg":
      case "gif":
        return { type: typeLabels[ext], icon: Image, color: "text-teal-600", bgColor: "bg-teal-50" };
      case "mp4":
        return { type: typeLabels.mp4, icon: Video, color: "text-purple-600", bgColor: "bg-purple-50" };
      case "mp3":
        return { type: typeLabels.mp3, icon: Music, color: "text-pink-600", bgColor: "bg-pink-50" };
      default:
        return { type: typeLabels.default, icon: FileText, color: "text-gray-600", bgColor: "bg-gray-50" };
    }
  };

  const formatSize = (bytes: number) => {
    const units = content.library.sizeUnits;

    if (bytes < 1024) return `${bytes} ${units.b}`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} ${units.kb}`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} ${units.mb}`;
  };

  const createDocumentItem = (id: string, name: string, size: string, isCustom = false): DocumentItem => {
    const ext = name.split(".").pop()?.toLowerCase() || "";
    const appearance = getFileAppearance(ext);

    return {
      id,
      name,
      size,
      isCustom,
      ...appearance,
    };
  };

  const defaultDocuments = useMemo(
    () =>
      content.library.documents.map((doc: { id: string; name: string; size: string }) =>
        createDocumentItem(doc.id, doc.name, doc.size),
      ),
    [content],
  );

  useEffect(() => {
    setDocuments((prev) => {
      const customDocs = prev.filter((doc) => doc.isCustom);
      return [...defaultDocuments, ...customDocs];
    });
  }, [defaultDocuments]);

  useEffect(() => {
    setSelectedFiles((prev) => prev.filter((id) => documents.some((doc) => doc.id === id)));
  }, [documents]);

  const stages = useMemo(
    () =>
      (["pre", "during", "post"] as StageKey[]).reduce(
        (acc, stage) => {
          const stageContent = content.stages[stage];
          const Icon = stageIconMap[stage];
          const style = stageStyleMap[stage];
          const toolIcons = stageToolIconMap[stage];

          acc[stage] = {
            ...stageContent,
            ...style,
            icon: Icon,
            tools: stageContent.tools.map((tool: any, index: number) => ({
              ...tool,
              icon: toolIcons[index],
            })),
          };

          return acc;
        },
        {} as Record<
          StageKey,
          {
            title: string;
            tabLabel: string;
            subtitle: string;
            desc: string;
            launchButton: string;
            prompt: string;
            tools: Array<{ name: string; desc: string; icon: any }>;
            icon: any;
            gradient: string;
            bgGradient: string;
            toolIconClass: string;
            blobOneClass: string;
            blobTwoClass: string;
            sparkleTextClass: string;
          }
        >,
      ),
    [content],
  );

  const outputFormats = useMemo(
    () =>
      (Object.keys(formatAppearanceMap) as FormatId[]).map((id) => ({
        id,
        ...content.formats[id],
        ...formatAppearanceMap[id],
      })),
    [content],
  );

  const activeData = stages[activeStage];
  const selectedFormatData = outputFormats.find((format) => format.id === selectedFormat);
  const selectedDocumentNames = useMemo(
    () => documents.filter((doc) => selectedFiles.includes(doc.id)).map((doc) => doc.name),
    [documents, selectedFiles],
  );

  const toggleFileSelection = (fileId: string) => {
    setSelectedFiles((prev) =>
      prev.includes(fileId) ? prev.filter((id) => id !== fileId) : [...prev, fileId],
    );
  };

  const triggerFileUpload = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = true;
    input.accept = ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.png,.jpg,.jpeg,.gif,.mp4,.mp3";
    input.onchange = (e) => {
      const target = e.target as HTMLInputElement;
      if (!target.files) return;

      const uploaded = Array.from(target.files).map((file, index) =>
        createDocumentItem(
          `custom-${Date.now()}-${index}`,
          file.name,
          formatSize(file.size),
          true,
        ),
      );

      setDocuments((prev) => [...prev, ...uploaded]);
    };
    input.click();
  };

  const handleSend = () => {
    if (!inputText.trim()) return;

    const userContent = inputText;
    setMessages((prev) => [...prev, { role: "user", content: userContent }]);
    setInputText("");

    window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: content.chat.analyzingMessage,
        },
      ]);
    }, 500);
  };

  const generateExampleContent = (formatId: FormatId, fileNames: string[]): Message => {
    const fileList = fileNames.length > 0 ? fileNames.join("、") : content.generated.fallbackFileLabel;

    switch (formatId) {
      case "video":
        return {
          role: "assistant",
          content: t("pages.aiAssistant.generated.video.content", { fileList }),
          format: "video",
          metadata: {
            title: content.generated.video.title,
            duration: content.generated.video.duration,
          },
        };
      case "ppt":
        return {
          role: "assistant",
          content: t("pages.aiAssistant.generated.ppt.content", { fileList }),
          format: "ppt",
          metadata: {
            slides: content.generated.ppt.slides,
          },
        };
      case "mindmap":
        return {
          role: "assistant",
          content: t("pages.aiAssistant.generated.mindmap.content", { fileList }),
          format: "mindmap",
          metadata: {
            nodes: content.generated.mindmap.nodes,
          },
        };
      case "audio":
        return {
          role: "assistant",
          content: t("pages.aiAssistant.generated.audio.content", { fileList }),
          format: "audio",
          metadata: {
            title: content.generated.audio.title,
            duration: content.generated.audio.duration,
          },
        };
      case "document":
        return {
          role: "assistant",
          content: t("pages.aiAssistant.generated.document.content", { fileList }),
          format: "document",
          metadata: {
            title: content.generated.document.title,
            sections: content.generated.document.sections,
          },
        };
      case "infographic":
        return {
          role: "assistant",
          content: t("pages.aiAssistant.generated.infographic.content", { fileList }),
          format: "infographic",
          metadata: {
            title: content.generated.infographic.title,
            stats: content.generated.infographic.stats,
            chartTitle: content.generated.infographic.chartTitle,
            chartData: content.generated.infographic.chartData,
            chartLabels: content.generated.infographic.chartLabels,
          },
        };
      default:
        return { role: "assistant", content: fileList };
    }
  };

  const handleGenerate = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    e?.preventDefault();

    if (isGenerating || !selectedFormatData) return;

    setIsGenerating(true);

    const fileClause = selectedDocumentNames.length
      ? t("pages.aiAssistant.chat.generateRequestFileClause", {
          files: selectedDocumentNames.join("、"),
        })
      : "";
    const userMessage = t("pages.aiAssistant.chat.generateRequest", {
      format: selectedFormatData.name,
      fileClause,
    });

    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);

    window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: content.chat.generatingMessage,
          format: "text",
        },
      ]);
    }, 500);

    window.setTimeout(() => {
      setMessages((prev) => [...prev, generateExampleContent(selectedFormat, selectedDocumentNames)]);
      setIsGenerating(false);
    }, 1500);
  };

  useEffect(() => {
    if (!isActive) return;

    setMessages([{ role: "assistant", content: stages[activeStage].prompt }]);
    setSelectedFiles([]);
  }, [activeStage, isActive, stages]);

  const VideoPlayer = ({
    title,
    duration,
    progress,
    onProgressChange,
    playing,
    onPlayPause,
  }: any) => {
    const formatTime = (seconds: number) => {
      const mins = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60);
      return `${mins}:${secs.toString().padStart(2, "0")}`;
    };

    return (
      <div className="bg-gray-900 rounded-2xl overflow-hidden shadow-xl">
        <div className="relative aspect-video bg-linear-to-br from-sky-900 via-blue-900 to-purple-900 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30" />
          <div className="relative z-10 text-center text-white">
            <Video className="w-20 h-20 mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-bold mb-2">{title}</h3>
            <p className="text-sm opacity-75">{content.previews.videoSubtitle}</p>
          </div>
          <button onClick={onPlayPause} className="absolute inset-0 flex items-center justify-center z-20 group">
            <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center group-hover:bg-white/30 transition-all">
              {playing ? (
                <Pause className="w-10 h-10 text-white" fill="currentColor" />
              ) : (
                <Play className="w-10 h-10 text-white ml-1" fill="currentColor" />
              )}
            </div>
          </button>
        </div>
        <div className="p-4 bg-gray-800">
          <div className="mb-3">
            <div
              className="h-1.5 bg-gray-700 rounded-full overflow-hidden cursor-pointer"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = e.clientX - rect.left;
                onProgressChange((x / rect.width) * duration);
              }}
            >
              <div className="h-full bg-linear-to-r from-sky-500 to-blue-500 transition-all" style={{ width: `${(progress / duration) * 100}%` }} />
            </div>
          </div>
          <div className="flex items-center justify-between text-sm text-gray-300">
            <span>{formatTime(progress)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
      </div>
    );
  };

  const AudioPlayer = ({
    title,
    duration,
    progress,
    onProgressChange,
    playing,
    onPlayPause,
  }: any) => {
    const formatTime = (seconds: number) => {
      const mins = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60);
      return `${mins}:${secs.toString().padStart(2, "0")}`;
    };

    return (
      <div className="bg-linear-to-br from-emerald-50 to-green-50 rounded-2xl p-6 shadow-lg border border-emerald-200">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 bg-linear-to-br from-emerald-500 to-green-500 rounded-xl flex items-center justify-center shadow-md">
            <Music className="w-8 h-8 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-gray-900 mb-1">{title}</h3>
            <p className="text-sm text-gray-600">{content.previews.audioSubtitle}</p>
          </div>
        </div>
        <div className="mb-4">
          <div
            className="h-2 bg-emerald-200 rounded-full overflow-hidden cursor-pointer"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = e.clientX - rect.left;
              onProgressChange((x / rect.width) * duration);
            }}
          >
            <div className="h-full bg-linear-to-r from-emerald-500 to-green-500 transition-all" style={{ width: `${(progress / duration) * 100}%` }} />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <button
            onClick={onPlayPause}
            className="w-12 h-12 bg-emerald-500 hover:bg-emerald-600 rounded-full flex items-center justify-center text-white shadow-md transition-all"
          >
            {playing ? (
              <Pause className="w-5 h-5" fill="currentColor" />
            ) : (
              <Play className="w-5 h-5 ml-0.5" fill="currentColor" />
            )}
          </button>
          <div className="flex-1 mx-4 text-sm text-gray-600">
            <span>
              {formatTime(progress)} / {formatTime(duration)}
            </span>
          </div>
          <button className="p-2 hover:bg-emerald-100 rounded-lg transition-colors">
            <Download className="w-5 h-5 text-emerald-600" />
          </button>
        </div>
      </div>
    );
  };

  const PPTPreview = ({ slides, currentSlide, onSlideChange }: any) => (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
      <div className="bg-linear-to-r from-amber-500 to-orange-500 px-6 py-4 flex items-center justify-between">
        <div className="text-white">
          <h3 className="font-bold text-lg">{content.previews.pptTitle}</h3>
          <p className="text-sm opacity-90">
            {t("pages.aiAssistant.previews.pptPage", {
              current: currentSlide + 1,
              total: slides.length,
            })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onSlideChange(Math.max(0, currentSlide - 1))}
            disabled={currentSlide === 0}
            className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft className="w-5 h-5 text-white" />
          </button>
          <button
            onClick={() => onSlideChange(Math.min(slides.length - 1, currentSlide + 1))}
            disabled={currentSlide === slides.length - 1}
            className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <ChevronRight className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>
      <div className="aspect-video bg-linear-to-br from-amber-50 to-orange-50 p-8 flex flex-col justify-center">
        <div className="text-center mb-6">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">{slides[currentSlide]?.title}</h2>
          {slides[currentSlide]?.subtitle && <p className="text-lg text-gray-600">{slides[currentSlide].subtitle}</p>}
        </div>
        <div className="space-y-3">
          {slides[currentSlide]?.points?.map((point: string, idx: number) => (
            <div key={idx} className="flex items-start gap-3">
              <div className="w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-white text-xs font-bold">{idx + 1}</span>
              </div>
              <p className="text-gray-700 flex-1">{point}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 flex items-center justify-center gap-2">
        {slides.map((_: any, idx: number) => (
          <button
            key={idx}
            onClick={() => onSlideChange(idx)}
            className={`w-2 h-2 rounded-full transition-all ${idx === currentSlide ? "bg-amber-500 w-6" : "bg-gray-300 hover:bg-gray-400"}`}
          />
        ))}
      </div>
    </div>
  );

  const MindMapPreview = ({ nodes }: any) => (
    <div className="bg-linear-to-br from-cyan-50 to-teal-50 rounded-2xl p-8 shadow-lg border border-cyan-200 overflow-auto">
      <div className="relative min-h-[400px]">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
          <div className="w-32 h-32 bg-linear-to-br from-cyan-500 to-teal-500 rounded-3xl flex items-center justify-center shadow-xl border-4 border-white">
            <span className="text-white font-bold text-lg text-center px-4">{content.previews.mindmapCenter}</span>
          </div>
        </div>
        {nodes.map((node: any, idx: number) => {
          const angle = (idx * 360) / nodes.length;
          const radius = 180;
          const x = Math.cos((angle * Math.PI) / 180) * radius;
          const y = Math.sin((angle * Math.PI) / 180) * radius;

          return (
            <div key={idx} className="absolute top-1/2 left-1/2" style={{ transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))` }}>
              <div className="relative">
                <svg className="absolute -z-10" style={{ width: Math.abs(x) + 100, height: Math.abs(y) + 100, left: x < 0 ? x : 0, top: y < 0 ? y : 0 }}>
                  <line
                    x1={x < 0 ? Math.abs(x) : 0}
                    y1={y < 0 ? Math.abs(y) : 0}
                    x2={x < 0 ? 0 : x}
                    y2={y < 0 ? 0 : y}
                    stroke="#06b6d4"
                    strokeWidth="2"
                  />
                </svg>
                <div className="w-24 h-24 bg-white rounded-2xl flex items-center justify-center shadow-lg border-2 border-cyan-300 hover:scale-110 transition-transform cursor-pointer">
                  <span className="text-cyan-700 font-semibold text-xs text-center px-2">{node.name}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const DocumentPreview = ({ title, sections }: any) => (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
      <div className="bg-linear-to-r from-slate-600 to-gray-600 px-6 py-4">
        <h3 className="text-white font-bold text-lg">{title}</h3>
      </div>
      <div className="p-8 max-h-[500px] overflow-y-auto">
        {sections.map((section: any, idx: number) => (
          <div key={idx} className="mb-8 last:mb-0">
            <h4 className="text-xl font-bold text-gray-900 mb-3">{section.title}</h4>
            <div className="space-y-2 text-gray-700">
              {section.content.map((item: string, itemIdx: number) => (
                <p key={itemIdx} className="leading-relaxed">
                  {item}
                </p>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
        <span className="text-sm text-gray-600">
          {t("pages.aiAssistant.previews.documentCount", { count: sections.length })}
        </span>
        <button className="px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
          <Download className="w-4 h-4" />
          {content.previews.downloadDocument}
        </button>
      </div>
    </div>
  );

  const InfographicPreview = ({ data }: any) => (
    <div className="bg-linear-to-br from-blue-50 to-cyan-50 rounded-2xl p-8 shadow-lg border border-blue-200">
      <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">{data.title}</h3>
      <div className="grid grid-cols-2 gap-6 mb-6">
        {data.stats.map((stat: any, idx: number) => (
          <div key={idx} className="bg-white rounded-xl p-6 shadow-md border border-blue-100">
            <div className="text-4xl font-bold text-blue-600 mb-2">{stat.value}</div>
            <div className="text-sm text-gray-600">{stat.label}</div>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-xl p-6 shadow-md border border-blue-100">
        <h4 className="font-bold text-gray-900 mb-4">{data.chartTitle}</h4>
        <div className="flex items-end justify-center gap-3 h-48">
          {data.chartData.map((value: number, idx: number) => (
            <div key={idx} className="flex flex-col items-center gap-2 flex-1">
              <div className="w-full bg-blue-100 rounded-t-lg relative group">
                <div className="bg-linear-to-t from-blue-500 to-cyan-400 rounded-t-lg transition-all hover:opacity-80" style={{ height: `${value}%` }} />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-xs font-bold text-white">{value}%</span>
                </div>
              </div>
              <span className="text-xs text-gray-600">{data.chartLabels[idx]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const VideoPlayerWrapper = ({ title, duration }: { title: string; duration: number }) => {
    const [playing, setPlaying] = useState(false);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
      if (!playing) return;
      const interval = window.setInterval(() => {
        setProgress((prev) => {
          if (prev >= duration) {
            setPlaying(false);
            return duration;
          }
          return prev + 1;
        });
      }, 1000);

      return () => window.clearInterval(interval);
    }, [playing, duration]);

    return (
      <VideoPlayer
        title={title}
        duration={duration}
        progress={progress}
        onProgressChange={setProgress}
        playing={playing}
        onPlayPause={() => setPlaying(!playing)}
      />
    );
  };

  const AudioPlayerWrapper = ({ title, duration }: { title: string; duration: number }) => {
    const [playing, setPlaying] = useState(false);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
      if (!playing) return;
      const interval = window.setInterval(() => {
        setProgress((prev) => {
          if (prev >= duration) {
            setPlaying(false);
            return duration;
          }
          return prev + 1;
        });
      }, 1000);

      return () => window.clearInterval(interval);
    }, [playing, duration]);

    return (
      <AudioPlayer
        title={title}
        duration={duration}
        progress={progress}
        onProgressChange={setProgress}
        playing={playing}
        onPlayPause={() => setPlaying(!playing)}
      />
    );
  };

  const PPTSlidesWrapper = ({ slides }: { slides: any[] }) => {
    const [currentSlide, setCurrentSlide] = useState(0);
    return <PPTPreview slides={slides} currentSlide={currentSlide} onSlideChange={setCurrentSlide} />;
  };

  return (
    <Layout>
      <div className="min-h-screen bg-white">
        <div className="relative pt-32 pb-20 overflow-hidden">
          <div className="absolute inset-0 bg-linear-to-b from-gray-50 to-white z-0" />
          <div className="container mx-auto px-4 relative z-10">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-900 text-white text-sm font-medium mb-6"
              >
                <Sparkles className="w-4 h-4 text-yellow-400" />
                {content.hero.badge}
              </motion.div>
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 tracking-tight">
                {content.hero.titlePrefix}
                <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-600 to-purple-600"> {content.hero.titleHighlight}</span>
              </h1>
              <p className="text-lg text-gray-600 leading-relaxed">{content.hero.description}</p>
            </div>

            <div className="flex justify-center mb-12">
              <div className="bg-gray-100/80 backdrop-blur-sm p-1.5 rounded-2xl inline-flex gap-1 shadow-inner">
                {(Object.keys(stages) as StageKey[]).map((stage) => {
                  const Icon = stages[stage].icon;

                  return (
                    <button
                      key={stage}
                      onClick={() => setActiveStage(stage)}
                      className={`relative px-8 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${
                        activeStage === stage ? "text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700 hover:bg-gray-200/50"
                      }`}
                    >
                      {activeStage === stage && (
                        <motion.div
                          layoutId="activeTab"
                          className="absolute inset-0 bg-white rounded-xl shadow-sm"
                          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-2">
                        <Icon className="w-4 h-4" />
                        {stages[stage].tabLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <AnimatePresence mode="wait">
              {!isActive ? (
                <motion.div
                  key={`intro-${activeStage}`}
                  initial={{ opacity: 0, y: 20, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.98 }}
                  transition={{ duration: 0.4 }}
                  className="max-w-6xl mx-auto"
                >
                  <div className={`rounded-[2.5rem] overflow-hidden bg-linear-to-br ${activeData.bgGradient} border border-white/50 shadow-xl`}>
                    <div className="grid md:grid-cols-2 gap-0">
                      <div className="p-8 md:p-12 flex flex-col justify-center">
                        <div className={`w-14 h-14 rounded-2xl bg-linear-to-br ${activeData.gradient} flex items-center justify-center text-white mb-6 shadow-lg`}>
                          <activeData.icon className="w-7 h-7" />
                        </div>
                        <h2 className="text-3xl font-bold text-gray-900 mb-2">{activeData.title}</h2>
                        <p className="text-gray-600 mb-8 text-lg">{activeData.desc}</p>

                        <div className="space-y-4">
                          {activeData.tools.map((tool, idx) => (
                            <div key={idx} className="group flex items-center gap-4 p-4 rounded-2xl bg-white/60 hover:bg-white border border-white/50 hover:shadow-md transition-all cursor-default">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform ${activeData.toolIconClass}`}>
                                <tool.icon className="w-5 h-5" />
                              </div>
                              <div>
                                <h3 className="font-bold text-gray-900">{tool.name}</h3>
                                <p className="text-sm text-gray-500">{tool.desc}</p>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="mt-10">
                          <button
                            onClick={() => setIsActive(true)}
                            className="flex items-center gap-2 px-8 py-4 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-all hover:shadow-lg hover:-translate-y-0.5"
                          >
                            <Sparkles className="w-4 h-4" />
                            {activeData.launchButton}
                          </button>
                        </div>
                      </div>

                      <div className="relative bg-white/30 min-h-[400px] md:min-h-full p-8 md:p-12 flex items-center justify-center overflow-hidden">
                        <div className={`absolute inset-0 bg-linear-to-br ${activeData.gradient} opacity-5`} />
                        <div className={`absolute top-0 right-0 w-64 h-64 ${activeData.blobOneClass} rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob`} />
                        <div className={`absolute bottom-0 left-0 w-64 h-64 ${activeData.blobTwoClass} rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000`} />

                        <div className="relative z-10 w-full max-w-sm">
                          {activeStage === "pre" && (
                            <div className="relative">
                              <div className="absolute top-4 -right-4 w-full h-full bg-blue-100 rounded-2xl rotate-6" />
                              <div className="absolute top-2 -right-2 w-full h-full bg-blue-200 rounded-2xl rotate-3" />
                              <div className="relative bg-white p-6 rounded-2xl shadow-xl border border-gray-100">
                                <div className="flex items-center gap-3 mb-4 border-b border-gray-100 pb-4">
                                  <div className="w-2 h-2 rounded-full bg-red-400" />
                                  <div className="w-2 h-2 rounded-full bg-yellow-400" />
                                  <div className="w-2 h-2 rounded-full bg-green-400" />
                                  <div className="ml-auto text-xs text-gray-400 font-mono">PREVIEW.AI</div>
                                </div>
                                <div className="space-y-3">
                                  <div className="h-2 bg-gray-100 rounded w-3/4" />
                                  <div className="h-2 bg-gray-100 rounded w-1/2" />
                                  <div className="h-32 bg-blue-50 rounded-xl flex items-center justify-center mt-4">
                                    <BookOpen className="w-12 h-12 text-blue-200" />
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                          {activeStage === "during" && (
                            <div className="bg-white p-6 rounded-3xl shadow-xl border border-gray-100">
                              <div className="flex justify-between items-center mb-6">
                                <div className="flex items-center gap-2">
                                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                                  <span className="text-xs font-bold text-gray-500">{content.mockup.recording}</span>
                                </div>
                                <span className="text-xs font-mono text-gray-400">00:42:15</span>
                              </div>
                              <div className="space-y-4 mb-6">
                                <div className="flex gap-3">
                                  <div className="w-8 h-8 rounded-full bg-gray-100 shrink-0" />
                                  <div className="bg-gray-50 p-3 rounded-2xl rounded-tl-none text-xs text-gray-600 leading-relaxed">
                                    {content.mockup.focusTag}
                                  </div>
                                </div>
                                <div className="flex gap-3 flex-row-reverse">
                                  <div className="w-8 h-8 rounded-full bg-purple-100 shrink-0" />
                                  <div className="bg-purple-500 text-white p-3 rounded-2xl rounded-tr-none text-xs leading-relaxed">
                                    {content.mockup.questionTag}
                                  </div>
                                </div>
                              </div>
                              <div className="h-12 bg-gray-50 rounded-full flex items-center px-4 gap-2">
                                <div className="flex-1 h-1 bg-gray-200 rounded-full overflow-hidden">
                                  <div className="w-2/3 h-full bg-purple-500" />
                                </div>
                                <Mic className="w-4 h-4 text-purple-500" />
                              </div>
                            </div>
                          )}

                          {activeStage === "post" && (
                            <div className="bg-white p-6 rounded-3xl shadow-xl border border-gray-100">
                              <div className="text-center mb-6">
                                <div className="text-3xl font-bold text-emerald-500 mb-1">92%</div>
                                <div className="text-xs text-gray-400 uppercase tracking-wider">{content.mockup.masteryLabel}</div>
                              </div>
                              <div className="flex items-end justify-center gap-2 h-32 mb-6">
                                {[40, 70, 55, 85, 60, 92, 75].map((h, i) => (
                                  <div key={i} className="w-8 bg-emerald-100 rounded-t-lg relative group">
                                    <div className="absolute bottom-0 w-full bg-emerald-500 rounded-t-lg transition-all duration-1000" style={{ height: `${h}%` }} />
                                  </div>
                                ))}
                              </div>
                              <div className="grid grid-cols-2 gap-3">
                                <div className="bg-gray-50 p-3 rounded-xl text-center">
                                  <div className="text-lg font-bold text-gray-900">15</div>
                                  <div className="text-[10px] text-gray-500">{content.mockup.reviewPoints}</div>
                                </div>
                                <div className="bg-gray-50 p-3 rounded-xl text-center">
                                  <div className="text-lg font-bold text-gray-900">3</div>
                                  <div className="text-[10px] text-gray-500">{content.mockup.actionItems}</div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key={`workspace-${activeStage}`}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="max-w-[1600px] mx-auto"
                >
                  <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-200">
                    <div className={`bg-linear-to-r ${activeData.gradient} px-6 py-4 flex items-center justify-between`}>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                          <activeData.icon className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="text-white font-bold text-lg">{activeData.title}</h3>
                          <p className="text-white/80 text-sm">{activeData.desc}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setIsActive(false)}
                        className="w-9 h-9 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-lg flex items-center justify-center transition-colors"
                      >
                        <X className="w-5 h-5 text-white" />
                      </button>
                    </div>

                    <div className="h-[calc(100vh-280px)] min-h-[600px] flex overflow-hidden bg-linear-to-br from-slate-50 via-sky-50/40 to-cyan-50/40">
                      <div className="w-80 bg-white/70 backdrop-blur-xl border-r border-gray-200/60 flex flex-col">
                        <div className="p-5 border-b border-gray-200/60">
                          <div className="flex items-center gap-2 mb-4">
                            <div className={`w-8 h-8 bg-linear-to-br ${activeData.gradient} rounded-xl flex items-center justify-center shadow-md`}>
                              <Sparkles className="w-4 h-4 text-white" strokeWidth={2.5} />
                            </div>
                            <h2 className="text-gray-800 text-base font-semibold">{content.library.title}</h2>
                          </div>
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" strokeWidth={2} />
                            <input
                              type="text"
                              placeholder={content.library.searchPlaceholder}
                              className="w-full pl-9 pr-3 py-2.5 bg-gray-50/90 border border-gray-200/60 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400/50 focus:border-transparent placeholder:text-gray-400"
                            />
                          </div>
                        </div>

                        {selectedFiles.length > 0 && (
                          <div className="px-5 py-3 bg-sky-50/60 border-b border-sky-100/60">
                            <div className="flex items-center justify-between">
                              <span className="text-sky-700 text-xs font-semibold">
                                {t("pages.aiAssistant.library.selectedCount", { count: selectedFiles.length })}
                              </span>
                              <button onClick={() => setSelectedFiles([])} className="text-sky-600 hover:text-sky-700 transition-colors text-xs font-medium">
                                {content.library.clear}
                              </button>
                            </div>
                          </div>
                        )}

                        <div className="flex-1 overflow-y-auto p-4 space-y-2">
                          {documents.map((doc) => (
                            <div
                              key={doc.id}
                              onClick={() => toggleFileSelection(doc.id)}
                              className={`group relative p-3.5 rounded-xl border transition-all cursor-pointer ${
                                selectedFiles.includes(doc.id)
                                  ? "border-sky-300 bg-sky-50/60 shadow-sm"
                                  : "border-gray-200/60 hover:border-gray-300/60 bg-white/60 hover:bg-white/90"
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <div className={`w-10 h-10 ${doc.bgColor} rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-105`}>
                                  <doc.icon className={`w-5 h-5 ${doc.color}`} strokeWidth={2} />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between mb-1">
                                    <p className="text-gray-800 truncate text-xs font-medium">{doc.name}</p>
                                    {selectedFiles.includes(doc.id) && (
                                      <CheckCircle2 className="w-5 h-5 text-sky-600 flex-shrink-0 ml-2" fill="currentColor" strokeWidth={0} />
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-gray-500 text-[11px]">{doc.type}</span>
                                    <span className="text-gray-300">·</span>
                                    <span className="text-gray-500 text-[11px]">{doc.size}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="p-4 border-t border-gray-200/60">
                          <button
                            onClick={triggerFileUpload}
                            className="w-full py-3 bg-gray-100/90 hover:bg-gray-200/90 rounded-xl flex items-center justify-center gap-2 transition-colors"
                          >
                            <Upload className="w-4 h-4 text-gray-600" strokeWidth={2} />
                            <span className="text-gray-700 text-sm font-medium">{content.library.uploadButton}</span>
                          </button>
                        </div>
                      </div>

                      <div className="flex-1 flex flex-col">
                        <div className="flex-1 overflow-y-auto p-6 space-y-4">
                          {messages.map((msg, index) => (
                            <div key={index} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                              <div className={`flex gap-3 max-w-2xl ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md ${msg.role === "user" ? "bg-linear-to-br from-sky-400 to-blue-500" : `bg-linear-to-br ${activeData.gradient}`}`}>
                                  {msg.role === "user" ? (
                                    <span className="text-white text-xs font-semibold">U</span>
                                  ) : (
                                    <Bot className="w-5 h-5 text-white" strokeWidth={2} />
                                  )}
                                </div>
                                <div className={`${msg.role === "user" ? "max-w-md" : "max-w-3xl"} w-full`}>
                                  {msg.role === "user" ? (
                                    <div className="px-4 py-3 rounded-2xl bg-linear-to-r from-sky-500 to-blue-600 text-white shadow-md">
                                      <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{msg.content}</p>
                                    </div>
                                  ) : (
                                    <div className="space-y-3">
                                      <p className="text-sm text-gray-600 mb-2">{msg.content}</p>
                                      {msg.format === "video" && msg.metadata && (
                                        <VideoPlayerWrapper title={msg.metadata.title || ""} duration={msg.metadata.duration || 540} />
                                      )}
                                      {msg.format === "audio" && msg.metadata && (
                                        <AudioPlayerWrapper title={msg.metadata.title || ""} duration={msg.metadata.duration || 600} />
                                      )}
                                      {msg.format === "ppt" && msg.metadata?.slides && <PPTSlidesWrapper slides={msg.metadata.slides} />}
                                      {msg.format === "mindmap" && msg.metadata?.nodes && <MindMapPreview nodes={msg.metadata.nodes} />}
                                      {msg.format === "document" && msg.metadata && (
                                        <DocumentPreview title={msg.metadata.title || ""} sections={msg.metadata.sections || []} />
                                      )}
                                      {msg.format === "infographic" && msg.metadata && <InfographicPreview data={msg.metadata} />}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}

                          {messages.length === 1 && (
                            <div className="flex flex-col items-center justify-center py-16">
                              <div className={`w-20 h-20 bg-linear-to-br ${activeData.bgGradient} rounded-3xl flex items-center justify-center mb-5 shadow-lg`}>
                                <Sparkles className={`w-9 h-9 ${activeData.sparkleTextClass}`} strokeWidth={2} />
                              </div>
                              <h3 className="text-gray-800 mb-2 text-lg font-semibold">
                                {t("pages.aiAssistant.chat.startUsing", { title: activeData.title })}
                              </h3>
                              <p className="text-gray-500 text-center max-w-md text-sm leading-relaxed">{activeData.prompt}</p>
                            </div>
                          )}
                        </div>

                        <div className="p-5 bg-white/70 backdrop-blur-xl border-t border-gray-200/60">
                          <div className="flex gap-3">
                            <div className="flex-1 relative">
                              <input
                                type="text"
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                                placeholder={content.chat.inputPlaceholder}
                                className="w-full px-4 py-3 pr-12 bg-white/90 border border-gray-200/60 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-400/50 focus:border-transparent placeholder:text-gray-400 shadow-sm text-sm"
                              />
                              <button
                                onClick={handleSend}
                                className={`absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-linear-to-r ${activeData.gradient} hover:opacity-90 rounded-lg flex items-center justify-center transition-all shadow-md hover:shadow-lg`}
                              >
                                <Send className="w-4 h-4 text-white" strokeWidth={2.5} />
                              </button>
                            </div>
                          </div>
                          {selectedFiles.length > 0 && (
                            <div className="flex items-center gap-2 mt-3">
                              <span className="text-gray-500 text-xs">{content.library.analyzeLabel}</span>
                              <div className="flex flex-wrap gap-2">
                                {selectedDocumentNames.map((file) => (
                                  <div key={file} className="px-2.5 py-1 bg-sky-100/90 text-sky-700 rounded-lg flex items-center gap-1.5 shadow-sm">
                                    <span className="text-[11px] font-medium">{file}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="w-80 bg-white/70 backdrop-blur-xl border-l border-gray-200/60 flex flex-col overflow-hidden">
                        <div className="p-5 border-b border-gray-200/60">
                          <h2 className="text-gray-800 mb-1 text-base font-semibold">{content.output.title}</h2>
                          <p className="text-gray-500 text-xs">{content.output.subtitle}</p>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                          {outputFormats.map((format) => (
                            <div
                              key={format.id}
                              onClick={() => setSelectedFormat(format.id)}
                              className={`group relative p-4 rounded-2xl border cursor-pointer transition-all ${
                                selectedFormat === format.id
                                  ? `${format.borderColor} bg-white/90 shadow-md`
                                  : "border-gray-200/60 bg-white/50 hover:bg-white/80 hover:border-gray-300/60"
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <div className={`w-11 h-11 ${format.bgColor} rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm transition-transform ${selectedFormat === format.id ? "scale-105" : "group-hover:scale-105"}`}>
                                  <format.icon className={`w-5 h-5 ${format.iconColor}`} strokeWidth={2} />
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center justify-between mb-1">
                                    <h3 className="text-gray-800 text-sm font-semibold">{format.name}</h3>
                                    {selectedFormat === format.id && (
                                      <CheckCircle2 className={`w-5 h-5 ${format.iconColor}`} fill="currentColor" strokeWidth={0} />
                                    )}
                                  </div>
                                  <p className="text-gray-500 text-xs leading-snug">{format.description}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="p-4 border-t border-gray-200/60 space-y-3">
                          {selectedFormatData && (
                            <div className={`p-3.5 ${selectedFormatData.bgColor} rounded-xl border ${selectedFormatData.borderColor}`}>
                              <div className="flex items-center gap-2 mb-2">
                                <selectedFormatData.icon className={`w-4 h-4 ${selectedFormatData.iconColor}`} strokeWidth={2} />
                                <span className="text-gray-800 text-xs font-semibold">
                                  {t("pages.aiAssistant.output.ready", { name: selectedFormatData.name })}
                                </span>
                              </div>
                              <p className="text-gray-600 text-[11px] leading-relaxed">
                                {selectedFiles.length > 0
                                  ? t("pages.aiAssistant.output.basedOnFiles", { count: selectedFiles.length })
                                  : content.output.genericHint}
                              </p>
                            </div>
                          )}

                          <button
                            onClick={handleGenerate}
                            disabled={isGenerating}
                            className={`w-full py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg ${
                              !isGenerating && selectedFormatData
                                ? `bg-linear-to-r ${selectedFormatData.activeColor} hover:shadow-xl text-white transform hover:scale-[1.02]`
                                : "bg-gray-100 text-gray-400 cursor-not-allowed"
                            }`}
                          >
                            <Zap className={`w-5 h-5 ${isGenerating ? "animate-spin" : ""}`} strokeWidth={2.5} fill="currentColor" />
                            <span className="text-sm font-semibold">{isGenerating ? content.output.buttonLoading : content.output.buttonIdle}</span>
                          </button>

                          {selectedFiles.length === 0 && <p className="text-center text-gray-400 text-[11px] mt-2">{content.output.note}</p>}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </Layout>
  );
}
