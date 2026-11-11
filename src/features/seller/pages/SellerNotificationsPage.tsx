import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";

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
    <main className="seller-container max-w-[1440px] w-[88.4%] m-[auto] max-[800px]:w-[92%] notification-page pt-[32px] pb-[52px] min-h-[680px]">
      <div className="notification-toolbar grid [grid-template-columns:300px_minmax(200px,_1fr)_auto] items-center gap-[35px] mb-[34px] [&_h1]:text-[26px] [&_h1]:font-bold [&_h1]:mb-[12px] [&_h1]:[color:#202020] [&_p]:text-[14px] [&_p]:[color:#929292] max-[900px]:[grid-template-columns:1fr_auto] max-[900px]:gap-[18px] max-[600px]:grid-cols-[1fr] max-[600px]:[&_h1]:text-[24px]">
        <div>
          <h1>Notification</h1>
          <p>You have {state.feed?.unreadCount ?? 0} unread messages</p>
        </div>
        <label className="notification-search flex items-center gap-[15px] [border:1px_solid_#e9e9e9] rounded-[50px] [background:#fafafa] [padding:12px_15px] [color:#8892a2] max-w-[500px] [&_input]:w-[100%] [&_input]:[outline:none] [&_input]:[background:transparent] [&_input]:text-[13px] [&_input]:[color:#222] max-[900px]:[grid-column:1/-1] max-[900px]:[grid-row:2] max-[900px]:max-w-[none] max-[600px]:[grid-row:auto] max-[600px]:[grid-column:auto]">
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
        <div className="notification-actions flex min-w-0 flex-wrap items-center gap-[10px] [&_>_button]:inline-flex [&_>_button]:min-h-[40px] [&_>_button]:items-center [&_>_button]:gap-[8px] [&_>_button]:[border:1px_solid_#eee] [&_>_button]:rounded-[5px] [&_>_button]:[padding:9px_12px] [&_>_button]:text-[13px] [&_>_button]:[color:#666] [&_>_div_>_button]:inline-flex [&_>_div_>_button]:min-h-[40px] [&_>_div_>_button]:items-center [&_>_div_>_button]:gap-[8px] [&_>_div_>_button]:[border:1px_solid_#eee] [&_>_div_>_button]:rounded-[5px] [&_>_div_>_button]:[padding:9px_12px] [&_>_div_>_button]:text-[13px] [&_>_div_>_button]:[color:#666] [&_>_div]:relative [&_.notification-menu]:absolute [&_.notification-menu]:right-[0] [&_.notification-menu]:[background:white] [&_.notification-menu]:[box-shadow:0_3px_18px_#0002] [&_.notification-menu]:min-w-[190px] [&_.notification-menu]:z-[3]">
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
      <div className="notification-grid grid [grid-template-columns:215px_minmax(0,_1fr)] gap-[26px] [&_aside]:[align-self:start] [&_aside]:[background:#f5f5f5] [&_aside]:rounded-[15px] [&_aside]:p-[20px] [&_aside_h2]:text-[18px] [&_aside_h2]:font-bold [&_aside_h2]:mb-[20px] [&_aside_>_button]:flex [&_aside_>_button]:items-center [&_aside_>_button]:justify-between [&_aside_>_button]:[border:1px_solid_#e9e9e9] [&_aside_>_button]:rounded-[11px] [&_aside_>_button]:w-[100%] [&_aside_>_button]:[padding:11px_10px] [&_aside_>_button]:[margin:7px_0] [&_aside_>_button]:text-left [&_aside_>_button]:text-[13px] [&_aside_>_button]:[color:#666] [&_aside_>_button]:gap-[9px] [&_aside_>_button.active]:[color:#23b264] [&_aside_>_button.active]:font-semibold [&_aside_>_button.active_span]:[background:#23b264] [&_aside_>_button.active_span]:[color:white] [&_aside_>_button.active_span]:rounded-[50%] [&_aside_>_button.active_span]:min-w-[24px] [&_aside_>_button.active_span]:leading-[24px] [&_aside_>_button.active_span]:text-center [&_aside_>_.notification-settings-link]:[border:0] [&_aside_>_.notification-settings-link]:[border-top:1px_solid_#e8e8e8] [&_aside_>_.notification-settings-link]:rounded-[0] [&_aside_>_.notification-settings-link]:[padding:20px_4px_0] [&_aside_>_.notification-settings-link]:mt-[20px] [&_aside_>_.notification-settings-link]:[justify-content:start] [&_article]:[border-bottom:1px_solid_#d9f2e3] [&_article]:[padding:18px_14px] [&_article]:min-h-[91px] [&_article.unread]:[background:#f4fbf7] [&_article_>_div:first-child]:flex [&_article_>_div:first-child]:gap-[40px] [&_article_>_div:first-child]:items-center [&_article_h2]:text-[14px] [&_article_h2]:font-medium [&_article_h2]:min-w-[175px] [&_time]:text-[9px] [&_time]:[color:#999] [&_article_p]:text-[12px] [&_article_p]:leading-[1.6] [&_article_p]:[color:#667385] [&_article_p]:max-w-[470px] [&_article_p]:mt-[6px] max-[900px]:[grid-template-columns:190px_1fr] max-[900px]:gap-[15px] max-[900px]:[&_article_>_div:first-child]:gap-[10px] max-[900px]:[&_article_>_div:first-child]:justify-between max-[900px]:[&_article_h2]:min-w-0 max-[600px]:grid-cols-[1fr] max-[600px]:[&_aside]:flex max-[600px]:[&_aside]:flex-wrap max-[600px]:[&_aside]:gap-[8px] max-[600px]:[&_aside]:p-[15px] max-[600px]:[&_aside_h2]:w-[100%] max-[600px]:[&_aside_h2]:m-[0] max-[600px]:[&_aside_>_button]:w-[auto] max-[600px]:[&_aside_>_button]:m-[0] max-[600px]:[&_aside_>_.notification-settings-link]:[border:none] max-[600px]:[&_aside_>_.notification-settings-link]:[padding:11px_4px] max-[600px]:[&_aside_>_.notification-settings-link]:m-[0]">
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
            <LoadingSkeleton label="Loading notifications" />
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
                      <span
                        className="notification-highlight [color:#23b264]"
                        key={i}
                      >
                        {part}
                      </span>
                    ) : (
                      part
                    ),
                  )}
                </p>
                <div className="notification-row-actions flex gap-[20px] mt-[7px] text-[10px] [color:#178b4d]">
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
            <p className="notification-empty p-[40px] [color:#858585]">
              {search || type
                ? "No notifications match your filters."
                : "You’re all caught up."}
            </p>
          )}
        </section>
      </div>
      {state.feed?.hasMore && (
        <button
          className="notification-more block [border:1px_solid_#e8e8e8] rounded-[35px] [margin:50px_auto_0] [padding:15px_30px] text-[13px]"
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
