import { pinyin } from 'pinyin-pro';

/**
 * 中文 → 英文转换工具
 * 用于证书上将中文姓名、公司名等翻译为英文显示
 */

/** 公司名常见后缀中英对照 */
const COMPANY_SUFFIXES: [RegExp, string][] = [
  [/股份有限公司$/, ' Co., Ltd.'],
  [/有限责任公司$/, ' Co., Ltd.'],
  [/有限公司$/, ' Co., Ltd.'],
  [/集团公司$/, ' Group Corp.'],
  [/集团$/, ' Group'],
  [/公司$/, ' Corp.'],
];

/** 公司名常见关键词中英对照 */
const COMPANY_KEYWORDS: [string, string][] = [
  ['科技', 'Technology'],
  ['智能', 'Intelligent'],
  ['网络', 'Network'],
  ['信息', 'Information'],
  ['软件', 'Software'],
  ['数据', 'Data'],
  ['电子', 'Electronic'],
  ['通信', 'Communication'],
  ['教育', 'Education'],
  ['文化', 'Culture'],
  ['传媒', 'Media'],
  ['咨询', 'Consulting'],
  ['商务', 'Business'],
  ['贸易', 'Trading'],
  ['投资', 'Investment'],
  ['金融', 'Financial'],
  ['生物', 'Bio'],
  ['医药', 'Pharmaceutical'],
  ['环保', 'Environmental'],
  ['新能源', 'New Energy'],
  ['互联网', 'Internet'],
  ['云计算', 'Cloud Computing'],
  ['大数据', 'Big Data'],
  ['人工智能', 'AI'],
  ['物联网', 'IoT'],
  ['区块链', 'Blockchain'],
  ['机器人', 'Robotics'],
  ['自动化', 'Automation'],
  ['光电', 'Optoelectronics'],
  ['材料', 'Materials'],
  ['工程', 'Engineering'],
  ['设计', 'Design'],
  ['国际', 'International'],
  ['实业', 'Industrial'],
];

/** 判断是否包含中文字符 */
function hasChinese(str: string): boolean {
  return /[\u4e00-\u9fff]/.test(str);
}

/**
 * 中文人名 → 英文（拼音，姓在前大写 + 名首字母大写）
 * "张三" → "Zhang San"
 * "欧阳修" → "Ouyang Xiu"
 * 已经是英文则原样返回
 */
export function translateName(name: string): string {
  if (!name || !hasChinese(name)) return name;

  const result = pinyin(name, {
    toneType: 'none',
    type: 'array',
  });

  // 每个字的拼音首字母大写
  return result
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase())
    .join(' ');
}

/**
 * 中文公司/大学名 → 英文
 * "杭州光唯智能科技有限公司" → "Hangzhou Guangwei Intelligent Technology Co., Ltd."
 * 已经是英文则原样返回
 */
export function translateCompanyName(name: string): string {
  if (!name || !hasChinese(name)) return name;

  let remaining = name;
  let suffix = '';

  // 1. 先提取公司后缀
  for (const [pattern, eng] of COMPANY_SUFFIXES) {
    if (pattern.test(remaining)) {
      suffix = eng;
      remaining = remaining.replace(pattern, '');
      break;
    }
  }

  // 2. 替换已知关键词
  const usedKeywords: string[] = [];
  for (const [cn, en] of COMPANY_KEYWORDS) {
    if (remaining.includes(cn)) {
      usedKeywords.push(en);
      remaining = remaining.replace(cn, '');
    }
  }

  // 3. 剩余中文部分转拼音（通常是地名+品牌名，每个字拼音空格分隔）
  let prefix = '';
  if (remaining.trim()) {
    const py = pinyin(remaining.trim(), {
      toneType: 'none',
      type: 'array',
    });
    prefix = py
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase())
      .join(' ');
  }

  // 4. 组合: 拼音部分 + 关键词 + 后缀
  const parts = [prefix, ...usedKeywords].filter(Boolean);
  return parts.join(' ') + suffix;
}

/**
 * 通用翻译：自动判断是人名还是公司名
 * 简单规则：包含"公司/集团/大学/学院"等关键词视为公司名，否则视为人名
 */
export function translateToEnglish(
  text: string,
  type: 'name' | 'company' = 'name'
): string {
  if (!text || !hasChinese(text)) return text;
  return type === 'company' ? translateCompanyName(text) : translateName(text);
}
