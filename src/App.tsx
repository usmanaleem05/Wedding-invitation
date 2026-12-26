import { useEffect, useRef, useState } from 'react';
import {
  UI_COPY,
  type WeddingConfig,
} from './config/weddingConfig';
import {
  loadHasGenerated,
  loadStoredConfig,
  resolvePalette,
  saveHasGenerated,
  saveStoredConfig,
} from './utils/weddingLogic';
import { DetailsForm } from './components/DetailsForm';
import { WelcomeScreen } from './components/WelcomeScreen';
import { InvitationView } from './components/InvitationView';
import { MusicControl } from './components/MusicControl';

function getAutostartFlag(): boolean {
  try {
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const [config, setConfig] = useState<WeddingConfig>(() => loadStoredConfig());
  const [view, setView] = useState<'form' | 'invitation'>(() => {
    if (getAutostartFlag()) return 'invitation';
    return loadHasGenerated() ? 'form' : 'form';
  });
  const [showWelcome, setShowWelcome] = useState<boolean>(() => !getAutostartFlag());
  const [welcomeExiting, setWelcomeExiting] = useState(false);

  // Audio playback state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [customAudioUrl, setCustomAudioUrl] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);

  const audioSrc = customAudioUrl || config.defaultMusicPath;

  // Persist config changes in localStorage
  useEffect(() => {
    saveStoredConfig(config);
  }, [config]);

  // Sync audio volume and source
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.4;
    audio.loop = true;
  }, [audioSrc]);

  // Revoke object URL on unmount or replacement
  useEffect(() => {
    return () => {
      if (customAudioUrl) {
        URL.revokeObjectURL(customAudioUrl);
      }
    };
  }, [customAudioUrl]);

  const tryPlayAudio = async () => {
    const audio = audioRef.current;
    if (!audio || !config.musicEnabled) return;
    try {
      audio.volume = 0.4;
      setAudioError(false);
      await audio.play();
      setIsPlaying(true);
    } catch {
      // Missing /nasheed.mp3 or blocked autoplay
      if (audio.error || audio.readyState === 0) {
        setAudioError(true);
      }
      setIsPlaying(false);
    }
  };

  const pauseAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    setIsPlaying(false);
  };

  const handleToggleMusic = () => {
    if (isPlaying) {
      pauseAudio();
    } else {
      void tryPlayAudio();
    }
  };

  const handleCustomAudioSelect = (file: File) => {
    if (customAudioUrl) {
      URL.revokeObjectURL(customAudioUrl);
    }
    const nextUrl = URL.createObjectURL(file);
    setCustomAudioUrl(nextUrl);
    setAudioError(false);
    setConfig((prev) => ({
      ...prev,
      customMusicFileName: file.name,
      musicEnabled: true,
    }));
  };

  const handleClearCustomAudio = () => {
    if (customAudioUrl) {
      URL.revokeObjectURL(customAudioUrl);
    }
    setCustomAudioUrl('');
    setAudioError(false);
    setConfig((prev) => ({
      ...prev,
      customMusicFileName: '',
    }));
  };

  const handleGenerate = () => {
    saveHasGenerated(true);
    setShowWelcome(true);
    setWelcomeExiting(false);
    setView('invitation');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenInvitation = () => {
    if (config.musicEnabled) {
      void tryPlayAudio();
    }
    setWelcomeExiting(true);
    window.setTimeout(() => {
      setShowWelcome(false);
      setWelcomeExiting(false);
    }, 680);
  };

  const handleEditDetails = () => {
    setView('form');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const palette = resolvePalette(config);
  const copy = config.language === 'Urdu' ? UI_COPY.ur : UI_COPY.en;

  return (
    <>
      <audio
        ref={audioRef}
        src={audioSrc}
        loop
        preload="none"
        onPlay={() => {
          setIsPlaying(true);
          setAudioError(false);
        }}
        onPause={() => setIsPlaying(false)}
        onError={() => {
          setIsPlaying(false);
          setAudioError(true);
        }}
      />

      {view === 'form' ? (
        <DetailsForm
          config={config}
          onChange={setConfig}
          onGenerate={handleGenerate}
          onCustomAudioSelect={handleCustomAudioSelect}
          customAudioActive={Boolean(customAudioUrl)}
          onClearCustomAudio={handleClearCustomAudio}
        />
      ) : (
        <>
          <InvitationView
            config={config}
            onEditDetails={handleEditDetails}
          />

          {showWelcome && (
            <WelcomeScreen
              config={config}
              isExiting={welcomeExiting}
              onOpen={handleOpenInvitation}
              onEditDetails={handleEditDetails}
            />
          )}

          {config.musicEnabled && !showWelcome && (
            <MusicControl
              isPlaying={isPlaying}
              hasError={audioError}
              onToggle={handleToggleMusic}
              accentColor={palette.isDarkTheme ? palette.accent : '#D4AF6A'}
              playLabel={copy.musicPlay}
              pauseLabel={copy.musicPause}
              missingNotice={copy.musicMissingNotice}
            />
          )}
        </>
      )}
    </>
  );
}
