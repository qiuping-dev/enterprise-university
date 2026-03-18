package org.office.starter.dto;

/**
 * 学时分布DTO
 */
public class HourDistributionDTO {
    private String range;  // "0-10h", "10-50h", "50-100h", "100h+"
    private Long count;    // 该区间的学生数量

    public HourDistributionDTO() {
    }

    public HourDistributionDTO(String range, Long count) {
        this.range = range;
        this.count = count;
    }

    public String getRange() {
        return range;
    }

    public void setRange(String range) {
        this.range = range;
    }

    public Long getCount() {
        return count;
    }

    public void setCount(Long count) {
        this.count = count;
    }
}
