import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Container,
  Title,
  Text,
  Button,
  Group,
  Stack,
  Paper,
  Box,
  Divider,
  ActionIcon,
  ScrollArea,
  Center,
} from '@mantine/core';
import {
  ArrowLeft,
  Star,
  Sparkle,
  CaretLeft,
  CaretRight,
  List,
  SquaresFour,
} from '@phosphor-icons/react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import type { Book } from '../types';
import { AIAnalysisPanel, type AIAnalysisPanelRef } from './AIAnalysisPanel';

// 配置 PDF.js worker - 直接使用 CDN 加载与 react-pdf 内部版本匹配的 worker
// react-pdf 内部使用的是 pdfjs-dist 5.4.296，必须使用相同版本的 worker
// 使用 pdfjs.version 确保版本完全一致
pdfjs.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface ReadingViewProps {
  book: Book;
  onBack: () => void;
  onToggleFavorite: (bookId: number) => void;
}

// 处理PDF URL：完全参考 FilePreviewModal.tsx 的逻辑
const getPdfUrl = (pdfUrl?: string): string | null => {
  if (!pdfUrl) return null;
  
  const previewBaseUrl = 'https://doc.corporate-advisory.cn/';
  
  // 如果filePath已经是完整URL，直接返回
  if (pdfUrl.startsWith('http://') || pdfUrl.startsWith('https://')) {
    return pdfUrl;
  }
  
  // 规范化baseUrl：确保不以/结尾（但这里baseUrl有/，所以去掉）
  const normalizedBaseUrl = previewBaseUrl.endsWith('/') 
    ? previewBaseUrl.slice(0, -1) 
    : previewBaseUrl;
  
  // 规范化filePath：确保以/开头
  const normalizedPath = pdfUrl.startsWith('/') ? pdfUrl : `/${pdfUrl}`;
  
  // 拼接完整URL（不清理双斜杠，因为用户说带双斜杠的URL是正常工作的）
  return `${normalizedBaseUrl}${normalizedPath}`;
};

