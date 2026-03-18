package org.office.starter.util;

import net.sourceforge.pinyin4j.PinyinHelper;
import net.sourceforge.pinyin4j.format.HanyuPinyinCaseType;
import net.sourceforge.pinyin4j.format.HanyuPinyinOutputFormat;
import net.sourceforge.pinyin4j.format.HanyuPinyinToneType;
import net.sourceforge.pinyin4j.format.exception.BadHanyuPinyinOutputFormatCombination;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

/**
 * 中文→英文翻译工具
 * 用于证书PDF生成时将中文企业名/大学名翻译为英文
 * 逻辑与前端 chineseToEnglish.ts 保持一致
 */
public class ChineseToEnglishUtil {

    private static final Pattern CHINESE_PATTERN = Pattern.compile("[\\u4e00-\\u9fff]");

    /** 公司名常见后缀 */
    private static final String[][] COMPANY_SUFFIXES = {
        {"股份有限公司", " Co., Ltd."},
        {"有限责任公司", " Co., Ltd."},
        {"有限公司", " Co., Ltd."},
        {"集团公司", " Group Corp."},
        {"集团", " Group"},
        {"公司", " Corp."},
    };

    /** 公司名常见关键词 */
    private static final String[][] COMPANY_KEYWORDS = {
        {"科技", "Technology"},
        {"智能", "Intelligent"},
        {"网络", "Network"},
        {"信息", "Information"},
        {"软件", "Software"},
        {"数据", "Data"},
        {"电子", "Electronic"},
        {"通信", "Communication"},
        {"教育", "Education"},
        {"文化", "Culture"},
        {"传媒", "Media"},
        {"咨询", "Consulting"},
        {"商务", "Business"},
        {"贸易", "Trading"},
        {"投资", "Investment"},
        {"金融", "Financial"},
        {"生物", "Bio"},
        {"医药", "Pharmaceutical"},
        {"环保", "Environmental"},
        {"新能源", "New Energy"},
        {"互联网", "Internet"},
        {"云计算", "Cloud Computing"},
        {"大数据", "Big Data"},
        {"人工智能", "AI"},
        {"物联网", "IoT"},
        {"区块链", "Blockchain"},
        {"机器人", "Robotics"},
        {"自动化", "Automation"},
        {"光电", "Optoelectronics"},
        {"材料", "Materials"},
        {"工程", "Engineering"},
        {"设计", "Design"},
        {"国际", "International"},
        {"实业", "Industrial"},
    };

    private static final HanyuPinyinOutputFormat FORMAT = new HanyuPinyinOutputFormat();
    static {
        FORMAT.setCaseType(HanyuPinyinCaseType.LOWERCASE);
        FORMAT.setToneType(HanyuPinyinToneType.WITHOUT_TONE);
    }

    /**
     * 中文公司/大学名 → 英文
     * "杭州光唯智能科技有限公司" → "Hangzhou Guangwei Intelligent Technology Co., Ltd."
     * 已经是英文则原样返回
     */
    public static String translateCompanyName(String name) {
        if (name == null || name.isBlank()) return "";
        if (!hasChinese(name)) return name;

        String remaining = name;
        String suffix = "";

        // 1. 提取公司后缀
        for (String[] entry : COMPANY_SUFFIXES) {
            if (remaining.endsWith(entry[0])) {
                suffix = entry[1];
                remaining = remaining.substring(0, remaining.length() - entry[0].length());
                break;
            }
        }

        // 2. 替换已知关键词
        List<String> usedKeywords = new ArrayList<>();
        for (String[] entry : COMPANY_KEYWORDS) {
            if (remaining.contains(entry[0])) {
                usedKeywords.add(entry[1]);
                remaining = remaining.replace(entry[0], "");
            }
        }

        // 3. 剩余中文部分转拼音（每个字首字母大写）
        String prefix = "";
        if (!remaining.trim().isEmpty()) {
            prefix = toPinyinCapitalized(remaining.trim());
        }

        // 4. 组合: 拼音部分 + 关键词 + 后缀
        StringBuilder sb = new StringBuilder();
        if (!prefix.isEmpty()) {
            sb.append(prefix);
        }
        for (String kw : usedKeywords) {
            if (sb.length() > 0) sb.append(" ");
            sb.append(kw);
        }
        sb.append(suffix);

        String result = sb.toString().trim();
        return result.isEmpty() ? name : result;
    }

    /**
     * 将中文字符串转为拼音，每个字的拼音首字母大写，空格分隔
     * "杭州光唯" → "Hangzhou Guangwei"
     */
    private static String toPinyinCapitalized(String chinese) {
        StringBuilder sb = new StringBuilder();
        for (char c : chinese.toCharArray()) {
            if (Character.toString(c).matches("[\\u4e00-\\u9fff]")) {
                try {
                    String[] pinyinArray = PinyinHelper.toHanyuPinyinStringArray(c, FORMAT);
                    if (pinyinArray != null && pinyinArray.length > 0) {
                        String py = pinyinArray[0];
                        if (sb.length() > 0) sb.append(" ");
                        sb.append(Character.toUpperCase(py.charAt(0)));
                        sb.append(py.substring(1));
                    }
                } catch (BadHanyuPinyinOutputFormatCombination e) {
                    // 转换失败，跳过
                }
            } else if (!Character.isWhitespace(c)) {
                // 保留非中文字符（如英文、数字）
                sb.append(c);
            }
        }
        return sb.toString();
    }

    private static boolean hasChinese(String str) {
        return CHINESE_PATTERN.matcher(str).find();
    }
}
