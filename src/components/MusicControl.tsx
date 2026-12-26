import React, { useState } from 'react';
import { Pause, Play, VolumeX } from 'lucide-react';

interface MusicControlProps {
  isPlaying: boolean;
  hasError: boolean;
  onToggle: () => void;
  accentColor: string;
  playLabel: string;
  pauseLabel: string;
  missingNotice: string;
  onEditClick?: () => void;
}

export const MusicControl: React.FC<MusicControlProps> = ({
  isPlaying,
  hasError,
  onToggle,
  accentColor,
  playLabel,
  pauseLabel,
  missingNotice,
}) => {
  const [showHint, setShowHint] = useState(false);

  const handleClick = () => {
    if (hasError) {
      setShowHint((prev) => !prev);
      return;
    }
    setShowHint(false);
    onToggle();
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2">
      {showHint && hasError && (
        <div
          role="status"
          className="max-w-[260px] rounded-lg border border-white/15 bg-[#12171D]/95 px-3.5 py-2.5 text-xs leading-relaxed text-[#F3F1ED] shadow-xl backdrop-blur-md"
        >
          {missingNotice}
        </div>
      )}
      <button
        type="button"
        onClick={handleClick}
        aria-label={hasError ? 'Audio file unavailable' : isPlaying ? pauseLabel : playLabel}
        title={hasError ? missingNotice : isPlaying ? pauseLabel : playLabel}
        className="group flex h-12 w-12 items-center justify-center rounded-full border text-white shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{
          backgroundColor: hasError ? 'rgba(30, 35, 42, 0.92)' : 'rgba(15, 22, 24, 0.9)',
          borderColor: hasError ? 'rgba(255,255,255,0.22)' : accentColor,
          boxShadow: isPlaying
            ? `0 0 0 3px ${accentColor}33, 0 8px 24px rgba(0,0,0,0.35)`
            : '0 8px 24px rgba(0,0,0,0.35)',
        }}
      >
        {hasError ? (
          <VolumeX className="h-5 w-5 text-white/75" />
        ) : isPlaying ? (
          <Pause className="h-5 w-5" style={{ color: accentColor }} />
        ) : (
          <Play className="h-5 w-5 translate-x-0.5" style={{ color: accentColor }} />
        )}
      </button>
    </div>
  );
};
