import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { PaperPlaneRight, Robot, User, Sparkle, ArrowRight } from '@phosphor-icons/react';
import { TextInput, Button, Card } from '@mantine/core';
import { MarkdownRenderer } from '../../components/MarkdownRenderer';
import { ScrollingCards } from './ScrollingCards';
import { chatService } from '../../services/chat';
import { getEnterpriseApplications, type EnterpriseApplication } from '../../api/enterprise';
import { useAuth } from '../../auth/AuthContext';

// 全局请求去重：记录正在进行的请求
const pendingEnterpriseRequests = new Map<string, Promise<any>>();

const API_BASE = 'https://api.ai-center.corporate-advisory.cn/api/v1/chat';

// 固定值：send2 接口使用的 model_id 和 context_id
const FIXED_MODEL_ID = '8b613758-dbbc-4fc8-82ff-5d20070106a9';
const FIXED_CONTEXT_ID = '6cda4680-0266-11f1-8411-8914d7b8bd49';

interface Message {
  id: number;
  type: 'user' | 'assistant';
  content: string;
  universityCard?: {
    id: string;
    name: string;
    nameEn: string;
    description: string;
    logo: string;
    color: string;
    courses: number;
    students: number;
    rating: number;
  };
}

// 解析流式返回的数据
const convertChunkToMessageData = (chunk: string) => {
  // 检查标签是否完整
  const hasStartTag = chunk.includes('<tab_models_start>');
  const hasEndTag = chunk.includes('<tab_models_tabs_end>');
  const hasPartialTag = chunk.includes('<tab') && !hasStartTag;

  // 标签不完整，暂不输出
  if ((hasStartTag || hasPartialTag) && !hasEndTag) {
    return null;
  }

  // 解析标签内容
  const tabModelsRegex = /<tab_models_start>(.*?)<tab_models_tabs_end>/s;
  const match = chunk.match(tabModelsRegex);

  let cleanContent = chunk;

  // 处理标签内容
  if (match) {
    cleanContent = chunk.replace(tabModelsRegex, '').trim();
  }

  return {
    content: cleanContent,
  };
};

const UNIVERSITY_MAP: Record<string, string> = {
  '克来姆': 'clement',
  '克来姆公益咖啡': 'clement',
  '克来姆公益咖啡与茶': 'clement',
  'Clément': 'clement',
  'Clement': 'clement',
  '咖啡': 'clement',
  '公益咖啡': 'clement',
  'TAC': 'tac',
  'TAC Elite': 'tac',
  'TAC Elite 新锐菁英': 'tac',
  '新锐菁英': 'tac',
  '菁英研修': 'tac',
};

const extractUniversityId = (content: string): string | null => {
  if (!content) return null;
  
  // 检查整个内容，不仅仅是第一行
  const contentToCheck = content.trim();
  
  // 优先检查完整名称匹配（更精确）
  if (contentToCheck.includes('克来姆公益咖啡与茶企业大学') || 
      contentToCheck.includes('Clément Coffee & Tea Corporate University')) {
    return 'clement';
  }
  
  if (contentToCheck.includes('TAC Elite 新锐菁英研修计划') || 
      contentToCheck.includes('TAC Elite Corporate Academy') ||
      contentToCheck.includes('TAC Elite 企业大学')) {
    return 'tac';
  }
  
  // 然后检查是否包含已知大学关键词（按长度排序，优先匹配更长的关键词）
  const sortedKeys = Object.keys(UNIVERSITY_MAP).sort((a, b) => b.length - a.length);
  for (const key of sortedKeys) {
    if (contentToCheck.includes(key)) {
      return UNIVERSITY_MAP[key];
    }
  }
  
  // 如果没有匹配到具体大学，但包含"企业大学"字样，尝试提取
  if (contentToCheck.includes('企业大学')) {
    // 尝试从内容中提取可能的大学名称
    // 例如："克来姆公益咖啡与茶企业大学" -> 可以提取"克来姆"
    const enterpriseMatch = contentToCheck.match(/([\u4e00-\u9fa5]+(?:公益咖啡|咖啡与茶)?)企业大学/);
    if (enterpriseMatch && enterpriseMatch[1]) {
      const enterpriseName = enterpriseMatch[1];
      // 检查提取的名称是否在映射中
      for (const [key, id] of Object.entries(UNIVERSITY_MAP)) {
        if (enterpriseName.includes(key) || key.includes(enterpriseName)) {
          return id;
        }
      }
      // 如果包含"克来姆"或"咖啡"相关词汇
      if (enterpriseName.includes('克来姆') || enterpriseName.includes('咖啡')) {
        return 'clement';
      }
    }
    
    // 检查是否包含 TAC 相关内容
    if (contentToCheck.includes('TAC') || contentToCheck.includes('菁英研修') || contentToCheck.includes('新锐菁英')) {
      return 'tac';
    }
  }
  
  return null;
};

