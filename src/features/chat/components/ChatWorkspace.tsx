import { chatTime } from "../chatTime";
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
  Paperclip,
  SlidersHorizontal,
  MessageCircleMore,
  Pin,
  Search,
  SendHorizontal,
  X,
} from "lucide-react";
import {
  Fragment,
  useEffect,
  useRef,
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
import { formatNaira } from "../../checkout/utils/currency";
import { messageDay } from "../messageDay";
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
  const business = isSeller(user);
  const [showFilters, setShowFilters] = useState(false);
  const messageList = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);
  const sendLock = useRef(false);
  const sendAttempt = useRef<{
    signature: string;
    id: string;
    imageUri?: string;
  } | null>(null);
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
    currentData: messages = [],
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
    if (file.size > 5 * 1024 * 1024)
      return setComposerError("Choose an image up to 5 MB.");
    setAttachment(file);
    setComposerError(null);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!activeConversationId || (!text && !attachment) || sendLock.current)
      return;
    sendLock.current = true;
    const signature = JSON.stringify([
      activeConversationId,
      text,
      attachment && [attachment.name, attachment.size, attachment.lastModified],
    ]);
    if (sendAttempt.current?.signature !== signature)
      sendAttempt.current = { signature, id: crypto.randomUUID() };
    setComposerError(null);
    try {
      let imageUri = sendAttempt.current.imageUri;
      if (attachment && !imageUri)
        imageUri = (
          await uploadImage({
            conversationId: activeConversationId,
            file: attachment,
          }).unwrap()
        ).url;
      sendAttempt.current.imageUri = imageUri;
      await sendMessage({
        clientMessageId: sendAttempt.current.id,
        conversationId: activeConversationId,
        kind: attachment ? "image" : "text",
        text: text || undefined,
        imageUri,
      }).unwrap();
      setDraft("");
      setAttachment(null);
      sendAttempt.current = null;
      atBottom.current = true;
    } catch (requestError) {
      setComposerError(
        getApiErrorMessage(
          requestError,
          "We could not send that message. Check your connection and try again.",
        ),
      );
    } finally {
      sendLock.current = false;
    }
  };

  useEffect(() => {
    const node = messageList.current;
    if (node && atBottom.current) node.scrollTop = node.scrollHeight;
  }, [messages, activeConversationId]);
  const threadProduct = messages.find(
    (message) => message.productContext,
  )?.productContext;
  const profilePath =
    selectedConversation && selectedConversation.vendorId !== user?.id
      ? `/vendors/${encodeURIComponent(selectedConversation.vendorId)}`
      : undefined;
  return (
    <CommerceLayout>
      <main className="mx-auto w-full max-w-[1800px] py-7 lg:py-8">
        <div className="px-[5.8%]">
          <ChatsOrdersTabs active="chats" />
        </div>
        <section className="chat-workspace grid min-w-0 lg:h-[800px] lg:grid-cols-[minmax(290px,30%)_minmax(0,1fr)]">
          <aside
            className={`${activeConversationId ? "hidden lg:flex" : "flex"} min-w-0 flex-col lg:border-r lg:border-[#e8e8e8]`}
          >
            <div className="flex items-center gap-3 px-5 pb-5">
              <label className="relative min-w-0 flex-1">
                <Search
                  size={16}
                  className="absolute left-4 top-3.5 text-gray-400"
                />
                <input
                  aria-label="Search chats"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search product"
                  className="h-11 w-full rounded-full border border-gray-200 bg-[#fafafa] pl-11 pr-4 text-sm outline-green-500"
                />
              </label>
              <button
                aria-label="Filter chats"
                aria-expanded={showFilters}
                onClick={() => setShowFilters(!showFilters)}
                className="flex h-11 items-center gap-2 rounded-lg bg-[#f5f5f5] px-3 text-xs text-[#667080]"
              >
                <SlidersHorizontal size={17} /> Filters
              </button>
            </div>
            {showFilters && (
              <div className="mx-5 mb-4 rounded-xl border border-gray-100 p-3">
                <div className="flex flex-wrap gap-2">
                  {filters.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setFilter(item.id)}
                      aria-pressed={filter === item.id}
                      className={`rounded-full px-3 py-2 text-xs ${filter === item.id ? "bg-green-50 text-green-700" : "bg-gray-50 text-gray-600"}`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                {business && (
                  <label className="mt-3 block text-xs text-gray-500">
                    Product
                    <select
                      aria-label="Filter conversations by product"
                      value={productFilter}
                      onChange={(event) => setProductFilter(event.target.value)}
                      className="mt-2 w-full rounded-lg border border-gray-200 p-2"
                    >
                      <option value="">All products</option>
                      {Array.from(
                        new Map(
                          (data?.conversations ?? [])
                            .filter((c) => c.productId)
                            .map((c) => [
                              c.productId,
                              c.productName || c.subject || "Product",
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
            )}
            <div
              className="min-h-0 flex-1 overflow-y-auto"
              aria-label="Conversations"
            >
              {isLoading && (
                <LoadingSkeleton
                  variant="list"
                  count={5}
                  label="Loading conversations"
                  className="p-5"
                />
              )}
              {error && (
                <div role="alert" className="p-5 text-sm text-red-600">
                  {getApiErrorMessage(
                    error,
                    "We could not load your conversations.",
                  )}
                  <button
                    onClick={() => void refetch()}
                    className="mt-3 block text-green-700"
                  >
                    Try again
                  </button>
                </div>
              )}
              {!isLoading && !error && !conversations.length && (
                <div className="p-10 text-center text-sm text-gray-500">
                  <MessageCircleMore
                    size={30}
                    className="mx-auto mb-3 text-green-600"
                  />
                  No chats found
                  <p className="mt-2 text-xs">
                    Start a conversation from a merchant’s store.
                  </p>
                </div>
              )}
              {conversations.map((conversation) => (
                <button
                  key={conversation.id}
                  onClick={() => {
                    atBottom.current = true;
                    setSelectedId(conversation.id);
                    setMessageSearch("");
                    setSearchingChat(false);
                    setConversationMenu(false);
                    setDraft("");
                    setAttachment(null);
                    setComposerError(null);
                  }}
                  className={`flex min-h-[94px] w-full items-center gap-3 border-b border-gray-100 border-l-[3px] px-5 py-4 text-left lg:px-[8%] ${selectedId === conversation.id ? "border-l-[#21b163] bg-[#eaf8f1]" : "border-l-transparent hover:bg-gray-50"}`}
                >
                  <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-gray-100 text-sm font-medium text-gray-600">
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
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <span
                        className={`truncate text-sm ${conversation.unreadCount ? "font-semibold" : "font-medium"}`}
                      >
                        {conversation.name}
                      </span>
                      {conversation.verified && (
                        <BadgeCheck
                          size={18}
                          className="shrink-0 fill-[#008eff] text-white"
                        />
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#777]">
                      {conversation.previewRead && (
                        <CheckCheck size={14} className="mr-1 inline" />
                      )}
                      {conversation.typing ? "typing…" : conversation.preview}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-3">
                    <time className="text-[10px] text-gray-500">
                      {chatTime(
                        conversation.updatedAt,
                        conversation.timestampLabel,
                      )}
                    </time>
                    {conversation.unreadCount > 0 ? (
                      <span
                        aria-label={`${conversation.unreadCount} unread messages`}
                        className="grid min-h-5 min-w-5 place-items-center rounded-full bg-[#21b163] px-1 text-[10px] text-white"
                      >
                        {conversation.unreadCount}
                      </span>
                    ) : conversation.favorite ? (
                      <Pin
                        size={12}
                        aria-label="Pinned conversation"
                        className="text-green-600"
                      />
                    ) : null}
                  </div>
                </button>
              ))}
            </div>
          </aside>
          <div
            className={`${activeConversationId ? "flex" : "hidden lg:flex"} min-h-[600px] min-w-0 flex-col lg:min-h-0`}
          >
            {selectedConversation ? (
              <>
                <div className="flex min-h-[70px] shrink-0 items-center gap-3 border-b border-gray-200 px-4 lg:px-[10%]">
                  <button
                    onClick={() => setSelectedId(null)}
                    aria-label="Back to chat list"
                    className="grid h-9 w-8 shrink-0 place-items-center lg:hidden"
                  >
                    <ArrowLeft size={20} />
                  </button>
                  <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-gray-100 text-xs">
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
                  <div className="min-w-0 flex-1">
                    <h1 className="truncate text-sm font-medium">
                      {selectedConversation.name}
                    </h1>
                    {profilePath ? (
                      <Link
                        to={profilePath}
                        className="mt-1 text-xs text-gray-500"
                      >
                        View Vendor
                      </Link>
                    ) : (
                      <span className="mt-1 block text-xs text-gray-500">
                        Buyer
                      </span>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      aria-label="Search conversation"
                      aria-pressed={searchingChat}
                      onClick={() => {
                        setSearchingChat(!searchingChat);
                        setMessageSearch("");
                        setConversationMenu(false);
                      }}
                      className="grid h-9 w-9 place-items-center rounded-full bg-[#f5f5f5]"
                    >
                      <Search size={18} />
                    </button>
                    <button
                      aria-label={
                        selectedConversation.favorite
                          ? "Unpin conversation"
                          : "Pin conversation"
                      }
                      aria-pressed={selectedConversation.favorite}
                      disabled={favoriteState.isLoading}
                      onClick={() => void toggleFavorite()}
                      className="grid h-9 w-9 place-items-center rounded-full bg-[#f5f5f5]"
                    >
                      <Pin
                        size={18}
                        className={
                          selectedConversation.favorite
                            ? "fill-green-600 text-green-600"
                            : ""
                        }
                      />
                    </button>
                    <button
                      aria-label="More conversation options"
                      aria-expanded={conversationMenu}
                      onClick={() => setConversationMenu(!conversationMenu)}
                      className="grid h-9 w-9 place-items-center rounded-full bg-[#f5f5f5]"
                    >
                      <Ellipsis size={20} />
                    </button>
                  </div>
                </div>
                {conversationMenu && (
                  <div
                    role="menu"
                    aria-label="Conversation options"
                    className="flex flex-wrap gap-2 border-b border-gray-100 bg-[#fafafa] p-3 text-xs"
                  >
                    <button
                      role="menuitem"
                      onClick={() => {
                        setSearchingChat(true);
                        setConversationMenu(false);
                      }}
                      className="rounded-lg bg-white px-3 py-2"
                    >
                      Search messages
                    </button>
                    <button
                      role="menuitem"
                      disabled={favoriteState.isLoading}
                      onClick={() => {
                        void toggleFavorite();
                        setConversationMenu(false);
                      }}
                      className="rounded-lg bg-white px-3 py-2"
                    >
                      {selectedConversation.favorite
                        ? "Remove from favorites"
                        : "Add to favorites"}
                    </button>
                    {profilePath && (
                      <Link
                        role="menuitem"
                        to={profilePath}
                        className="rounded-lg bg-white px-3 py-2"
                      >
                        View Vendor
                      </Link>
                    )}
                    {selectedConversation.vendorId === user?.id && (
                      <button
                        role="menuitem"
                        onClick={() => {
                          setInvoiceDialog(true);
                          setConversationMenu(false);
                        }}
                        className="rounded-lg bg-[#21b163] px-3 py-2 text-white"
                      >
                        Send invoice
                      </button>
                    )}
                    {selectedConversation.orderId && (
                      <Link
                        role="menuitem"
                        to={`${selectedConversation.vendorId === user?.id ? "/seller" : ""}/orders/${selectedConversation.orderId}`}
                        className="rounded-lg bg-white px-3 py-2"
                      >
                        View order
                      </Link>
                    )}
                    <button
                      role="menuitem"
                      aria-label="Close conversation options"
                      onClick={() => setConversationMenu(false)}
                      className="ml-auto p-2"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
                {searchingChat && (
                  <div className="flex items-center gap-3 border-b border-gray-100 p-3">
                    <input
                      autoFocus
                      aria-label="Search messages in this conversation"
                      value={messageSearch}
                      onChange={(event) => setMessageSearch(event.target.value)}
                      placeholder="Search messages"
                      className="min-w-0 flex-1 rounded-lg bg-gray-50 p-2 text-sm"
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
                <div
                  ref={messageList}
                  onScroll={(event) => {
                    const node = event.currentTarget;
                    atBottom.current =
                      node.scrollHeight - node.scrollTop - node.clientHeight <
                      80;
                  }}
                  className="min-h-0 flex-1 overflow-y-auto px-4 py-5 lg:px-6"
                  aria-label="Messages"
                >
                  {threadProduct && (
                    <div className="mb-7 text-center">
                      <p className="mb-3 text-[10px] tracking-widest text-[#a3acbb]">
                        DISCUSSION THREAD FOR
                      </p>
                      <div className="mx-auto flex max-w-[420px] items-center gap-3 rounded-2xl border border-gray-200 bg-[#fafafa] p-3 text-left">
                        <MediaImage
                          src={threadProduct.imageUri}
                          kind="product"
                          alt=""
                          className="h-16 w-16 shrink-0 rounded-xl bg-white object-contain"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold">
                            {threadProduct.name}
                          </p>
                          <p className="mt-1 text-xs font-semibold text-[#21b163]">
                            {formatNaira(threadProduct.unitPrice)}
                          </p>
                        </div>
                        {selectedConversation.productId && (
                          <Link
                            to={`/vendors/${selectedConversation.vendorId}/products/${selectedConversation.productId}`}
                            className="border-l border-gray-200 pl-3 text-[10px] font-semibold text-[#21b163]"
                          >
                            View Item
                          </Link>
                        )}
                      </div>
                    </div>
                  )}
                  {messagesLoading && (
                    <LoadingSkeleton
                      variant="list"
                      count={4}
                      label="Loading messages"
                    />
                  )}
                  {visibleMessages.map((message, index) => (
                    <Fragment key={message.id}>
                      {(!index ||
                        new Date(message.sentAt).toDateString() !==
                          new Date(
                            visibleMessages[index - 1].sentAt,
                          ).toDateString()) && (
                        <div className="my-6 flex items-center gap-6 px-[6%]">
                          <span className="h-px flex-1 bg-gray-100" />
                          <time className="text-[10px] uppercase text-[#a3acbb]">
                            {messageDay(message.sentAt)}
                          </time>
                          <span className="h-px flex-1 bg-gray-100" />
                        </div>
                      )}
                      <MessageBubble
                        merchant={selectedConversation.vendorId === user?.id}
                        message={message}
                        hideProduct={!!threadProduct}
                      />
                    </Fragment>
                  ))}
                  {!messagesLoading &&
                    !messagesError &&
                    !visibleMessages.length && (
                      <p className="py-10 text-center text-sm text-gray-500">
                        {messageSearch
                          ? "No messages match your search."
                          : "Send a message to start this conversation."}
                      </p>
                    )}
                  {messagesError && (
                    <div
                      role="alert"
                      className="py-8 text-center text-xs text-red-600"
                    >
                      {getApiErrorMessage(
                        messagesError,
                        "Unable to load messages.",
                      )}
                      <button
                        onClick={() => void refetchMessages()}
                        className="ml-2 text-green-700"
                      >
                        Reload messages
                      </button>
                    </div>
                  )}
                </div>
                <form
                  onSubmit={(event) => void submit(event)}
                  className="mx-4 mb-4 mt-2 shrink-0 rounded-[22px] border border-gray-200 bg-[#fafafa] p-3 sm:p-4 lg:mx-5 lg:mb-8"
                >
                  <div className="mb-3 flex items-center gap-4">
                    <label className="grid h-7 w-7 cursor-pointer place-items-center">
                      <Paperclip size={19} />
                      <input
                        aria-label="Attach an image"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={chooseAttachment}
                        disabled={isSending || isUploading}
                        className="sr-only"
                      />
                    </label>
                    <label className="grid h-7 w-7 cursor-pointer place-items-center">
                      <ImagePlus size={19} />
                      <input
                        aria-label="Choose a photo"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={chooseAttachment}
                        disabled={isSending || isUploading}
                        className="sr-only"
                      />
                    </label>
                    {attachment && (
                      <span className="flex min-w-0 flex-1 items-center gap-2 text-xs text-gray-500">
                        <span className="truncate">{attachment.name}</span>
                        <button
                          type="button"
                          onClick={() => setAttachment(null)}
                          aria-label="Remove attachment"
                        >
                          <X size={14} />
                        </button>
                      </span>
                    )}
                  </div>
                  <div className="flex items-end gap-3">
                    <textarea
                      aria-label="Type your message"
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      maxLength={4000}
                      placeholder="Type your message…"
                      rows={2}
                      className="min-w-0 flex-1 resize-none bg-transparent text-sm outline-none placeholder:text-[#a3acbb]"
                    />
                    <button
                      type="submit"
                      aria-label="Send message"
                      disabled={
                        isSending ||
                        isUploading ||
                        (!draft.trim() && !attachment)
                      }
                      className="mb-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#21b163] text-white disabled:opacity-40"
                    >
                      <SendHorizontal size={18} />
                    </button>
                  </div>
                  {(isSending || isUploading) && (
                    <p role="status" className="mt-2 text-xs text-gray-500">
                      Sending message…
                    </p>
                  )}
                  {composerError && (
                    <p role="alert" className="mt-2 text-xs text-red-600">
                      {composerError}
                    </p>
                  )}
                </form>
              </>
            ) : (
              <div className="grid flex-1 place-items-center text-center text-gray-500">
                <div>
                  <MessageCircleMore
                    size={36}
                    className="mx-auto mb-3 text-green-600"
                  />
                  <h1 className="text-base font-medium">
                    Select a conversation
                  </h1>
                  <p className="mt-2 text-sm">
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
