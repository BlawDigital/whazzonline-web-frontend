
import { useCallback, useEffect, useRef, useState } from "react";

export function useProductCamera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [facingMode, setFacingMode] = useState<
    "environment" | "user"
  >("environment");

  const [cameraError, setCameraError] = useState("");

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(
    async (mode: "environment" | "user"): Promise<boolean> => {
      setCameraError("");

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          "Camera access is unavailable. Use HTTPS or choose a photo from your gallery.",
        );
        return false;
      }

      try {
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;

        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
        });

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        setFacingMode(mode);
        return true;
      } catch {
        setCameraError(
          "Camera unavailable. Allow camera access or choose a photo from your gallery.",
        );
        return false;
      }
    },
    [],
  );

  const switchCamera = useCallback(async () => {
    const nextMode =
      facingMode === "environment" ? "user" : "environment";

    await startCamera(nextMode);
  }, [facingMode, startCamera]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  return {
    videoRef,
    cameraError,
    startCamera,
    stopCamera,
    switchCamera,
  };
}
