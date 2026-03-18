/**
 * 智能图片加载队列调度器
 * 支持四级优先级系统和网络自适应
 */

// 优先级枚举
export enum ImagePriority {
  CRITICAL = 'critical',  // 关键：首屏、Logo、导航等
  HIGH = 'high',          // 高：当前可见区域
  MEDIUM = 'medium',      // 中：即将进入视口
  LOW = 'low'             // 低：页面底部、背景图等
}

// 优先级权重（数值越大优先级越高）
const PRIORITY_WEIGHTS: Record<ImagePriority, number> = {
  [ImagePriority.CRITICAL]: 1000,
  [ImagePriority.HIGH]: 100,
  [ImagePriority.MEDIUM]: 10,
  [ImagePriority.LOW]: 1,
};

// 网络类型枚举
export enum NetworkType {
  SLOW_2G = 'slow-2g',
  _2G = '2g',
  _3G = '3g',
  _4G = '4g',
  WIFI = 'wifi',
  UNKNOWN = 'unknown',
}

// 网络类型对应的并发数配置
const NETWORK_CONCURRENCY: Record<NetworkType, number> = {
  [NetworkType.SLOW_2G]: 1,
  [NetworkType._2G]: 2,
  [NetworkType._3G]: 3,
  [NetworkType._4G]: 4,
  [NetworkType.WIFI]: 6,
  [NetworkType.UNKNOWN]: 3, // 默认值
};

// 图片加载任务接口
export interface ImageLoadTask {
  id: string;
  src: string;
  priority: ImagePriority;
  element?: HTMLElement;
  onLoad?: () => void;
  onError?: (error: Error) => void;
  retryCount?: number;
  timestamp: number;
  pageIndex?: number; // 页面索引，用于页面级别的优先级排序
  currentPageIndex?: number; // 当前页面索引
}

// 图片加载结果
interface ImageLoadResult {
  success: boolean;
  error?: Error;
  loadTime?: number;
}

/**
 * 网络检测器
 */
class NetworkDetector {
  private networkType: NetworkType = NetworkType.UNKNOWN;
  private effectiveType: string = '';
  private downlink: number = 0;
  private rtt: number = 0;
  private updateCallbacks: Array<(type: NetworkType) => void> = [];

  constructor() {
    this.detectNetwork();
    this.setupNetworkMonitoring();
  }

  /**
   * 检测网络类型
   */
  private detectNetwork(): void {
    const connection = (navigator as any).connection || 
                      (navigator as any).mozConnection || 
                      (navigator as any).webkitConnection;

    if (connection) {
      this.effectiveType = connection.effectiveType || '';
      this.downlink = connection.downlink || 0;
      this.rtt = connection.rtt || 0;

      // 根据 effectiveType 判断网络类型
      switch (this.effectiveType) {
        case 'slow-2g':
          this.networkType = NetworkType.SLOW_2G;
          break;
        case '2g':
          this.networkType = NetworkType._2G;
          break;
        case '3g':
          this.networkType = NetworkType._3G;
          break;
        case '4g':
          this.networkType = NetworkType._4G;
          break;
        default:
          // 根据 downlink 和 rtt 推断
          if (this.downlink >= 10 && this.rtt < 50) {
            this.networkType = NetworkType.WIFI;
          } else if (this.downlink >= 2) {
            this.networkType = NetworkType._4G;
          } else if (this.downlink >= 0.5) {
            this.networkType = NetworkType._3G;
          } else {
            this.networkType = NetworkType._2G;
          }
      }
    } else {
      // 降级方案：使用在线状态和用户代理推断
      if (navigator.onLine) {
        // 简单推断：移动设备可能是移动网络，桌面可能是WiFi
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
          navigator.userAgent
        );
        this.networkType = isMobile ? NetworkType._4G : NetworkType.WIFI;
      } else {
        this.networkType = NetworkType.UNKNOWN;
      }
    }
  }

  /**
   * 设置网络监控
   */
  private setupNetworkMonitoring(): void {
    const connection = (navigator as any).connection || 
                      (navigator as any).mozConnection || 
                      (navigator as any).webkitConnection;

    if (connection) {
      connection.addEventListener('change', () => {
        const oldType = this.networkType;
        this.detectNetwork();
        if (oldType !== this.networkType) {
          this.updateCallbacks.forEach(callback => callback(this.networkType));
        }
      });
    }

    // 监听在线/离线事件
    window.addEventListener('online', () => {
      this.detectNetwork();
    });
    window.addEventListener('offline', () => {
      this.networkType = NetworkType.UNKNOWN;
      this.updateCallbacks.forEach(callback => callback(this.networkType));
    });
  }

  /**
   * 获取当前网络类型
   */
  getNetworkType(): NetworkType {
    return this.networkType;
  }

  /**
   * 获取网络并发数
   */
  getConcurrency(): number {
    return NETWORK_CONCURRENCY[this.networkType];
  }

  /**
   * 注册网络变化回调
   */
  onNetworkChange(callback: (type: NetworkType) => void): () => void {
    this.updateCallbacks.push(callback);
    return () => {
      const index = this.updateCallbacks.indexOf(callback);
      if (index > -1) {
        this.updateCallbacks.splice(index, 1);
      }
    };
  }

  /**
   * 获取网络质量评分（0-1）
   */
  getNetworkQuality(): number {
    const concurrency = this.getConcurrency();
    return Math.min(concurrency / NETWORK_CONCURRENCY[NetworkType.WIFI], 1);
  }
}

