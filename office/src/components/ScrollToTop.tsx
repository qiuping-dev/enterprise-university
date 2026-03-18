import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * ScrollToTop 组件
 * 当路由变化时，自动滚动到页面顶部
 * 使用 instant 行为，避免显示滚动动画
 */
export function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    // 立即滚动到顶部，不使用平滑滚动
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
