import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";
import { Camera, ImagePlus, Loader2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

export interface CameraCaptureProps {
  /** Called with a JPEG data URL when a frame is captured or a file is chosen. */
  onCapture: (dataUrl: string) => void;
  /** Disables capture controls (e.g. while recognizing). */
  disabled?: boolean;
}

type CameraState = "starting" | "live" | "unavailable";

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("read-failed"));
    };
    reader.onerror = () => reject(reader.error ?? new Error("read-failed"));
    reader.readAsDataURL(file);
  });
}

export function CameraCapture({
  onCapture,
  disabled = false,
}: CameraCaptureProps) {
  const { t } = useI18n();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [state, setState] = useState<CameraState>("starting");

  const stopStream = useCallback(() => {
    const tracks = streamRef.current?.getTracks() ?? [];
    for (const track of tracks) track.stop();
    streamRef.current = null;
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setState("unavailable");
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });
        if (cancelled) {
          for (const track of stream.getTracks()) track.stop();
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => undefined);
        }
        setState("live");
      } catch {
        if (!cancelled) setState("unavailable");
      }
    }

    void start();

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [stopStream]);

  const captureFrame = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 720;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, width, height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    onCapture(dataUrl);
  }, [onCapture]);

  const handleFile = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;
      try {
        const dataUrl = await readFileAsDataUrl(file);
        onCapture(dataUrl);
      } catch {
        // Unreadable file — leave the current state untouched.
      }
    },
    [onCapture],
  );

  return (
    <div data-ocid="camera.capture.panel" className="flex flex-col gap-3">
      <div className="relative overflow-hidden rounded-2xl border border-primary/25 bg-background shadow-elevated">
        {state === "live" ? (
          <video
            ref={videoRef}
            data-ocid="camera.capture.video"
            muted
            playsInline
            className="aspect-[4/3] w-full object-cover"
          />
        ) : (
          <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 px-6 text-center">
            {state === "starting" ? (
              <>
                <Loader2
                  className="size-7 animate-spin text-primary"
                  aria-hidden="true"
                />
                <p className="text-sm text-muted-foreground">
                  {t("camera.capture")}
                </p>
              </>
            ) : (
              <>
                <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-primary shadow-glow-soft">
                  <Camera className="size-7" aria-hidden="true" />
                </span>
                <p
                  data-ocid="camera.capture.no_camera_notice"
                  className="max-w-[16rem] text-sm leading-relaxed text-muted-foreground"
                >
                  {t("camera.noCamera")}
                </p>
              </>
            )}
          </div>
        )}

        {/* Cyan corner brackets framing the live preview */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-xl border border-primary/30"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-3 size-6 rounded-tl-xl border-l-2 border-t-2 border-primary"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-3 size-6 rounded-tr-xl border-r-2 border-t-2 border-primary"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-3 size-6 rounded-bl-xl border-b-2 border-l-2 border-primary"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 right-3 size-6 rounded-br-xl border-b-2 border-r-2 border-primary"
        />
      </div>

      {state === "live" ? (
        <button
          type="button"
          data-ocid="camera.capture.capture_button"
          onClick={captureFrame}
          disabled={disabled}
          className={cn(
            "touch-target inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-base font-semibold text-primary-foreground shadow-glow-soft transition-smooth hover:bg-primary/90 active:scale-[0.99] disabled:opacity-60",
          )}
        >
          <Camera className="size-5" aria-hidden="true" />
          {t("camera.capture")}
        </button>
      ) : null}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={(event) => void handleFile(event)}
        className="sr-only"
        data-ocid="camera.capture.file_input"
        tabIndex={-1}
        aria-hidden="true"
      />
      <button
        type="button"
        data-ocid="camera.capture.choose_image_button"
        onClick={() => fileInputRef.current?.click()}
        disabled={disabled}
        className="touch-target inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-input bg-card/80 px-5 text-base font-semibold text-foreground transition-smooth hover:border-primary/50 hover:text-primary active:scale-[0.99] disabled:opacity-60"
      >
        <ImagePlus className="size-5" aria-hidden="true" />
        {t("camera.chooseImage")}
      </button>
    </div>
  );
}
