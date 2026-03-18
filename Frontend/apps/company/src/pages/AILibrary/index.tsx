import { useState, useEffect } from 'react';
import {
  Container,
  Title,
  Text,
  Button,
  Group,
  Stack,
  Paper,
  SimpleGrid,
  TextInput,
  Box,
  ThemeIcon,
  Loader,
  Center,
} from '@mantine/core';
import {
  Books,
  TrendUp,
  MagnifyingGlass,
  BookmarkSimple,
  UploadSimple,
  ArrowLeft,
  ArrowRight,
  Cpu,
  Factory,
  ForkKnife,
  CurrencyDollar,
  FileText,
} from '@phosphor-icons/react';
import { BookCard } from './components/BookCard';
import { ReadingView } from './components/ReadingView';
import { UploadModal } from './components/UploadModal';
import { CategoryFilter } from './components/CategoryFilter';
import { 
  getAiLibraryCategories, 
  getAiLibraryBooks,
  getAiLibraryBookDetail,
  favoriteAiLibraryBook,
  getAiLibraryRecommendations,
} from '../../api/company';
import { notifications } from '@mantine/notifications';
import type { Book, View, Category, UploadMetadata, BookListItem } from './types';

// 图标映射（用于分类显示）
const categoryIconMap: Record<string, any> = {
  restaurant: ForkKnife,
  tech: Cpu,
  manufacturing: Factory,
  finance: CurrencyDollar,
};

// 处理封面图片URL：确保使用正确的域名（参考 Application/index.tsx 的 getPreviewUrl）
const getCoverUrl = (rawUrl: string | undefined | null): string => {
  if (!rawUrl) {
    return 'https://images.unsplash.com/photo-1568667256549-094345857637?w=400&h=600&fit=crop';
  }
  
  let processedUrl = rawUrl.trim();
  
  // 如果URL是相对路径（以/开头），拼接正确的域名
  if (processedUrl.startsWith('/')) {
    return `https://doc.corporate-advisory.cn${processedUrl}`;
  }
  
  // 如果URL不是以http://或https://开头，添加协议和域名
  if (!processedUrl.startsWith('http://') && !processedUrl.startsWith('https://')) {
    if (!processedUrl.startsWith('/')) {
      processedUrl = '/' + processedUrl;
    }
    return `https://doc.corporate-advisory.cn${processedUrl}`;
  }
  
  return processedUrl;
};

// 将后端返回的 BookListItem 转换为前端使用的 Book 格式
const convertBookListItemToBook = (item: BookListItem): Book => {
  return {
    id: item.id,
    title: item.title || '未知标题',
    author: item.author || '未知作者',
    organization: item.organization || '未知机构',
    cover: getCoverUrl(item.cover),
    category: item.category?.code || item.category?.name || 'other',
    rating: 4.5, // 默认评分，后端没有此字段
    description: item.description || item.summary || '暂无描述',
    pages: item.pages != null ? item.pages : 0,
    publishYear: item.publishYear || new Date().getFullYear(),
    readingProgress: item.readingProgress,
    isFavorite: item.isFavorite || false,
    tags: item.tags || [],
    summary: item.summary || item.description || '暂无摘要',
    chapters: [], // 列表项不包含章节，详情页会单独加载
    type: 'report', // 默认类型，可根据 category 推断
  };
};

