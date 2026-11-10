import { API_BASE_URL } from "../core/api/config";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { sessionFetch } from "../core/api/sessionFetch";

import type {
  ChatMessage,
  MessagingSnapshot,
} from "../features/chat/types/chat";
import type { Conversation } from "../features/chat/types/chat";

export const messagingApi = createApi({
  reducerPath: "messagingApi",
  baseQuery: fetchBaseQuery({
    fetchFn: sessionFetch,
    baseUrl: API_BASE_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as { auth: { accessToken: string | null } })
        .auth.accessToken;
      if (token) headers.set("authorization", `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ["Conversations", "Messages"],
  endpoints: (builder) => ({
    favoriteConversation: builder.mutation<
      { favorite: boolean },
      { id: string; favorite: boolean }
    >({
      query: ({ id, ...body }) => ({
        url: `/buyer/conversations/${encodeURIComponent(id)}/favorite`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Conversations"],
    }),
    getActivity: builder.query<
      { unreadChats: number; pendingOrders: number },
      void
    >({
      query: () => "/buyer/conversations/activity",
      providesTags: ["Conversations"],
    }),
    getConversations: builder.query<MessagingSnapshot, void>({
      query: () => "/buyer/conversations",
      providesTags: ["Conversations"],
    }),
    startConversation: builder.mutation<
      Conversation,
      { vendorId: string; productId?: string; quantity?: number }
    >({
      query: (body) => ({ url: "/buyer/conversations", method: "POST", body }),
      invalidatesTags: ["Conversations"],
    }),
    getMessages: builder.query<ChatMessage[], string>({
      query: (id) => `/buyer/conversations/${encodeURIComponent(id)}/messages`,
      providesTags: (_result, _error, id) => [{ type: "Messages", id }],
    }),
    sendMessage: builder.mutation<
      ChatMessage,
      {
        conversationId: string;
        kind: "text" | "image";
        clientMessageId?: string;
        text?: string;
        imageUri?: string;
      }
    >({
      query: ({ conversationId, ...body }) => ({
        url: `/buyer/conversations/${encodeURIComponent(conversationId)}/messages`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, input) => [
        "Conversations",
        { type: "Messages", id: input.conversationId },
      ],
    }),
    uploadChatImage: builder.mutation<
      { url: string },
      { conversationId: string; file: File }
    >({
      query: ({ conversationId, file }) => {
        const body = new FormData();
        body.append("file", file);
        return {
          url: `/buyer/conversations/${encodeURIComponent(conversationId)}/uploads`,
          method: "POST",
          body,
        };
      },
    }),
    markConversationRead: builder.mutation<void, string>({
      query: (id) => ({
        url: `/buyer/conversations/${encodeURIComponent(id)}/read`,
        method: "POST",
      }),
      invalidatesTags: ["Conversations"],
    }),
  }),
});

export const {
  useFavoriteConversationMutation,
  useGetActivityQuery,
  useGetConversationsQuery,
  useStartConversationMutation,
  useGetMessagesQuery,
  useSendMessageMutation,
  useUploadChatImageMutation,
  useMarkConversationReadMutation,
} = messagingApi;