export function ReadingView({ book, onBack, onToggleFavorite }: ReadingViewProps) {
  // PDF相关状态
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.0); // 缩放比例
  const [viewMode, setViewMode] = useState<'single' | 'scroll'>('scroll'); // 单页或滚动模式
  
  // AI 分析面板显示状态
  const [showAIPanel, setShowAIPanel] = useState(true);
  
  // AI分析面板的ref
  const aiPanelRef = useRef<AIAnalysisPanelRef>(null);
  
  // PDF容器ref，用于监听文本选择
  const pdfContainerRef = useRef<HTMLDivElement>(null);

  const pdfUrl = getPdfUrl(book.pdfUrl);

  // 记忆化 PDF Document 的 options，避免不必要的重新加载
  const pdfOptions = useMemo(
    () => ({
      cMapUrl: `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/cmaps/`,
      cMapPacked: true,
      standardFontDataUrl: `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/standard_fonts/`,
      httpHeaders: {},
      withCredentials: false,
    }),
    [], // pdfjs.version 是稳定的，不需要作为依赖
  );

  // PDF加载成功回调 - 使用 useCallback 避免重复创建
  const onDocumentLoadSuccess = useCallback(({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
  }, []);

  // PDF加载失败回调 - 使用 useCallback 避免重复创建
  const onDocumentLoadError = useCallback(() => {
    // PDF加载失败，静默处理
  }, []);

  // 上一页
  const goToPrevPage = () => {
    setPageNumber((prev) => Math.max(1, prev - 1));
    // 滚动到上一页
    const pageElement = document.getElementById(`pdf-page-${Math.max(1, pageNumber - 1)}`);
    pageElement?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // 下一页
  const goToNextPage = () => {
    setPageNumber((prev) => Math.min(numPages, prev + 1));
    // 滚动到下一页
    const pageElement = document.getElementById(`pdf-page-${Math.min(numPages, pageNumber + 1)}`);
    pageElement?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // 缩放控制
  const handleZoomIn = () => {
    setScale((prev) => Math.min(prev + 0.25, 3.0));
  };

  const handleZoomOut = () => {
    setScale((prev) => Math.max(prev - 0.25, 0.5));
  };

  const handleZoomReset = () => {
    setScale(1.0);
  };

  // 监听PDF区域的文本选择事件
  useEffect(() => {
    const handleMouseUp = () => {
      // 延迟一下，确保文本选择已完成
      setTimeout(() => {
        const selection = window.getSelection();
        const selectedText = selection?.toString().trim();
        
        // 检查是否有选中的文本，且文本长度大于10个字符
        if (selectedText && selectedText.length > 10 && selection && selection.rangeCount > 0) {
          // 检查选中的文本是否在PDF容器内
          if (pdfContainerRef.current) {
            const range = selection.getRangeAt(0);
            const isInPdfContainer = pdfContainerRef.current.contains(range.commonAncestorContainer);
            
            if (isInPdfContainer && aiPanelRef.current) {
              // 调用AI分析面板的文本选择处理方法
              aiPanelRef.current.handleTextSelection();
            }
          }
        }
      }, 100);
    };

    // 添加鼠标抬起事件监听器
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      // 清理事件监听器
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  // 如果没有PDF URL，显示错误
  if (!pdfUrl) {
    return (
      <Box style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <Paper shadow="sm" p="md" style={{ position: 'sticky', zIndex: 50, backdropFilter: 'blur(12px)', flexShrink: 0 }}>
          <Container size="xl">
            <Group justify="space-between">
              <Button leftSection={<ArrowLeft size={16} />} variant="subtle" onClick={onBack} radius="md">
                返回
              </Button>
              <Title order={3} lineClamp={1}>{book.title}</Title>
            </Group>
          </Container>
        </Paper>
        <Center style={{ flex: 1 }}>
          <Stack align="center" gap="md">
            <Text size="lg" c="dimmed">PDF文件不可用</Text>
            <Text size="sm" c="dimmed">该书籍的PDF文件尚未上传或处理中</Text>
          </Stack>
        </Center>
      </Box>
    );
  }

  return (
    <Box style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <Paper
        shadow="sm"
        p="md"
        style={{
          position: 'sticky',
          zIndex: 50,
          backdropFilter: 'blur(12px)',
          flexShrink: 0,
        }}
      >
        <Container size="xl">
          <Group justify="space-between">
            <Group>
              <Button
                leftSection={<ArrowLeft size={16} />}
                variant="subtle"
                onClick={onBack}
                radius="md"
              >
                返回
              </Button>
              <Divider orientation="vertical" />
              <Stack gap={4}>
                <Title order={3} lineClamp={1}>
                  {book.title}
                </Title>
                <Group gap="xs">
                  <Text size="sm" c="dimmed">
                    {book.author}
                  </Text>
                  <Text size="sm" c="dimmed">
                    ·
                  </Text>
                  <Text size="sm" c="dimmed">
                    {book.organization}
                  </Text>
                </Group>
              </Stack>
            </Group>

            <Group>
              {/* 视图模式切换 */}
              {numPages > 0 && (
                <Group gap="xs" style={{ backgroundColor: '#f3f4f6', padding: '4px 8px', borderRadius: '8px' }}>
                  <ActionIcon
                    variant={viewMode === 'scroll' ? 'filled' : 'subtle'}
                    size="sm"
                    onClick={() => setViewMode('scroll')}
                    title="滚动模式（类似WPS）"
                    color={viewMode === 'scroll' ? 'violet' : 'gray'}
                  >
                    <List size={16} />
                  </ActionIcon>
                  <ActionIcon
                    variant={viewMode === 'single' ? 'filled' : 'subtle'}
                    size="sm"
                    onClick={() => setViewMode('single')}
                    title="单页模式"
                    color={viewMode === 'single' ? 'violet' : 'gray'}
                  >
                    <SquaresFour size={16} />
                  </ActionIcon>
                </Group>
              )}

              {/* 缩放控制 */}
              {numPages > 0 && (
                <Group gap="xs" style={{ backgroundColor: '#f3f4f6', padding: '4px 8px', borderRadius: '8px' }}>
                  <ActionIcon
                    variant="subtle"
                    size="sm"
                    onClick={handleZoomOut}
                    disabled={scale <= 0.5}
                    title="缩小"
                  >
                    <Text size="sm">−</Text>
                  </ActionIcon>
                  <Text size="sm" fw={500} style={{ minWidth: 60, textAlign: 'center' }}>
                    {Math.round(scale * 100)}%
                  </Text>
                  <ActionIcon
                    variant="subtle"
                    size="sm"
                    onClick={handleZoomIn}
                    disabled={scale >= 3.0}
                    title="放大"
                  >
                    <Text size="sm">+</Text>
                  </ActionIcon>
                  <Divider orientation="vertical" style={{ height: 20 }} />
                  <Button
                    variant="subtle"
                    size="xs"
                    onClick={handleZoomReset}
                    title="重置缩放"
                  >
                    重置
                  </Button>
                </Group>
              )}

              {/* 页面导航 */}
              {numPages > 0 && (
                <Group gap="xs" style={{ backgroundColor: '#f3f4f6', padding: '4px 8px', borderRadius: '8px' }}>
                  <ActionIcon
                    variant="subtle"
                    size="sm"
                    onClick={goToPrevPage}
                    disabled={pageNumber <= 1}
                    title="上一页"
                  >
                    <CaretLeft size={16} />
                  </ActionIcon>
                  <Text size="sm" fw={500} style={{ minWidth: 80, textAlign: 'center' }}>
                    {pageNumber} / {numPages}
                  </Text>
                  <ActionIcon
                    variant="subtle"
                    size="sm"
                    onClick={goToNextPage}
                    disabled={pageNumber >= numPages}
                    title="下一页"
                  >
                    <CaretRight size={16} />
                  </ActionIcon>
                </Group>
              )}

              {/* AI 分析按钮 */}
              <Button
                variant={showAIPanel ? 'filled' : 'light'}
                color="violet"
                leftSection={<Sparkle size={18} />}
                onClick={() => setShowAIPanel(!showAIPanel)}
                radius="md"
              >
                AI 分析
              </Button>

              {/* 收藏按钮 */}
              <ActionIcon
                variant="light"
                color={book.isFavorite ? 'yellow' : 'gray'}
                size="lg"
                radius="md"
                onClick={() => onToggleFavorite(book.id)}
              >
                <Star
                  size={20}
                  weight={book.isFavorite ? 'fill' : 'regular'}
                  color={book.isFavorite ? '#fbbf24' : '#6b7280'}
                />
              </ActionIcon>
            </Group>
          </Group>
        </Container>
      </Paper>

      {/* Content - 两列布局 */}
      <Box style={{ flex: 1, overflow: 'hidden', minHeight: 0 }}>
        <Box style={{ display: 'flex', gap: '0', height: '100%' }}>
          {/* 中间内容区 - PDF显示 */}
          <Box style={{ flex: 1, height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <ScrollArea style={{ flex: 1 }}>
              <Box style={{ padding: '32px', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', width: '100%' }}>
                {pdfUrl ? (
                  <Box
                    ref={pdfContainerRef}
                    style={{
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                    }}
                  >
                    <Document
                      file={pdfUrl}
                      onLoadSuccess={onDocumentLoadSuccess}
                      onLoadError={onDocumentLoadError}
                      options={pdfOptions}
                      loading={
                        <Center style={{ minHeight: '400px' }}>
                          <Stack align="center" gap="md">
                            <Text size="sm" c="dimmed">正在加载PDF文件...</Text>
                          </Stack>
                        </Center>
                      }
                      error={
                        <Center style={{ minHeight: '400px' }}>
                          <Stack align="center" gap="md">
                            <Text size="lg" c="red">PDF加载失败</Text>
                            <Button variant="light" onClick={() => window.location.reload()}>
                              重新加载
                            </Button>
                          </Stack>
                        </Center>
                      }
                    >
                      {/* 多页滚动模式 - 类似 WPS */}
                      {viewMode === 'scroll' && numPages > 0 && (
                        <Stack gap="md" style={{ width: '100%', alignItems: 'center' }}>
                          {Array.from(new Array(numPages), (_, index) => (
                            <Paper
                              key={`page_${index + 1}`}
                              id={`pdf-page-${index + 1}`}
                              shadow="sm"
                              p="md"
                              radius="md"
                              style={{
                                backgroundColor: '#ffffff',
                                display: 'flex',
                                justifyContent: 'center',
                                width: 'fit-content',
                                marginBottom: '16px',
                              }}
                            >
                              <Page
                                pageNumber={index + 1}
                                width={Math.min(900 * scale, (window.innerWidth - (showAIPanel ? 500 : 100)) * scale)}
                                scale={scale}
                                renderTextLayer={true}
                                renderAnnotationLayer={true}
                              />
                            </Paper>
                          ))}
                        </Stack>
                      )}
                      
                      {/* 单页模式 */}
                      {viewMode === 'single' && (
                        <Paper
                          shadow="sm"
                          p="xl"
                          radius="md"
                          style={{
                            backgroundColor: '#ffffff',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            width: '100%',
                          }}
                        >
                          <Page
                            pageNumber={pageNumber}
                            width={Math.min(900 * scale, (window.innerWidth - (showAIPanel ? 500 : 100)) * scale)}
                            scale={scale}
                            renderTextLayer={true}
                            renderAnnotationLayer={true}
                          />
                        </Paper>
                      )}
                    </Document>
                  </Box>
                ) : (
                  <Center style={{ minHeight: '400px', width: '100%' }}>
                    <Stack align="center" gap="md">
                      <Text size="lg" c="dimmed">PDF文件不可用</Text>
                      <Text size="sm" c="dimmed">该书籍的PDF文件尚未上传或处理中</Text>
                    </Stack>
                  </Center>
                )}
              </Box>
            </ScrollArea>
          </Box>

          {/* 右侧AI分析面板 */}
          <AIAnalysisPanel
            ref={aiPanelRef}
            show={showAIPanel}
            bookId={book.id}
            onClose={() => setShowAIPanel(false)}
          />
        </Box>
      </Box>
    </Box>
  );
}
