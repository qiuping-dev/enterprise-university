package org.office.starter.dto;

/**
 * 成绩分布DTO
 */
public class GradeDistributionDTO {
    private String range;  // "0-60", "60-80", "80-90", "90-100"
    private Long count;   // 该区间的学生数量

    public GradeDistributionDTO() {
    }

    public GradeDistributionDTO(String range, Long count) {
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
