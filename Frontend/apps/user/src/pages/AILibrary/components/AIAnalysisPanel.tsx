import { useState, useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import {
  Paper,
  Box,
  Group,
  Title,
  ActionIcon,
  ScrollArea,
  Stack,
  Text,
  TextInput,
  Avatar,
} from '@mantine/core';
import {
  Robot,
  X,
  PaperPlaneTilt,
  User,
} from '@phosphor-icons/react';
import { MarkdownRenderer } from '../../../components/MarkdownRenderer';
import { aiLibraryChatService } from '../../../services/aiLibraryChat';

interface Message {
  id: number;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  isStreaming?: boolean;
}

interface AIAnalysisPanelProps {
  show: boolean;
  bookId: number;
  onClose: () => void;
  onTextSelect?: (text: string) => void;
}

export interface AIAnalysisPanelRef {
  handleTextSelection: () => void;
}

export const AIAnalysisPanel = forwardRef<AIAnalysisPanelRef, AIAnalysisPanelProps>(
  ({ show, bookId, onClose, onTextSelect }, ref) => {
  const [aiMessages, setAiMessages] = useState<Message[]>([]);
  const [aiInput, setAiInput] = useState('');
  const [selectedText, setSelectedText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [aiMessages]);

  // 初始化欢迎消息
  useEffect(() => {
    if (show && aiMessages.length === 0 && !isInitializing) {
      initializeWelcomeMessage();
    }
  }, [show, aiMessages.length, isInitializing]);

  // 切换书籍时重置会话，避免跨文档串上下文
  useEffect(() => {
    setAiMessages([]);
    setSelectedText('');
    setAiInput('');
    setConversationId(undefined);
  }, [bookId]);

  // 暴露方法给父组件
  useImperativeHandle(ref, () => ({
    handleTextSelection
  }));

  // 初始化欢迎消息
  const initializeWelcomeMessage = () => {
    setIsInitializing(true);
    try {
      const welcomeMessageId = Date.now();
      const defaultWelcomeMessage: Message = {
        id: welcomeMessageId,
        text: '您好!我是您的专业报告分析助手。我能帮您快速分析和结构化处理各种技术文档、需求描述和用户反馈。请直接将需要分析的文本粘贴给我,我可以:\n• 提取关键性能指标和技术要求\n• 分析用户体验和设计需求\n• 识别权重分配和优先级\n• 提供结构化的分析报告\n现在,请分享您需要分析的文本内容吧!',
        sender: 'ai',
        timestamp: new Date(),
        isStreaming: false,
      };
      setAiMessages([defaultWelcomeMessage]);
    } finally {
      setIsInitializing(false);
    }
  };

  // 处理文本选择
  const handleTextSelection = () => {
    const selection = window.getSelection();
    const text = selection?.toString().trim();
    if (text && text.length > 10) {
      setSelectedText(text);
      
      // 自动发送选中的文本给AI分析
      if (text && !isStreaming) {
        sendAIMessage(text);
      }
      
      // 回调给父组件
      onTextSelect?.(text);
    }
  };

  // 发送AI消息
  const sendAIMessage = async (inputContent?: string) => {
    const content = inputContent || aiInput.trim();
    if (!content || isStreaming) return;

    const userMessage: Message = {
      id: Date.now(),
      text: content,
      sender: 'user',
      timestamp: new Date()
    };
    
    setAiMessages(prev => [...prev, userMessage]);
    if (!inputContent) {
      setAiInput('');
    }
    setIsStreaming(true);

    const currentAssistantMessageId = Date.now() + 1;

    // 立即显示 AI 头像和思考动画，提升用户体验
    const assistantMessage: Message = {
      id: currentAssistantMessageId,
      text: '',
      sender: 'ai',
      timestamp: new Date(),
      isStreaming: true,
    };
    setAiMessages(prev => [...prev, assistantMessage]);

    try {
      const response = await aiLibraryChatService.send(bookId, content, conversationId);
      if (response.conversationId) {
        setConversationId(response.conversationId);
      }
      const answer = response.answer || '抱歉，未获取到有效回答。';
      setAiMessages(prev => prev.map(msg =>
        msg.id === currentAssistantMessageId
          ? { ...msg, text: answer, isStreaming: false }
          : msg
      ));
    } catch {
      // 更新或添加错误消息
      setAiMessages(prev => {
        const exists = prev.some(msg => msg.id === currentAssistantMessageId);
        if (exists) {
          return prev.map(msg => 
            msg.id === currentAssistantMessageId 
              ? { ...msg, text: '抱歉，系统暂时遇到问题，请稍后再试。', isStreaming: false }
              : msg
          );
        } else {
          return [...prev, {
            id: currentAssistantMessageId,
            text: '抱歉，系统暂时遇到问题，请稍后再试。',
            sender: 'ai',
            timestamp: new Date(),
            isStreaming: false,
          }];
        }
      });
    } finally {
      setIsStreaming(false);
    }
  };

  if (!show) return null;

  return (
    <Paper
      shadow="sm"
      radius={0}
      style={{
        width: 384,
        flexShrink: 0,
        height: '100%',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        borderLeft: '1px solid #e5e7eb',
        backgroundColor: '#ffffff',
      }}
    >
      {/* AI面板头部 */}
      <Box 
        p="md" 
        style={{ 
          borderBottom: '1px solid #e5e7eb',
          flexShrink: 0,
        }}
      >
        <Group justify="space-between">
          <Group gap="xs">
            <Avatar
              size={32}
              radius="md"
              style={{
                background: 'linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%)',
              }}
            >
              <Robot size={18} color="#fff" weight="fill" />
            </Avatar>
            <Title order={4}>AI图书馆分析</Title>
          </Group>
          <ActionIcon
            variant="subtle"
            size="sm"
            onClick={onClose}
          >
            <X size={18} />
          </ActionIcon>
        </Group>
      </Box>

      {/* 已选择文本提示 */}
      {selectedText && (
        <Box 
          p="md" 
          style={{ 
            backgroundColor: '#eff6ff', 
            borderBottom: '1px solid #dbeafe',
            flexShrink: 0,
          }}
        >
          <Text size="xs" c="blue" fw={500} mb={4}>
            已选择文本
          </Text>
          <Text size="sm" lineClamp={3}>
            "{selectedText}"
          </Text>
        </Box>
      )}

      {/* 消息列表 */}
      <ScrollArea 
        style={{ 
          flex: 1,
          minHeight: 0,
        }}
      >
        <Stack gap="md" p="md">
          {isInitializing ? (
            <Box style={{ textAlign: 'center', padding: '40px 20px' }}>
              <Robot size={48} color="#c4b5fd" style={{ margin: '0 auto 16px', opacity: 0.5 }} />
              <Text size="sm" c="dimmed">
                正在初始化...
              </Text>
            </Box>
          ) : aiMessages.length === 0 ? (
            <Box style={{ textAlign: 'center', padding: '40px 20px' }}>
              <Robot size={48} color="#c4b5fd" style={{ margin: '0 auto 16px', opacity: 0.5 }} />
              <Text size="sm" c="dimmed">
                选择文本或输入问题开始AI分析
              </Text>
            </Box>
          ) : (
            <>
              {aiMessages.map((message) => (
                <Box
                  key={message.id}
                  style={{
                    display: 'flex',
                    gap: '12px',
                    flexDirection: message.sender === 'user' ? 'row-reverse' : 'row',
                  }}
                >
                  {/* 头像 */}
                  <Avatar
                    size={36}
                    radius="md"
                    style={{
                      flexShrink: 0,
                      background: message.sender === 'ai' 
                        ? 'linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%)'
                        : '#e5e7eb',
                    }}
                  >
                    {message.sender === 'ai' ? (
                      <Robot size={18} color="#fff" weight="fill" />
                    ) : (
                      <User size={18} color="#6b7280" weight="fill" />
                    )}
                  </Avatar>

                  {/* 消息内容 */}
                  <Paper
                    p="md"
                    radius="md"
                    pos="relative"
                    style={{
                      maxWidth: '80%',
                      backgroundColor: message.sender === 'user' ? '#f3f4f6' : '#ffffff',
                      border: message.sender === 'ai' ? '1px solid #e5e7eb' : 'none',
                      boxShadow: message.sender === 'ai' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                    }}
                  >
                    {message.sender === 'ai' ? (
                      <div className="markdown-content text-slate-800">
                        {message.isStreaming && !message.text && (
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
                        {message.isStreaming && message.text && (
                          <div className="flex items-start gap-2">
                            <div className="markdown-content flex-1">
                              <MarkdownRenderer content={message.text} />
                            </div>
                            <div className="flex gap-1 pt-1 shrink-0">
                              <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                              <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                              <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                            </div>
                          </div>
                        )}
                        {!message.isStreaming && message.text && (
                          <MarkdownRenderer content={message.text} />
                        )}
                      </div>
                    ) : (
                      <Text size="sm" style={{ whiteSpace: 'pre-wrap', color: '#374151' }}>
                        {message.text}
                      </Text>
                    )}
                  </Paper>
                </Box>
              ))}
              <div ref={messagesEndRef} />
            </>
          )}
        </Stack>
      </ScrollArea>

      {/* 输入框 */}
      <Box 
        p="md" 
        style={{ 
          borderTop: '1px solid #e5e7eb',
          flexShrink: 0,
          backgroundColor: '#ffffff',
        }}
      >
        <Group gap="xs">
          <TextInput
            placeholder="您好,欢迎提问你想了解的问题!"
            value={aiInput}
            onChange={(e) => setAiInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendAIMessage();
              }
            }}
            style={{ flex: 1 }}
            radius="md"
            disabled={isStreaming || isInitializing}
          />
          <ActionIcon
            variant="filled"
            color="violet"
            size="lg"
            radius="md"
            onClick={() => sendAIMessage()}
            disabled={!aiInput.trim() || isStreaming || isInitializing}
          >
            <PaperPlaneTilt size={18} />
          </ActionIcon>
        </Group>
      </Box>
    </Paper>
  );
});

AIAnalysisPanel.displayName = 'AIAnalysisPanel';
// 导出 hook 用于在父组件中调用
export function useAIAnalysisPanel() {
  const [showAIPanel, setShowAIPanel] = useState(true);

  return {
    showAIPanel,
    setShowAIPanel,
  };
}

