package org.office.starter.entity;

/**
 * 页面类型枚举
 * home-首页, official-官网, both-两者都是
 */
public enum PageType {
    /**
     * 首页
     */
    HOME("home"),
    
    /**
     * 官网
     */
    OFFICIAL("official"),
    
    /**
     * 两者都是
     */
    BOTH("both");
    
    private final String value;
    
    PageType(String value) {
        this.value = value;
    }
    
    public String getValue() {
        return value;
    }
    
    /**
     * 根据字符串值获取枚举
     */
    public static PageType fromValue(String value) {
        for (PageType type : PageType.values()) {
            if (type.value.equals(value)) {
                return type;
            }
        }
        return HOME; // 默认返回 HOME
    }
}