/**
 * 图片加载队列调度器
 */
class ImageQueueScheduler {
  private queue: ImageLoadTask[] = [];
  private loading: Set<string> = new Set();
  private networkDetector: NetworkDetector;
  private maxConcurrency: number = 3;
  private retryLimit: number = 3;
  private retryDelay: number = 1000;
  private isProcessing: boolean = false;
  private imageCache: Map<string, HTMLImageElement> = new Map();

  constructor() {
    this.networkDetector = new NetworkDetector();
    this.maxConcurrency = this.networkDetector.getConcurrency();
    
    // 监听网络变化
    this.networkDetector.onNetworkChange((type) => {
      this.maxConcurrency = this.networkDetector.getConcurrency();
      this.processQueue();
    });

    // 开始处理队列
    this.processQueue();
  }

  /**
   * 添加图片加载任务
   */
  addTask(task: ImageLoadTask): void {
    // 检查缓存
    if (this.imageCache.has(task.src)) {
      const cachedImg = this.imageCache.get(task.src)!;
      if (cachedImg.complete) {
        task.onLoad?.();
        return;
      }
    }

    // 检查是否已在队列中
    const existingIndex = this.queue.findIndex(t => t.id === task.id);
    if (existingIndex > -1) {
      // 更新优先级（如果新任务优先级更高）
      const existing = this.queue[existingIndex];
      if (PRIORITY_WEIGHTS[task.priority] > PRIORITY_WEIGHTS[existing.priority]) {
        this.queue[existingIndex] = task;
        this.sortQueue();
      }
      return;
    }

    // 添加到队列
    task.retryCount = task.retryCount || 0;
    task.timestamp = Date.now();
    this.queue.push(task);
    this.sortQueue();
    this.processQueue();
  }

  /**
   * 移除任务
   */
  removeTask(id: string): void {
    this.queue = this.queue.filter(t => t.id !== id);
    this.loading.delete(id);
  }

  /**
   * 更新任务优先级
   */
  updatePriority(id: string, priority: ImagePriority): void {
    const task = this.queue.find(t => t.id === id);
    if (task && task.priority !== priority) {
      task.priority = priority;
      this.sortQueue();
      this.processQueue();
    }
  }

  /**
   * 按优先级排序队列
   */
  private sortQueue(): void {
    this.queue.sort((a, b) => {
      // 首先按优先级排序
      const priorityDiff = PRIORITY_WEIGHTS[b.priority] - PRIORITY_WEIGHTS[a.priority];
      if (priorityDiff !== 0) return priorityDiff;
      
      // 如果都有页面索引，按页面距离当前页面的距离排序
      if (a.pageIndex !== undefined && b.pageIndex !== undefined && 
          a.currentPageIndex !== undefined && b.currentPageIndex !== undefined) {
        const distanceA = Math.abs(a.pageIndex - a.currentPageIndex);
        const distanceB = Math.abs(b.pageIndex - b.currentPageIndex);
        if (distanceA !== distanceB) {
          return distanceA - distanceB; // 距离越近优先级越高
        }
      }
      
      // 相同优先级按时间排序（先添加的先加载）
      return a.timestamp - b.timestamp;
    });
  }

  /**
   * 处理队列
   */
  private async processQueue(): Promise<void> {
    if (this.isProcessing) return;
    this.isProcessing = true;

    while (this.queue.length > 0 && this.loading.size < this.maxConcurrency) {
      const task = this.queue.shift();
      if (!task) break;

      // 检查是否已在加载
      if (this.loading.has(task.id)) continue;

      // 开始加载
      this.loading.add(task.id);
      this.loadImage(task).finally(() => {
        this.loading.delete(task.id);
        this.processQueue();
      });
    }

    this.isProcessing = false;
  }

