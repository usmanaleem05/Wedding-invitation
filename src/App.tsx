import { useEffect, useRef, useState } from 'react';
import { UI_COPY, WEDDING_CONFIG } from './config/weddingConfig';
import { resolvePalette } from './utils/weddingLogic';
import { InvitationView } from './components/InvitationView';
import { MusicControl } from './components/MusicControl';
import { WelcomeScreen } from './components/WelcomeScreen';

export default function App() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [hasOpened, setHasOpened] = useState(false);
  const [isClosingWelcome, setIsClosingWelcome] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Lock background scroll while the welcome overlay is open
  useEffect(() => {
    if (!hasOpened) {
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
    document.body.style.overflow = '';
    return undefined;
  }, [hasOpened]);

  const handleOpenInvitation = () => {
    if (isClosingWelcome || hasOpened) return;

    // Start /nasheed.mp3 at 40% volume in the exact same click handler
    const audio = audioRef.current;
    if (audio) {
      audio.volume = WEDDING_CONFIG.musicVolume;
      audio.loop = true;
      audio.muted = false;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Fail silently if playback is blocked or unavailable
        });
      }
    }

    setIsClosingWelcome(true);
    window.setTimeout(() => {
      setHasOpened(true);
    }, 680);
  };

  const handleToggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const nextMuted = !isMuted;
    audio.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && audio.paused) {
      audio.volume = WEDDING_CONFIG.musicVolume;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Fail silently
        });
      }
    }
  };

  const palette = resolvePalette(WEDDING_CONFIG);

  return (
    <>
      <audio
        ref={audioRef}
        src={WEDDING_CONFIG.musicPath}
        loop
        preload="auto"
        playsInline
      />

      <InvitationView config={WEDDING_CONFIG} isRevealed={hasOpened || isClosingWelcome} />

      {!hasOpened && (
        <WelcomeScreen
          heroImage={WEDDING_CONFIG.heroImage}
          bismillahArabic={WEDDING_CONFIG.bismillahArabic}
          bismillahEn={WEDDING_CONFIG.bismillahEn}
          title={WEDDING_CONFIG.title}
          subtitle={WEDDING_CONFIG.subtitle}
          buttonLabel={UI_COPY.openInvitation}
          isClosing={isClosingWelcome}
          onOpen={handleOpenInvitation}
        />
      )}

      {hasOpened && (
        <MusicControl
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          accentColor={palette.accent}
          muteLabel={UI_COPY.muteMusic}
          unmuteLabel={UI_COPY.unmuteMusic}
        />
      )}
    </>
  );
}
