import request from './request';

export interface BookChatResponse {
  answer: string;
  conversationId?: string;
}

const AI_CHAT_TIMEOUT = 60000;

export const chatService = {
  send: async (bookId: number, content: string, conversationId?: string): Promise<BookChatResponse> => {
    const response = await request.post<BookChatResponse>(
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
