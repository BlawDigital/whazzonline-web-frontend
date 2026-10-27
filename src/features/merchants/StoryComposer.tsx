import { useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, Music2, RefreshCw, X } from "lucide-react";
import { sellerRequest } from "../seller/api/sellerApi";
export function StoryComposer({
  token,
  onSaved,
  onClose,
}: {
  token: string;
  onSaved: () => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  const [step, setStep] = useState<"capture" | "preview" | "details">(
      "capture",
    ),
    [media, setMedia] = useState<File | null>(null),
    [music, setMusic] = useState<File | null>(null),
    [preview, setPreview] = useState(""),
    [musicPreview, setMusicPreview] = useState(""),
    [title, setTitle] = useState(""),
    [caption, setCaption] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [cameraActive, setCameraActive] = useState(false),
    [recording, setRecording] = useState(false),
    [facing, setFacing] = useState<"user" | "environment">("environment");
  const camera = useRef<HTMLVideoElement>(null),
    stream = useRef<MediaStream | null>(null),
    recorder = useRef<MediaRecorder | null>(null),
    hold = useRef<ReturnType<typeof setTimeout> | null>(null),
    limit = useRef<ReturnType<typeof setTimeout> | null>(null),
    held = useRef(false),
    lock = useRef(false),
    mounted = useRef(true);
  function stopCamera() {
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    setCameraActive(false);
  }
  useEffect(() => {
    mounted.current = true;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      mounted.current = false;
      document.body.style.overflow = overflow;
      stream.current?.getTracks().forEach((track) => track.stop());
      if (hold.current) clearTimeout(hold.current);
      if (limit.current) clearTimeout(limit.current);
      if (recorder.current?.state === "recording") recorder.current.stop();
    };
  }, []);
  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);
  useEffect(() => {
    if (!musicPreview) return;
    return () => URL.revokeObjectURL(musicPreview);
  }, [musicPreview]);
  function choose(file?: File) {
    if (!file) return;
    if (!/^(image|video)\//.test(file.type) || file.size > 50 * 1024 * 1024) {
      setError("Choose an image or video smaller than 50 MB.");
      return;
    }
    setError("");
    setMedia(file);
    setPreview(URL.createObjectURL(file));
    setStep("preview");
    stopCamera();
  }
  async function openCamera(nextFacing = facing) {
    setError("");
    stream.current?.getTracks().forEach((track) => track.stop());
    try {
      let result: MediaStream;
      try {
        result = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: nextFacing },
          audio: true,
        });
      } catch {
        result = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: nextFacing },
          audio: false,
        });
      }
      if (!mounted.current) {
        result.getTracks().forEach((track) => track.stop());
        return;
      }
      stream.current = result;
      setCameraActive(true);
      if (camera.current) {
        camera.current.srcObject = result;
        await camera.current.play();
      }
    } catch {
      setCameraActive(false);
      setError(
        "Camera access is unavailable. Allow camera permission or upload a photo or video.",
      );
    }
  }
  function photo() {
    const video = camera.current;
    if (!video?.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (blob && mounted.current)
          choose(new File([blob], "story.jpg", { type: "image/jpeg" }));
      },
      "image/jpeg",
      0.9,
    );
  }
  function startRecording() {
    if (!stream.current || typeof MediaRecorder === "undefined") {
      setError(
        "Video recording is unavailable in this browser. Upload a video instead.",
      );
      return;
    }
    held.current = true;
    try {
      const chunks: BlobPart[] = [],
        mime = ["video/mp4", "video/webm;codecs=vp8", "video/webm"].find(
          (value) => MediaRecorder.isTypeSupported(value),
        );
      const current = new MediaRecorder(
        stream.current,
        mime ? { mimeType: mime } : undefined,
      );
      recorder.current = current;
      current.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      current.onstop = () => {
        if (limit.current) clearTimeout(limit.current);
        if (!mounted.current) return;
        setRecording(false);
        const type = current.mimeType.split(";")[0] || "video/webm";
        choose(
          new File(chunks, type === "video/mp4" ? "story.mp4" : "story.webm", {
            type,
          }),
        );
      };
      current.start();
      setRecording(true);
      limit.current = setTimeout(() => {
        if (current.state === "recording") current.stop();
      }, 30000);
    } catch {
      setError("Unable to record. Try uploading a video.");
    }
  }
  function shutterDown() {
    held.current = false;
    hold.current = setTimeout(startRecording, 350);
  }
  function shutterUp() {
    if (hold.current) clearTimeout(hold.current);
    if (recorder.current?.state === "recording") recorder.current.stop();
    else if (!held.current) photo();
  }
  async function publish() {
    if (lock.current || !media || title.trim().length < 2) return;
    lock.current = true;
    setBusy(true);
    setError("");
    const body = new FormData();
    body.set("kind", "STORY");
    body.set("topic", "UPDATE");
    body.set("title", title.trim());
    body.set("caption", caption.trim());
    body.set("media", media);
    if (music) body.set("music", music);
    try {
      await sellerRequest("/merchants/content", token, "POST", body);
      onSaved();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to publish Story. Your preview is still here; please retry.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy && !recording) onClose();
      }}
      aria-modal="true"
      aria-label="Add to story"
      className="fixed inset-0 m-0 h-[100dvh] max-h-none w-screen max-w-none border-0 p-0 z-[1100] flex flex-col bg-[#172422] text-white"
    >
      <header className="z-10 flex items-center justify-between p-4 sm:p-8">
        <button
          disabled={busy || recording}
          onClick={onClose}
          className="flex min-h-11 items-center gap-3"
        >
          <X /> Add to story
        </button>
        {step !== "capture" && (
          <label className="flex cursor-pointer items-center gap-2 rounded-full bg-black/40 px-4 py-3 text-sm">
            <Music2 className="text-green-400" />
            {music ? "Change music" : "Add music"}
            <input
              type="file"
              accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/wav,audio/ogg"
              className="sr-only"
              disabled={busy}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                if (file.size > 10 * 1024 * 1024)
                  setError("Choose music smaller than 10 MB.");
                else {
                  setMusic(file);
                  setMusicPreview(URL.createObjectURL(file));
                  setError("");
                }
                event.target.value = "";
              }}
            />
          </label>
        )}
      </header>
      <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-black">
        {step === "capture" ? (
          <>
            <video
              ref={camera}
              autoPlay
              muted
              playsInline
              className={`h-full w-full object-cover ${cameraActive ? "" : "hidden"}`}
            />
            {!cameraActive && (
              <div className="px-6 text-center">
                <Camera size={48} className="mx-auto mb-5 text-white/60" />
                <p>Capture a moment for your store.</p>
                <button
                  className="mt-5 rounded-full bg-[#22b162] px-6 py-3"
                  onClick={() => void openCamera()}
                >
                  Enable camera
                </button>
              </div>
            )}
            <div className="absolute bottom-8 left-0 right-0 px-5 text-center">
              <p className="mb-5 text-sm">
                {recording
                  ? "Recording… release to finish (up to 30 seconds)"
                  : "Hold for video, tap for photo"}
              </p>
              <div className="flex items-center justify-center gap-8 sm:gap-24">
                <label className="grid cursor-pointer place-items-center gap-2 text-sm">
                  <ImagePlus size={28} /> Upload
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm"
                    className="sr-only"
                    disabled={recording}
                    onChange={(event) => {
                      choose(event.target.files?.[0]);
                      event.target.value = "";
                    }}
                  />
                </label>
                <button
                  aria-label="Capture story"
                  disabled={!cameraActive}
                  onPointerDown={(event) => {
                    event.currentTarget.setPointerCapture(event.pointerId);
                    shutterDown();
                  }}
                  onPointerUp={shutterUp}
                  onPointerCancel={() => {
                    if (hold.current) clearTimeout(hold.current);
                    if (recorder.current?.state === "recording")
                      recorder.current.stop();
                  }}
                  className={`h-20 w-20 touch-none rounded-full border-[5px] border-white p-1 disabled:opacity-40 ${recording ? "bg-red-500" : "bg-white bg-clip-content"}`}
                />
                <button
                  disabled={!cameraActive || recording}
                  onClick={() => {
                    const next =
                      facing === "environment" ? "user" : "environment";
                    setFacing(next);
                    void openCamera(next);
                  }}
                  className="grid gap-2 text-sm"
                >
                  <RefreshCw className="mx-auto text-green-400" />
                  Switch
                </button>
              </div>
            </div>
          </>
        ) : media?.type.startsWith("video/") ? (
          <video
            src={preview}
            controls
            playsInline
            className="h-full w-full object-contain"
          />
        ) : (
          <img
            src={preview}
            alt="Your Story preview"
            className="h-full w-full object-contain"
          />
        )}
        {step === "details" && (
          <div className="absolute inset-0 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void publish();
              }}
              className="w-full max-w-[640px] rounded-3xl bg-white p-6 text-[#242424] sm:p-12"
            >
              <div className="mb-6 flex justify-between">
                <h2 className="text-lg font-semibold">Publish your Story</h2>
                <button
                  type="button"
                  disabled={busy}
                  aria-label="Back to preview"
                  onClick={() => setStep("preview")}
                >
                  <X />
                </button>
              </div>
              <label className="block text-sm">
                Title
                <input
                  required
                  minLength={2}
                  maxLength={120}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Heading"
                  className="mt-2 w-full rounded-xl bg-gray-50 p-4"
                />
              </label>
              <label className="mt-6 block text-sm">
                Brief description
                <textarea
                  maxLength={3000}
                  value={caption}
                  onChange={(event) => setCaption(event.target.value)}
                  placeholder="Describe your story"
                  rows={4}
                  className="mt-2 w-full resize-y rounded-xl bg-gray-50 p-4"
                />
              </label>
              <p className="mt-3 text-xs text-gray-500">
                Your Story disappears 24 hours after publishing.
              </p>
              {error && (
                <p role="alert" className="mt-4 text-sm text-red-600">
                  {error}
                </p>
              )}
              <button
                disabled={busy}
                className="mt-8 w-full rounded-full bg-[#22b162] py-4 text-white disabled:opacity-50"
              >
                {busy ? "Publishing…" : "Send"}
              </button>
            </form>
          </div>
        )}
      </div>
      {step !== "details" && error && (
        <p role="alert" className="px-5 py-3 text-sm text-red-300">
          {error}
        </p>
      )}
      {step === "preview" && (
        <footer className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-8">
          <button
            onClick={() => {
              setStep("capture");
              setMedia(null);
              setPreview("");
            }}
            className="rounded-full border border-white/30 px-5 py-3"
          >
            Retake / upload again
          </button>
          {music && (
            <button
              onClick={() => {
                setMusic(null);
                setMusicPreview("");
              }}
              className="text-sm"
            >
              Remove {music.name}
            </button>
          )}
          <button
            onClick={() => setStep("details")}
            className="ml-auto rounded-full bg-[#22b162] px-8 py-3"
          >
            Next
          </button>
        </footer>
      )}
      {musicPreview && (
        <audio
          src={musicPreview}
          controls
          className="mx-auto mb-3 max-w-full"
        />
      )}
    </dialog>
  );
}
