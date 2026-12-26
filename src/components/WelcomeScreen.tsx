import React from 'react';
import { CornerFlourish, GeometricBorderBand } from './Ornaments';

interface WelcomeScreenProps {
  heroImage: string;
  bismillahArabic: string;
  bismillahEn: string;
  title: string;
  subtitle: string;
  buttonLabel: string;
  isClosing: boolean;
  onOpen: () => void;
}

/**
 * Full-screen dark cinematic royal palace welcome overlay with the carved archway
 * backdrop, glowing gold Bismillah, diamond divider, ivory translation, and gold button.
 */
export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  heroImage,
  bismillahArabic,
  bismillahEn,
  title,
  subtitle,
  buttonLabel,
  isClosing,
  onOpen,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden px-6 py-10 text-center transition-all duration-700 ease-out ${
        isClosing ? 'pointer-events-none opacity-0 scale-[1.02]' : 'opacity-100 scale-100'
      }`}
      style={{ backgroundColor: '#120B0E' }}
    >
      {/* Ornate palace archway photo backdrop */}
      <img
        src={heroImage}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover scale-105"
      />

      {/* Deep warm brown-black to dark plum overlay (~78-86% opacity) */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(18, 11, 14, 0.84) 0%, rgba(28, 16, 21, 0.76) 46%, rgba(42, 18, 32, 0.84) 80%, rgba(18, 11, 14, 0.90) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Dark translucent glass frame */}
      <div className="palace-glass-card relative z-10 flex w-full max-w-2xl flex-col items-center rounded-2xl border px-7 py-12 sm:px-14 sm:py-16">
        <CornerFlourish position="tl" color="#D9B76A" />
        <CornerFlourish position="tr" color="#D9B76A" />
        <CornerFlourish position="bl" color="#D9B76A" />
        <CornerFlourish position="br" color="#D9B76A" />

        <p
          dir="rtl"
          lang="ar"
          className="font-calligraphy bismillah-glow animate-bismillah select-none text-[clamp(2rem,5.2vw,3.35rem)] font-normal leading-[1.7] text-[#D9B76A]"
        >
          {bismillahArabic}
        </p>

        <GeometricBorderBand
          color="#D9B76A"
          className="animate-slow-fade gold-shimmer my-3 max-w-[280px]"
        />

        <p
          className="animate-slow-fade max-w-md text-xs font-light leading-relaxed tracking-wide text-[#D8CDBF] sm:text-sm"
          style={{ animationDelay: '180ms' }}
        >
          {bismillahEn}
        </p>

        <div
          className="animate-slow-fade mt-8 space-y-2"
          style={{ animationDelay: '300ms' }}
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#D9B76A]">
            {subtitle}
          </p>
          <h1 className="font-display text-balance text-[clamp(1.75rem,3.6vw,2.6rem)] font-medium leading-tight text-[#F6EEE3]">
            {title}
          </h1>
        </div>

        <button
          type="button"
          onClick={onOpen}
          className="gold-pill-btn animate-slow-fade mt-9 inline-flex min-h-[48px] items-center justify-center rounded-full px-9 py-3 text-sm font-semibold tracking-wide focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F6EEE3] whitespace-nowrap cursor-pointer"
          style={{ animationDelay: '420ms' }}
        >
          {buttonLabel}
        </button>
      </div>
    </div>
  );
};
