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
import {
  activeStory,
  STORY_IMAGE_DURATION,
  STORY_LIFETIME,
  type Story,
} from "./storyModels";
export function StoryViewer({
  stories,
  initial = 0,
  onClose,
}: {
  stories: Story[];
  initial?: number;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  const [index, setIndex] = useState(initial),
    [progress, setProgress] = useState(0),
    [paused, setPaused] = useState(false),
    [hidden, setHidden] = useState(document.hidden),
    [ready, setReady] = useState(false),
    [failed, setFailed] = useState(false),
    [muted, setMuted] = useState(true);
  const completed = useRef(false);
  const elapsed = useRef(0),
    video = useRef<HTMLVideoElement>(null),
    audio = useRef<HTMLAudioElement>(null),
    close = useRef(onClose);
  const post = stories[index];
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
    setPaused(false);
    setIndex(Math.max(0, next));
  }
  const advance = useRef(() => {}),
    previous = useRef(() => {});
  useLayoutEffect(() => {
    close.current = onClose;
    previous.current = () => move(index - 1);
    advance.current = () => {
      if (completed.current) return;
      completed.current = true;
      move(index + 1);
    };
  });
  useEffect(() => {
    const listener = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", listener);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("visibilitychange", listener);
      document.body.style.overflow = overflow;
    };
  }, []);
  useLayoutEffect(() => {
    completed.current = false;
    if (audio.current) audio.current.currentTime = 0;
  }, [post?.id]);
  useEffect(() => {
    if (!post) {
      close.current();
      return;
    }
    const remaining =
      (post.expiresAt
        ? Date.parse(post.expiresAt)
        : Date.parse(post.createdAt) + STORY_LIFETIME) - Date.now();
    if (!Number.isFinite(remaining) || remaining <= 0) {
      advance.current();
      return;
    }
    const expiry = window.setTimeout(() => advance.current(), remaining);
    return () => clearTimeout(expiry);
  }, [post]);
  useEffect(() => {
    if (!post || !ready || paused || hidden || failed) return;
    let previous = performance.now();
    const timer = window.setInterval(() => {
      if (!activeStory(post)) {
        advance.current();
        return;
      }
      if (post.mediaType === "VIDEO") return;
      const now = performance.now();
      elapsed.current += now - previous;
      previous = now;
      setProgress(Math.min(1, elapsed.current / STORY_IMAGE_DURATION));
      if (elapsed.current >= STORY_IMAGE_DURATION) advance.current();
    }, 50);
    return () => clearInterval(timer);
  }, [post, ready, paused, hidden, failed]);
  useEffect(() => {
    const players = [video.current, audio.current];
    for (const player of players) {
      if (!player) continue;
      player.muted = muted || (player === video.current && !!post?.musicUrl);
      if (paused || hidden || !ready) player.pause();
      else void player.play().catch(() => {});
    }
  }, [post?.id, post?.musicUrl, paused, hidden, ready, muted]);
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") close.current();
      if (event.key === "ArrowRight") advance.current();
      if (event.key === "ArrowLeft") previous.current();
      if (event.code === "Space") {
        event.preventDefault();
        setPaused((value) => !value);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  if (!post) return null;
  return (
    <dialog
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      aria-modal="true"
      aria-label={`${post.merchant.storeName} Stories`}
      className="fixed inset-0 m-0 h-[100dvh] max-h-none w-screen max-w-none border-0 p-0 z-[1000] flex flex-col bg-[#101817] text-white sm:items-center"
    >
      <div className="flex min-h-0 w-full max-w-[540px] flex-1 flex-col p-3 sm:p-5">
        <div
          className="mb-4 flex gap-1"
          aria-label={`Story ${index + 1} of ${stories.length}`}
        >
          {stories.map((story, position) => (
            <button
              key={story.id}
              aria-label={`View story ${position + 1}`}
              onClick={() => move(position)}
              className="h-1 flex-1 overflow-hidden rounded bg-white/30"
            >
              <span
                className="block h-full bg-white"
                style={{
                  width: `${position < index ? 100 : position === index ? progress * 100 : 0}%`,
                }}
              />
            </button>
          ))}
        </div>
        <div className="mb-3 flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{post.merchant.storeName}</p>
            <p className="text-xs text-white/60">
              {new Date(post.createdAt).toLocaleString()}
            </p>
          </div>
          <button
            aria-label={paused ? "Resume story" : "Pause story"}
            onClick={() => setPaused((value) => !value)}
            className="p-2"
          >
            {paused ? <Play /> : <Pause />}
          </button>
          <button
            aria-label={muted ? "Enable sound" : "Mute story"}
            onClick={() => setMuted((value) => !value)}
            className="p-2"
          >
            {muted ? <VolumeX /> : <Volume2 />}
          </button>
          <button aria-label="Close Stories" onClick={onClose} className="p-2">
            <X />
          </button>
        </div>
        <div
          className="relative grid min-h-0 flex-1 place-items-center overflow-hidden rounded-xl bg-black"
          onPointerDown={() => setPaused(true)}
          onPointerUp={() => setPaused(false)}
          onPointerCancel={() => setPaused(false)}
        >
          {failed ? (
            <p role="alert" className="p-6 text-center">
              This story could not load. Use Next to continue.
            </p>
          ) : post.mediaType === "VIDEO" ? (
            <video
              key={post.id}
              ref={video}
              src={assetUrl(post.mediaUrl)}
              autoPlay
              muted
              playsInline
              onLoadedData={() => setReady(true)}
              onTimeUpdate={(event) => {
                const player = event.currentTarget;
                if (player.duration > 0)
                  setProgress(player.currentTime / player.duration);
              }}
              onEnded={() => advance.current()}
              onError={() => setFailed(true)}
              className="h-full w-full object-contain"
            />
          ) : (
            <img
              key={post.id}
              src={assetUrl(post.mediaUrl)}
              alt={post.title}
              onLoad={() => setReady(true)}
              onError={() => setFailed(true)}
              className="h-full w-full object-contain"
            />
          )}
        </div>
        {post.musicUrl && (
          <audio
            key={`music-${post.id}`}
            ref={audio}
            src={assetUrl(post.musicUrl)}
            loop
            preload="auto"
          />
        )}
        <h2 className="mt-4 font-semibold">{post.title}</h2>
        <p className="mt-1 max-h-24 overflow-y-auto whitespace-pre-wrap text-sm text-white/80">
          {post.caption}
        </p>
        <div className="mt-4 flex items-center justify-between">
          <button
            aria-label="Previous story"
            disabled={index === 0}
            onClick={() => move(index - 1)}
            className="p-3 disabled:opacity-30"
          >
            <ChevronLeft />
          </button>
          <Link to={`/vendors/${post.merchant.userId}`} onClick={onClose}>
            Visit store
          </Link>
          <button
            aria-label="Next story"
            onClick={() => move(index + 1)}
            className="p-3"
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    </dialog>
  );
}
