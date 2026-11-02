import { useEffect, useLayoutEffect, useRef, useState } from "react";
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
import "./storyViewer.css";

export function StoryViewer({
  stories,
  initial = 0,
  onClose,
  onAction,
  actionLabel = "Visit store",
  actionDisabled = false,
  expires = true,
  showDate = true,
  renderDetails,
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
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(
    Math.max(0, Math.min(initial, stories.length - 1)),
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
  const pointer = useRef<{ id: number; x: number; at: number } | null>(null);
  const close = useRef(onClose),
    advance = useRef(() => {}),
    previous = useRef(() => {});
  const post = stories[index];
  const stopped = paused || holding || hidden;
  function move(next: number) {
    if (next >= stories.length) {
      onClose();
      return;
    }
    if (Math.max(0, next) === index) return;
    elapsed.current = 0;
    setProgress(0);
    setReady(false);
    setFailed(false);
    setPlayBlocked(false);
    setHolding(false);
    setPaused(false);
    pointer.current = null;
    setIndex(Math.max(0, next));
  }
  useLayoutEffect(() => {
    close.current = onClose;
    previous.current = () => move(index - 1);
    advance.current = () => {
      if (!completed.current) {
        completed.current = true;
        move(index + 1);
      }
    };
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
  useLayoutEffect(() => {
    completed.current = false;
  }, [post?.id]);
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
      advance.current();
      return;
    }
    const expiresAt = Date.now() + remaining;
    const timer = window.setInterval(
      () => {
        if (Date.now() >= expiresAt) advance.current();
      },
      Math.min(remaining, 60_000),
    );
    return () => clearInterval(timer);
  }, [post, expires]);
  useEffect(() => {
    if (!post || !ready || stopped || failed || post.mediaType === "VIDEO")
      return;
    let before = performance.now();
    const timer = window.setInterval(() => {
      if (expires && !activeStory(post)) {
        advance.current();
        return;
      }
      const now = performance.now();
      elapsed.current += now - before;
      before = now;
      setProgress(Math.min(1, elapsed.current / STORY_IMAGE_DURATION));
      if (elapsed.current >= STORY_IMAGE_DURATION) advance.current();
    }, 50);
    return () => clearInterval(timer);
  }, [post, ready, stopped, failed, expires]);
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
        if (event.target === event.currentTarget) onClose();
      }}
      className="whazz-story-viewer fixed inset-0 z-[1000] m-0 h-[100dvh] max-h-none w-screen max-w-none border-0 bg-black/80 p-0 text-white"
    >
      <button
        autoFocus
        aria-label="Close Stories"
        onClick={onClose}
        className="whazz-story-close"
      >
        <X size={64} strokeWidth={1.4} />
      </button>
      <button
        aria-label="Previous story"
        disabled={index === 0}
        onClick={() => move(index - 1)}
        className="whazz-story-arrow whazz-story-previous"
      >
        <ChevronLeft size={36} />
      </button>
      <div
        className="whazz-story-stage"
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
            at: performance.now(),
          };
          setHolding(true);
        }}
        onPointerUp={(event) => {
          const press = pointer.current;
          pointer.current = null;
          setHolding(false);
          if (!press || press.id !== event.pointerId) return;
          if (event.currentTarget.hasPointerCapture(event.pointerId))
            event.currentTarget.releasePointerCapture(event.pointerId);
          const delta = event.clientX - press.x;
          if (Math.abs(delta) > 60) {
            if (delta > 0) previous.current();
            else advance.current();
          } else if (performance.now() - press.at < 220) {
            const rect = event.currentTarget.getBoundingClientRect();
            if (event.clientX - rect.left < rect.width * 0.35)
              previous.current();
            else advance.current();
          }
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
            onLoadedData={() => setReady(true)}
            onCanPlay={() => setReady(true)}
            onWaiting={() => setReady(false)}
            onPlaying={() => {
              setReady(true);
              setPlayBlocked(false);
            }}
            onTimeUpdate={(event) => {
              const player = event.currentTarget;
              if (player.duration > 0)
                setProgress(Math.min(1, player.currentTime / player.duration));
            }}
            onEnded={() => advance.current()}
            onError={() => setFailed(true)}
            className="whazz-story-media"
          />
        ) : (
          <img
            key={post.id}
            src={assetUrl(post.mediaUrl)}
            alt={post.title}
            onLoad={() => setReady(true)}
            onError={() => setFailed(true)}
            draggable={false}
            className="whazz-story-media"
          />
        )}
        <div className="whazz-story-top">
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
            <div className="min-w-0">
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
        <div className="whazz-story-bottom">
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
              className="whazz-story-shop disabled:opacity-60 disabled:cursor-default"
            >
              {typeof actionLabel === "function"
                ? actionLabel(post)
                : actionLabel}
            </button>
          ) : (
            <Link
              to={`/vendors/${encodeURIComponent(post.merchant.userId)}`}
              onClick={onClose}
              className="whazz-story-shop"
            >
              {typeof actionLabel === "function"
                ? actionLabel(post)
                : actionLabel}
            </Link>
          )}
        </div>
        <p className="sr-only">{post.caption}</p>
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
        className="whazz-story-arrow whazz-story-next"
      >
        <ChevronRight size={36} />
      </button>
    </dialog>
  );
}
