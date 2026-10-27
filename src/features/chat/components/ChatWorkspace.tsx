import { SendInvoiceDialog } from "../../invoices/SendInvoiceDialog";
import { Link } from "react-router-dom";
import { useGetCurrentUserQuery } from "../../../api/auth.api";
import { ChatsOrdersTabs } from "./ChatsOrdersTabs";
import { isSeller } from "../../seller/api/sellerApi";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCheck,
  Ellipsis,
  ImagePlus,
  MessageCircleMore,
  Pin,
  Search,
  SendHorizontal,
  X,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import {
  useGetConversationsQuery,
  useFavoriteConversationMutation,
  useGetMessagesQuery,
  useMarkConversationReadMutation,
  useSendMessageMutation,
  useUploadChatImageMutation,
} from "../../../api/messaging.api";
import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
import { CommerceLayout } from "../../checkout/components/CommerceLayout";
import type { ConversationFilter } from "../types/chat";
import { MessageBubble } from "./MessageBubble";
import { MediaImage } from "../../../shared/media/MediaImage";

const filters: Array<{ id: ConversationFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "unread", label: "Unread" },
  { id: "favorites", label: "Favorites" },
];

export function ChatWorkspace({
  initialConversationId,
}: {
  initialConversationId?: string;
}) {
  const { data: account } = useGetCurrentUserQuery();
  const user = account?.user ?? account;
  const business =
    user?.registrationType === "BUSINESS" || user?.role === "BUSINESS";
  const [productFilter, setProductFilter] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ConversationFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(
    initialConversationId ?? null,
  );
  const [invoiceDialog, setInvoiceDialog] = useState(false);
  const [messageSearch, setMessageSearch] = useState("");
  const [searchingChat, setSearchingChat] = useState(false);
  const [conversationMenu, setConversationMenu] = useState(false);
  const [favorite, favoriteState] = useFavoriteConversationMutation();
  const [draft, setDraft] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const [composerError, setComposerError] = useState<string | null>(null);
  const { data, error, isLoading, refetch } = useGetConversationsQuery(
    undefined,
    { pollingInterval: 15_000 },
  );
  const conversations = useMemo(
    () =>
      (data?.conversations ?? [])
        .filter((conversation) => {
          if (productFilter && conversation.productId !== productFilter)
            return false;
          if (filter === "unread" && !conversation.unreadCount) return false;
          if (filter === "favorites" && !conversation.favorite) return false;
          return `${conversation.name} ${conversation.preview} ${conversation.subject ?? ""}`
            .toLowerCase()
            .includes(query.toLowerCase());
        })
        .sort((a, b) => Number(b.favorite) - Number(a.favorite)),
    [data, filter, query, productFilter],
  );
  const activeConversationId = selectedId ?? undefined;
  const selectedConversation = data?.conversations.find(
    (conversation) => conversation.id === activeConversationId,
  );
  const {
    data: messages = [],
    error: messagesError,
    isLoading: messagesLoading,
    refetch: refetchMessages,
  } = useGetMessagesQuery(activeConversationId ?? "", {
    skip: !activeConversationId,
    pollingInterval: 8_000,
  });
  const [markRead] = useMarkConversationReadMutation();
  const [sendMessage, { isLoading: isSending }] = useSendMessageMutation();
  const [uploadImage, { isLoading: isUploading }] =
    useUploadChatImageMutation();

  useEffect(() => {
    if (activeConversationId && selectedConversation?.unreadCount)
      void markRead(activeConversationId);
  }, [activeConversationId, selectedConversation?.unreadCount, markRead]);
  const visibleMessages = messages.filter((message) =>
    `${message.text ?? ""} ${message.productContext?.name ?? ""}`
      .toLowerCase()
      .includes(messageSearch.toLowerCase()),
  );
  async function toggleFavorite() {
    if (!selectedConversation || favoriteState.isLoading) return;
    try {
      await favorite({
        id: selectedConversation.id,
        favorite: !selectedConversation.favorite,
      }).unwrap();
      setComposerError(null);
    } catch (cause) {
      setComposerError(
        getApiErrorMessage(
          cause,
          "Unable to save this conversation. Please retry.",
        ),
      );
    }
  }

  const chooseAttachment = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type))
      return setComposerError("Choose a JPEG, PNG, or WebP image.");
    if (file.size > 8 * 1024 * 1024)
      return setComposerError("Choose an image smaller than 8 MB.");
    setAttachment(file);
    setComposerError(null);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!activeConversationId || (!text && !attachment)) return;
    setComposerError(null);
    try {
      let imageUri: string | undefined;
      if (attachment)
        imageUri = (
          await uploadImage({
            conversationId: activeConversationId,
            file: attachment,
          }).unwrap()
        ).url;
      await sendMessage({
        conversationId: activeConversationId,
        kind: attachment ? "image" : "text",
        text: text || undefined,
        imageUri,
      }).unwrap();
      setDraft("");
      setAttachment(null);
    } catch (requestError) {
      setComposerError(
        getApiErrorMessage(
          requestError,
          "We could not send that message. Check your connection and try again.",
        ),
      );
    }
  };

  return (
    <CommerceLayout>
      <main className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-7 lg:px-10 lg:py-10">
        <ChatsOrdersTabs active="chats" />
        <label className="relative mt-6 block w-full lg:max-w-[460px]">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#4A5565]"
            size={15}
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search chats..."
            className="h-11 w-full rounded-full border border-[#EAEAEA] bg-[#FAFAFA] pl-11 pr-4 text-[15px] font-[400] outline-none focus:border-[#20ad65] focus:ring-2 focus:ring-green-100"
          />
        </label>

        <div className="mt-4 flex flex-wrap items-center gap-4">
          {business && (
            <label>
              Organize by product{" "}
              <select
                className="rounded border border-gray-200 p-2"
                value={productFilter}
                onChange={(event) => setProductFilter(event.target.value)}
              >
                <option value="">All conversations</option>
                {Array.from(
                  new Map(
                    (data?.conversations || [])
                      .filter((item) => item.productId)
                      .map((item) => [
                        item.productId,
                        item.productName || item.subject || "Product",
                      ]),
                  ),
                ).map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        <section className="mt-5 overflow-hidden rounded-xl border border-[#e5e5e5] bg-white lg:grid lg:h-[680px] lg:grid-cols-[400px_minmax(0,1fr)]">
          <aside
            className={`${activeConversationId ? "hidden lg:flex" : "flex"} min-h-[640px] flex-col border-r border-[#e8e8e8] lg:min-h-0`}
          >
            <div className="grid grid-cols-3 border-b border-[#ededed] px-3 pt-3">
              {filters.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`relative h-12 text-[16px] ${filter === item.id ? "text-[#27AE60] font-[700]" : "text-[#545454] font-[500] hover:text-[#20ad65]"}`}
                >
                  {item.label}
                  {item.id !== "all"
                    ? ` (${(data?.conversations ?? []).filter((conversation) => (item.id === "unread" ? conversation.unreadCount > 0 : conversation.favorite)).length})`
                    : null}
                  {filter === item.id ? (
                    <span className="absolute inset-x-2 bottom-0 h-0.5 bg-[#20ad65]" />
                  ) : null}
                </button>
              ))}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              {isLoading ? (
                <LoadingSkeleton
                  variant="list"
                  count={5}
                  label="Loading conversations"
                  className="p-3"
                />
              ) : null}
              {error ? (
                <div className="p-5 text-center">
                  <p className="text-xs text-red-600">
                    {getApiErrorMessage(
                      error,
                      "We could not load your conversations right now.",
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => void refetch()}
                    className="mt-3 text-xs font-semibold text-[#20ad65]"
                  >
                    Try again
                  </button>
                </div>
              ) : null}
              {!isLoading && !error && !conversations.length ? (
                <div className="px-5 py-16 text-center">
                  <MessageCircleMore
                    className="mx-auto text-[#20ad65]"
                    size={32}
                  />
                  <p className="mt-3 text-sm font-semibold">No chats found</p>
                  <p className="mt-1 text-xs leading-5 text-[#777]">
                    Start a conversation from a seller’s store.
                  </p>
                </div>
              ) : null}
              {conversations.map((conversation) => (
                <button
                  key={conversation.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(conversation.id);
                    setMessageSearch("");
                    setSearchingChat(false);
                    setConversationMenu(false);
                  }}
                  className={`flex mt-2 min-h-18 w-full items-center border-b border-[#f0f0f0] px-4 py-3 text-left transition ${activeConversationId === conversation.id ? "bg-[#e8f8ef]" : "hover:bg-[#fafafa]"}`}
                >
                  <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-[#edf7f1] text-xs font-semibold text-[#20ad65]">
                    {conversation.avatarUri ? (
                      <MediaImage
                        src={conversation.avatarUri}
                        kind="avatar"
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      conversation.name.slice(0, 2).toUpperCase()
                    )}
                  </div>
                  <div className="ml-3 min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <p
                        className={`truncate text-[16px] ${conversation.unreadCount ? "font-semibold" : "font-medium"}`}
                      >
                        {conversation.name}
                      </p>
                      {!!conversation.unreadCount && (
                        <span className="ml-1 rounded bg-green-50 px-1.5 text-[10px] font-semibold text-green-700">
                          New
                        </span>
                      )}
                      {conversation.verified ? (
                        <BadgeCheck
                          className="fill-blue-500 text-white"
                          size={16}
                        />
                      ) : null}
                    </div>
                    <div className="mt-1 flex items-center gap-1">
                      {conversation.previewRead ? (
                        <CheckCheck size={12} className="text-[#899]" />
                      ) : null}
                      <p
                        className={`truncate text-[14px] font-[400] ${conversation.typing ? "text-[#20ad65]" : "text-[#666666]"}`}
                      >
                        {conversation.typing
                          ? "typing..."
                          : conversation.preview}
                      </p>
                    </div>
                  </div>
                  <div className="ml-2 flex min-h-10 flex-col items-end justify-between">
                    {conversation.favorite && (
                      <Pin
                        size={12}
                        aria-label="Pinned conversation"
                        className="fill-green-600 text-green-600"
                      />
                    )}
                    <span className="text-[14px] font-[400] text-[#666666]">
                      {conversation.timestampLabel}
                    </span>
                    {conversation.unreadCount ? (
                      <span className="grid h-4 min-w-4 place-items-center rounded-full bg-[#20ad65] px-1 text-[8px] text-white">
                        {conversation.unreadCount}
                      </span>
                    ) : null}
                  </div>
                </button>
              ))}
            </div>
          </aside>

          <div
            className={`${activeConversationId ? "flex" : "hidden lg:flex"} min-h-[540px] flex-col lg:min-h-0`}
          >
            {selectedConversation ? (
              <>
                <header className="flex h-16 shrink-0 items-center border-b border-[#ededed] px-4 sm:px-5">
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    className="mr-2 grid h-9 w-9 place-items-center rounded-full hover:bg-[#f5f5f5] lg:hidden"
                    aria-label="Back to chat list"
                  >
                    <ArrowLeft size={18} />
                  </button>
                  <div className="grid h-12 w-12 place-items-center overflow-hidden rounded-full bg-[#edf7f1] text-xs font-semibold text-[#20ad65]">
                    {selectedConversation.avatarUri ? (
                      <MediaImage
                        src={selectedConversation.avatarUri}
                        kind="avatar"
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      selectedConversation.name.slice(0, 2).toUpperCase()
                    )}
                  </div>
                  <div className="ml-3 min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <h2 className="truncate text-[16px] font-[500] text-[#121212]">
                        {selectedConversation.name}
                      </h2>
                      {selectedConversation.verified ? (
                        <BadgeCheck
                          className="fill-blue-500 text-white"
                          size={14}
                        />
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-[14px] font-[400] text-[#666666]">
                      {isSeller(user) ? "Customer" : "Vendor"}
                    </p>
                  </div>
                  <div className="ml-auto flex shrink-0 flex-wrap justify-end gap-1 sm:gap-2">
                    {selectedConversation.vendorId === user?.id && (
                      <button
                        onClick={() => setInvoiceDialog(true)}
                        className="rounded-full bg-[#21b163] px-3 py-2 text-xs font-semibold text-white"
                      >
                        Send invoice
                      </button>
                    )}
                    {selectedConversation.orderId && (
                      <Link
                        className="rounded-full bg-green-50 px-3 py-2 text-xs text-green-700"
                        to={
                          isSeller(user)
                            ? `/seller/orders/${selectedConversation.orderId}`
                            : `/orders/${selectedConversation.orderId}`
                        }
                      >
                        View Order
                      </Link>
                    )}
                    <button
                      type="button"
                      aria-label="Search conversation"
                      aria-pressed={searchingChat}
                      onClick={() => {
                        setSearchingChat(!searchingChat);
                        setMessageSearch("");
                        setConversationMenu(false);
                      }}
                      className="grid h-8 w-8 place-items-center rounded-full bg-[#f7f7f7]"
                    >
                      <Search color="#121212" size={14} />
                    </button>
                    <button
                      type="button"
                      aria-label={
                        selectedConversation.favorite
                          ? "Unpin conversation"
                          : "Pin conversation"
                      }
                      aria-pressed={selectedConversation.favorite}
                      disabled={favoriteState.isLoading}
                      onClick={() => void toggleFavorite()}
                      className="grid text-[#121212] h-8 w-8 place-items-center rounded-full bg-[#f7f7f7]"
                    >
                      <Pin
                        size={14}
                        className={
                          selectedConversation.favorite
                            ? "fill-green-600 text-green-600"
                            : ""
                        }
                      />
                    </button>
                    <button
                      type="button"
                      aria-label="More conversation options"
                      aria-expanded={conversationMenu}
                      onClick={() => setConversationMenu(!conversationMenu)}
                      className="grid text-[#121212] h-8 w-8 place-items-center rounded-full bg-[#f7f7f7]"
                    >
                      <Ellipsis size={16} />
                    </button>
                  </div>
                </header>
                {conversationMenu && (
                  <div
                    role="menu"
                    aria-label="Conversation options"
                    className="flex flex-wrap gap-2 border-b border-gray-100 bg-gray-50 p-3 text-xs"
                  >
                    <button
                      role="menuitem"
                      className="rounded-lg bg-white px-3 py-2"
                      onClick={() => {
                        setSearchingChat(true);
                        setConversationMenu(false);
                      }}
                    >
                      Search messages
                    </button>
                    <button
                      role="menuitem"
                      disabled={favoriteState.isLoading}
                      className="rounded-lg bg-white px-3 py-2"
                      onClick={() => {
                        void toggleFavorite();
                        setConversationMenu(false);
                      }}
                    >
                      {selectedConversation.favorite
                        ? "Remove from favorites"
                        : "Add to favorites"}
                    </button>
                    {selectedConversation.vendorId !== user?.id && (
                      <Link
                        role="menuitem"
                        className="rounded-lg bg-white px-3 py-2"
                        to={`/vendors/${encodeURIComponent(selectedConversation.vendorId)}`}
                      >
                        View merchant
                      </Link>
                    )}
                    <button
                      role="menuitem"
                      className="ml-auto p-2"
                      onClick={() => setConversationMenu(false)}
                      aria-label="Close conversation options"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
                {searchingChat && (
                  <div className="flex items-center gap-2 border-b border-gray-100 p-3">
                    <input
                      autoFocus
                      aria-label="Search messages in this conversation"
                      placeholder="Search messages in this conversation"
                      className="min-w-0 flex-1 rounded-lg bg-gray-50 px-3 py-2 text-sm"
                      value={messageSearch}
                      onChange={(event) => setMessageSearch(event.target.value)}
                    />
                    <span className="text-xs text-gray-500">
                      {visibleMessages.length} found
                    </span>
                    <button
                      aria-label="Close message search"
                      onClick={() => {
                        setSearchingChat(false);
                        setMessageSearch("");
                      }}
                    >
                      <X size={18} />
                    </button>
                  </div>
                )}
                <div className="min-h-0 flex-1 overflow-y-auto bg-white px-4 py-5 sm:px-6">
                  {messagesLoading ? (
                    <LoadingSkeleton
                      variant="list"
                      count={4}
                      label="Loading messages"
                      className="py-6"
                    />
                  ) : null}
                  {visibleMessages.map((message) => (
                    <MessageBubble key={message.id} message={message} />
                  ))}
                  {!messagesLoading &&
                    messageSearch &&
                    !visibleMessages.length && (
                      <p className="py-10 text-center text-sm text-gray-500">
                        No messages match your search.
                      </p>
                    )}
                  {!messagesLoading && !messages.length && !messagesError ? (
                    <p className="py-16 text-center text-xs text-[#777]">
                      Send a message to start this conversation.
                    </p>
                  ) : null}
                  {messagesError ? (
                    <div className="py-8 text-center">
                      <p className="text-xs text-red-600">
                        {getApiErrorMessage(
                          messagesError,
                          "We could not load these messages.",
                        )}
                      </p>
                      <button
                        type="button"
                        onClick={() => void refetchMessages()}
                        className="mt-2 text-xs font-semibold text-[#20ad65]"
                      >
                        Reload messages
                      </button>
                    </div>
                  ) : null}
                </div>
                {attachment ? (
                  <div className="flex items-center border-t border-[#ededed] px-4 py-2">
                    <span className="truncate text-[10px] text-[#666]">
                      {attachment.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setAttachment(null)}
                      className="ml-auto p-1"
                      aria-label="Remove attachment"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : null}
                {composerError ? (
                  <p className="border-t border-red-100 bg-red-50 px-4 py-2 text-[10px] text-red-600">
                    {composerError}
                  </p>
                ) : null}
                <form
                  className="flex shrink-0 items-center gap-2 border-t border-[#ededed] p-3"
                  onSubmit={(event) => void submit(event)}
                >
                  <label className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full bg-[#626262] text-white">
                    <ImagePlus size={14} />
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={chooseAttachment}
                      className="sr-only"
                    />
                  </label>
                  <div className="flex h-9 flex-1 items-center rounded-full bg-[#F4F4F4] px-4">
                    <input
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      maxLength={4000}
                      placeholder="Message..."
                      className="min-w-0 flex-1 bg-transparent text-[11px] outline-none"
                    />
                    <button
                      type="submit"
                      disabled={
                        isSending ||
                        isUploading ||
                        (!draft.trim() && !attachment)
                      }
                      className="grid h-8 w-8 place-items-center text-[#20ad65] disabled:text-[#aaa]"
                      aria-label="Send message"
                    >
                      {isSending || isUploading ? (
                        <LoadingSkeleton
                          variant="inline"
                          label="Sending message"
                        />
                      ) : (
                        <SendHorizontal size={16} />
                      )}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="grid flex-1 place-items-center text-center">
                <div>
                  <MessageCircleMore
                    className="mx-auto text-[#20ad65]"
                    size={38}
                  />
                  <p className="mt-3 text-sm font-semibold">
                    Select a conversation
                  </p>
                  <p className="mt-1 text-xs text-[#777]">
                    Choose a chat to view its messages.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
      {invoiceDialog && activeConversationId && (
        <SendInvoiceDialog
          conversationId={activeConversationId}
          onClose={() => setInvoiceDialog(false)}
        />
      )}
    </CommerceLayout>
  );
}
