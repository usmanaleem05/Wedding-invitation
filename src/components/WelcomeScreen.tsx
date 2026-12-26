import React, { useState } from 'react';
import { Lock, ArrowRight } from 'lucide-react';
import { UI_COPY, type WeddingConfig } from '../config/weddingConfig';
import { GeometricBorderBand } from './Ornaments';

interface WelcomeScreenProps {
  config: WeddingConfig;
  isExiting: boolean;
  onOpen: () => void;
  onEditDetails: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  config,
  isExiting,
  onOpen,
  onEditDetails,
}) => {
  const showUr = config.language === 'Urdu' || config.language === 'Both';
  const showEn = config.language === 'English' || config.language === 'Both';
  const needsPassword = config.extras.passwordProtection && Boolean(config.password.trim());

  const [step, setStep] = useState<'bismillah' | 'password'>('bismillah');
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handleOpenClick = () => {
    if (needsPassword) {
      setStep('password');
      return;
    }
    onOpen();
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === config.password) {
      setPasswordError('');
      onOpen();
    } else {
      setPasswordError(showUr && !showEn ? UI_COPY.ur.passwordWrong : UI_COPY.en.passwordWrong);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-40 flex items-center justify-center overflow-hidden bg-[#0A1110] px-6 py-10 text-[#F7F3EA] transition-opacity duration-700 ease-out ${
        isExiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Wedding Invitation Welcome"
    >
      {/* Atmospheric architectural arch backdrop */}
      <img
        src={config.heroImage}
        alt=""
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover opacity-40 scale-105"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(18, 36, 31, 0.70) 0%, rgba(8, 13, 13, 0.94) 72%)',
        }}
      />

      {/* Subtle architectural frame lines */}
      <div className="pointer-events-none absolute inset-4 rounded-xl border border-[#D4AF6A]/20 sm:inset-8" />

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center">
        {step === 'bismillah' ? (
          <>
            <p
              dir="rtl"
              lang="ar"
              className="font-calligraphy bismillah-glow animate-bismillah select-none text-[clamp(2.35rem,7vw,4.6rem)] font-normal leading-[1.8] text-[#E6CB8E]"
            >
              {config.bismillahArabic}
            </p>

            <GeometricBorderBand
              color="#D4AF6A"
              className="animate-slow-fade my-3 sm:my-4"
            />

            {showEn && (
              <p
                className="animate-slow-fade mt-3 max-w-lg font-display text-lg italic tracking-wide text-[#F3EDE0]/90 sm:text-xl"
                style={{ animationDelay: '350ms' }}
              >
                {config.bismillahEn}
              </p>
            )}

            {showUr && (
              <p
                dir="rtl"
                lang="ur"
                className="font-urdu animate-slow-fade mt-2 max-w-lg text-base text-[#E6CB8E]/90 sm:text-lg"
                style={{ animationDelay: '480ms' }}
              >
                {config.bismillahUr}
              </p>
            )}

            <div
              className="animate-slow-fade mt-10 flex flex-col items-center gap-3"
              style={{ animationDelay: '650ms' }}
            >
              <button
                type="button"
                onClick={handleOpenClick}
                className="group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full border border-[#D4AF6A]/75 bg-[#D4AF6A] px-9 py-3 text-sm font-semibold tracking-wide text-[#0D1614] shadow-[0_12px_32px_rgba(0,0,0,0.45)] transition-all duration-200 hover:bg-[#E2C27E] hover:shadow-[0_14px_36px_rgba(212,175,106,0.22)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E6CB8E] whitespace-nowrap"
              >
                <span>{showUr && !showEn ? UI_COPY.ur.openInvitation : UI_COPY.en.openInvitation}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>

              {config.musicEnabled && (
                <p className="mt-1 text-xs text-[#E7DFCE]/65">
                  {showUr && !showEn ? UI_COPY.ur.tapForAudio : UI_COPY.en.tapForAudio}
                </p>
              )}
            </div>
          </>
        ) : (
          <form
            onSubmit={handlePasswordSubmit}
            className="animate-fade-in w-full max-w-md rounded-2xl border border-[#D4AF6A]/30 bg-[#101817]/90 p-8 shadow-2xl backdrop-blur-md"
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF6A]/40 text-[#E6CB8E]">
              <Lock className="h-5 w-5" />
            </div>
            <h2 className="font-display text-2xl font-medium text-[#F7F3EA]">
              {showUr && !showEn ? UI_COPY.ur.passwordTitle : UI_COPY.en.passwordTitle}
            </h2>
            <p className="mt-2 text-sm text-[#D9D1C0]/80">
              {showUr && !showEn ? UI_COPY.ur.passwordSub : UI_COPY.en.passwordSub}
            </p>
            <div className="mt-6 text-left">
              <label htmlFor="invite-password" className="mb-1.5 block text-xs font-medium text-[#E6CB8E]">
                Password
              </label>
              <input
                id="invite-password"
                type="password"
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  setPasswordError('');
                }}
                placeholder={showUr && !showEn ? UI_COPY.ur.passwordPlaceholder : UI_COPY.en.passwordPlaceholder}
                autoFocus
                className="w-full rounded-xl border border-white/15 bg-[#0A100F] px-4 py-3 text-sm text-[#F7F3EA] placeholder:text-white/35 focus:border-[#D4AF6A] focus:outline-none"
              />
              {passwordError && (
                <p role="alert" className="mt-2 text-xs text-rose-300">
                  {passwordError}
                </p>
              )}
            </div>
            <button
              type="submit"
              className="mt-5 w-full rounded-full bg-[#D4AF6A] px-6 py-3 text-sm font-semibold text-[#0D1614] transition-colors hover:bg-[#E2C27E]"
            >
              {showUr && !showEn ? UI_COPY.ur.passwordUnlock : UI_COPY.en.passwordUnlock}
            </button>
          </form>
        )}

        <button
          type="button"
          onClick={onEditDetails}
          className="mt-10 text-xs font-medium text-[#E6DFD0]/60 underline-offset-4 transition-colors hover:text-[#E6CB8E] hover:underline"
        >
          {showUr && !showEn ? UI_COPY.ur.editDetails : UI_COPY.en.editDetails}
        </button>
      </div>
    </div>
  );
};
