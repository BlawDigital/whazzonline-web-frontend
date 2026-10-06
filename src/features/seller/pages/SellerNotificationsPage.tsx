import "../styles/notifications.css";
import { useState } from "react";
import { CheckCheck, MoreVertical, Search, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { useSellerNotifications } from "../hooks/useSellerNotifications";
import type { NotificationSettings } from "../types/notifications";
import { NotificationSettingsDialog } from "../components/notifications/NotificationSettingsDialog";
const filters = [
  ["", "All Notifications", "all"],
  ["order", "Orders", "order"],
  ["price", "Price Suggestions", "price"],
  ["inventory", "Inventory Alerts", "inventory"],
];
export default function SellerNotificationsPage() {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);
  const [settings, setSettings] = useState<NotificationSettings>();
  const [settingsError, setSettingsError] = useState("");
  const [menu, setMenu] = useState(false);
  const state = useSellerNotifications(search, type, page);
  async function openSettings() {
    setSettingsError("");
    try {
      setSettings(await state.getSettings());
    } catch (cause) {
      setSettingsError(
        cause instanceof Error ? cause.message : "Unable to load settings.",
      );
    }
  }
  return (
    <main className="seller-container notification-page">
      <div className="notification-toolbar">
        <div>
          <h1>Notification</h1>
          <p>You have {state.feed?.unreadCount ?? 0} unread messages</p>
        </div>
        <label className="notification-search">
          <Search size={18} />
          <input
            type="search"
            aria-label="Search notifications"
            placeholder="Search for notification..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </label>
        <div className="notification-actions">
          <button
            disabled={state.busy || !state.feed?.unreadCount}
            onClick={() => void state.markRead()}
          >
            <CheckCheck size={20} />
            Mark all as read
          </button>
          <div>
            <button
              aria-label="Notification actions"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              <MoreVertical size={20} />
            </button>
            {menu && (
              <button
                className="notification-menu"
                onClick={() => {
                  setMenu(false);
                  void openSettings();
                }}
              >
                Notification Settings
              </button>
            )}
          </div>
        </div>
      </div>
      {(state.error || settingsError) && (
        <p role="alert">
          {state.error || settingsError}{" "}
          <button onClick={state.reload}>Try again</button>
        </p>
      )}
      <div className="notification-grid">
        <aside>
          <h2>Filters</h2>
          {filters.map(([key, label, count]) => (
            <button
              key={key}
              className={type === key ? "active" : ""}
              onClick={() => {
                setType(key);
                setPage(1);
              }}
            >
              {label}
              <span>{state.feed?.counts[count] ?? 0}</span>
            </button>
          ))}
          <button
            className="notification-settings-link"
            onClick={() => void openSettings()}
          >
            <Settings size={21} />
            Notification Settings
          </button>
        </aside>
        <section aria-label="Notifications" aria-busy={state.loading}>
          {state.loading && !state.feed ? (
            <p role="status">Loading notifications…</p>
          ) : state.feed?.notifications.length ? (
            state.feed.notifications.map((n) => (
              <article key={n.id} className={n.read ? "" : "unread"}>
                <div>
                  <h2>{n.title}</h2>
                  <time dateTime={n.createdAt}>
                    {new Date(n.createdAt).toLocaleString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </time>
                </div>
                <p>
                  {n.body.split(/(₦[\d,]+|#[\w-]+)/).map((part, i) =>
                    /^₦|^#/.test(part) ? (
                      <span className="notification-highlight" key={i}>
                        {part}
                      </span>
                    ) : (
                      part
                    ),
                  )}
                </p>
                <div className="notification-row-actions">
                  {n.productId && (
                    <Link to={`/seller/products/${n.productId}`}>
                      View product
                    </Link>
                  )}
                  {n.orderId && (
                    <Link
                      to={`/seller/orders/${n.orderId}`}
                      onClick={() => {
                        if (!n.read) void state.markRead([n.id]);
                      }}
                    >
                      View order
                    </Link>
                  )}
                  {n.ticketId && (
                    <Link
                      to={`/seller/support/${n.ticketId}`}
                      onClick={() => {
                        if (!n.read) void state.markRead([n.id]);
                      }}
                    >
                      View support reply
                    </Link>
                  )}
                  {!n.read && (
                    <button
                      disabled={state.busy}
                      onClick={() => void state.markRead([n.id])}
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              </article>
            ))
          ) : (
            <p className="notification-empty">
              {search || type
                ? "No notifications match your filters."
                : "You’re all caught up."}
            </p>
          )}
        </section>
      </div>
      {state.feed?.hasMore && (
        <button
          className="notification-more"
          disabled={state.loading}
          onClick={() => setPage((v) => v + 1)}
        >
          View more notifications
        </button>
      )}
      {settings && (
        <NotificationSettingsDialog
          settings={settings}
          onChange={setSettings}
          busy={state.busy}
          onClose={() => setSettings(undefined)}
          onSave={() => {
            void state.saveSettings(settings).then((saved) => {
              if (saved) setSettings(undefined);
            });
          }}
        />
      )}
    </main>
  );
}
