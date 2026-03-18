package org.office.starter.common;

import org.office.starter.entity.EnterpriseApplication;

import java.util.List;

/**
 * 企业申请分页响应类，包含统计信息
 */
public class EnterpriseApplicationPageResponse extends PageResponse<EnterpriseApplication> {
    private Long pendingCount;    // 待审核数量
    private Long approvedCount;   // 已审核（通过）数量
    private Long rejectedCount;   // 不通过（驳回）数量

    public EnterpriseApplicationPageResponse() {
    }

    public EnterpriseApplicationPageResponse(Long total, Integer page, Integer pageSize, List<EnterpriseApplication> list,
                                             Long pendingCount, Long approvedCount, Long rejectedCount) {
        super(total, page, pageSize, list);
        this.pendingCount = pendingCount;
        this.approvedCount = approvedCount;
        this.rejectedCount = rejectedCount;
    }

    public Long getPendingCount() {
        return pendingCount;
    }

    public void setPendingCount(Long pendingCount) {
        this.pendingCount = pendingCount;
    }

    public Long getApprovedCount() {
        return approvedCount;
    }

    public void setApprovedCount(Long approvedCount) {
        this.approvedCount = approvedCount;
    }

    public Long getRejectedCount() {
        return rejectedCount;
    }

    public void setRejectedCount(Long rejectedCount) {
        this.rejectedCount = rejectedCount;
    }
}

