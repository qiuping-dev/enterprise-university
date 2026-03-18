/**
 * 请求调试工具
 * 用于追踪和调试重复请求问题
 */

interface RequestLog {
  url: string;
  params: any;
  timestamp: number;
  callStack: string;
  componentId?: string;
}

class RequestDebugger {
  private logs: RequestLog[] = [];
  private requestCounts: Map<string, number> = new Map();
  private maxLogs = 100;

  /**
   * 记录请求
   */
  logRequest(url: string, params: any, componentId?: string) {
    const key = `${url}:${JSON.stringify(params)}`;
    const count = (this.requestCounts.get(key) || 0) + 1;
    this.requestCounts.set(key, count);

    const callStack = new Error().stack?.split('\n').slice(3, 10).join('\n') || 'unknown';

    this.logs.push({
      url,
      params,
      timestamp: Date.now(),
      callStack,
      componentId,
    });

    // 只保留最近的日志
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    // 如果同一个请求被调用超过3次，发出警告（已移除日志输出）
  }

  /**
   * 获取请求统计
   */
  getStats() {
    const stats: Record<string, { count: number; logs: RequestLog[] }> = {};

    this.logs.forEach((log) => {
      const key = `${log.url}:${JSON.stringify(log.params)}`;
      if (!stats[key]) {
        stats[key] = { count: 0, logs: [] };
      }
      stats[key].count++;
      stats[key].logs.push(log);
    });

    return stats;
  }

  /**
   * 打印统计信息（已移除日志输出）
   */
  printStats() {
    // 统计功能保留，但不再输出日志
  }

  /**
   * 清除日志
   */
  clear() {
    this.logs = [];
    this.requestCounts.clear();
  }
}

export const requestDebugger = new RequestDebugger();

// 在开发环境下，将调试器挂载到 window 对象，方便在控制台调用
if (import.meta.env.DEV) {
  (window as any).requestDebugger = requestDebugger;
}













