import { useState, useRef, useEffect } from 'react';
import { 
  Robot, 
  User, 
  PaperPlaneTilt,
  Plus,
  Trash,
  ChatCircle
} from '@phosphor-icons/react';
import { 
  Card, 
  Text, 
  TextInput, 
  Button, 
  Grid, 
  Group, 
  Stack, 
  ScrollArea,
  ActionIcon
} from '@mantine/core';
import { MarkdownRenderer } from '../../../components/MarkdownRenderer';
import { chatService } from '../../../services/chat';
import {
  createChatSession,
  getChatSessions,
  getChatMessages,
  deleteChatSession,
  batchSaveMessages,
  type ChatSession as APIChatSession,
} from '../../../api/aiClassroom';

interface Message {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  isStreaming?: boolean;
}

interface ChatSession extends Omit<APIChatSession, 'contextId'> {
  messages?: Message[];
  contextId?: string | number | null; // 用于存储模型接口的 contextId，兼容 API 返回的类型
}

// 固定值：send2 接口使用的 context_id
const FIXED_CONTEXT_ID = '2cc39f10-026b-11f1-8411-8914d7b8bd49';

// 欢迎消息内容
const WELCOME_MESSAGE_CONTENT = '你好！我是AI教学助手。我可以帮您解答问题、生成学习总结、推荐练习题。有什么我可以帮助您的吗？';

// 创建欢迎消息的辅助函数
const createWelcomeMessage = (): Message => ({
  id: Date.now(),
  role: 'assistant',
  content: WELCOME_MESSAGE_CONTENT,
  createdAt: new Date().toISOString(),
  isStreaming: false,
});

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

// 处理流式响应的辅助函数
const processStreamResponse = async (
  reader: ReadableStreamDefaultReader<Uint8Array>,
  onUpdate: (content: string, isStreaming: boolean) => void,
  onComplete: (content: string) => void
) => {
  const decoder = new TextDecoder();
  let buffer = '';
  let fullContent = '';
  let lastUpdateTime = Date.now();

  while (true) {
    const { done, value } = await reader.read();

    if (done) {
      // 流式传输完成，处理剩余缓冲区内容
      if (buffer) {
        const messageData = convertChunkToMessageData(buffer);
        if (messageData && messageData.content) {
          fullContent = messageData.content;
        } else {
          // 如果没有解析出内容，尝试直接使用 buffer（去除标签）
          const cleanedBuffer = buffer.replace(/<tab_models_start>.*?<tab_models_tabs_end>/s, '').trim();
          if (cleanedBuffer) {
            fullContent = cleanedBuffer;
          }
        }
      }
      break;
    }

    buffer += decoder.decode(value, { stream: true });
    
    const messageData = convertChunkToMessageData(buffer);
    if (messageData && messageData.content) {
      fullContent = messageData.content;
      lastUpdateTime = Date.now();
      onUpdate(fullContent, true);
    } else if (buffer.length > 0) {
      // 即使没有解析出完整内容，也尝试显示部分内容（去除已知标签）
      const tempContent = buffer.replace(/<tab_models_start>.*?$/s, '').trim();
      if (tempContent && tempContent !== fullContent) {
        // 只在有实际内容更新时才更新
        const now = Date.now();
        if (now - lastUpdateTime > 100) { // 每100ms更新一次，避免过于频繁
          onUpdate(tempContent, true);
          lastUpdateTime = now;
        }
      }
    }
  }

  // 确保最终内容被设置
  if (fullContent) {
    onComplete(fullContent);
  }
};