export function Home() {
  const navigate = useNavigate();
  const { loading: authLoading } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      type: 'assistant',
      content: '我是 WCU Academy 学习助手，一名专注于世界企业大学学院相关问题的学者。我能够提供关于企业教育、管理培训、组织发展以及全球企业大学模式的深入分析和解答。我希望与您合作，通过您的提问来帮助您更好地理解企业教育领域的知识。',
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [contextId, setContextId] = useState<string | null>(null);
  const [universities, setUniversities] = useState<EnterpriseApplication[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 获取企业大学列表 - 等待认证完成后再发起请求
  const fetchedRef = useRef(false); // 防止重复请求
  const fetchingRef = useRef(false); // 防止并发请求
  
  // 使用useMemo稳定authLoading的值，避免频繁变化
  const isAuthReady = useMemo(() => !authLoading, [authLoading]);
  
  useEffect(() => {
    // 如果认证还在加载中，等待完成
    if (!isAuthReady) {
      return;
    }

    // 如果已经获取过数据，不再重复请求
    if (fetchedRef.current) {
      return;
    }

    // 如果正在请求中，不重复请求
    if (fetchingRef.current) {
      return;
    }

    const fetchUniversities = async () => {
      fetchingRef.current = true;
      
      // 全局请求去重：如果相同的请求正在进行，等待它完成
      const requestKey = 'getEnterpriseApplications:1:100:1';
      if (pendingEnterpriseRequests.has(requestKey)) {
        try {
          const response = await pendingEnterpriseRequests.get(requestKey);
          // 筛选有 enterpriseId 的数据
          const approvedApplications = response.list.filter(
            (app: EnterpriseApplication) => app.status === 1 && app.enterpriseId !== null
          );
          setUniversities(approvedApplications);
          fetchedRef.current = true;
        } catch (error) {
          // 等待中的请求失败，静默处理
          setUniversities([]);
          fetchedRef.current = true;
        } finally {
          fetchingRef.current = false;
        }
        return;
      }

      try {
        // 创建请求Promise并保存到全局Map
        const requestPromise = getEnterpriseApplications(1, 100, 1); // status=1 表示已通过
        pendingEnterpriseRequests.set(requestKey, requestPromise);
        
        const response = await requestPromise;
        
        // 请求完成后从Map中移除
        pendingEnterpriseRequests.delete(requestKey);
        
        // 筛选有 enterpriseId 的数据
        const approvedApplications = response.list.filter(
          (app: EnterpriseApplication) => app.status === 1 && app.enterpriseId !== null
        );
        setUniversities(approvedApplications);
        fetchedRef.current = true; // 标记已获取
      } catch (error) {
        // 请求失败时也从Map中移除
        pendingEnterpriseRequests.delete(requestKey);
        // 获取企业大学列表失败，静默处理
        setUniversities([]);
        // 即使失败也标记为已获取，避免无限重试
        fetchedRef.current = true;
      } finally {
        fetchingRef.current = false;
      }
    };

    fetchUniversities();
  }, [isAuthReady]);

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const content = inputValue;
    const userMessage: Message = {
      id: Date.now(),
      type: 'user',
      content: content,
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    let currentAssistantMessageId = Date.now() + 1;

    try {
      let currentContextId = contextId;
      
      if (!currentContextId) {
        const createRes = await chatService.create(content);
        // Chat create response
        
        // 尝试获取 context_id，API 返回的是 context 字段
        const newContextId = createRes.data?.context || createRes.data?.context_id || createRes.data?.id;
        
        if (newContextId) {
          currentContextId = newContextId;
          setContextId(currentContextId);
        } else {
           // Create chat response missing context
        }
      }

      if (currentContextId) {
        // 初始化助手消息
        const assistantMessage: Message = {
          id: currentAssistantMessageId,
          type: 'assistant',
          content: '',
        };
        setMessages(prev => [...prev, assistantMessage]);

        const formData = new FormData();
        // 使用固定的 model_id 和 context_id
        formData.append("model_id", FIXED_MODEL_ID);
        formData.append("context_id", FIXED_CONTEXT_ID);
        formData.append("content", content);
        formData.append("tool", "aingDesk");

        const response = await fetch(`${API_BASE}/send2`, {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error('Response body is not readable');
        }

        const decoder = new TextDecoder();
        let buffer = '';
        let fullContent = '';

        while (true) {
          const { done, value } = await reader.read();

          if (done) {
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          
          const messageData = convertChunkToMessageData(buffer);
          if (messageData) {
            fullContent = messageData.content;
            
            setMessages(prev => prev.map(msg => 
              msg.id === currentAssistantMessageId 
                ? { ...msg, content: fullContent }
                : msg
            ));
          }
        }

      } else {
        throw new Error('无法建立对话连接');
      }
    } catch (error) {
      // Chat error，静默处理
      // 更新或添加错误消息
      setMessages(prev => {
        const exists = prev.some(msg => msg.id === currentAssistantMessageId);
        if (exists) {
          return prev.map(msg => 
            msg.id === currentAssistantMessageId 
              ? { ...msg, content: '抱歉，系统暂时遇到问题，请稍后再试。' }
              : msg
          );
        } else {
          return [...prev, {
            id: currentAssistantMessageId,
            type: 'assistant',
            content: '抱歉，系统暂时遇到问题，请稍后再试。',
          }];
        }
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // 根据关键词或大学名称匹配到实际的 enterpriseId
  const findEnterpriseIdByKeyword = (keyword: string | null, content?: string): string | null => {
    if (!keyword && !content) return null;

    // 如果 keyword 已经是数字字符串（可能是 enterpriseId），直接返回
    if (keyword && /^\d+$/.test(keyword)) {
      return keyword;
    }

    // 根据关键词匹配大学
    const keywordToMatch = keyword || '';
    const contentToMatch = content || '';

    // 遍历企业大学列表，匹配 universityName
    for (const uni of universities) {
      if (!uni.enterpriseId) continue;

      const universityName = uni.universityName || '';
      const companyName = uni.companyName || '';

      // 如果 keyword 是 'clement' 或 'tac'，尝试匹配
      if (keyword === 'clement') {
        if (universityName.includes('克来姆') || universityName.includes('克莱姆') || 
            universityName.includes('咖啡') || companyName.includes('克来姆') || 
            companyName.includes('克莱姆')) {
          return String(uni.enterpriseId);
        }
      } else if (keyword === 'tac') {
        if (universityName.includes('TAC') || universityName.includes('菁英') || 
            universityName.includes('新锐') || companyName.includes('TAC')) {
          return String(uni.enterpriseId);
        }
      }

      // 如果内容中包含大学名称，匹配
      if (contentToMatch && (contentToMatch.includes(universityName) || contentToMatch.includes(companyName))) {
        return String(uni.enterpriseId);
      }

      // 如果关键词包含在大学名称中
      if (keywordToMatch && (universityName.includes(keywordToMatch) || companyName.includes(keywordToMatch))) {
        return String(uni.enterpriseId);
      }
    }

    return null;
  };

  const handleUniversityClick = (universityIdOrKeyword: string, content?: string) => {
    // 尝试找到实际的 enterpriseId
    const enterpriseId = findEnterpriseIdByKeyword(universityIdOrKeyword, content);
    
    if (enterpriseId) {
      navigate(`/courses/${enterpriseId}`);
    } else {
      // 如果找不到，尝试直接使用传入的 ID（可能是 enterpriseId）
      navigate(`/courses/${universityIdOrKeyword}`);
    }
  };

 

  return (
    <div className="w-full h-[calc(100vh-80px)] px-40 py-10">
      <div className="flex gap-6 h-full">
        {/* 左侧：AI 聊天助手 */}
        <div className="flex-1 flex flex-col">
          {/* 欢迎区域 */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-linear-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Robot className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-slate-800 text-xl font-bold">AI 学习助手</p>
                <p className="text-slate-600 text-sm">智能推荐，助您开启学术之旅</p>
              </div>
            </div>
          </div>

          {/* 聊天消息区域 */}
          <div className="flex-1 overflow-y-auto mb-6 space-y-4 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100">
            {messages.map((message, index) => (
              <div
                key={message.id}
                className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {message.type === 'assistant' && (
                  <div className="w-10 h-10 bg-linear-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shrink-0 shadow-md">
                    <Robot className="w-5 h-5 text-white" />
                  </div>
                )}

                <div className={`max-w-2xl ${message.type === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-2`}>
                  <div
                    className={`
                      px-5 py-3 rounded-2xl
                      ${message.type === 'user'
                        ? 'bg-linear-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/30'
                        : 'bg-white text-slate-800 shadow-lg shadow-slate-200/50 border border-slate-100'
                      }
                    `}
                  >
                    {message.type === 'user' ? (
                      <p className="leading-relaxed">{message.content}</p>
                    ) : (
                      message.content ? (
                        <>
                          <MarkdownRenderer content={message.content} />
                          {(() => {
                            const universityId = extractUniversityId(message.content);
                            // 检查是否包含"企业大学"字样（即使没有匹配到具体大学）
                            const hasEnterpriseUniversity = message.content.includes('企业大学');
                            // 如果是最后一条消息且正在输入，则不显示按钮（等待回复完成）
                            // 如果不是最后一条消息，或者是最后一条但已完成输入，则显示
                            const isTypingCurrent = index === messages.length - 1 && isTyping;
                            
                            // 如果有universityId或者包含"企业大学"字样，且不在输入状态，则显示按钮
                            if ((universityId || hasEnterpriseUniversity) && !isTypingCurrent) {
                              return (
                                <div className="mt-3 pt-3 border-t border-slate-100">
                                  <Button
                                    variant="subtle"
                                    fullWidth
                                    className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 h-9 text-sm font-medium transition-colors"
                                    rightSection={<ArrowRight className="w-4 h-4" />}
                                    onClick={() => {
                                      if (universityId) {
                                        handleUniversityClick(universityId, message.content);
                                      } else {
                                        // 如果没有具体universityId，跳转到课程列表页面
                                        navigate('/courses');
                                      }
                                    }}
                                  >
                                    查看详情
                                  </Button>
                                </div>
                              );
                            }
                            return null;
                          })()}
                        </>
                      ) : (
                         <div className="flex gap-1 py-2">
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                         </div>
                      )
                    )}
                  </div>

                  {/* 大学卡片 */}
                  {message.universityCard && (
                    <Card
                      padding="lg"
                      radius="lg"
                      withBorder
                      className="shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-indigo-500/30 transition-all duration-500 w-full max-w-md cursor-pointer group border-slate-100"
                      onClick={() => handleUniversityClick(message.universityCard!.id, message.content)}
                    >
                      <div className="flex items-start gap-4 mb-4">
                        <div className="text-5xl">{message.universityCard.logo}</div>
                        <div className="flex-1">
                          <h3 className="text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors font-bold text-lg">
                            {message.universityCard.name}
                          </h3>
                          <p className="text-slate-500 text-sm mb-2">{message.universityCard.nameEn}</p>
                        </div>
                      </div>

                      <p className="text-slate-600 text-sm mb-4">{message.universityCard.description}</p>

                      <div className="flex items-center gap-4 mb-4 text-sm text-slate-600">
                        <div className="flex items-center gap-1">
                          <span>⭐</span>
                          <span>{message.universityCard.rating}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span>📚</span>
                          <span>{message.universityCard.courses}门课程</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span>👥</span>
                          <span>{(message.universityCard.students / 1000).toFixed(0)}k学员</span>
                        </div>
                      </div>

                      <Button
                        fullWidth
                        className={`bg-linear-to-r ${message.universityCard.color} hover:shadow-lg transition-all duration-300`}
                        rightSection={<ArrowRight className="w-5 h-5" />}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleUniversityClick(message.universityCard!.id, message.content);
                        }}
                      >
                        查看详情
                      </Button>
                    </Card>
                  )}
                </div>

                {message.type === 'user' && (
                  <div className="w-10 h-10 bg-linear-to-br from-slate-600 to-slate-700 rounded-xl flex items-center justify-center shrink-0 shadow-md">
                    <User className="w-5 h-5 text-white" />
                  </div>
                )}
              </div>
            ))}

            {isTyping && messages[messages.length - 1].type !== 'assistant' && (
              <div className="flex gap-3">
                <div className="w-10 h-10 bg-linear-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shrink-0 shadow-md">
                  <Robot className="w-5 h-5 text-white" />
                </div>
                <div className="bg-white px-5 py-3 rounded-2xl shadow-lg shadow-slate-200/50 border border-slate-100">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* 输入区域 */}
          <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border-2 border-slate-200 p-4">
            <div className="flex gap-3">
              <TextInput
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="输入您想了解的大学名称..."
                className="flex-1"
                classNames={{
                  input: "px-2! h-12! bg-slate-50 border! border-solid border-slate-200! rounded-xl! focus:border-indigo-500! focus:ring-0 transition-all"
                }}
                variant="unstyled"
              />
              <Button
                onClick={handleSend}
                disabled={!inputValue.trim()}
                className={`
                  h-12! px-6 rounded-xl! transition-all duration-300
                  ${inputValue.trim()
                    ? 'bg-linear-to-r from-indigo-600 to-purple-600 text-white hover:shadow-lg hover:shadow-indigo-500/50'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }
                `}
                leftSection={<PaperPlaneRight className="w-5 h-5" />}
              >
                发送
              </Button>
            </div>

            <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
              <Sparkle className="w-4 h-4" />
              <span>提示：您可以直接输入大学名称，如"谷歌大学"、"华为大学"等</span>
            </div>
          </div>
        </div>

        {/* 右侧：滚动卡片 */}
        <div className="w-120 shrink-0">
          <ScrollingCards />
        </div>
      </div>
    </div>
  );
}
