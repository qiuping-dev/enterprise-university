/**
 * 颜色格式工具函数
 * 用于在不同颜色格式之间转换
 */

/**
 * 将任意颜色格式转换为 hex 格式（#rrggbb）
 * 支持：rgba(), rgb(), #rgb, #rrggbb, 颜色名称
 * @param color 颜色值
 * @param fallback 转换失败时的默认值
 * @returns hex 格式的颜色值
 */
export function toHexColor(color: string | undefined | null, fallback: string = '#000000'): string {
  if (!color || typeof color !== 'string') {
    return fallback;
  }

  const trimmed = color.trim().toLowerCase();

  // 已经是标准 hex 格式 #rrggbb
  if (/^#[0-9a-f]{6}$/i.test(trimmed)) {
    return trimmed;
  }

  // 短 hex 格式 #rgb -> #rrggbb
  if (/^#[0-9a-f]{3}$/i.test(trimmed)) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`;
  }

  // rgba(r, g, b, a) 或 rgb(r, g, b)
  const rgbaMatch = trimmed.match(/rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (rgbaMatch) {
    const r = Math.min(255, Math.max(0, parseInt(rgbaMatch[1], 10)));
    const g = Math.min(255, Math.max(0, parseInt(rgbaMatch[2], 10)));
    const b = Math.min(255, Math.max(0, parseInt(rgbaMatch[3], 10)));
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }

  // 常用颜色名称映射
  const colorNames: Record<string, string> = {
    black: '#000000',
    white: '#ffffff',
    red: '#ff0000',
    green: '#008000',
    blue: '#0000ff',
    yellow: '#ffff00',
    cyan: '#00ffff',
    magenta: '#ff00ff',
    gray: '#808080',
    grey: '#808080',
    transparent: '#000000',
  };

  if (colorNames[trimmed]) {
    return colorNames[trimmed];
  }

  // 无法解析，返回默认值
  return fallback;
}

/**
 * 从 rgba 字符串中提取透明度值
 * @param color 颜色值
 * @param fallback 默认透明度值
 * @returns 透明度值 (0-1)
 */
export function extractAlpha(color: string | undefined | null, fallback: number = 1): number {
  if (!color || typeof color !== 'string') {
    return fallback;
  }

  const rgbaMatch = color.match(/rgba\s*\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*([\d.]+)\s*\)/);
  if (rgbaMatch) {
    const alpha = parseFloat(rgbaMatch[1]);
    if (!isNaN(alpha) && alpha >= 0 && alpha <= 1) {
      return alpha;
    }
  }

  return fallback;
}

/**
 * 将 hex 颜色和透明度转换为 rgba 格式
 * @param hex hex 颜色值
 * @param alpha 透明度 (0-1)
 * @returns rgba 格式的颜色值
 */
export function hexToRgba(hex: string, alpha: number = 1): string {
  // 移除 # 前缀
  let cleanHex = hex.replace('#', '');

  // 短格式转长格式
  if (cleanHex.length === 3) {
    cleanHex = cleanHex[0] + cleanHex[0] + cleanHex[1] + cleanHex[1] + cleanHex[2] + cleanHex[2];
  }

  const r = parseInt(cleanHex.slice(0, 2), 16);
  const g = parseInt(cleanHex.slice(2, 4), 16);
  const b = parseInt(cleanHex.slice(4, 6), 16);

  if (isNaN(r) || isNaN(g) || isNaN(b)) {
    return `rgba(0, 0, 0, ${alpha})`;
  }

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