const AIAssistant = () => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickQuestions = [
    '什么是反向传播算法？',
    '如何理解卷积神经网络？',
    '梯度下降和随机梯度下降的区别？',
    '过拟合如何解决？',
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 加载会话消息的辅助函数
  const loadSessionMessages = async (sessionId: number) => {
    try {
      const response = await getChatMessages(sessionId, 1, 50);
      // 原样加载消息内容，不做任何处理，保持数据库中的原始格式
      const loadedMessages: Message[] = response.list.map(msg => ({
        id: msg.id,
        role: msg.role,
        content: msg.content, // 直接使用数据库中的内容，不做任何修改
        createdAt: msg.createdAt,
        isStreaming: false,
      }));
      
      setMessages(loadedMessages);
      
      // 更新会话的消息缓存
      setSessions(prev => {
        const updated = prev.map(s => 
          s.id === sessionId 
            ? { ...s, messages: loadedMessages }
            : s
        );
        // 检查是否有消息，如果没有则显示欢迎消息
        if (loadedMessages.length === 0) {
          const welcomeMessage = createWelcomeMessage();
          setMessages([welcomeMessage]);
          return updated.map(s => 
            s.id === sessionId 
              ? { ...s, messages: [welcomeMessage] }
              : s
          );
        }
        return updated;
      });
    } catch (error) {
      // 如果加载失败，显示欢迎消息
      setMessages([createWelcomeMessage()]);
    }
  };

  // 加载会话列表
  useEffect(() => {
    const loadSessions = async () => {
      setIsLoadingSessions(true);
      try {
        const response = await getChatSessions(1, 50);
        const loadedSessions: ChatSession[] = response.list.map(session => ({
          ...session,
          messages: [],
          contextId: session.contextId || null,
        }));
        setSessions(loadedSessions);
        
        // 如果有会话，默认选择第一个并加载其历史记录
        if (loadedSessions.length > 0) {
          const firstSessionId = loadedSessions[0].id;
          setCurrentSessionId(firstSessionId);
          // 加载第一个会话的历史记录
          await loadSessionMessages(firstSessionId);
        }
      } catch (error) {
        // 静默处理错误
      } finally {
        setIsLoadingSessions(false);
      }
    };

    loadSessions();
  }, []);

  // 初始化欢迎消息
  const initializeWelcomeMessage = async (sessionId: number) => {
    setIsInitializing(true);
    try {
      const welcomeMessage = createWelcomeMessage();
      setMessages([welcomeMessage]);
      
      // 创建对话上下文（但不立即发送消息）
      try {
        const createRes = await chatService.create('AI教学助手');
        const newContextId = createRes?.data?.context || createRes?.data?.context_id || createRes?.data?.id || createRes?.context || createRes?.context_id || createRes?.id || FIXED_CONTEXT_ID;
        
        // 更新会话的 contextId 和消息
        setSessions(prev => prev.map(s => 
          s.id === sessionId 
            ? { ...s, contextId: newContextId, messages: [welcomeMessage] }
            : s
        ));
      } catch (error) {
        // 如果创建失败，使用固定 contextId
        setSessions(prev => prev.map(s => 
          s.id === sessionId 
            ? { ...s, contextId: FIXED_CONTEXT_ID, messages: [welcomeMessage] }
            : s
        ));
      }
    } catch (error) {
      // 如果初始化失败，至少显示默认欢迎消息
      setMessages([createWelcomeMessage()]);
    } finally {
      setIsInitializing(false);
    }
  };

  const handleCreateSession = async () => {
    try {
      const newSession = await createChatSession({ title: '新对话' });
      const sessionWithMessages: ChatSession = {
        ...newSession,
        messages: [],
      };
      setSessions([sessionWithMessages, ...sessions]);
      setCurrentSessionId(newSession.id);
      setMessages([]);
      await initializeWelcomeMessage(newSession.id);
    } catch (error) {
      // 静默处理错误
    }
  };

  const handleSelectSession = async (sessionId: number) => {
    setCurrentSessionId(sessionId);
    const session = sessions.find(s => s.id === sessionId);
    
    // 如果本地已有消息，直接使用
    if (session?.messages && session.messages.length > 0) {
      setMessages(session.messages);
      return;
    }

    // 否则从服务器加载消息历史
    await loadSessionMessages(sessionId);
  };

  const handleDeleteSession = async (sessionId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    
    try {
      await deleteChatSession(sessionId);
      const remainingSessions = sessions.filter(s => s.id !== sessionId);
      setSessions(remainingSessions);
      
      if (currentSessionId === sessionId) {
        if (remainingSessions.length > 0) {
          setCurrentSessionId(remainingSessions[0].id);
        } else {
          setCurrentSessionId(null);
          setMessages([]);
        }
      }
    } catch (error) {
      // 静默处理错误
    }
  };

  const handleSendMessage = async () => {
    const content = inputMessage.trim();
    if (!content || !currentSessionId || isStreaming) return;

    const userMessage: Message = {
      id: Date.now(),
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
    };
    
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInputMessage('');
    setIsStreaming(true);

    let currentAssistantMessageId = Date.now() + 1;

    // 立即显示 AI 头像和思考动画
    const assistantMessage: Message = {
      id: currentAssistantMessageId,
      content: '',
      role: 'assistant',
      createdAt: new Date().toISOString(),
      isStreaming: true,
    };
    setMessages(prev => [...prev, assistantMessage]);

    try {
      const session = sessions.find(s => s.id === currentSessionId);
      if (!session) {
        throw new Error('请先选择一个会话');
      }

      let currentContextId = session.contextId;
      let response: Response | null = null;
      
      // 如果没有contextId，创建新的对话
      if (!currentContextId) {
        const createRes = await chatService.create(content);
        
        if (createRes?.sendResponse) {
          response = createRes.sendResponse;
        }
        
        // 设置 contextId
        currentContextId = createRes?.data?.context || createRes?.data?.context_id || createRes?.data?.id || createRes?.context || createRes?.context_id || createRes?.id || FIXED_CONTEXT_ID;
        setSessions(prev => prev.map(s => 
          s.id === currentSessionId 
            ? { ...s, contextId: currentContextId }
            : s
        ));
      }

      // 如果没有从 create 获取到 response，则调用 send
      if (!response) {
        if (!currentContextId) {
          throw new Error('无法建立对话连接');
        }
        // 确保 contextId 是字符串类型
        const contextIdStr = typeof currentContextId === 'number' 
          ? String(currentContextId) 
          : (currentContextId || FIXED_CONTEXT_ID);
        response = await chatService.send(contextIdStr, content);
      }

      if (!response || !response.ok) {
        throw new Error(`HTTP error! status: ${response?.status || 'unknown'}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Response body is not readable');
      }

      // 使用封装的流式响应处理函数
      await processStreamResponse(
        reader,
        // onUpdate: 更新流式内容
        (content, isStreaming) => {
          setMessages(prev => prev.map(msg => 
            msg.id === currentAssistantMessageId 
              ? { ...msg, content, isStreaming }
              : msg
          ));
        },
        // onComplete: 完成流式传输
        async (finalContent) => {
          const finalMessage: Message = {
            id: currentAssistantMessageId,
            content: finalContent,
            role: 'assistant',
            createdAt: new Date().toISOString(),
            isStreaming: false,
          };
          setMessages(prev => prev.map(msg => 
            msg.id === currentAssistantMessageId 
              ? finalMessage
              : msg
          ));
          
          // 调用后端批量保存接口，原封不动保存用户消息和AI回复
          try {
            const saveResponse = await batchSaveMessages(
              currentSessionId,
              content, // 用户消息内容（原封不动）
              finalContent // AI回复内容（原封不动）
            );
            
            // 使用后端返回的消息ID更新本地消息
            setMessages(prev => prev.map(msg => {
              if (msg.id === userMessage.id && msg.role === 'user') {
                return {
                  ...msg,
                  id: saveResponse.userMessage.id,
                  createdAt: saveResponse.userMessage.createdAt,
                };
              }
              if (msg.id === currentAssistantMessageId && msg.role === 'assistant') {
                return {
                  ...msg,
                  id: saveResponse.assistantMessage.id,
                  createdAt: saveResponse.assistantMessage.createdAt,
                };
              }
              return msg;
            }));
          } catch (error) {
            // 保存失败不影响前端显示
          }
          
          // 更新会话的消息历史和统计信息
          setSessions(prev => prev.map(s => {
            if (s.id === currentSessionId) {
              const sessionMessages = [...(s.messages || []), userMessage, finalMessage];
              return { 
                ...s, 
                messages: sessionMessages,
                lastMessage: content,
                lastMessageAt: new Date().toISOString(),
                messageCount: (s.messageCount || 0) + 2,
                title: s.title === '新对话' && content.length <= 20 ? content : s.title
              };
            }
            return s;
          }));
        }
      );

      // 如果最终没有内容，标记为完成但不显示错误
      setMessages(prev => {
        const msg = prev.find(m => m.id === currentAssistantMessageId);
        if (msg && !msg.content) {
          return prev.map(m => 
            m.id === currentAssistantMessageId 
              ? { ...m, isStreaming: false }
              : m
          );
        }
        return prev;
      });
    } catch (error) {
      // 更新错误消息
      setMessages(prev => {
        const exists = prev.some(msg => msg.id === currentAssistantMessageId);
        if (exists) {
          return prev.map(msg => 
            msg.id === currentAssistantMessageId 
              ? { ...msg, content: '抱歉，系统暂时遇到问题，请稍后再试。', isStreaming: false }
              : msg
          );
        } else {
          return [...prev, {
            id: currentAssistantMessageId,
            content: '抱歉，系统暂时遇到问题，请稍后再试。',
            role: 'assistant',
            createdAt: new Date().toISOString(),
            isStreaming: false,
          }];
        }
      });
    } finally {
      setIsStreaming(false);
    }
  };

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    } else if (days === 1) {
      return '昨天';
    } else if (days < 7) {
      return `${days}天前`;
    } else {
      return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
    }
  };

  return (
    <Stack gap="md">
      <Grid>
        <Grid.Col span={{ base: 12, md: 3 }}>
          <Card shadow="sm" padding={0} radius="md" withBorder style={{ height: '700px', display: 'flex', flexDirection: 'column' }}>
            <Group justify="space-between" p="md" style={{ borderBottom: '1px solid #e9ecef' }}>
              <Text fw={500}>会话列表</Text>
              <Button
                size="xs"
                leftSection={<Plus size={14} />}
                onClick={handleCreateSession}
              >
                新建
              </Button>
            </Group>
            <ScrollArea style={{ flex: 1 }}>
              <Stack gap="xs" p="xs">
                {isLoadingSessions ? (
                  <Text size="sm" c="dimmed" p="md" ta="center">加载中...</Text>
                ) : (
                  sessions.map((session) => (
                  <Card
                    key={session.id}
                    padding="sm"
                    style={{
                      cursor: 'pointer',
                      backgroundColor: currentSessionId === session.id ? '#f1f3f5' : 'transparent',
                      border: currentSessionId === session.id ? '1px solid #dee2e6' : '1px solid transparent',
                    }}
                    onClick={() => handleSelectSession(session.id)}
                    onMouseEnter={(e) => {
                      if (currentSessionId !== session.id) {
                        e.currentTarget.style.backgroundColor = '#f8f9fa';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (currentSessionId !== session.id) {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }
                    }}
                  >
                    <Group justify="space-between" gap="xs">
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <Text size="sm" fw={500} lineClamp={1} mb={4}>
                          {session.title}
                        </Text>
                        <Text size="xs" c="dimmed" lineClamp={1}>
                          {session.lastMessage || '暂无消息'}
                        </Text>
                        <Group gap="xs" mt={4}>
                          <Text size="xs" c="dimmed">{formatTime(session.lastMessageAt)}</Text>
                          <Text size="xs" c="dimmed">·</Text>
                          <Text size="xs" c="dimmed">{session.messageCount}条</Text>
                        </Group>
                      </div>
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        size="sm"
                        onClick={(e) => handleDeleteSession(session.id, e)}
                      >
                        <Trash size={14} />
                      </ActionIcon>
                    </Group>
                  </Card>
                  ))
                )}
              </Stack>
            </ScrollArea>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 9 }}>
          {currentSessionId ? (
            <Card shadow="sm" padding={0} radius="md" withBorder style={{ height: '700px', display: 'flex', flexDirection: 'column' }}>
              <Group gap="md" p="md" style={{ borderBottom: '1px solid #e9ecef' }}>
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: '#212529' }}
                >
                  <Robot size={20} weight="duotone" color="white" />
                </div>
                <div>
                  <Text fw={500}>AI助手</Text>
                  <Text size="xs" c="dimmed">在线服务中</Text>
                </div>
              </Group>

              <ScrollArea style={{ flex: 1 }} p="md">
                <Stack gap="md">
                  {messages.map((message) => (
                    <Group 
                      key={message.id} 
                      gap="xs" 
                      style={{ 
                        flexDirection: message.role === 'user' ? 'row-reverse' : 'row',
                        alignItems: 'flex-start'
                      }}
                    >
                      <div 
                        className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: message.role === 'user' ? '#e9ecef' : '#212529'
                        }}
                      >
                        {message.role === 'user' ? (
                          <User size={16} weight="duotone" />
                        ) : (
                          <Robot size={16} weight="duotone" color="white" />
                        )}
                      </div>
                      <div 
                        style={{
                          maxWidth: '75%',
                          padding: '12px',
                          borderRadius: '8px',
                          backgroundColor: message.role === 'user' ? '#212529' : '#f1f3f5',
                          color: message.role === 'user' ? 'white' : '#212529'
                        }}
                      >
                        {message.role === 'assistant' ? (
                          <div className="markdown-content text-slate-800">
                            {message.isStreaming && !message.content && (
                              <div className="flex items-center gap-2 py-2">
                                <div className="flex gap-1">
                                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                </div>
                                <Text size="sm" c="dimmed" style={{ fontStyle: 'italic' }}>
                                  思考中
                                </Text>
                              </div>
                            )}
                            {message.isStreaming && message.content && (
                              <div className="flex items-start gap-2">
                                <div className="markdown-content flex-1">
                                  <MarkdownRenderer content={message.content} />
                                </div>
                                <div className="flex gap-1 pt-1 shrink-0">
                                  <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                  <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                  <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                </div>
                              </div>
                            )}
                            {!message.isStreaming && message.content && (
                              <MarkdownRenderer content={message.content} />
                            )}
                          </div>
                        ) : (
                          <Text size="sm" style={{ whiteSpace: 'pre-wrap' }}>
                            {message.content}
                          </Text>
                        )}
                        <Text 
                          size="xs" 
                          mt={4}
                          c={message.role === 'user' ? 'gray.4' : 'dimmed'}
                        >
                          {formatTime(message.createdAt)}
                        </Text>
                      </div>
                    </Group>
                  ))}
                  <div ref={messagesEndRef} />
                </Stack>
              </ScrollArea>

              {messages.length === 1 && !isStreaming && (
                <div style={{ padding: '16px', borderTop: '1px solid #e9ecef' }}>
                  <Text size="xs" c="dimmed" mb="xs">快速提问：</Text>
                  <Grid>
                    {quickQuestions.map((question, idx) => (
                      <Grid.Col key={idx} span={{ base: 12, sm: 6 }}>
                        <Button
                          variant="light"
                          color="gray"
                          fullWidth
                          size="sm"
                          onClick={() => {
                            setInputMessage(question);
                            setTimeout(() => handleSendMessage(), 100);
                          }}
                          style={{ justifyContent: 'flex-start' }}
                          disabled={isStreaming || isInitializing}
                        >
                          {question}
                        </Button>
                      </Grid.Col>
                    ))}
                  </Grid>
                </div>
              )}

              <Group gap="xs" p="md" style={{ borderTop: '1px solid #e9ecef' }}>
                <TextInput
                  placeholder="输入您的问题..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  style={{ flex: 1 }}
                  disabled={isStreaming || isInitializing}
                />
                <Button 
                  onClick={handleSendMessage} 
                  leftSection={<PaperPlaneTilt size={16} />}
                  disabled={!inputMessage.trim() || isStreaming || isInitializing}
                >
                  发送
                </Button>
              </Group>
            </Card>
          ) : (
            <Card shadow="sm" padding="xl" radius="md" withBorder style={{ height: '700px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ marginBottom: '16px' }}>
                <ChatCircle size={48} weight="duotone" color="#868e96" />
              </div>
              <Text size="lg" fw={500} mb="xs">还没有会话</Text>
              <Text size="sm" c="dimmed" mb="md">创建一个新会话来开始与AI助手对话</Text>
              <Button leftSection={<Plus size={16} />} onClick={handleCreateSession}>
                创建新会话
              </Button>
            </Card>
          )}
        </Grid.Col>
      </Grid>
    </Stack>
  );
};

export default AIAssistant;
