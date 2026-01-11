import React, { useState } from "react";
import { Camera, Share2, Link2, Film, Video, Loader2 } from "lucide-react";

interface ExportControlsProps {
  mapRef: React.RefObject<HTMLDivElement | null>;
  matchId: string;
  currentTick: number;
  startTick?: number;
  endTick?: number;
  onShareLink?: () => void;
}

export const ExportControls: React.FC<ExportControlsProps> = ({
  mapRef,
  matchId,
  currentTick,
  startTick,
  endTick,
  onShareLink,
}) => {
  const [isExporting, setIsExporting] = useState<"gif" | "video" | null>(null);
  const [exportProgress, setExportProgress] = useState(0);

  const handleScreenshot = async () => {
    if (!mapRef.current) return;

    try {
      const html2canvas = (await import("html2canvas")).default;

      const canvas = await html2canvas(mapRef.current, {
        backgroundColor: "#0a0a0a",
        scale: 2,
        useCORS: true,
        logging: false,
      });

      canvas.toBlob((blob) => {
        if (!blob) return;

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `fragger_${matchId}_tick${currentTick}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }, "image/png");
    } catch (error) {
      console.error("Screenshot failed:", error);
      fallbackScreenshot();
    }
  };

  const fallbackScreenshot = () => {
    if (!mapRef.current) return;

    const canvas = mapRef.current.querySelector("canvas");
    if (!canvas) return;

    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `fragger_${matchId}_tick${currentTick}.png`;
    link.click();
  };

  const handleCopyLink = () => {
    const url = new URL(window.location.href);
    url.searchParams.set("tick", currentTick.toString());

    navigator.clipboard.writeText(url.toString()).then(() => {
      onShareLink?.();
    });
  };

  const handleExportGif = async () => {
    if (isExporting) return;

    setIsExporting("gif");
    setExportProgress(0);

    try {
      const response = await fetch("/api/v1/export/gif", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          matchId,
          startTick: startTick || currentTick - 640, // 10 seconds before
          endTick: endTick || currentTick + 640, // 10 seconds after
          fps: 30,
          quality: 80,
        }),
      });

      if (!response.ok) throw new Error("GIF export failed");

      const data = await response.json();
      // Poll for completion
      pollExportStatus(data.jobId, "gif");
    } catch (error) {
      console.error("GIF export failed:", error);
      setIsExporting(null);
    }
  };

  const handleExportVideo = async () => {
    if (isExporting) return;

    setIsExporting("video");
    setExportProgress(0);

    try {
      const response = await fetch("/api/v1/export/video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          matchId,
          startTick: startTick || currentTick - 1280, // 20 seconds before
          endTick: endTick || currentTick + 1280, // 20 seconds after
          format: "mp4",
          quality: "high",
        }),
      });

      if (!response.ok) throw new Error("Video export failed");

      const data = await response.json();
      pollExportStatus(data.jobId, "video");
    } catch (error) {
      console.error("Video export failed:", error);
      setIsExporting(null);
    }
  };

  const pollExportStatus = async (jobId: string, type: "gif" | "video") => {
    const poll = async () => {
      try {
        const response = await fetch(`/api/v1/export/status/${jobId}`);
        const data = await response.json();

        setExportProgress(data.progress || 0);

        if (data.status === "completed") {
          // Download the file
          const link = document.createElement("a");
          link.href = data.downloadUrl;
          link.download = `fragger_${matchId}.${
            type === "gif" ? "gif" : "mp4"
          }`;
          link.click();
          setIsExporting(null);
        } else if (data.status === "failed") {
          console.error("Export failed:", data.error);
          setIsExporting(null);
        } else {
          // Continue polling
          setTimeout(poll, 1000);
        }
      } catch {
        setIsExporting(null);
      }
    };

    poll();
  };

  return (
    <div className="absolute top-4 left-4 z-20">
      <div className="bg-gray-900/90 backdrop-blur-sm border border-gray-700 rounded-lg p-1.5 flex gap-1">
        {/* Screenshot */}
        <button
          onClick={handleScreenshot}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-gray-300 hover:text-white hover:bg-gray-700 rounded transition-colors"
          title="Take Screenshot"
        >
          <Camera size={14} />
          <span>Screenshot</span>
        </button>

        {/* GIF Export */}
        <button
          onClick={handleExportGif}
          disabled={!!isExporting}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-gray-300 hover:text-white hover:bg-gray-700 rounded transition-colors disabled:opacity-50"
          title="Export as GIF"
        >
          {isExporting === "gif" ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              <span>{exportProgress}%</span>
            </>
          ) : (
            <>
              <Film size={14} />
              <span>GIF</span>
            </>
          )}
        </button>

        {/* Video Export */}
        <button
          onClick={handleExportVideo}
          disabled={!!isExporting}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-gray-300 hover:text-white hover:bg-gray-700 rounded transition-colors disabled:opacity-50"
          title="Export as Video"
        >
          {isExporting === "video" ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              <span>{exportProgress}%</span>
            </>
          ) : (
            <>
              <Video size={14} />
              <span>Video</span>
            </>
          )}
        </button>

        {/* Copy Link */}
        <button
          onClick={handleCopyLink}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-gray-300 hover:text-white hover:bg-gray-700 rounded transition-colors"
          title="Copy Link with Timestamp"
        >
          <Link2 size={14} />
          <span>Link</span>
        </button>

        {/* Share */}
        <button
          onClick={onShareLink}
          className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded transition-colors"
          title="Share"
        >
          <Share2 size={14} />
        </button>
      </div>
    </div>
  );
};