  /**
   * 处理图片加载任务
   * 调度器只负责管理队列，实际加载由浏览器完成
   */
  private async loadImage(task: ImageLoadTask): Promise<void> {
    // 检查浏览器缓存
    if (this.imageCache.has(task.src)) {
      const cachedImg = this.imageCache.get(task.src)!;
      if (cachedImg.complete && cachedImg.naturalWidth > 0) {
        // 图片已在缓存中且已加载完成
        task.onLoad?.();
        return;
      }
    }

    // 预加载图片到浏览器缓存（不阻塞）
    const preloadImg = new Image();
    preloadImg.onload = () => {
      this.imageCache.set(task.src, preloadImg);
      // 通知组件可以开始显示图片
      task.onLoad?.();
    };
    preloadImg.onerror = () => {
      const error = new Error(`Failed to preload image: ${task.src}`);
      
      // 重试逻辑
      if ((task.retryCount || 0) < this.retryLimit) {
        task.retryCount = (task.retryCount || 0) + 1;
        setTimeout(() => {
          this.addTask(task);
        }, this.retryDelay * task.retryCount);
        return;
      }

      // 即使预加载失败，也允许组件尝试加载（可能是网络问题）
      task.onLoad?.();
    };

    // 开始预加载
    preloadImg.src = task.src;
  }

  /**
   * 预加载图片（不阻塞队列）
   */
  preload(src: string, priority: ImagePriority = ImagePriority.LOW): Promise<void> {
    return new Promise((resolve, reject) => {
      const task: ImageLoadTask = {
        id: `preload-${Date.now()}-${Math.random()}`,
        src,
        priority,
        onLoad: () => resolve(),
        onError: (error) => reject(error),
        timestamp: Date.now(),
      };
      this.addTask(task);
    });
  }

  /**
   * 清空队列
   */
  clear(): void {
    this.queue = [];
    this.loading.clear();
  }

  /**
   * 获取队列状态
   */
  getStatus(): {
    queueLength: number;
    loadingCount: number;
    maxConcurrency: number;
    networkType: NetworkType;
  } {
    return {
      queueLength: this.queue.length,
      loadingCount: this.loading.size,
      maxConcurrency: this.maxConcurrency,
      networkType: this.networkDetector.getNetworkType(),
    };
  }

  /**
   * 清空缓存
   */
  clearCache(): void {
    this.imageCache.clear();
  }
}

// 单例实例
let schedulerInstance: ImageQueueScheduler | null = null;

/**
 * 获取调度器实例
 */
export function getImageQueueScheduler(): ImageQueueScheduler {
  if (!schedulerInstance) {
    schedulerInstance = new ImageQueueScheduler();
  }
  return schedulerInstance;
}

/**
 * 根据图片位置计算优先级
 */
export function calculateImagePriority(
  element: HTMLElement | null,
  isAboveFold: boolean = false,
  isHero: boolean = false,
  isLogo: boolean = false
): ImagePriority {
  // 关键优先级：Logo、首屏Hero图
  if (isLogo || (isHero && isAboveFold)) {
    return ImagePriority.CRITICAL;
  }

  // 如果没有元素引用，使用默认优先级
  if (!element) {
    return isAboveFold ? ImagePriority.HIGH : ImagePriority.MEDIUM;
  }

  // 检查元素是否在视口中
  const rect = element.getBoundingClientRect();
  const viewportHeight = window.innerHeight;
  const viewportWidth = window.innerWidth;

  // 完全在视口内
  const isInViewport = 
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= viewportHeight &&
    rect.right <= viewportWidth;

  // 部分在视口内
  const isPartiallyVisible = 
    rect.top < viewportHeight &&
    rect.bottom > 0 &&
    rect.left < viewportWidth &&
    rect.right > 0;

  // 在视口上方（即将进入）
  const isAboveViewport = rect.bottom > 0 && rect.top < viewportHeight * 0.5;

  if (isInViewport || isPartiallyVisible) {
    // 在视口内：根据位置判断
    const viewportTop = rect.top;
    if (viewportTop < viewportHeight * 0.3) {
      return ImagePriority.HIGH; // 视口上半部分
    }
    return ImagePriority.MEDIUM; // 视口下半部分
  } else if (isAboveViewport) {
    // 即将进入视口
    return ImagePriority.MEDIUM;
  } else {
    // 远离视口
    return ImagePriority.LOW;
  }
}

/**
 * 生成唯一任务ID
 */
export function generateTaskId(prefix: string = 'img'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
