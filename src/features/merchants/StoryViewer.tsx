import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { assetUrl } from "../seller/api/sellerApi";
import { MediaImage } from "../../shared/media/MediaImage";
import {
  activeStory,
  STORY_IMAGE_DURATION,
  STORY_LIFETIME,
  storyAge,
  type Story,
} from "./storyModels";
import { firstUnseenStory, storyGesture } from "./storyPlayback";
import { useStatusViews } from "../../shared/media/statusViews";

export function StoryViewer({
  stories: incomingStories,
  initial = 0,
  onClose,
  onAction,
  actionLabel = "Visit store",
  actionDisabled = false,
  expires = true,
  showDate = true,
  renderDetails,
  viewKind = "story",
  resumeUnseen = true,
}: {
  stories: Story[];
  initial?: number;
  onClose: () => void;
  onAction?: (story: Story) => void;
  actionLabel?: string | ((story: Story) => string);
  actionDisabled?: boolean | ((story: Story) => boolean);
  expires?: boolean;
  showDate?: boolean;
  renderDetails?: (story: Story) => React.ReactNode;
  viewKind?: "story" | "offer";
  resumeUnseen?: boolean;
}) {
  // Keep playback stable while the feed refreshes or removes expired items.
  const [stories] = useState(() => incomingStories);
  const { isViewed, markViewed } = useStatusViews(viewKind);
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(() =>
    resumeUnseen
      ? firstUnseenStory(stories, initial, isViewed)
      : Math.max(0, Math.min(initial, stories.length - 1)),
  );
  const [progress, setProgress] = useState(0),
    [paused, setPaused] = useState(false),
    [holding, setHolding] = useState(false);
  const [hidden, setHidden] = useState(document.hidden),
    [ready, setReady] = useState(false),
    [failed, setFailed] = useState(false);
  const [muted, setMuted] = useState(true),
    [playBlocked, setPlayBlocked] = useState(false);
  const video = useRef<HTMLVideoElement>(null),
    audio = useRef<HTMLAudioElement>(null);
  const completed = useRef(false),
    elapsed = useRef(0);
  const pointer = useRef<{
    id: number;
    x: number;
    y: number;
    at: number;
    storyId: string;
  } | null>(null);
  const backdropPress = useRef(false);
  const close = useRef(onClose),
    advance = useRef(() => { }),
    previous = useRef(() => { });
  const post = stories[index];
  const activeId = useRef(post?.id);
  const currentIndex = useRef(index);
  const stopped = paused || holding || hidden;
  useEffect(() => {
    if (post && post.mediaType !== "VIDEO" && ready && !failed && !hidden)
      markViewed(post.id, post.expiresAt);
  }, [post, ready, failed, hidden, playBlocked, markViewed]);
  const move = useCallback(
    (next: number) => {
      if (next >= stories.length) {
        completed.current = true;
        close.current();
        return;
      }
      const target = Math.max(0, next);
      if (target === currentIndex.current) return;
      currentIndex.current = target;
      activeId.current = stories[target].id;
      completed.current = false;
      elapsed.current = 0;
      setProgress(0);
      setReady(false);
      setFailed(false);
      setPlayBlocked(false);
      setHolding(false);
      setPaused(false);
      pointer.current = null;
      setIndex(target);
    },
    [stories],
  );
  const advanceFrom = useCallback(
    (storyId: string | undefined) => {
      if (activeId.current !== storyId || completed.current) return;
      completed.current = true;
      move(currentIndex.current + 1);
    },
    [move],
  );
  useLayoutEffect(() => {
    close.current = onClose;
    previous.current = () => move(currentIndex.current - 1);
    advance.current = () => advanceFrom(activeId.current);
  });
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const visibility = () => setHidden(document.hidden);
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        advance.current();
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        previous.current();
      }
      if (
        event.code === "Space" &&
        !(
          event.target instanceof HTMLElement &&
          event.target.closest("button,a")
        )
      ) {
        event.preventDefault();
        setPaused((value) => !value);
      }
    };
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("keydown", keyboard);
    return () => {
      element?.close();
      document.body.style.overflow = overflow;
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("keydown", keyboard);
    };
  }, []);
  useEffect(() => {
    if (!post) {
      close.current();
      return;
    }
    if (!expires && !post.expiresAt) return;
    const remaining =
      (post.expiresAt
        ? Date.parse(post.expiresAt)
        : Date.parse(post.createdAt) + STORY_LIFETIME) - Date.now();
    if (!Number.isFinite(remaining) || remaining <= 0) {
      advanceFrom(post.id);
      return;
    }
    const expiresAt = Date.now() + remaining;
    const timer = window.setInterval(
      () => {
        if (Date.now() >= expiresAt) advanceFrom(post.id);
      },
      Math.min(remaining, 60_000),
    );
    return () => clearInterval(timer);
  }, [post, expires, advanceFrom]);
  useEffect(() => {
    if (!post || !ready || stopped || failed || post.mediaType === "VIDEO")
      return;
    let before = performance.now();
    const timer = window.setInterval(() => {
      if (activeId.current !== post.id || pointer.current) return;
      if (expires && !activeStory(post)) {
        advanceFrom(post.id);
        return;
      }
      const now = performance.now();
      elapsed.current += now - before;
      before = now;
      setProgress(Math.min(1, elapsed.current / STORY_IMAGE_DURATION));
      if (elapsed.current >= STORY_IMAGE_DURATION) advanceFrom(post.id);
    }, 50);
    return () => clearInterval(timer);
  }, [post, ready, stopped, failed, expires, advanceFrom]);
  useEffect(() => {
    const players = [video.current, audio.current];
    let active = true;
    for (const player of players) {
      if (!player) continue;
      player.muted = muted || (player === video.current && !!post?.musicUrl);
      if (stopped || !ready || failed) player.pause();
      else
        void player.play().catch(() => {
          if (active && player === video.current) setPlayBlocked(true);
        });
    }
    return () => {
      active = false;
    };
  }, [post?.id, post?.musicUrl, stopped, ready, muted, failed]);
  if (!post) return null;
  return (
    <dialog
      ref={dialog}
      aria-modal="true"
      aria-label={`${post.merchant.storeName} Stories`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && backdropPress.current)
          onClose();
      }}
      onPointerDown={(event) => {
        backdropPress.current = event.target === event.currentTarget;
      }}
      className="whazz-story-viewer [--story-width:min(47vw,72dvh)] overflow-hidden [&::backdrop]:bg-transparent [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-white [&_button:focus-visible]:outline-offset-4 [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-white [&_a:focus-visible]:outline-offset-4 fixed inset-0 z-[1000] m-0 h-[100dvh] max-h-none w-screen max-w-none border-0 bg-black/80 p-0 text-white"
    >
      <button
        autoFocus
        aria-label="Close Stories"
        onClick={onClose}
        className="whazz-story-close absolute right-[2.5vw] top-[4.5dvh] z-30 p-1 text-white max-[700px]:right-2.5 max-[700px]:top-[max(26px,env(safe-area-inset-top))] max-[700px]:[&_svg]:size-[30px]"
      >
        <X size={64} strokeWidth={1.4} />
      </button>
      <button
        aria-label="Previous story"
        disabled={index === 0}
        onClick={() => move(index - 1)}
        className="whazz-story-arrow absolute top-1/2 z-20 grid size-16 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white disabled:cursor-default disabled:opacity-30 max-[700px]:hidden whazz-story-previous left-[calc((100vw_-_var(--story-width))_/_2_-_9vw)]"
      >
        <ChevronLeft size={36} />
      </button>
      <div
        className="whazz-story-stage relative mx-auto mt-[5.3dvh] h-[83dvh] w-[var(--story-width)] touch-none select-none overflow-hidden bg-[#101817] max-[700px]:m-0 max-[700px]:h-dvh max-[700px]:w-full"
        onContextMenu={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          if (
            event.button !== 0 ||
            (event.target as HTMLElement).closest("button,a")
          )
            return;
          event.currentTarget.setPointerCapture(event.pointerId);
          pointer.current = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            at: performance.now(),
            storyId: post.id,
          };
          setHolding(true);
        }}
        onPointerUp={(event) => {
          const press = pointer.current;
          pointer.current = null;
          setHolding(false);
          if (
            !press ||
            press.id !== event.pointerId ||
            press.storyId !== activeId.current
          )
            return;
          if (event.currentTarget.hasPointerCapture(event.pointerId))
            event.currentTarget.releasePointerCapture(event.pointerId);
          const gesture = storyGesture(
            press,
            { x: event.clientX, y: event.clientY, at: performance.now() },
            event.currentTarget.getBoundingClientRect(),
          );
          if (gesture === "previous") previous.current();
          if (gesture === "next") advanceFrom(press.storyId);
        }}
        onPointerCancel={() => {
          pointer.current = null;
          setHolding(false);
        }}
        onLostPointerCapture={() => {
          pointer.current = null;
          setHolding(false);
        }}
      >
        {failed ? (
          <div
            role="alert"
            className="grid h-full place-content-center gap-4 p-10 text-center"
          >
            <p>This story could not load.</p>
            <button
              className="rounded-full bg-white/15 px-6 py-3"
              onClick={() => advance.current()}
            >
              Continue to next story
            </button>
          </div>
        ) : post.mediaType === "VIDEO" ? (
          <video
            key={post.id}
            ref={video}
            src={assetUrl(post.mediaUrl)}
            autoPlay
            muted
            playsInline
            onLoadedData={() => {
              if (activeId.current === post.id) setReady(true);
            }}
            onCanPlay={() => {
              if (activeId.current === post.id) setReady(true);
            }}
            onWaiting={() => {
              if (activeId.current === post.id) setReady(false);
            }}
            onPlaying={() => {
              if (activeId.current !== post.id) return;
              setReady(true);
              setPlayBlocked(false);
              if (!document.hidden) markViewed(post.id, post.expiresAt);
            }}
            onTimeUpdate={(event) => {
              const player = event.currentTarget;
              if (activeId.current !== post.id) return;
              if (player.duration > 0)
                setProgress(Math.min(1, player.currentTime / player.duration));
            }}
            onEnded={() => advanceFrom(post.id)}
            onError={() => {
              if (activeId.current === post.id) setFailed(true);
            }}
            className="whazz-story-media pointer-events-none h-full w-full object-contain"
          />
        ) : (
          <img
            key={post.id}
            src={assetUrl(post.mediaUrl)}
            alt={post.title}
            onLoad={() => {
              if (activeId.current === post.id) setReady(true);
            }}
            onError={() => {
              if (activeId.current === post.id) setFailed(true);
            }}
            draggable={false}
            className="whazz-story-media pointer-events-none h-full w-full object-contain"
          />
        )}
        <div className="whazz-story-top absolute inset-x-0 top-0 z-10 bg-gradient-to-b from-black/20 to-transparent px-[max(20px,11%)] py-3.5 max-[700px]:px-3.5 max-[700px]:pt-[max(14px,env(safe-area-inset-top))] max-[700px]:[&>div:last-child]:pr-9">
          <div
            className="flex gap-3"
            aria-label={`Story ${index + 1} of ${stories.length}`}
          >
            {stories.map((story, position) => (
              <button
                key={story.id}
                aria-label={`View story ${position + 1}`}
                aria-current={position === index ? "step" : undefined}
                onClick={() => move(position)}
                className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-white"
              >
                <span
                  className="block h-full bg-[#22b162]"
                  style={{
                    width: `${position < index ? 100 : position === index ? progress * 100 : 0}%`,
                  }}
                />
              </button>
            ))}
          </div>
          <div className="mt-5 flex items-center gap-4">
            <MediaImage
              src={post.merchant.logoUrl}
              kind="avatar"
              alt=""
              className="h-12 w-12 rounded-full object-cover sm:h-14 sm:w-14"
            />

            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-semibold">
                {post.merchant.storeName}
              </p>

              <time
                dateTime={post.createdAt}
                className="block text-sm text-white/85"
              >
                {showDate && storyAge(post.createdAt)}
              </time>
            </div>
          </div>

          {/* Story title: left-aligned, below store details */}
          {post.title?.trim() && (
            <div className="mt-6 px-1">
              <p className="text-left text-lg font-semibold leading-snug text-white whitespace-pre-wrap break-words">
                {post.title}
              </p>
            </div>
          )}
        </div>
        {renderDetails && (
          <div
            className="absolute bottom-24 left-5 right-5 z-10"
            onPointerEnter={() => setPaused(true)}
            onPointerLeave={() => setPaused(false)}
          >
            {renderDetails(post)}
          </div>
        )}
        <div className="whazz-story-bottom absolute inset-x-[3%] bottom-[2.5%] z-10 flex items-center justify-between gap-4 max-[700px]:inset-x-4 max-[700px]:bottom-[max(24px,env(safe-area-inset-bottom))]">
          <div className="flex items-center gap-2">
            <button
              aria-label={paused ? "Resume story" : "Pause story"}
              onClick={() => setPaused((value) => !value)}
              className="whazz-story-playback sr-only focus:not-sr-only focus:rounded-full focus:bg-black/50 focus:p-3"
            >
              {paused ? <Play size={20} /> : <Pause size={20} />}
            </button>
            {(post.musicUrl || post.mediaType === "VIDEO") && (
              <button
                aria-label={muted ? "Enable sound" : "Mute story"}
                onClick={() => setMuted((value) => !value)}
                className="rounded-full bg-black/40 p-3"
              >
                {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
            )}
          </div>
          {onAction ? (
            <button
              disabled={
                typeof actionDisabled === "function"
                  ? actionDisabled(post)
                  : actionDisabled
              }
              onClick={() => onAction(post)}
              className="whazz-story-shop inline-flex min-h-12 min-w-40 items-center justify-center rounded-full bg-[#22b162] px-8 py-2.5 text-base font-semibold text-white disabled:opacity-60 disabled:cursor-default"
            >
              {typeof actionLabel === "function"
                ? actionLabel(post)
                : actionLabel}
            </button>
          ) : (
            <Link
              to={`/vendors/${encodeURIComponent(post.merchant.userId)}`}
              onClick={onClose}
              className="whazz-story-shop inline-flex min-h-12 min-w-40 items-center justify-center rounded-full bg-[#22b162] px-8 py-2.5 text-base font-semibold text-white"
            >
              {typeof actionLabel === "function"
                ? actionLabel(post)
                : actionLabel}
            </Link>
          )}
        </div>
        {post.caption?.trim() && (
          <div className="whazz-story-caption absolute inset-x-5 bottom-[100px] z-10 mx-auto max-w-[90%] rounded-xl bg-black/55 px-4 py-3 text-center text-sm leading-relaxed text-white whitespace-pre-wrap break-words max-h-[25%] overflow-y-auto">
            {post.caption}
          </div>
        )}
        {!ready && !failed && (
          <p
            role="status"
            className="absolute inset-0 grid place-items-center bg-black/20 text-sm"
          >
            Loading story…
          </p>
        )}
        {playBlocked && !failed && (
          <button
            aria-label="Play story video"
            className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/60 p-5"
            onClick={() => {
              void video.current
                ?.play()
                .then(() => setPlayBlocked(false))
                .catch(() => setPlayBlocked(true));
            }}
          >
            <Play size={32} />
          </button>
        )}
      </div>
      <button
        aria-label="Next story"
        onClick={() => advance.current()}
        className="whazz-story-arrow absolute top-1/2 z-20 grid size-16 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white disabled:cursor-default disabled:opacity-30 max-[700px]:hidden whazz-story-next right-[calc((100vw_-_var(--story-width))_/_2_-_9vw)]"
      >
        <ChevronRight size={36} />
      </button>
    </dialog>
  );
}