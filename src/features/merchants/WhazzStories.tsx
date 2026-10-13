import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";
import { CroppedMediaField } from "../../shared/media/CroppedMediaField";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useAppSelector } from "../../app/hooks";
import { assetUrl, sellerRequest } from "../seller/api/sellerApi";

type Story = {
  id: string;
  title: string;
  caption: string;
  topic: string;
  mediaUrl: string;
  mediaType: string;
  createdAt: string;
  merchant: {
    userId: string;
    storeName: string;
  };
};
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
      .then((result) => {
        if (!controller.signal.aborted) {
          setData(result);
          setError("");
        }
      })
      .catch((cause) => {
        if (!controller.signal.aborted) setError(cause.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [path, token, revision]);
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
  return {
    ...data,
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
function StoryViewer({
  stories,
  initial = 0,
  onClose,
}: {
  stories: Story[];
  initial?: number;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(initial);
  const post = stories[index];
  const [failed, setFailed] = useState(false);
  if (!post) return null;
  function move(next: number) {
    setIndex(next);
    setFailed(false);
  }
  return (
    <StoryDialog title={post.merchant.storeName} onClose={onClose}>
      <div
        className="whazz-story-progress flex gap-[4px] [margin:15px_0] [&_span]:h-[3px] [&_span]:[flex:1] [&_span]:[background:#ddd] [&_span]:rounded-[8px] [&_span.seen]:[background:#22b162]"
        aria-label={`Story ${index + 1} of ${stories.length}`}
      >
        {stories.map((story, position) => (
          <span key={story.id} className={position <= index ? "seen" : ""} />
        ))}
      </div>
      <div
        className="whazz-story-media [height:min(52dvh,_480px)] grid place-items-center [background:#101010] rounded-[12px] overflow-hidden [color:white] [&_img]:w-[100%] [&_img]:h-[100%] [&_img]:min-h-[0] [&_img]:object-contain [&_video]:w-[100%] [&_video]:h-[100%] [&_video]:min-h-[0] [&_video]:object-contain"
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" && index > 0) move(index - 1);
          if (event.key === "ArrowRight" && index < stories.length - 1)
            move(index + 1);
        }}
      >
        {failed ? (
          <p role="alert">This story’s media could not load.</p>
        ) : post.mediaType === "VIDEO" ? (
          <video
            key={post.id}
            src={assetUrl(post.mediaUrl)}
            controls
            playsInline
            preload="metadata"
            onError={() => setFailed(true)}
          />
        ) : (
          <img
            src={assetUrl(post.mediaUrl)}
            alt={post.title}
            onError={() => setFailed(true)}
          />
        )}
      </div>
      <h3 className="mt-4 font-semibold">{post.title}</h3>
      <p className="mt-2 whitespace-pre-wrap text-sm text-gray-600">
        {post.caption}
      </p>
      <div className="whazz-story-view-actions flex justify-between items-center mt-[18px] [color:#147b46] [&_button]:p-[8px]">
        <button
          aria-label="Previous story"
          disabled={index === 0}
          onClick={() => move(index - 1)}
        >
          <ChevronLeft />
        </button>
        <Link to={`/vendors/${post.merchant.userId}`} onClick={onClose}>
          Visit store
        </Link>
        <button
          aria-label="Next story"
          disabled={index === stories.length - 1}
          onClick={() => move(index + 1)}
        >
          <ChevronRight />
        </button>
      </div>
    </StoryDialog>
  );
}
export function WhazzStories() {
  const feed = useStories();
  const [viewing, setViewing] = useState<number | null>(null);
  return (
    <section
      className="whazz-stories [margin:0_0_32px] [color:#242424] [&_h2]:text-[20px] [&_h2]:font-bold [&_h2]:mb-[16px] [&_>_p]:text-[13px] [&_>_p]:[color:#777] [&_>_p]:mb-[12px]"
      aria-label="Whazz Stories"
    >
      <h2>Whazz Stories</h2>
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
        <p>Merchant Stories will appear here.</p>
      )}
      <div className="whazz-story-row flex gap-[18px] overflow-x-auto [padding:2px_0_6px]">
        {feed.items.map((post, index) => (
          <button
            key={post.id}
            className="whazz-story-bubble [flex:0_0_88px] grid gap-[8px] text-center text-[12px] cursor-pointer [&_>_span:last-child]:overflow-hidden [&_>_span:last-child]:whitespace-nowrap [&_>_span:last-child]:[text-overflow:ellipsis] max-[700px]:[flex-basis:72px]"
            onClick={() => setViewing(index)}
            aria-label={`View ${post.title} from ${post.merchant.storeName}`}
          >
            <span className="whazz-story-ring w-[88px] h-[88px] [border:3px_solid_#22b162] rounded-[50%] p-[3px] block overflow-hidden [&_img]:w-[100%] [&_img]:h-[100%] [&_img]:object-cover [&_img]:rounded-[50%] [&_video]:w-[100%] [&_video]:h-[100%] [&_video]:object-cover [&_video]:rounded-[50%] max-[700px]:w-[72px] max-[700px]:h-[72px]">
              {post.mediaType === "VIDEO" ? (
                <video
                  src={assetUrl(post.mediaUrl)}
                  muted
                  playsInline
                  preload="metadata"
                />
              ) : (
                <img src={assetUrl(post.mediaUrl)} alt="" loading="lazy" />
              )}
            </span>
            <span>{post.title}</span>
          </button>
        ))}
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
          stories={feed.items}
          initial={viewing}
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
  mode,
  onModeChange,
}: {
  merchantId: string;
  mode: StoryMode;
  onModeChange: (mode: StoryMode) => void;
}) {
  const feed = useStories(merchantId);
  const [editing, setEditing] = useState<Story>();
  const [viewing, setViewing] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const latest = feed.items[0];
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
      <div className="merchant-story-control absolute top-[28px] left-[20px] w-[180px] h-[180px] z-[1] max-[700px]:w-[112px] max-[700px]:h-[112px] max-[700px]:top-[20px] max-[700px]:left-[15px]">
        <button
          className="merchant-story-avatar grid place-items-center w-[100%] h-[100%] p-[0] [color:#22b162] [background:#f5f5f5] [border:5px_solid_#22b162] rounded-[50%] overflow-hidden [&_img]:w-[100%] [&_img]:h-[100%] [&_img]:object-cover [&_video]:w-[100%] [&_video]:h-[100%] [&_video]:object-cover max-[700px]:[border-width:3px]"
          aria-label={latest ? "View your Stories" : "Add Story"}
          onClick={() => onModeChange(latest ? "view" : "create")}
        >
          {latest ? (
            latest.mediaType === "VIDEO" ? (
              <video
                src={assetUrl(latest.mediaUrl)}
                muted
                playsInline
                preload="metadata"
              />
            ) : (
              <img src={assetUrl(latest.mediaUrl)} alt="Your latest Story" />
            )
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
        <StoryViewer stories={feed.items} onClose={close} />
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
            {feed.items.map((story, index) => (
              <article key={story.id}>
                <strong>{story.title}</strong>
                <p>{story.caption}</p>
                <div>
                  <button onClick={() => setViewing(index)}>View Story</button>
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
          stories={feed.items}
          initial={viewing}
          onClose={() => setViewing(null)}
        />
      )}
    </>
  );
}