export function AILibrary() {
  const [currentView, setCurrentView] = useState<View>('home');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  
  // 分页相关状态
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10); // 每页显示数量

  // 我的书架相关状态
  const [favoriteBooks, setFavoriteBooks] = useState<Book[]>([]);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [favoriteTotal, setFavoriteTotal] = useState(0);

  // AI推荐相关状态
  const [recommendedBooks, setRecommendedBooks] = useState<Book[]>([]);
  const [recommendedLoading, setRecommendedLoading] = useState(false);

  // 从接口加载分类列表
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await getAiLibraryCategories(true);
        
        if (response.code === 200 || response.success) {
          const categoryList = response.data || [];
          
          // 转换为前端需要的格式，添加图标和"全部"选项
          const formattedCategories: Category[] = [
            { id: 'all', name: '全部', icon: Books },
            ...categoryList.map((cat: any) => ({
              id: String(cat.id),
              name: cat.name,
              icon: categoryIconMap[cat.code] || Books,
            })),
          ];
          
          setCategories(formattedCategories);
        } else {
          throw new Error(response.message || '获取分类列表失败');
        }
      } catch (error: any) {
        notifications.show({
          title: '加载失败',
          message: error.message || '加载分类列表失败，请稍后重试',
          color: 'red',
        });
        // 如果加载失败，使用默认分类
        setCategories([
          { id: 'all', name: '全部', icon: Books },
          { id: 'restaurant', name: '餐饮', icon: ForkKnife },
          { id: 'tech', name: '科技', icon: Cpu },
          { id: 'manufacturing', name: '制造', icon: Factory },
          { id: 'finance', name: '金融', icon: CurrencyDollar },
        ]);
      }
    };

    loadCategories();
  }, []);

  // 加载书籍列表
  const loadBooks = async (currentPage: number = 1) => {
    setLoading(true);
    try {
      const params: any = {
        page: currentPage,
        pageSize,
      };

      // 如果选择了分类（不是"全部"），添加分类ID
      if (selectedCategory !== 'all') {
        const categoryId = parseInt(selectedCategory, 10);
        if (!isNaN(categoryId)) {
          params.categoryId = categoryId;
        }
      }

      // 如果有搜索关键词，添加关键词
      if (searchQuery.trim()) {
        params.keyword = searchQuery.trim();
      }

      const response = await getAiLibraryBooks(params);
      
      if (response.code === 200 || response.success) {
        const data = response.data || {};
        const bookList = (data.list || []).map((item: BookListItem) => convertBookListItemToBook(item));
        setBooks(bookList);
        setTotal(data.total || 0);
        setPage(data.page || currentPage);
      } else {
        throw new Error(response.message || '获取书籍列表失败');
      }
    } catch (error: any) {
      notifications.show({
        title: '加载失败',
        message: error.message || '加载书籍列表失败，请稍后重试',
        color: 'red',
      });
      setBooks([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  // 当分类或搜索关键词变化时，重置页码并重新加载数据
  useEffect(() => {
    if (currentView === 'home' || currentView === 'search') {
      setPage(1);
      loadBooks(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory, searchQuery, currentView]);

  // 当页码变化时，加载对应页的数据（仅在主页视图）
  useEffect(() => {
    if (page > 0 && (currentView === 'home' || currentView === 'search')) {
      loadBooks(page);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, currentView]);

  // 加载收藏的书籍
  const loadFavoriteBooks = async (currentPage: number = 1) => {
    setFavoriteLoading(true);
    try {
      // 注意：这里需要后端支持按收藏状态筛选，暂时加载全部数据然后过滤
      // 如果后端支持，可以添加 isFavorite 参数
      const response = await getAiLibraryBooks({
        page: currentPage,
        pageSize: 100, // 加载更多以获取所有收藏
      });
      
      if (response.code === 200 || response.success) {
        const data = response.data || {};
        const allBooks = (data.list || []).map((item: BookListItem) => convertBookListItemToBook(item));
        const favorites = allBooks.filter((book) => book.isFavorite);
        setFavoriteBooks(favorites);
        setFavoriteTotal(favorites.length);
      }
    } catch (error) {
      setFavoriteBooks([]);
      setFavoriteTotal(0);
    } finally {
      setFavoriteLoading(false);
    }
  };

  // 当切换到我的书架视图时，加载收藏数据
  useEffect(() => {
    if (currentView === 'library') {
      loadFavoriteBooks();
    }
  }, [currentView]);

  // 加载AI推荐书籍
  const loadRecommendations = async () => {
    setRecommendedLoading(true);
    try {
      const response = await getAiLibraryRecommendations(4);
      
      if (response.code === 200 || response.success) {
        const recommendationList = (response.data || []).map((item: BookListItem) => 
          convertBookListItemToBook(item)
        );
        setRecommendedBooks(recommendationList);
      } else {
        throw new Error(response.message || '获取推荐列表失败');
      }
    } catch (error: any) {
      // 如果推荐失败，使用空列表，不影响主流程
      setRecommendedBooks([]);
    } finally {
      setRecommendedLoading(false);
    }
  };

  // 在主页视图时加载推荐
  useEffect(() => {
    if (currentView === 'home') {
      loadRecommendations();
    }
  }, [currentView]);

  // 刷新分类列表（当创建新分类后调用）
  const handleCategoryCreated = async () => {
    try {
      const response = await getAiLibraryCategories(true);
      if (response.code === 200 || response.success) {
        const categoryList = response.data || [];
        const formattedCategories: Category[] = [
          { id: 'all', name: '全部', icon: Books },
          ...categoryList.map((cat: any) => ({
            id: String(cat.id),
            name: cat.name,
            icon: categoryIconMap[cat.code] || Books,
          })),
        ];
        setCategories(formattedCategories);
      }
    } catch (error) {
      // 刷新分类列表失败，静默处理
    }
  };

  const handleStartReading = async (book: Book) => {
    try {
      // 加载书籍详情以获取章节信息
      const response = await getAiLibraryBookDetail(book.id);
      
      if (response.code === 200 || response.success) {
        const detail = response.data;
        const fullBook: Book = {
          ...book,
          cover: getCoverUrl(detail.cover || book.cover), // 确保封面URL正确处理
          chapters: detail.chapters || [],
          summary: detail.summary || book.summary,
          description: detail.description || book.description,
          pdfUrl: detail.pdfUrl, // 传递PDF URL
        };
        setSelectedBook(fullBook);
        setCurrentView('reading');
      } else {
        // 如果加载详情失败，使用列表数据（封面URL已在转换时处理）
        setSelectedBook(book);
        setCurrentView('reading');
      }
    } catch (error: any) {
      // 如果加载详情失败，使用列表数据（封面URL已在转换时处理）
      setSelectedBook(book);
      setCurrentView('reading');
    }
  };

  const handleBack = () => {
    setCurrentView('home');
    setSelectedBook(null);
  };

  const handleNavigate = (view: View) => {
    setCurrentView(view);
  };

  const toggleFavorite = async (bookId: number) => {
    const book = books.find((b) => b.id === bookId);
    if (!book) return;

    const action = book.isFavorite ? 'remove' : 'add';
    
    try {
      const response = await favoriteAiLibraryBook(bookId, action);
      
      if (response.code === 200 || response.success) {
        // 更新本地状态
        setBooks(
          books.map((b) =>
            b.id === bookId ? { ...b, isFavorite: !b.isFavorite } : b
          )
        );
        // 更新推荐列表中的收藏状态
        setRecommendedBooks(
          recommendedBooks.map((b) =>
            b.id === bookId ? { ...b, isFavorite: !b.isFavorite } : b
          )
        );
        if (selectedBook?.id === bookId) {
          setSelectedBook({ ...selectedBook, isFavorite: !selectedBook.isFavorite });
        }
        
        notifications.show({
          title: '操作成功',
          message: action === 'add' ? '已添加到收藏' : '已取消收藏',
          color: 'green',
        });
      } else {
        throw new Error(response.message || '操作失败');
      }
    } catch (error: any) {
      notifications.show({
        title: '操作失败',
        message: error.message || '收藏操作失败，请稍后重试',
        color: 'red',
      });
    }
  };

  const handleUpload = async (_file: File, _metadata: UploadMetadata) => {
    // 上传成功后重新加载第一页数据和推荐
    await loadBooks(1);
    await loadRecommendations();
  };

  // 阅读视图
  if (currentView === 'reading' && selectedBook) {
    return (
      <ReadingView
        book={selectedBook}
        onBack={handleBack}
        onToggleFavorite={toggleFavorite}
      />
    );
  }

  // 我的书架视图（显示收藏的书籍）
  if (currentView === 'library') {
    return (
      <Box style={{ display: 'flex', flexDirection: 'column', height: '100%', }}>
        <Paper shadow="sm" p="md" style={{ position: 'sticky',  zIndex: 50, flexShrink: 0 }}>
          <Container size="xl">
            <Group>
              <Button leftSection={<ArrowLeft size={16} />} variant="subtle" onClick={() => handleNavigate('home')}>
                返回
              </Button>
              <Stack gap={4}>
                <Title order={2}>我的书架</Title>
                <Text c="dimmed" size="sm">
                  收藏的报告
                </Text>
              </Stack>
            </Group>
          </Container>
        </Paper>

        <Box style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
          <Container size="xl" py="xl">
            <Text c="dimmed" mb="md">
              共 {favoriteTotal} 份报告
            </Text>

            {favoriteLoading ? (
              <Center py="xl">
                <Loader size="lg" />
              </Center>
            ) : favoriteBooks.length > 0 ? (
              <>
                <SimpleGrid cols={{ base: 2, sm: 3, md: 4, lg: 5 }} spacing="lg">
                  {favoriteBooks.map((book) => (
                    <BookCard
                      key={book.id}
                      book={book}
                      onSelect={handleStartReading}
                      onToggleFavorite={toggleFavorite}
                    />
                  ))}
                </SimpleGrid>
                {/* 收藏列表暂时不分页，显示所有收藏 */}
              </>
            ) : (
              <Paper p="xl" radius="md" style={{ textAlign: 'center' }}>
                <Stack align="center" gap="md">
                  <ThemeIcon size={96} radius="md" variant="light" color="gray">
                    <BookmarkSimple size={48} />
                  </ThemeIcon>
                  <Title order={4}>还没有收藏的报告</Title>
                  <Text c="dimmed" size="sm">
                    去首页浏览并收藏您感兴趣的报告
                  </Text>
                  <Button onClick={() => handleNavigate('home')}>去首页浏览</Button>
                </Stack>
              </Paper>
            )}
          </Container>
        </Box>
      </Box>
    );
  }

  // 搜索视图（使用主列表数据，因为搜索已经在接口层面处理）
  if (currentView === 'search') {
    return (
      <Box style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#f9fafb' }}>
        <Paper shadow="sm" p="md" style={{ position: 'sticky',  zIndex: 50, flexShrink: 0 }}>
          <Container size="xl">
            <Group>
              <Button leftSection={<ArrowLeft size={16} />} variant="subtle" onClick={() => handleNavigate('home')}>
                返回
              </Button>
              <TextInput
                placeholder="搜索报告标题、标签、内容..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                leftSection={<MagnifyingGlass size={20} />}
                style={{ flex: 1 }}
                autoFocus
              />
            </Group>
          </Container>
        </Paper>

        <Box style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
          <Container size="xl" py="xl">
            <Group justify="space-between" align="center" mb="md">
              <Text c="dimmed">
                {searchQuery ? `找到 ${total} 个结果` : '输入关键词开始搜索'}
              </Text>
              {total > 0 && (
                <Group gap="xs">
                  <Button
                    variant="subtle"
                    size="sm"
                    radius="md"
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                    style={{
                      minWidth: 40,
                      height: 40,
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ArrowLeft size={16} />
                  </Button>
                  <Button
                    variant="filled"
                    size="sm"
                    radius="md"
                    style={{
                      minWidth: 40,
                      height: 40,
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: '#228be6',
                    }}
                  >
                    {page}
                  </Button>
                  <Button
                    variant="subtle"
                    size="sm"
                    radius="md"
                    disabled={page >= Math.ceil(total / pageSize)}
                    onClick={() => setPage(page + 1)}
                    style={{
                      minWidth: 40,
                      height: 40,
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ArrowRight size={16} />
                  </Button>
                </Group>
              )}
            </Group>

            {loading ? (
              <Center py="xl">
                <Loader size="lg" />
              </Center>
            ) : books.length > 0 ? (
              <SimpleGrid cols={{ base: 2, sm: 3, md: 4, lg: 5 }} spacing="lg">
                {books.map((book) => (
                  <BookCard
                    key={book.id}
                    book={book}
                    onSelect={handleStartReading}
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </SimpleGrid>
            ) : searchQuery ? (
              <Paper p="xl" radius="md" style={{ textAlign: 'center' }}>
                <Stack align="center" gap="md">
                  <ThemeIcon size={96} radius="md" variant="light" color="gray">
                    <MagnifyingGlass size={48} />
                  </ThemeIcon>
                  <Title order={4}>未找到相关报告</Title>
                  <Text c="dimmed" size="sm">
                    请尝试其他关键词
                  </Text>
                </Stack>
              </Paper>
            ) : null}
          </Container>
        </Box>
      </Box>
    );
  }

  // 主页视图
  return (
    <Box style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <Paper
        shadow="sm"
        p="sm"
        style={{
          position: 'sticky',
          zIndex: 50,
          backdropFilter: 'blur(12px)',
          backgroundColor: 'rgba(255, 255, 255, 0.8)',
          flexShrink: 0,
        }}
      >
        <Container size="xl" px="sm">
          <Group justify="space-between" mb="md">
            <Group>
              <ThemeIcon size={56} radius="md" variant="filled" color="dark">
                <Books size={28} weight="fill" />
              </ThemeIcon>
              <Stack gap={4}>
                <Title order={2}>AI 智能图书馆</Title>
                <Text c="dimmed" size="sm">
                  商业报告 · 深度研究 · AI 辅助阅读
                </Text>
              </Stack>
            </Group>

            <Group>
              <Button
                leftSection={<UploadSimple size={18} />}
                onClick={() => setShowUploadModal(true)}
                radius="md"
              >
                上传报告
              </Button>
              <Button
                leftSection={<MagnifyingGlass size={18} />}
                variant="light"
                onClick={() => handleNavigate('search')}
                radius="md"
              >
                搜索
              </Button>
              <Button
                leftSection={<BookmarkSimple size={18} />}
                variant="light"
                onClick={() => handleNavigate('library')}
                radius="md"
              >
                我的书架
              </Button>
            </Group>
          </Group>
        </Container>
      </Paper>

      <Box style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
        <Container size="xl" py="md" px="sm">
          {/* AI Recommendations */}
          <Stack gap="md" mb="xl">
            <Group justify="space-between" align="center">
              <Group gap="md" align="center">
                <TrendUp size={24} />
                <Title order={3}>AI 为你推荐</Title>
              </Group>
            </Group>

            {recommendedLoading ? (
              <Center py="xl">
                <Loader size="lg" />
              </Center>
            ) : recommendedBooks.length > 0 ? (
              <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="lg">
                {recommendedBooks.map((book) => (
                  <BookCard
                    key={book.id}
                    book={book}
                    onSelect={handleStartReading}
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </SimpleGrid>
            ) : (
              <Paper p="xl" radius="md" style={{ textAlign: 'center' }}>
                <Stack align="center" gap="md">
                  <ThemeIcon size={96} radius="md" variant="light" color="gray">
                    <TrendUp size={48} />
                  </ThemeIcon>
                  <Title order={4}>暂无推荐</Title>
                  <Text c="dimmed" size="sm">
                    浏览更多报告以获取个性化推荐
                  </Text>
                </Stack>
              </Paper>
            )}
          </Stack>

          {/* Category Filter */}
          <Stack gap="md" mb="xl">
            <CategoryFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          </Stack>

          {/* All Reports */}
          <Stack gap="md">
            <Group justify="space-between" align="center">
              <Group gap="md" align="center">
                <FileText size={24} />
                <Title order={3}>
                  {selectedCategory === 'all' 
                    ? '全部报告' 
                    : `${categories.find(cat => cat.id === selectedCategory)?.name || '全部报告'}`}
                </Title>
              </Group>
              {total > 0 && (
                <Group gap="xs">
                  <Button
                    variant="subtle"
                    size="sm"
                    radius="md"
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                    style={{
                      minWidth: 40,
                      height: 40,
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ArrowLeft size={16} />
                  </Button>
                  <Button
                    variant="filled"
                    size="sm"
                    radius="md"
                    style={{
                      minWidth: 40,
                      height: 40,
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: '#228be6',
                    }}
                  >
                    {page}
                  </Button>
                  <Button
                    variant="subtle"
                    size="sm"
                    radius="md"
                    disabled={page >= Math.ceil(total / pageSize)}
                    onClick={() => setPage(page + 1)}
                    style={{
                      minWidth: 40,
                      height: 40,
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ArrowRight size={16} />
                  </Button>
                </Group>
              )}
            </Group>

            {loading ? (
              <Center py="xl">
                <Loader size="lg" />
              </Center>
            ) : books.length > 0 ? (
              <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="lg">
                {books.map((book) => (
                  <BookCard
                    key={book.id}
                    book={book}
                    onSelect={handleStartReading}
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </SimpleGrid>
            ) : (
              <Paper p="xl" radius="md" style={{ textAlign: 'center' }}>
                <Stack align="center" gap="md">
                  <ThemeIcon size={96} radius="md" variant="light" color="gray">
                    <FileText size={48} />
                  </ThemeIcon>
                  <Title order={4}>暂无报告</Title>
                  <Text c="dimmed" size="sm">
                    请尝试其他分类或搜索关键词
                  </Text>
                </Stack>
              </Paper>
            )}
          </Stack>
        </Container>
      </Box>

      {/* Upload Modal */}
      <UploadModal
        opened={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onSubmit={handleUpload}
        categories={categories.map((cat) => ({
          id: cat.id,
          name: cat.name,
        }))}
        onCategoryCreated={handleCategoryCreated}
      />
    </Box>
  );
}
