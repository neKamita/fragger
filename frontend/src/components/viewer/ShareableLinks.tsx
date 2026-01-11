import React, { useState } from "react";
import { Share2, Link, Check, X, Twitter, MessageCircle } from "lucide-react";

interface ShareableLinksProps {
  matchId: string;
  currentTick: number;
  round?: number;
  focusedPlayerId?: string | null;
}

export const ShareableLinks: React.FC<ShareableLinksProps> = ({
  matchId,
  currentTick,
  round,
  focusedPlayerId,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const generateLink = (includePlayer: boolean = false) => {
    const baseUrl = window.location.origin;
    const params = new URLSearchParams();
    params.set("t", currentTick.toString());
    if (round) params.set("r", round.toString());
    if (includePlayer && focusedPlayerId) {
      params.set("p", focusedPlayerId);
    }
    return `${baseUrl}/viewer/${matchId}?${params.toString()}`;
  };

  const handleCopy = async (link: string) => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const input = document.createElement("input");
      input.value = link;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shareToTwitter = () => {
    const link = generateLink(true);
    const text = `Check out this moment! #CS2 #Fragger`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        text
      )}&url=${encodeURIComponent(link)}`,
      "_blank"
    );
  };

  const shareToDiscord = () => {
    const link = generateLink(true);
    handleCopy(link);
    // Discord doesn't have direct share URL, just copy
  };

  const formatTime = (tick: number) => {
    const seconds = Math.floor(tick / 64);
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 bg-gray-800/80 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
        title="Share"
      >
        <Share2 size={16} />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-72 bg-gray-900/95 backdrop-blur-sm border border-gray-700 rounded-lg p-3 z-30">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-white">Share Moment</span>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 text-gray-400 hover:text-white"
            >
              <X size={14} />
            </button>
          </div>

          {/* Current moment info */}
          <div className="bg-gray-800 rounded p-2 mb-3 text-xs text-gray-400">
            <div className="flex justify-between">
              <span>Time:</span>
              <span className="text-white">{formatTime(currentTick)}</span>
            </div>
            {round && (
              <div className="flex justify-between">
                <span>Round:</span>
                <span className="text-white">{round}</span>
              </div>
            )}
          </div>

          {/* Copy link */}
          <div className="space-y-2 mb-3">
            <button
              onClick={() => handleCopy(generateLink(false))}
              className="w-full flex items-center justify-between gap-2 p-2 bg-gray-800 hover:bg-gray-700 rounded text-sm transition-colors"
            >
              <div className="flex items-center gap-2">
                <Link size={14} className="text-blue-400" />
                <span className="text-white">Copy Link</span>
              </div>
              {copied ? (
                <Check size={14} className="text-green-400" />
              ) : (
                <span className="text-gray-500">→</span>
              )}
            </button>

            {focusedPlayerId && (
              <button
                onClick={() => handleCopy(generateLink(true))}
                className="w-full flex items-center justify-between gap-2 p-2 bg-gray-800 hover:bg-gray-700 rounded text-sm transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Link size={14} className="text-purple-400" />
                  <span className="text-white">Copy Link + Player</span>
                </div>
                <span className="text-gray-500">→</span>
              </button>
            )}
          </div>

          {/* Social share */}
          <div className="flex gap-2">
            <button
              onClick={shareToTwitter}
              className="flex-1 flex items-center justify-center gap-1.5 p-2 bg-[#1DA1F2]/20 hover:bg-[#1DA1F2]/30 text-[#1DA1F2] rounded text-xs transition-colors"
            >
              <Twitter size={14} />
              Twitter
            </button>
            <button
              onClick={shareToDiscord}
              className="flex-1 flex items-center justify-center gap-1.5 p-2 bg-[#5865F2]/20 hover:bg-[#5865F2]/30 text-[#5865F2] rounded text-xs transition-colors"
            >
              <MessageCircle size={14} />
              Discord
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
