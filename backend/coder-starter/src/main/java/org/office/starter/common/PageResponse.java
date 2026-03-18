package org.office.starter.common;

import java.util.List;

/**
 * 分页响应类
 * @param <T> 数据类型
 */
public class PageResponse<T> {
    private Long total;
    private Integer page;
    private Integer pageSize;
    private List<T> list;

    public PageResponse() {
    }

    public PageResponse(Long total, Integer page, Integer pageSize, List<T> list) {
        this.total = total;
        this.page = page;
        this.pageSize = pageSize;
        this.list = list;
    }

    public Long getTotal() {
        return total;
    }

    public void setTotal(Long total) {
        this.total = total;
    }

    public Integer getPage() {
        return page;
    }

    public void setPage(Integer page) {
        this.page = page;
    }

    public Integer getPageSize() {
        return pageSize;
    }

    public void setPageSize(Integer pageSize) {
        this.pageSize = pageSize;
    }

    public List<T> getList() {
        return list;
    }

    public void setList(List<T> list) {
        this.list = list;
    }
}

