import {
  ArrowLeft,
  MoreVertical,
  Paperclip,
  Search,
  Send,
  Smile,
  Store,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppHeader from "../../components/layout/AppHeader";
import BottomNavigation from "../../components/layout/BottomNavigation";
import AppFooter from "../../features/onboarding/components/layout/AppFooter";
import { chats } from "./chats.data";

type ChatFilter = "All" | "Unread" | "Favorites";

export default function ChatPage() {
  const navigate = useNavigate();

  const [activeChatId, setActiveChatId] = useState("");

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");

    const handleViewportChange = () => {
      if (mediaQuery.matches) {
        setActiveChatId((current) => current || chats[0]?.id || "");
      } else {
        setActiveChatId("");
      }
    };

    handleViewportChange();

    mediaQuery.addEventListener("change", handleViewportChange);

    return () => {
      mediaQuery.removeEventListener("change", handleViewportChange);
    };
  }, []);

  const [filter, setFilter] = useState<ChatFilter>("All");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const activeChat = chats.find((chat) => chat.id === activeChatId);

  const filteredChats = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return chats.filter((chat) => {
      const matchesSearch =
        !normalizedSearch ||
        chat.name.toLowerCase().includes(normalizedSearch) ||
        chat.preview.toLowerCase().includes(normalizedSearch);

      const matchesFilter =
        filter === "All" ||
        (filter === "Unread" && chat.unread > 0) ||
        (filter === "Favorites" && chat.favorite);

      return matchesSearch && matchesFilter;
    });
  }, [filter, search]);

  const handleSendMessage = () => {
    if (!message.trim()) return;

    // Connect this to the chat API later.
    setMessage("");
  };
  const handleBackToChats = () => {
    setActiveChatId("");
  };

  return (
    <div className="min-h-screen bg-[#F8F8F8] pb-20 lg:pb-0">
      <AppHeader />

      <main className="mx-auto w-full max-w-[1600px] px-4 pb-10 pt-7 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-950 sm:text-3xl">
            Chats
          </h1>
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="min-h-[calc(100vh-180px)] lg:grid lg:grid-cols-[360px_1fr]">

            {/* Chat Sidebar */}
            <aside
              className={`border-gray-200 lg:block lg:border-r ${activeChatId ? "hidden" : "block"
                }`}
            >
              <div className="p-4 sm:p-5">
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search chats..."
                    className="h-11 w-full rounded-xl bg-[#F4F4F4] pl-11 pr-4 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-gray-200"
                  />
                </div>

                {/* Filters */}
                <div className="mt-5 flex gap-2 overflow-x-auto scrollbar-none">
                  {(["All", "Unread", "Favorites"] as ChatFilter[]).map(
                    (item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setFilter(item)}
                        className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${filter === item
                          ? "bg-[#27AE6012] text-[#27AE60]"
                          : "bg-[#F4F4F4] text-gray-500 hover:bg-gray-100"
                          }`}
                      >
                        {item}

                        {item === "Unread" && (
                          <span className="ml-1.5">(2)</span>
                        )}

                        {item === "Favorites" && (
                          <span className="ml-1.5">(2)</span>
                        )}
                      </button>
                    ),
                  )}
                </div>
              </div>

              {/* Conversations */}
              <div className="border-t border-gray-100">
                {filteredChats.map((chat) => {
                  const isActive = activeChatId === chat.id;

                  return (
                    <button
                      key={chat.id}
                      type="button"
                      onClick={() => setActiveChatId(chat.id)}
                      className={`flex w-full items-center gap-3 border-b border-gray-100 px-4 py-4 text-left transition sm:px-5 ${isActive
                        ? "bg-[#27AE6008]"
                        : "hover:bg-gray-50"
                        }`}
                    >
                      <img
                        src={chat.avatar}
                        alt={chat.name}
                        className="h-12 w-12 shrink-0 rounded-full object-cover"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-3">
                          <p className="truncate text-sm font-semibold text-gray-950">
                            {chat.name}
                          </p>

                          <span className="shrink-0 text-[11px] text-gray-400">
                            {chat.time}
                          </span>
                        </div>

                        <p className="mt-1 truncate text-xs text-gray-500">
                          {chat.preview}
                        </p>
                      </div>

                      {chat.unread > 0 && (
                        <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-[#27AE60] px-1.5 text-[10px] font-semibold text-white">
                          {chat.unread}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Conversation */}
            <section
              className={`min-h-[calc(100vh-180px)] flex-col lg:flex ${activeChatId ? "flex" : "hidden"
                }`}
            >
              {activeChat ? (
                <>
                  {/* Conversation Header */}
                  <header className="flex items-center justify-between border-b border-gray-200 px-4 py-3 sm:px-7 sm:py-4">
                    <div className="flex min-w-0 items-center gap-3">

                      {/* Mobile Back Button */}
                      <button
                        type="button"
                        onClick={handleBackToChats}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-gray-500 transition hover:bg-gray-100 lg:hidden"
                        aria-label="Back to chats"
                      >
                        <ArrowLeft size={19} />
                      </button>

                      <img
                        src={activeChat.avatar}
                        alt={activeChat.name}
                        className="h-10 w-10 shrink-0 rounded-full object-cover sm:h-11 sm:w-11"
                      />

                      <div className="min-w-0">
                        <h2 className="truncate text-sm font-semibold text-gray-950">
                          {activeChat.name}
                        </h2>

                        {activeChat.isVendor && (
                          <button
                            type="button"
                            onClick={() => navigate("/vendors/1")}
                            className="mt-0.5 flex items-center gap-1 text-xs font-medium text-[#27AE60]"
                          >
                            <Store size={12} />
                            View vendor
                          </button>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-gray-500 transition hover:bg-gray-100"
                    >
                      <MoreVertical size={18} />
                    </button>
                  </header>

                  {/* Messages */}
                  <div className="flex-1 space-y-4 overflow-y-auto bg-[#FCFCFC] p-4 sm:p-7">
                    {activeChat.messages.map((item) => (
                      <div
                        key={item.id}
                        className={`flex ${item.sender === "me"
                          ? "justify-end"
                          : "justify-start"
                          }`}
                      >
                        <div
                          className={`flex max-w-[85%] flex-col sm:max-w-[75%] ${item.sender === "me"
                            ? "items-end"
                            : "items-start"
                            }`}
                        >
                          <div
                            className={`rounded-2xl px-4 py-3 text-sm leading-6 ${item.sender === "me"
                              ? "rounded-br-md bg-[#27AE60] text-white"
                              : "rounded-bl-md bg-white text-gray-700 shadow-sm ring-1 ring-gray-100"
                              }`}
                          >
                            {item.text}
                          </div>

                          <span className="mt-1.5 text-[10px] text-gray-400">
                            {item.time}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Message Input */}
                  <div className="border-t border-gray-200 bg-white p-3 sm:p-5">
                    <div className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-2 py-2 sm:gap-2 sm:px-3">
                      <button
                        type="button"
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
                      >
                        <Paperclip size={18} />
                      </button>

                      <input
                        type="text"
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            handleSendMessage();
                          }
                        }}
                        placeholder="Message..."
                        className="min-w-0 flex-1 bg-transparent px-1 text-sm text-gray-900 outline-none placeholder:text-gray-400 sm:px-2"
                      />

                      <button
                        type="button"
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
                      >
                        <Smile size={18} />
                      </button>

                      <button
                        type="button"
                        onClick={handleSendMessage}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#27AE60] text-white transition hover:bg-[#219653]"
                      >
                        <Send size={16} />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="grid flex-1 place-items-center text-sm text-gray-400">
                  Select a chat to start messaging
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      <AppFooter />
      <BottomNavigation />
    </div>
  );
}