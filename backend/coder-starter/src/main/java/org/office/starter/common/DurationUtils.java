package org.office.starter.common;

/**
 * 时长工具类
 * 用于处理视频时长的解析和计算
 */
public class DurationUtils {

    /**
     * 将时长字符串（HH:MM:SS 或 MM:SS）转换为秒数
     * @param duration 时长字符串，格式：HH:MM:SS 或 MM:SS
     * @return 秒数，如果格式不正确或为空，返回0
     */
    public static int parseDurationToSeconds(String duration) {
        if (duration == null || duration.trim().isEmpty()) {
            return 0;
        }

        try {
            String[] parts = duration.trim().split(":");
            if (parts.length == 2) {
                // MM:SS 格式
                int minutes = Integer.parseInt(parts[0]);
                int seconds = Integer.parseInt(parts[1]);
                return minutes * 60 + seconds;
            } else if (parts.length == 3) {
                // HH:MM:SS 格式
                int hours = Integer.parseInt(parts[0]);
                int minutes = Integer.parseInt(parts[1]);
                int seconds = Integer.parseInt(parts[2]);
                return hours * 3600 + minutes * 60 + seconds;
            } else {
                // 格式不正确，尝试直接解析为秒数
                return Integer.parseInt(duration.trim());
            }
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    /**
     * 将秒数转换为 HH:MM:SS 格式的字符串
     * @param totalSeconds 总秒数
     * @return 格式化的时长字符串，格式：HH:MM:SS
     */
    public static String formatSecondsToDuration(int totalSeconds) {
        if (totalSeconds < 0) {
            totalSeconds = 0;
        }

        int hours = totalSeconds / 3600;
        int minutes = (totalSeconds % 3600) / 60;
        int seconds = totalSeconds % 60;

        return String.format("%02d:%02d:%02d", hours, minutes, seconds);
    }

    /**
     * 计算多个时长的总和
     * @param durations 时长字符串数组
     * @return 总时长（HH:MM:SS 格式）
     */
    public static String calculateTotalDuration(String... durations) {
        int totalSeconds = 0;
        for (String duration : durations) {
            totalSeconds += parseDurationToSeconds(duration);
        }
        return formatSecondsToDuration(totalSeconds);
    }

    /**
     * 计算多个时长的总和
     * @param durations 时长字符串列表
     * @return 总时长（HH:MM:SS 格式）
     */
    public static String calculateTotalDuration(java.util.List<String> durations) {
        if (durations == null || durations.isEmpty()) {
            return "00:00:00";
        }
        int totalSeconds = 0;
        for (String duration : durations) {
            totalSeconds += parseDurationToSeconds(duration);
        }
        return formatSecondsToDuration(totalSeconds);
    }
}


















