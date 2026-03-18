import request from './request';

export interface AiLibraryChatResponse {
  answer: string;
  conversationId?: string;
}

const AI_CHAT_TIMEOUT = 60000;

export const aiLibraryChatService = {
  send: async (
    bookId: number,
    content: string,
    conversationId?: string
  ): Promise<AiLibraryChatResponse> => {
    const response = await request.post<AiLibraryChatResponse>(
      `/ai-library/books/${bookId}/ai-chat`,
      {
        message: content,
        conversationId,
      },
      {
        timeout: AI_CHAT_TIMEOUT,
      }
    );
    return response.data;
  },
};

