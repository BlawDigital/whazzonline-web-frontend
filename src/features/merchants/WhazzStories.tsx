import { StoryComposer } from "./StoryComposer";
import { getApiErrorMessage } from "../../core/api/getApiErrorMessage";
import { StatusRing } from "../../shared/components/StatusRing";
import { StatusThumbnail } from "../../shared/media/StatusThumbnail";
import { useStatusViews } from "../../shared/media/statusViews";
import { StoryViewer } from "./StoryViewer";
import { activeStory, groupStories, type Story } from "./storyModels";
import { chronologicalStories, storyPlaylist } from "./storyPlayback";
import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";
import { CroppedMediaField } from "../../shared/media/CroppedMediaField";
import { MediaImage } from "../../shared/media/MediaImage";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { Plus, X } from "lucide-react";
import { useAppSelector } from "../../app/hooks";
import { assetUrl, sellerRequest } from "../seller/api/sellerApi";

type StoryPage = {
  items: Story[];
  hasMore: boolean;
};
type StoryMode = "create" | "manage" | "view" | null;
function useStories(merchantId?: string) {
  const token = useAppSelector((state) => state.auth.accessToken) ?? "";
  const [data, setData] = useState<StoryPage>({ items: [], hasMore: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible")
        setRevision((value) => value + 1);
    };
    const timer = setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const endpoint = token
    ? "/merchants/feed"
    : merchantId
      ? `/merchants/${merchantId}/content`
      : "/merchants/stories";
  const query = new URLSearchParams({
    kind: "STORY",
    limit: "50",
    ...(merchantId ? { merchantId } : {}),
  });
  const path = `${endpoint}?${query}`;
  useEffect(() => {
    const controller = new AbortController();
    sellerRequest<StoryPage>(path, token, "GET", undefined, controller.signal)
      .then(async (result) => {
        if (merchantId) {
          let offset = result.items.length;
          while (result.hasMore && !controller.signal.aborted) {
            const page = await sellerRequest<StoryPage>(
              `${path}&offset=${offset}`,
              token,
              "GET",
              undefined,
              controller.signal,
            );
            result = {
              items: [...result.items, ...page.items],
              hasMore: page.hasMore && page.items.length > 0,
            };
            offset += page.items.length;
          }
        }
        if (!controller.signal.aborted) {
          setData(result);
          setError("");
        }
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted)
          setError(getApiErrorMessage(cause, "We couldn’t load Stories. Please try again."));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [path, token, revision, merchantId]);
  async function more() {
    setLoading(true);
    try {
      const result = await sellerRequest<StoryPage>(
        `${path}&offset=${data.items.length}`,
        token,
      );
      setData((previous) => ({
        items: [...previous.items, ...result.items],
        hasMore: result.hasMore,
      }));
      setError("");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to load Stories.",
      );
    } finally {
      setLoading(false);
    }
  }
  async function forMerchant(id: string) {
    setLoading(true);
    setError("");
    try {
      const all: Story[] = [];
      let offset = 0,
        hasMore = true;
      while (hasMore) {
        const result = await sellerRequest<StoryPage>(
          `${token ? "/merchants/feed" : `/merchants/${encodeURIComponent(id)}/content`}?kind=STORY&merchantId=${encodeURIComponent(id)}&limit=50&offset=${offset}`,
          token,
        );
        all.push(...result.items);
        offset += result.items.length;
        hasMore = result.hasMore && result.items.length > 0;
      }
      return chronologicalStories(all.filter((story) => activeStory(story)));
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to open Stories.",
      );
      return null;
    } finally {
      setLoading(false);
    }
  }
  return {
    async playlistForMerchant(id: string) {
      setLoading(true);
      setError("");
      try {
        const all: Story[] = [];
        let offset = 0,
          hasMore = true;
        while (hasMore) {
          const page = await sellerRequest<StoryPage>(
            `${endpoint}?kind=STORY&limit=50&offset=${offset}`,
            token,
          );
          all.push(...page.items);
          offset += page.items.length;
          hasMore = page.hasMore && page.items.length > 0;
        }
        return storyPlaylist(all, id);
      } catch (cause) {
        setError(
          cause instanceof Error ? cause.message : "Unable to open Stories.",
        );
        return null;
      } finally {
        setLoading(false);
      }
    },
    forMerchant,
    ...data,
    items: data.items.filter((story) => activeStory(story, now)),
    token,
    error,
    loading,
    more,
    reload: () => setRevision((value) => value + 1),
  };
}
function StoryDialog({
  title,
  children,
  onClose,
  busy = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  busy?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="fixed inset-0 m-auto h-fit max-h-[calc(100dvh-32px)] max-w-[calc(100vw-32px)] whazz-story-dialog fixed [inset:0] m-[auto] [width:min(560px,_calc(100vw_-_32px))] [max-height:calc(100dvh_-_32px)] overflow-auto p-[24px] [border:0] rounded-[20px] [background:white] [color:#242424] [box-shadow:0_15px_70px_#0003] [&::backdrop]:[background:#0009] [&_button:disabled]:[opacity:0.45] [&_button:disabled]:cursor-default"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <div className="whazz-story-heading flex items-center justify-between gap-[16px] [&_h2]:text-[19px] [&_h2]:font-semibold [&_button]:grid [&_button]:place-items-center [&_button]:w-[36px] [&_button]:h-[36px] [&_button]:shrink-0 [&_button]:rounded-[50%] [&_button:hover]:[background:#f3f3f3]">
        <h2 id={titleId}>{title}</h2>
        <button
          type="button"
          disabled={busy}
          aria-label="Close Stories"
          onClick={onClose}
        >
          <X size={22} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function PublicMerchantStoryAvatar({
  merchantId,
  name,
  logo,
}: {
  merchantId: string;
  name: string;
  logo?: string;
}) {
  const feed = useStories(merchantId);
  const [viewing, setViewing] = useState<Story[] | null>(null);
  const { isViewed } = useStatusViews();
  const ordered = chronologicalStories(feed.items);
  const latest = ordered.at(-1);
  const ids = latest?.activeStoryIds ?? ordered.map((story) => story.id);
  return (
    <>
      <button
        type="button"
        disabled={!feed.items.length || feed.loading}
        aria-label={
          feed.items.length ? `View Stories from ${name}` : `${name} profile`
        }
        onClick={() =>
          void feed.forMerchant(merchantId).then((stories) => {
            if (stories?.length) setViewing(stories);
          })
        }
        className="block h-full w-full rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-600 disabled:cursor-default"
      >
        <StatusRing
          count={ids.length || 1}
          viewed={ids.map(isViewed)}
          className="h-full w-full [&_img]:h-full [&_img]:w-full [&_img]:rounded-full [&_img]:border-[3px] [&_img]:border-white [&_img]:object-cover"
        >
          {latest ? (
            <StatusThumbnail
              src={latest.mediaUrl}
              video={latest.mediaType === "VIDEO"}
            />
          ) : (
            <MediaImage src={logo} kind="avatar" alt="" />
          )}
        </StatusRing>
      </button>
      {viewing && (
        <StoryViewer stories={viewing} onClose={() => setViewing(null)} />
      )}
      {feed.error && (
        <span className="sr-only">Stories could not be loaded.</span>
      )}
    </>
  );
}

export function WhazzStories() {
  const feed = useStories();
  const { isViewed } = useStatusViews();
  const [viewing, setViewing] = useState<ReturnType<
    typeof storyPlaylist
  > | null>(null);
  const groups = groupStories(feed.items);
  return (
    <section
      className="whazz-stories [margin:0_0_32px] [color:#242424] [&_h2]:text-[20px] [&_h2]:font-bold [&_h2]:mb-[16px] [&_>_p]:text-[13px] [&_>_p]:[color:#777] [&_>_p]:mb-[12px]"
      aria-label="Whazz Stories"
    >
      {feed.error && (
        <p role="alert">
          {feed.error}{" "}
          <button className="underline" onClick={feed.reload}>
            Try again
          </button>
        </p>
      )}
      {feed.loading && !feed.items.length && (
        <LoadingSkeleton label="Loading Stories" />
      )}
      {!feed.loading && !feed.error && !feed.items.length && (
        <p>No Merchant Stories for now.</p>
      )}
      <div className="whazz-story-row flex gap-[18px] overflow-x-auto [padding:2px_0_6px]">
        {groups.map((group) => {
          const ordered = chronologicalStories(group);
          const post = ordered[ordered.length - 1];
          const ids = post.activeStoryIds ?? ordered.map((story) => story.id);
          return (
            <button
              key={post.id}
              className="whazz-story-bubble [flex:0_0_88px] grid gap-[8px] text-center text-[12px] cursor-pointer [&_>_span:last-child]:overflow-hidden [&_>_span:last-child]:whitespace-nowrap [&_>_span:last-child]:[text-overflow:ellipsis] max-[700px]:[flex-basis:72px]"
              disabled={feed.loading}
              onClick={() =>
                void feed
                  .playlistForMerchant(post.merchant.userId)
                  .then((playlist) => {
                    if (playlist?.stories.length) setViewing(playlist);
                  })
              }
              aria-label={`View ${post.title} from ${post.merchant.storeName}`}
            >
              <StatusRing
                count={post.activeStoryCount ?? group.length}
                viewed={ids.map(isViewed)}
                className="h-[88px] w-[88px] max-[700px]:h-[72px] max-[700px]:w-[72px] [&_img]:h-full [&_img]:w-full [&_img]:rounded-full [&_img]:border-[3px] [&_img]:border-white [&_img]:object-cover [&_video]:h-full [&_video]:w-full [&_video]:rounded-full [&_video]:object-cover"
              >
                <StatusThumbnail
                  src={post.mediaUrl}
                  video={post.mediaType === "VIDEO"}
                />
              </StatusRing>
              <span>{post.merchant.storeName}</span>
            </button>
          );
        })}
        {feed.hasMore && (
          <button
            className="whazz-story-more shrink-0 text-[13px] [color:#168847]"
            disabled={feed.loading}
            onClick={() => void feed.more()}
          >
            More Stories
          </button>
        )}
      </div>
      {viewing !== null && (
        <StoryViewer
          stories={viewing.stories}
          initial={viewing.initial}
          onClose={() => setViewing(null)}
        />
      )}
    </section>
  );
}
function StoryEditor({
  story,
  token,
  onSaved,
  onClose,
}: {
  story?: Story;
  token: string;
  onSaved: () => void;
  onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [media, setMedia] = useState<File | null>(null);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = new FormData(event.currentTarget);
    const file = media;
    if (!story && !file) {
      setError("Choose and preview an image or video before publishing.");
      return;
    }
    if (file) body.set("media", file);
    if (file instanceof File && file.size > 50 * 1024 * 1024) {
      setError("Choose an image or video smaller than 50 MB.");
      return;
    }
    if (story && file instanceof File && !file.size) body.delete("media");
    if (!story) body.set("kind", "STORY");
    setBusy(true);
    setError("");
    try {
      await sellerRequest(
        story ? `/merchants/content/${story.id}` : "/merchants/content",
        token,
        story ? "PATCH" : "POST",
        body,
      );
      onSaved();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to save Story.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (!story)
    return <StoryComposer token={token} onSaved={onSaved} onClose={onClose} />;
  return (
    <StoryDialog
      title={story ? "Edit Story" : "Add Story"}
      onClose={onClose}
      busy={busy}
    >
      <form
        onSubmit={(event) => void submit(event)}
        className="whazz-story-form grid gap-[16px] mt-[20px] text-[14px] [&_label]:grid [&_label]:gap-[8px] [&_input]:w-[100%] [&_input]:[border:1px_solid_#e5e5e5] [&_input]:[padding:10px_12px] [&_input]:rounded-[10px] [&_input]:min-w-0 [&_textarea]:w-[100%] [&_textarea]:[border:1px_solid_#e5e5e5] [&_textarea]:[padding:10px_12px] [&_textarea]:rounded-[10px] [&_textarea]:min-w-0 [&_select]:w-[100%] [&_select]:[border:1px_solid_#e5e5e5] [&_select]:[padding:10px_12px] [&_select]:rounded-[10px] [&_select]:min-w-0"
      >
        <label>
          Title
          <input
            name="title"
            required
            minLength={2}
            maxLength={120}
            defaultValue={story?.title}
          />
        </label>
        <label>
          Topic
          <select name="topic" defaultValue={story?.topic ?? "UPDATE"}>
            {[
              ["UPDATE", "Trends"],
              ["NEW_IN", "New In"],
              ["BEST_SELLER", "Best Seller"],
              ["OFFER", "Offer"],
              ["ANNOUNCEMENT", "Announcement"],
              ["HOW_TO", "How to"],
              ["FAQ", "FAQ"],
              ["PARTNERSHIP", "Partnership"],
            ].map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Caption
          <textarea
            name="caption"
            maxLength={3000}
            defaultValue={story?.caption}
            rows={3}
          />
        </label>
        <CroppedMediaField
          value={media}
          onChange={setMedia}
          initialUrl={story ? assetUrl(story.mediaUrl) : undefined}
          initialVideo={story?.mediaType === "VIDEO"}
        />
        <p className="text-xs text-gray-500">
          Maximum 50 MB. Your Story appears on Home for buyers and merchants.
        </p>
        {error && (
          <p role="alert" className="text-red-700">
            {error}
          </p>
        )}
        <button
          className="whazz-story-primary inline-flex items-center justify-center gap-[8px] rounded-[999px] [background:#22b162] [color:white] [padding:12px_24px] text-[14px]"
          disabled={busy}
        >
          {busy ? "Saving…" : story ? "Save changes" : "Publish Story"}
        </button>
      </form>
    </StoryDialog>
  );
}
export function MerchantStoryControl({
  merchantId,
  showAvatar = true,
  inline = false,
  mode,
  onModeChange,
}: {
  merchantId: string;
  showAvatar?: boolean;
  inline?: boolean;
  mode: StoryMode;
  onModeChange: (mode: StoryMode) => void;
}) {
  const feed = useStories(merchantId);
  const [editing, setEditing] = useState<Story>();
  const [viewing, setViewing] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const ownStories = chronologicalStories(feed.items);
  const latest = ownStories.at(-1);
  const { isViewed } = useStatusViews();
  const close = () => {
    setEditing(undefined);
    setViewing(null);
    setError("");
    onModeChange(null);
  };
  async function remove(story: Story) {
    if (!window.confirm(`Delete “${story.title}”?`)) return;
    setBusy(true);
    setError("");
    try {
      await sellerRequest(
        `/merchants/content/${story.id}`,
        feed.token,
        "DELETE",
      );
      feed.reload();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to delete Story.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {showAvatar && (
        <div
          className={`merchant-story-control ${inline ? "relative size-28 shrink-0 sm:size-36" : "absolute top-[28px] left-[20px] w-[180px] h-[180px] z-[1] max-[700px]:w-[112px] max-[700px]:h-[112px] max-[700px]:top-[20px] max-[700px]:left-[15px]"}`}
        >
          <button
            className="merchant-story-avatar grid place-items-center w-[100%] h-[100%] p-[3px] [color:#22b162] [background:#f5f5f5] [border:0] rounded-[50%] overflow-hidden [&_img]:w-[100%] [&_img]:h-[100%] [&_img]:object-cover [&_video]:w-[100%] [&_video]:h-[100%] [&_video]:object-cover max-[700px]:[border-width:3px]"
            aria-label={latest ? "View your Stories" : "Add Story"}
            onClick={() => onModeChange(latest ? "view" : "create")}
          >
            {latest ? (
              <StatusRing
                count={ownStories.length}
                viewed={ownStories.map((story) => isViewed(story.id))}
                className="h-full w-full"
              >
                <StatusThumbnail
                  src={latest.mediaUrl}
                  video={latest.mediaType === "VIDEO"}
                />
              </StatusRing>
            ) : (
              <Plus aria-hidden size={52} strokeWidth={2.5} />
            )}
          </button>
          {latest && (
            <button
              className="merchant-story-add absolute bottom-[8px] right-[8px] grid place-items-center w-[34px] h-[34px] rounded-[50%] [border:2px_solid_white] [color:white] [background:#22b162]"
              aria-label="Add Story"
              onClick={() => onModeChange("create")}
            >
              <Plus size={21} />
            </button>
          )}
        </div>
      )}
      {(mode === "create" || editing) && (
        <StoryEditor
          key={editing?.id ?? "new"}
          story={editing}
          token={feed.token}
          onClose={close}
          onSaved={() => {
            feed.reload();
            setEditing(undefined);
            onModeChange("manage");
          }}
        />
      )}
      {mode === "view" && latest && (
        <StoryViewer stories={ownStories} onClose={close} />
      )}
      {mode === "manage" && !editing && viewing === null && (
        <StoryDialog title="Your Stories" onClose={close} busy={busy}>
          <button
            className="whazz-story-primary inline-flex items-center justify-center gap-[8px] rounded-[999px] [background:#22b162] [color:white] [padding:12px_24px] text-[14px] my-4"
            onClick={() => onModeChange("create")}
          >
            <Plus size={18} /> Add Story
          </button>
          {(error || feed.error) && (
            <p role="alert" className="text-red-700">
              {error || feed.error}{" "}
              <button onClick={feed.reload}>Try again</button>
            </p>
          )}
          {feed.loading && <LoadingSkeleton label="Loading Stories" />}
          {!feed.loading && !feed.items.length && !feed.error && (
            <p>No Stories yet. Add your first update.</p>
          )}
          <div className="whazz-story-manage grid gap-[12px] [&_article]:[border:1px_solid_#eee] [&_article]:rounded-[12px] [&_article]:p-[16px] [&_p]:text-[13px] [&_p]:[color:#777] [&_p]:[margin:8px_0] [&_p]:[overflow-wrap:anywhere] [&_article_>_div]:flex [&_article_>_div]:flex-wrap [&_article_>_div]:gap-[16px] [&_article_>_div]:[color:#168847] [&_article_>_div]:text-[13px]">
            {feed.items.map((story) => (
              <article key={story.id}>
                <strong>{story.title}</strong>
                <p>{story.caption}</p>
                <div>
                  <button onClick={() => setViewing(story.id)}>
                    View Story
                  </button>
                  <button disabled={busy} onClick={() => setEditing(story)}>
                    Edit Story
                  </button>
                  <button
                    disabled={busy}
                    className="text-red-700"
                    onClick={() => void remove(story)}
                  >
                    Delete Story
                  </button>
                </div>
              </article>
            ))}
          </div>
          {feed.hasMore && (
            <button disabled={feed.loading} onClick={() => void feed.more()}>
              Load more Stories
            </button>
          )}
        </StoryDialog>
      )}
      {mode === "manage" && viewing !== null && (
        <StoryViewer
          resumeUnseen={false}
          stories={ownStories}
          initial={Math.max(
            0,
            ownStories.findIndex((story) => story.id === viewing),
          )}
          onClose={() => setViewing(null)}
        />
      )}
    </>
  );
}
