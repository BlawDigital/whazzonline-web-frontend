import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../store/store';
import { CORE_API_URL } from './apiConfig';

export interface AdminSupportTicket {
  id: string;
  ownerUserId: string;
  orderId: string | null;
  category: string;
  subject: string;
  status: 'open' | 'resolved';
  createdAt: string;
  updatedAt: string;
}

export interface AdminSupportMessage {
  id: string;
  ticketId: string;
  senderUserId: string;
  senderRole: string;
  senderName: string;
  text: string | null;
  createdAt: string;
  attachments: Array<{ id: string; name: string }>;
}

export interface AdminSupportTicketDetail extends AdminSupportTicket {
  messages: AdminSupportMessage[];
}

export const coreSupportApi = createApi({
  reducerPath: 'coreSupportApi',
  baseQuery: fetchBaseQuery({
    baseUrl: CORE_API_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.accessToken;
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ['SupportTickets', 'SupportTicket'],
  endpoints: (builder) => ({
    getAdminSupportTickets: builder.query<
      { tickets: AdminSupportTicket[]; total: number; page: number; limit: number },
      { status?: 'open' | 'resolved'; page?: number; limit?: number }
    >({
      query: (params) => ({ url: '/admin/support/tickets', params }),
      providesTags: ['SupportTickets'],
    }),
    getAdminSupportTicket: builder.query<AdminSupportTicketDetail, string>({
      query: (ticketId) => `/admin/support/tickets/${encodeURIComponent(ticketId)}`,
      providesTags: (_result, _error, ticketId) => [
        { type: 'SupportTicket', id: ticketId },
      ],
    }),
    sendAdminSupportMessage: builder.mutation<
      AdminSupportMessage,
      { ticketId: string; text: string }
    >({
      query: ({ ticketId, text }) => ({
        url: `/admin/support/tickets/${encodeURIComponent(ticketId)}/messages`,
        method: 'POST',
        body: { text },
      }),
      invalidatesTags: (_result, _error, { ticketId }) => [
        'SupportTickets',
        { type: 'SupportTicket', id: ticketId },
      ],
    }),
    setAdminSupportStatus: builder.mutation<
      AdminSupportTicket,
      { ticketId: string; status: 'open' | 'resolved' }
    >({
      query: ({ ticketId, status }) => ({
        url: `/admin/support/tickets/${encodeURIComponent(ticketId)}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: (_result, _error, { ticketId }) => [
        'SupportTickets',
        { type: 'SupportTicket', id: ticketId },
      ],
    }),
  }),
});

export const {
  useGetAdminSupportTicketsQuery,
  useGetAdminSupportTicketQuery,
  useSendAdminSupportMessageMutation,
  useSetAdminSupportStatusMutation,
} = coreSupportApi;
