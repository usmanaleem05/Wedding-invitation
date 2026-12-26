import React, { useEffect, useState } from 'react';
import {
  CalendarPlus,
  ExternalLink,
  MapPin,
  Phone,
} from 'lucide-react';
import { UI_COPY, type WeddingConfig } from '../config/weddingConfig';
import {
  buildGoogleMapsEmbedUrl,
  buildIcsCalendarContent,
  formatBrideDisplay,
  formatGroomFatherLine,
  formatWeddingDate,
  formatWeddingTime,
  getKarachiCountdown,
  getThemeClasses,
  resolvePalette,
} from '../utils/weddingLogic';
import { CornerFlourish, GeometricBorderBand, GeometricDivider } from './Ornaments';

interface InvitationViewProps {
  config: WeddingConfig;
  isRevealed?: boolean;
}

export const InvitationView: React.FC<InvitationViewProps> = ({
  config,
  isRevealed = true,
}) => {
  const palette = resolvePalette(config);
  const themeCls = getThemeClasses(config.theme);

  const [countdown, setCountdown] = useState(() =>
    getKarachiCountdown(config.weddingDate, config.weddingTime),
  );

  // Live countdown ticker in Asia/Karachi
  useEffect(() => {
    setCountdown(getKarachiCountdown(config.weddingDate, config.weddingTime));
    const timer = window.setInterval(() => {
      setCountdown(getKarachiCountdown(config.weddingDate, config.weddingTime));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [config.weddingDate, config.weddingTime]);

  // Subtle scroll reveal observer
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll('.reveal-section'));
    if (!('IntersectionObserver' in window)) {
      sections.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' },
    );
    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleDownloadCalendar = () => {
    const ics = buildIcsCalendarContent(config);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${config.couple1.groomName.replace(/\s+/g, '-')}-and-${config.couple2.groomName.replace(/\s+/g, '-')}-wedding.ics`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const couple1Father = formatGroomFatherLine(
    config.couple1.groomFatherName,
    config.couple1.groomFatherLate,
  );
  const couple2Father = formatGroomFatherLine(
    config.couple2.groomFatherName,
    config.couple2.groomFatherLate,
  );
  const couple1Bride = formatBrideDisplay(config.couple1.brideDisplay);
  const couple2Bride = formatBrideDisplay(config.couple2.brideDisplay);
  const formattedDateLong = formatWeddingDate(config.weddingDate, 'long');
  const formattedDateWithDay = formatWeddingDate(config.weddingDate, 'full');
  const formattedTime = formatWeddingTime(config.weddingTime);
  const mapEmbedUrl = buildGoogleMapsEmbedUrl(config.googleMapsLink, config.defaultCoordinates);
  const hasContacts = config.contacts.some((c) => c.name.trim() || c.phone.trim());

  const cssVars = {
    '--inv-bg': palette.bg,
    '--inv-surface': palette.surface,
    '--inv-surface-alt': palette.surfaceAlt,
    '--inv-ink': palette.ink,
    '--inv-muted': palette.inkMuted,
    '--inv-accent': palette.accent,
    '--inv-border': palette.border,
  } as React.CSSProperties;

  return (
    <div
      style={{
        ...cssVars,
        backgroundColor: '#120B0E',
        color: '#D8CDBF',
      }}
      className="relative min-h-screen overflow-x-clip"
      aria-hidden={!isRevealed}
    >
      {/* Continuous fixed, softly blurred palace archway backdrop behind Venue & Footer */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <img
          src={config.heroImage}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full scale-110 object-cover blur-md opacity-55"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(18, 11, 14, 0.90) 0%, rgba(36, 20, 22, 0.72) 48%, rgba(42, 18, 32, 0.80) 74%, rgba(16, 9, 13, 0.94) 100%)',
          }}
        />
      </div>

      {/* Dark semi-transparent blurred sticky top navigation */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: 'rgba(18, 11, 14, 0.68)',
          borderColor: 'rgba(217, 183, 106, 0.28)',
        }}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:h-16 sm:gap-8 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="font-display text-lg font-medium whitespace-nowrap shrink-0 truncate max-w-[72vw] sm:text-xl text-[#F6EEE3]"
          >
            {config.title}
          </a>

          <nav
            className="flex items-center gap-6 text-sm font-medium"
            aria-label="Invitation sections"
          >
            <a
              href="#venue"
              className="whitespace-nowrap shrink-0 underline-offset-4 transition-colors hover:text-[#D9B76A] hover:underline text-[#F6EEE3]/90"
            >
              {UI_COPY.navVenue}
            </a>
          </nav>
        </div>
      </header>

      <main id="top" className="relative z-10">
        {/* 1. HERO SECTION — Crisp ornate palace archway with dark brown-black to plum overlay */}
        <section className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-5 py-9 text-center text-[#F6EEE3] sm:px-8 sm:py-10">
          <img
            src={config.heroImage}
            alt="Arched wedding banquet entrance decorated with white jasmine flowers and glowing golden lanterns"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(18, 11, 14, 0.80) 0%, rgba(28, 16, 21, 0.72) 48%, rgba(42, 18, 32, 0.80) 80%, rgba(18, 11, 14, 0.90) 100%)',
            }}
          />

          <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center">
            {/* Bismillah centered inside hero */}
            <div className="mb-4 flex flex-col items-center sm:mb-5">
              <p
                dir="rtl"
                lang="ar"
                className="font-calligraphy bismillah-glow animate-bismillah select-none text-[clamp(1.85rem,3.7vw,2.85rem)] font-normal leading-[1.68] text-[#D9B76A]"
              >
                {config.bismillahArabic}
              </p>
              <GeometricBorderBand
                color="#D9B76A"
                className="animate-slow-fade gold-shimmer my-1.5 max-w-[270px]"
              />
              <p
                className="animate-slow-fade mt-1 text-xs font-light tracking-wide text-[#D8CDBF] sm:text-[13px]"
                style={{ animationDelay: '220ms' }}
              >
                {config.bismillahEn}
              </p>
            </div>

            <p
              className="animate-slow-fade text-xs font-medium uppercase tracking-[0.24em] text-[#D9B76A]"
              style={{ animationDelay: '260ms' }}
            >
              {config.subtitle}
            </p>

            <h1
              className={`font-display animate-slow-fade text-balance mt-3 text-[clamp(2.35rem,5vw,3.95rem)] font-medium leading-[1.06] text-[#F6EEE3] ${themeCls.headingTracking}`}
              style={{ animationDelay: '320ms' }}
            >
              {config.title}
            </h1>

            <GeometricDivider
              color="#D9B76A"
              className="gold-shimmer my-4 w-full max-w-sm"
            />

            {/* Both couples side by side: Left = Naveed Ahmed, Right = Talha Aleem */}
            <div className="grid w-full max-w-4xl grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-10 lg:max-w-5xl lg:gap-14">
              <div
                className="animate-slow-fade flex flex-col items-center"
                style={{ animationDelay: '440ms' }}
              >
                <h2 className="font-display text-balance text-[clamp(1.5rem,2.6vw,2.15rem)] font-medium leading-tight text-[#F6EEE3]">
                  {config.couple1.groomName}
                </h2>
                {couple1Father && (
                  <p className="mt-0.5 text-xs font-light tracking-wide text-[#D8CDBF] sm:text-[13px]">
                    {couple1Father}
                  </p>
                )}
                <span className="my-1.5 font-display text-base italic text-[#D9B76A]">
                  {UI_COPY.weds}
                </span>
                <p className="font-display text-balance text-[clamp(1.5rem,2.6vw,2.15rem)] font-medium leading-tight text-[#F6EEE3]">
                  {couple1Bride}
                </p>
                {config.couple1.brideFatherLate && (
                  <p className="mt-0.5 text-xs font-light tracking-wide text-[#D8CDBF] sm:text-[13px]">
                    (Late)
                  </p>
                )}
              </div>

              <div
                className="animate-slow-fade relative flex flex-col items-center border-t border-[#D9B76A]/35 pt-7 sm:border-t-0 sm:pt-0 sm:before:absolute sm:before:-left-5 sm:before:top-2 sm:before:bottom-2 sm:before:w-px sm:before:bg-[#D9B76A]/45 lg:before:-left-7"
                style={{ animationDelay: '540ms' }}
              >
                <h2 className="font-display text-balance text-[clamp(1.5rem,2.6vw,2.15rem)] font-medium leading-tight text-[#F6EEE3]">
                  {config.couple2.groomName}
                </h2>
                {couple2Father && (
                  <p className="mt-0.5 text-xs font-light tracking-wide text-[#D8CDBF] sm:text-[13px]">
                    {couple2Father}
                  </p>
                )}
                <span className="my-1.5 font-display text-base italic text-[#D9B76A]">
                  {UI_COPY.weds}
                </span>
                <p className="font-display text-balance text-[clamp(1.5rem,2.6vw,2.15rem)] font-medium leading-tight text-[#F6EEE3]">
                  {couple2Bride}
                </p>
                {config.couple2.brideFatherLate && (
                  <p className="mt-0.5 text-xs font-light tracking-wide text-[#D8CDBF] sm:text-[13px]">
                    (Late)
                  </p>
                )}
              </div>
            </div>

            <p className="mt-4 max-w-xl text-sm font-light leading-relaxed text-[#D8CDBF]">
              {UI_COPY.heroInviteLine}
            </p>

            {/* Quiet unboxed event, date, time, venue metadata */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm font-medium text-[#F6EEE3]">
              <span>{config.eventName}</span>
              <span aria-hidden="true" className="text-[#D9B76A]">·</span>
              <span>{formattedDateWithDay}</span>
              <span aria-hidden="true" className="text-[#D9B76A]">·</span>
              <span>{formattedTime}</span>
              <span aria-hidden="true" className="text-[#D9B76A]">·</span>
              <span>{config.venueName}</span>
            </div>

            {/* Live countdown timer — dark glass boxes, ivory serif numbers, gold uppercase labels */}
            <div className="mt-5 w-full max-w-lg" aria-live="off">
              {countdown.isPast ? (
                <p className="font-display text-xl italic text-[#D9B76A]">
                  {UI_COPY.countdownEnded}
                </p>
              ) : (
                <div className="grid grid-cols-4 gap-3 sm:gap-4">
                  {[
                    { value: countdown.days, label: UI_COPY.days },
                    { value: countdown.hours, label: UI_COPY.hours },
                    { value: countdown.minutes, label: UI_COPY.minutes },
                    { value: countdown.seconds, label: UI_COPY.seconds },
                  ].map((unit) => (
                    <div
                      key={unit.label}
                      className={`palace-glass-sm border px-2 py-2.5 sm:py-3 ${themeCls.cardRadius}`}
                    >
                      <div className="font-display tabular-nums text-2xl font-semibold text-[#F6EEE3] sm:text-3xl">
                        {String(unit.value).padStart(2, '0')}
                      </div>
                      <div className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-[#D9B76A]">
                        {unit.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Solid soft-gold Add to Calendar button */}
            <div className="mt-5 flex items-center justify-center">
              <button
                type="button"
                onClick={handleDownloadCalendar}
                className={`gold-pill-btn inline-flex min-h-[46px] items-center gap-2 px-7 py-2.5 text-sm font-semibold whitespace-nowrap cursor-pointer ${themeCls.buttonRadius}`}
              >
                <CalendarPlus className="h-4 w-4" />
                <span>{UI_COPY.addToCalendar}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Gold diamond divider transitioning smoothly into Venue */}
        <div className="mx-auto max-w-4xl px-5 pt-6">
          <GeometricDivider color="#D9B76A" className="gold-shimmer" />
        </div>

        {/* 2. VENUE & GOOGLE MAP — Dark translucent glass over continuous blurred palace backdrop */}
        <section
          id="venue"
          className="reveal-section scroll-mt-16 mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24"
        >
          <div className="mx-auto max-w-2xl text-center">
            <h2
              className={`font-display text-balance text-3xl font-medium text-[#F6EEE3] sm:text-4xl lg:text-5xl ${themeCls.headingTracking}`}
            >
              {UI_COPY.venueHeading}
            </h2>
            <GeometricDivider color="#D9B76A" className="gold-shimmer mt-5" />
          </div>

          <div
            className={`palace-glass-card relative mt-12 grid grid-cols-1 overflow-hidden border lg:grid-cols-12 items-stretch ${themeCls.cardRadius}`}
          >
            <div className="relative flex flex-col justify-between p-7 sm:p-10 lg:col-span-5">
              <CornerFlourish position="tl" color="#D9B76A" />
              <CornerFlourish position="bl" color="#D9B76A" />

              <div className="relative z-10">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#D9B76A]">
                  {config.eventName} · {formattedDateLong} · {formattedTime}
                </p>
                <h3 className="font-display mt-3 text-3xl font-semibold text-[#F6EEE3]">
                  {config.venueName}
                </h3>
                <p className="mt-4 flex items-start gap-2.5 text-sm font-light leading-relaxed text-[#D8CDBF]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D9B76A]" />
                  <span>{config.fullAddress}</span>
                </p>

                <dl
                  className="mt-6 space-y-3 border-t pt-5 text-sm"
                  style={{ borderColor: 'rgba(217, 183, 106, 0.28)' }}
                >
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#D8CDBF]">{UI_COPY.dressCodeLabel}</dt>
                    <dd className="font-medium text-[#F6EEE3]">{config.dressCode}</dd>
                  </div>
                  {config.hostFamilyName.trim() && (
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[#D8CDBF]">{UI_COPY.hostedByLabel}</dt>
                      <dd className="font-medium text-right text-[#F6EEE3]">
                        {config.hostFamilyName}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="relative z-10 mt-8">
                <a
                  href={config.googleMapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`gold-pill-btn inline-flex min-h-[46px] w-full items-center justify-center gap-2 px-6 py-3 text-sm font-semibold sm:w-auto ${themeCls.buttonRadius}`}
                >
                  <span>{UI_COPY.getDirections}</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="p-4 sm:p-5 lg:col-span-7 lg:pl-0">
              <div
                className="h-full min-h-[320px] overflow-hidden rounded-lg border lg:min-h-[400px]"
                style={{
                  borderColor: 'rgba(217, 183, 106, 0.40)',
                  backgroundColor: '#1A1114',
                }}
              >
                <iframe
                  title={`Map of ${config.venueName}`}
                  src={mapEmbedUrl}
                  className="venue-map-filter h-full min-h-[320px] w-full border-0 lg:min-h-[400px]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 3. FOOTER — Deep dark plum-black translucent band with gold dividers and ivory text */}
      <footer
        className="relative z-10 border-t px-5 py-16 text-center backdrop-blur-sm sm:px-8"
        style={{
          background:
            'linear-gradient(180deg, rgba(28, 13, 22, 0.88) 0%, rgba(18, 11, 14, 0.96) 100%)',
          borderColor: 'rgba(217, 183, 106, 0.35)',
          color: '#D8CDBF',
        }}
      >
        <div className="mx-auto max-w-4xl">
          {hasContacts && (
            <div className="mb-10">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#D9B76A]">
                {UI_COPY.contactsHeading}
              </p>
              <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
                {config.contacts.map((contact, idx) =>
                  contact.name.trim() || contact.phone.trim() ? (
                    <div key={idx} className="space-y-1">
                      <p className="text-xs text-[#D8CDBF]/85">{contact.label}</p>
                      {contact.name.trim() && (
                        <p className="font-display text-xl font-medium text-[#F6EEE3]">
                          {contact.name}
                        </p>
                      )}
                      {contact.phone.trim() && (
                        <a
                          href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-1.5 text-sm text-[#D9B76A] hover:underline"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          <span className="tabular-nums">{contact.phone}</span>
                        </a>
                      )}
                    </div>
                  ) : null,
                )}
              </div>
            </div>
          )}

          <GeometricDivider color="#D9B76A" className="gold-shimmer mx-auto max-w-xs" />

          <p
            dir="rtl"
            lang="ar"
            className="font-calligraphy bismillah-glow mt-8 text-2xl leading-[1.9] text-[#D9B76A] sm:text-3xl"
          >
            {config.closingDuaArabic}
          </p>
          <p className="mt-2 font-display text-base italic text-[#F6EEE3]/92">
            {config.closingDuaTranslit}
          </p>
          <p className="mx-auto mt-3 max-w-xl text-sm font-light leading-relaxed text-[#D8CDBF]">
            {config.closingDuaEn}
          </p>
          <p className="mx-auto mt-4 max-w-xl font-display text-lg italic text-[#D9B76A]">
            {config.closingLine}
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-xs text-[#D8CDBF]/75">
            <span>{config.title}</span>
            <span aria-hidden="true" className="text-[#D9B76A]">·</span>
            <span>{config.eventName}</span>
            <span aria-hidden="true" className="text-[#D9B76A]">·</span>
            <span>{formattedDateLong}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
