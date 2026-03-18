package org.office.starter.util;

/**
 * 阅读时长计算工具类
 * 用于计算阅读时长（基于字数）
 */
public class ReadingTimeUtils {
    
    /**
     * 平均阅读速度（字/分钟）
     * 中文平均阅读速度：250字/分钟
     */
    private static final int WORDS_PER_MINUTE = 250;
    
    /**
     * 根据字数和阅读速度计算阅读时长（分钟）
     * 
     * @param wordCount 字数
     * @return 阅读时长（分钟），向上取整
     */
    public static int calculateReadingMinutes(int wordCount) {
        if (wordCount <= 0) {
            return 0;
        }
        // 向上取整
        return (int) Math.ceil((double) wordCount / WORDS_PER_MINUTE);
    }
    
    /**
     * 根据字数计算阅读时长（格式化为字符串，如"25分钟"）
     * 
     * @param wordCount 字数
     * @return 阅读时长字符串
     */
    public static String formatReadingTime(int wordCount) {
        int minutes = calculateReadingMinutes(wordCount);
        if (minutes == 0) {
            return "小于1分钟";
        }
        return minutes + "分钟";
    }
}
