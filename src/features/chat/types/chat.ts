export type ConversationFilter = "all" | "unread" | "favorites";

export interface Conversation {
  updatedAt?: string;
  orderId?: string;
  productId?: string;
  productName?: string;
  avatarUri?: string;
  buyerId: string;
  favorite: boolean;
  id: string;
  status: "open" | "pending" | "completed";
  subject?: string;
  name: string;
  preview: string;
  previewRead?: boolean;
  timestampLabel: string;
  typing?: boolean;
  unreadCount: number;
  vendorId: string;
  verified: boolean;
}

export interface ChatMessage {
  orderId?: string;
  invoiceId?: string;
  clientMessageId?: string;
  conversationId: string;
  direction: "incoming" | "outgoing";
  id: string;
  imageUri?: string;
  kind: "image" | "text" | "voice";
  sentAt: string;
  text?: string;
  timestampLabel: string;
  productContext?: {
    name: string;
    imageUri?: string;
    unitPrice: number;
    quantity: number;
    selectedVariants?: Record<string, string>;
  };
}

export interface MessagingSnapshot {
  conversations: Conversation[];
  messagesByConversation: Record<string, ChatMessage[]>;
}
