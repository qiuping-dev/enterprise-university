/**
 * 将“小时”格式化为友好的时长显示（秒/分钟/小时），保证极小值也至少显示 1 秒
 * @param hours 小时数
 * @returns 格式化后的字符串，如 "64秒"、"2分钟15秒"、"1小时3分钟"
 */
export const formatStudyDurationFromHours = (hours: number): string => {
  if (!Number.isFinite(hours) || hours <= 0) {
    return '0秒';
  }

  // 转换为秒；只要 hours > 0，就至少展示 1 秒，避免出现“0分钟/0秒”
  const totalSeconds = Math.max(1, Math.round(hours * 3600));

  // 小于60秒，显示秒
  if (totalSeconds < 60) {
    return `${totalSeconds}秒`;
  }

  // 小于60分钟，显示分钟（必要时带秒）
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes < 60) {
    if (seconds === 0) return `${minutes}分钟`;
    return `${minutes}分钟${seconds}秒`;
  }

  // 大于等于60分钟，显示小时（必要时带分钟）
  const hoursInt = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return `${hoursInt}小时`;
  }
  return `${hoursInt}小时${remainingMinutes}分钟`;
};

