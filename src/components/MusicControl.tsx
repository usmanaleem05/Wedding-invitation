import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface MusicControlProps {
  isMuted: boolean;
  onToggleMute: () => void;
  accentColor: string;
  muteLabel: string;
  unmuteLabel: string;
}

/**
 * Single subtle round dark glass mute/unmute button fixed at the bottom right.
 */
export const MusicControl: React.FC<MusicControlProps> = ({
  isMuted,
  onToggleMute,
  accentColor,
  muteLabel,
  unmuteLabel,
}) => (
  <div className="fixed bottom-5 right-5 z-40">
    <button
      type="button"
      onClick={onToggleMute}
      aria-label={isMuted ? unmuteLabel : muteLabel}
      aria-pressed={isMuted}
      className="palace-glass-sm flex h-11 w-11 items-center justify-center rounded-full border transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6EEE3] cursor-pointer"
      style={{
        borderColor: 'rgba(217, 183, 106, 0.45)',
      }}
    >
      {isMuted ? (
        <VolumeX className="h-[18px] w-[18px] text-[#D8CDBF] opacity-80" />
      ) : (
        <Volume2 className="h-[18px] w-[18px]" style={{ color: accentColor }} />
      )}
    </button>
  </div>
);
