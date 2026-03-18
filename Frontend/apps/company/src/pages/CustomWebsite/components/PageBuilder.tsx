import React, { useState, useCallback, useEffect, createContext, useContext } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import type { ComponentConfig, HistoryItem, PageConfig } from '../types';
import { ComponentType } from '../types';
import { Toolbar } from './Toolbar';
import { ComponentPalette } from './ComponentPalette';
import { Canvas } from './Canvas';
import { PropertyPanel } from './PropertyPanel';
import { PageList } from './PageList';
import { saveDraft, publishWebsite, getWebsiteConfigByEnterpriseId } from '../../../api/customWebsite';
import { Notifications } from '@mantine/notifications';
import { processImagesInPageConfig } from '../utils/imageUploader';
import { PublishDialog } from './PublishDialog';
import { deserializePageConfig } from '../utils/pageSerializer';

const MAX_HISTORY = 50;

// 创建页面上下文
interface PageContextType {
  pages: PageConfig[];
  currentPageId: string;
  previousPageId: string | null; // 上一个页面ID，用于返回上一级功能
  setCurrentPageId: (pageId: string) => void;
  addPage: (name: string) => void;
  deletePage: (pageId: string) => void;
  updatePage: (pageId: string, updater: (page: PageConfig) => PageConfig) => void;
}

const PageContext = createContext<PageContextType | null>(null);

export const usePageContext = () => {
  const context = useContext(PageContext);
  if (!context) {
    throw new Error('usePageContext must be used within PageBuilder');
  }
  return context;
};

// 可选的页面上下文hook（不抛出错误）
export const usePageContextOptional = () => {
  return useContext(PageContext);
};

