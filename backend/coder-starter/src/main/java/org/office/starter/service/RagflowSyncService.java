package org.office.starter.service;

import java.util.List;

/**
 * RAGFlow 同步服务
 */
public interface RagflowSyncService {

    /**
     * 上传文档到固定数据集并触发解析。
     * 任一步骤失败都会抛出异常。
     *
     * @param fileBytes 文件字节
     * @param filename  文件名
     * @return 上传得到的 document id 列表
     */
    List<String> syncDocumentAndParse(byte[] fileBytes, String filename);

    /**
     * 基于指定 document_id 执行问答。
     *
     * @param message        用户消息
     * @param conversationId 会话ID，可为空
     * @param documentIds    文档ID列表（至少1个）
     * @return 聊天结果
     */
    RagflowChatResult chatWithDocuments(String message, String conversationId, List<String> documentIds);

    class RagflowChatResult {
        private final String answer;
        private final String conversationId;

        public RagflowChatResult(String answer, String conversationId) {
            this.answer = answer;
            this.conversationId = conversationId;
        }

        public String getAnswer() {
            return answer;
        }

        public String getConversationId() {
            return conversationId;
        }
    }
}
