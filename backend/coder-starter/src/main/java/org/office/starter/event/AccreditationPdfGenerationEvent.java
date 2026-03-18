package org.office.starter.event;

import org.springframework.context.ApplicationEvent;

/**
 * 认证证书PDF生成事件
 * 证书记录创建后触发，用于异步生成PDF文件
 */
public class AccreditationPdfGenerationEvent extends ApplicationEvent {

    private final Long certificateId;

    /**
     * @param source        事件源
     * @param certificateId 认证证书ID
     */
    public AccreditationPdfGenerationEvent(Object source, Long certificateId) {
        super(source);
        this.certificateId = certificateId;
    }

    public Long getCertificateId() {
        return certificateId;
    }
}