export const PageBuilder: React.FC = () => {
  // 初始化默认页面
  const defaultPageId = `page-${Date.now()}`;
  const [pages, setPages] = useState<PageConfig[]>([
    { id: defaultPageId, name: '首页', components: [], pageTypes: ['official'] },
  ]);
  const [currentPageId, setCurrentPageId] = useState<string>(defaultPageId);
  const [previousPageId, setPreviousPageId] = useState<string | null>(null); // 记录上一个页面ID
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([
    { components: [], timestamp: Date.now() },
  ]);
  const [historyIndex, setHistoryIndex] = useState(0);
  
  // 全局导航栏组件（所有页面共享）
  const [globalNavigation, setGlobalNavigation] = useState<ComponentConfig | null>(null);

  // 发布对话框状态
  const [publishDialogOpened, setPublishDialogOpened] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [existingConfigId, setExistingConfigId] = useState<number | undefined>(undefined);
  const [publishDialogInitialData, setPublishDialogInitialData] = useState<{
    routePath?: string;
    description?: string;
    version?: string;
    pageName?: string;
    coverImage?: string;
  } | null>(null);

  // 加载保存的配置数据
  useEffect(() => {
    const loadSavedConfig = async () => {
      try {
        const config = await getWebsiteConfigByEnterpriseId();
        
        if (config && config.pageConfig) {
          try {
            // 解析页面配置
            const pageConfig = deserializePageConfig(config.pageConfig);
            
            // 如果有页面数据，加载到状态中
            if (pageConfig.pages && pageConfig.pages.length > 0) {
              // 确保每个页面都有默认的 pageTypes（如果没有则设置为 ['official']）
              const pagesWithDefaults = pageConfig.pages.map((page) => ({
                ...page,
                pageTypes: (page.pageTypes && page.pageTypes.length > 0 ? page.pageTypes : ['official']) as ('official' | 'home')[],
              }));
              setPages(pagesWithDefaults);
              // 设置第一个页面为当前页面
              setCurrentPageId(pagesWithDefaults[0].id);
            }
            
            // 如果有全局导航栏，加载它
            if (pageConfig.globalNavigation) {
              setGlobalNavigation(pageConfig.globalNavigation);
            }
            
            // 初始化历史记录
            const currentPage = pageConfig.pages.find((p) => p.id === pageConfig.pages[0].id) || pageConfig.pages[0];
            if (currentPage) {
              setHistory([{ components: currentPage.components, timestamp: Date.now() }]);
              setHistoryIndex(0);
            }
          } catch (parseError) {
            console.error('解析页面配置失败:', parseError);
            Notifications.show({
              title: '加载失败',
              message: '解析保存的配置数据失败',
              color: 'red',
              withCloseButton: true,
              autoClose: 5000,
            });
          }
        }
      } catch (error: any) {
        console.error('加载配置失败:', error);
        // 加载失败不显示错误提示，因为可能是首次使用
      }
    };

    loadSavedConfig();
  }, []);

  // 防止页面出现浏览器滚动条
  useEffect(() => {
    const originalBodyOverflow = document.body.style.overflow;
    const originalBodyHeight = document.body.style.height;
    const originalHtmlOverflow = document.documentElement.style.overflow;
    const originalHtmlHeight = document.documentElement.style.height;
    
    // 设置 body 和 html 的样式，防止滚动条
    document.body.style.overflow = 'hidden';
    document.body.style.height = '100vh';
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.height = '100vh';
    
    return () => {
      // 恢复原始样式
      document.body.style.overflow = originalBodyOverflow;
      document.body.style.height = originalBodyHeight;
      document.documentElement.style.overflow = originalHtmlOverflow;
      document.documentElement.style.height = originalHtmlHeight;
    };
  }, []);

  // 获取当前页面的组件
  const currentPage = pages.find((p) => p.id === currentPageId) || pages[0];
  const components = currentPage?.components || [];

  // 更新页面
  const updatePage = useCallback((pageId: string, updater: (page: PageConfig) => PageConfig) => {
    setPages((prev) => prev.map((p) => (p.id === pageId ? updater(p) : p)));
  }, []);

  // 添加页面
  const addPage = useCallback((name: string) => {
    const newPage: PageConfig = {
      id: `page-${Date.now()}`,
      name,
      components: [],
      pageTypes: ['official'], // 默认选中"官网"
    };
    setPages((prev) => [...prev, newPage]);
    setCurrentPageId(newPage.id);
  }, []);

  // 删除页面
  const deletePage = useCallback((pageId: string) => {
    setPages((prev) => {
      // 至少保留一个页面
      if (prev.length <= 1) {
        return prev;
      }
      
      const newPages = prev.filter((p) => p.id !== pageId);
      
      // 如果删除的是当前页面，切换到其他页面
      if (pageId === currentPageId) {
        const remainingPage = newPages[0];
        if (remainingPage) {
          setCurrentPageId(remainingPage.id);
          setSelectedId(null);
        }
      }
      
      return newPages;
    });
  }, [currentPageId]);

  // 重命名页面
  const renamePage = useCallback((pageId: string, newName: string) => {
    setPages((prev) => prev.map((p) => 
      p.id === pageId ? { ...p, name: newName } : p
    ));
  }, []);

  const saveToHistory = useCallback((newComponents: ComponentConfig[]) => {
    setHistory((prev) => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push({ components: newComponents, timestamp: Date.now() });
      if (newHistory.length > MAX_HISTORY) {
        newHistory.shift();
      } else {
        return newHistory;
      }
      return newHistory.slice(-MAX_HISTORY);
    });
    setHistoryIndex((prev) => Math.min(prev + 1, MAX_HISTORY - 1));
  }, [historyIndex]);

  const handleComponentAdd = useCallback(
    (config: ComponentConfig) => {
      // 如果是导航组件，设置为全局导航栏
      if (config.type === ComponentType.NAVIGATION) {
        setGlobalNavigation(config);
        setSelectedId(config.id);
        return;
      }
      
      const newComponents = [...components, config];
      updatePage(currentPageId, (page) => ({ ...page, components: newComponents }));
      setSelectedId(config.id); // 自动选中新添加的组件
      saveToHistory(newComponents);
    },
    [components, currentPageId, updatePage, saveToHistory]
  );

  const handleComponentDelete = useCallback(
    (id: string) => {
      // 如果删除的是全局导航栏
      if (globalNavigation && globalNavigation.id === id) {
        setGlobalNavigation(null);
        setSelectedId(null);
        return;
      }
      
      const newComponents = components.filter((c) => c.id !== id);
      updatePage(currentPageId, (page) => ({ ...page, components: newComponents }));
      setSelectedId(null);
      saveToHistory(newComponents);
    },
    [components, currentPageId, updatePage, saveToHistory, globalNavigation]
  );

  const handleConfigChange = useCallback(
    (config: ComponentConfig) => {
      // 如果更新的是全局导航栏
      if (globalNavigation && globalNavigation.id === config.id) {
        setGlobalNavigation(config);
        return;
      }
      
      const newComponents = components.map((c) => (c.id === config.id ? config : c));
      updatePage(currentPageId, (page) => ({ ...page, components: newComponents }));
      saveToHistory(newComponents);
    },
    [components, currentPageId, updatePage, saveToHistory, globalNavigation]
  );

  // 处理页面切换
  const handlePageSwitch = useCallback((pageId: string) => {
    // 记录上一个页面ID（用于返回上一级功能）
    setPreviousPageId(currentPageId);
    setCurrentPageId(pageId);
    // 切换页面时清空选中状态，以便显示页面属性
    setSelectedId(null);
  }, [currentPageId]);

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      const prevComponents = history[newIndex].components;
      // 恢复当前页面的组件
      updatePage(currentPageId, (page) => ({ ...page, components: prevComponents }));
      setSelectedId(null);
    }
  }, [history, historyIndex, currentPageId, updatePage]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      const nextComponents = history[newIndex].components;
      // 恢复当前页面的组件
      updatePage(currentPageId, (page) => ({ ...page, components: nextComponents }));
      setSelectedId(null);
    }
  }, [history, historyIndex, currentPageId, updatePage]);

  const handlePreview = useCallback(() => {
    import('../utils/previewRenderer').then(({ renderPreviewHTML }) => {
      import('../utils/pageSerializer').then(({ getPageConfig }) => {
        // 获取完整的页面配置
        const pageConfig = getPageConfig(pages, globalNavigation);
        
        // 生成预览HTML
        const previewHTML = renderPreviewHTML(pageConfig, currentPageId);
        
        // 使用Blob URL创建预览窗口，确保窗口正确打开
        const blob = new Blob([previewHTML], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        
        // 创建预览窗口
        const previewWindow = window.open(url, '_blank');
        if (previewWindow) {
          // 设置预览窗口大小为屏幕大小
          const screenWidth = window.screen.width;
          const screenHeight = window.screen.height;
          
          // 等待窗口加载后再调整大小
          previewWindow.addEventListener('load', () => {
            try {
              previewWindow.resizeTo(screenWidth, screenHeight);
              previewWindow.moveTo(0, 0);
            } catch (e) {
              // 某些浏览器可能阻止调整窗口大小，忽略错误
              console.warn('无法调整预览窗口大小:', e);
            }
          });
          
          // 清理Blob URL
          setTimeout(() => {
            URL.revokeObjectURL(url);
          }, 1000);
        } else {
          alert('无法打开预览窗口，请检查浏览器是否阻止了弹窗');
        }
      });
    });
  }, [pages, globalNavigation, currentPageId]);

  const handleSaveDraft = useCallback(async () => {
    try {
      // 处理图片：提取、上传到OSS、替换URL
      const { pages: processedPages, globalNavigation: processedGlobalNavigation } =
        await processImagesInPageConfig(pages, globalNavigation);
      
      // 保存草稿
      await saveDraft(processedPages, processedGlobalNavigation);
      
      Notifications.show({
        title: '保存成功',
        message: '草稿已成功保存',
        color: 'green',
        withCloseButton: true,
        autoClose: 3000,
      });
    } catch (error: any) {
      console.error('保存草稿失败:', error);
      Notifications.show({
        title: '保存失败',
        message: error?.response?.data?.message || error?.message || '保存草稿失败，请稍后重试',
        color: 'red',
        withCloseButton: true,
        autoClose: 5000,
      });
    }
  }, [pages, globalNavigation]);

  const handlePublish = useCallback(async () => {
    try {
      // 先检查是否存在已发布的配置
      const existingConfig = await getWebsiteConfigByEnterpriseId();
      
      if (existingConfig) {
        // 如果存在配置，回显数据
        setExistingConfigId(existingConfig.id);
        setPublishDialogInitialData({
          routePath: existingConfig.routePath || '',
          description: existingConfig.description || '',
          version: existingConfig.version || '1.0.0',
          pageName: existingConfig.pageName || '',
          coverImage: existingConfig.coverImage || '',
        });
      } else {
        // 如果没有配置，清空初始数据
        setExistingConfigId(undefined);
        setPublishDialogInitialData(null);
      }
    } catch (error) {
      console.error('查询配置失败:', error);
      // 查询失败时，清空初始数据
      setExistingConfigId(undefined);
      setPublishDialogInitialData(null);
    }
    
    setPublishDialogOpened(true);
  }, []);

  const handlePublishConfirm = useCallback(
    async (data: {
      routePath: string;
      description: string;
      version: string;
      pageName: string;
      coverImage: string;
    }) => {
      try {
        setPublishing(true);

        // 处理图片：提取、上传到OSS、替换URL
        const { pages: processedPages, globalNavigation: processedGlobalNavigation } =
          await processImagesInPageConfig(pages, globalNavigation);

        // 发布网站（如果存在配置ID则更新，否则检查路由路径）
        await publishWebsite(
          processedPages,
          processedGlobalNavigation,
          data.routePath,
          data.description,
          data.version,
          data.pageName,
          data.coverImage,
          existingConfigId
        );

        setPublishDialogOpened(false);
        // 清空状态
        setExistingConfigId(undefined);
        setPublishDialogInitialData(null);

        Notifications.show({
          title: existingConfigId ? '更新成功' : '发布成功',
          message: existingConfigId ? '页面已成功更新' : '页面已成功发布',
          color: 'green',
          withCloseButton: true,
          autoClose: 3000,
        });
      } catch (error: any) {
        console.error('发布失败:', error);
        Notifications.show({
          title: '发布失败',
          message: error?.response?.data?.message || error?.message || '发布失败，请稍后重试',
          color: 'red',
          withCloseButton: true,
          autoClose: 5000,
        });
      } finally {
        setPublishing(false);
      }
    },
    [pages, globalNavigation, existingConfigId]
  );

  // 查找选中的配置（可能是全局导航栏或当前页面的组件）
  const selectedConfig = 
    (globalNavigation && globalNavigation.id === selectedId ? globalNavigation : null) ||
    components.find((c) => c.id === selectedId) ||
    null;

  // 键盘快捷键支持
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 检查是否在输入框或文本区域中，如果是则不处理删除组件
      const target = e.target as HTMLElement;
      const isInputElement = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
      
      // Delete 或 Backspace 键删除选中的组件（仅在非输入框时）
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId && !isInputElement) {
        e.preventDefault();
        handleComponentDelete(selectedId);
      }
      // Ctrl+Z 撤销
      if (e.ctrlKey && e.key === 'z' && !e.shiftKey && !isInputElement) {
        e.preventDefault();
        handleUndo();
      }
      // Ctrl+Shift+Z 或 Ctrl+Y 重做
      if ((e.ctrlKey && e.shiftKey && e.key === 'z') || (e.ctrlKey && e.key === 'y')) {
        if (!isInputElement) {
          e.preventDefault();
          handleRedo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedId, handleComponentDelete, handleUndo, handleRedo]);

  const pageContextValue: PageContextType = {
    pages,
    currentPageId,
    previousPageId,
    setCurrentPageId: handlePageSwitch,
    addPage,
    deletePage,
    updatePage,
  };

  return (
    <PageContext.Provider value={pageContextValue}>
      <DndProvider backend={HTML5Backend}>
        <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 60px)', overflow: 'hidden', position: 'relative', margin: '-16px' }}>
        <Toolbar
          onUndo={handleUndo}
          onRedo={handleRedo}
          onPreview={handlePreview}
          onSaveDraft={handleSaveDraft}
          onPublish={handlePublish}
          canUndo={historyIndex > 0}
          canRedo={historyIndex < history.length - 1}
        />
          <div style={{ display: 'flex', flex: 1, overflow: 'hidden', minHeight: 0 }}>
            <PageList
              pages={pages}
              currentPageId={currentPageId}
              onPageSwitch={handlePageSwitch}
              onAddPage={addPage}
              onDeletePage={deletePage}
              onRenamePage={renamePage}
            />
            <ComponentPalette />
            <Canvas
              components={components}
              selectedId={selectedId}
              onComponentAdd={handleComponentAdd}
              onComponentSelect={setSelectedId}
              onComponentDelete={handleComponentDelete}
              onConfigChange={handleConfigChange}
              globalNavigation={globalNavigation}
            />
            <PropertyPanel 
              selectedConfig={selectedConfig} 
              onConfigChange={handleConfigChange}
              currentPage={currentPage}
              onPageChange={updatePage}
            />
          </div>
        </div>
        <PublishDialog
          opened={publishDialogOpened}
          onClose={() => {
            setPublishDialogOpened(false);
            setExistingConfigId(undefined);
            setPublishDialogInitialData(null);
          }}
          onConfirm={handlePublishConfirm}
          loading={publishing}
          initialData={publishDialogInitialData}
        />
      </DndProvider>
    </PageContext.Provider>
  );
};

