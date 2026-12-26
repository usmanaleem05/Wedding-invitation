import React, { useEffect, useState } from 'react';
import {
  CalendarPlus,
  ExternalLink,
  MapPin,
  PencilLine,
  Phone,
  Video,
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
import { GeometricBorderBand, GeometricDivider } from './Ornaments';

interface InvitationViewProps {
  config: WeddingConfig;
  onEditDetails: () => void;
}

export const InvitationView: React.FC<InvitationViewProps> = ({
  config,
  onEditDetails,
}) => {
  const palette = resolvePalette(config);
  const themeCls = getThemeClasses(config.theme);
  const showEn = config.language === 'English' || config.language === 'Both';
  const showUr = config.language === 'Urdu' || config.language === 'Both';
  const isPureUrdu = config.language === 'Urdu';
  const copy = isPureUrdu ? UI_COPY.ur : UI_COPY.en;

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
  const formattedDateShortDay = formatWeddingDate(config.weddingDate, 'short-with-day');
  const formattedTime = formatWeddingTime(config.weddingTime);
  const mapEmbedUrl = buildGoogleMapsEmbedUrl(config.googleMapsLink, config.defaultCoordinates);

  const navLinks = [{ href: '#venue', label: copy.navVenue }];

  const isDarkPalette = Boolean(palette.isDarkTheme);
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
        backgroundColor: palette.bg,
        color: palette.ink,
      }}
      dir={isPureUrdu ? 'rtl' : 'ltr'}
      className="min-h-screen overflow-x-clip transition-colors duration-300"
    >
      {/* Compact 3-zone sticky top bar (<= 60px tall on mobile) */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: isDarkPalette ? 'rgba(14, 20, 30, 0.88)' : 'rgba(247, 244, 238, 0.88)',
          borderColor: palette.border,
        }}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:h-16 sm:gap-8 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="font-display text-lg font-semibold whitespace-nowrap shrink-0 truncate max-w-[58vw] sm:text-xl"
            style={{ color: palette.ink }}
          >
            {config.title}
          </a>

          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium"
            aria-label="Invitation sections"
          >
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="whitespace-nowrap shrink-0 underline-offset-4 transition-opacity hover:underline opacity-80 hover:opacity-100"
                style={{ color: palette.ink }}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={onEditDetails}
            className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors hover:opacity-90 ${themeCls.buttonRadius}`}
            style={{
              borderColor: palette.accent,
              color: isDarkPalette ? palette.ink : palette.accentSoft,
              backgroundColor: 'transparent',
            }}
          >
            <PencilLine className="h-3.5 w-3.5" />
            <span>{copy.editDetails}</span>
          </button>
        </div>
      </header>

      <main id="top">
        {/* 1. HERO SECTION (with Bismillah inside dark hero + both couples) */}
        <section className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-5 py-12 text-center text-[#F7F3EA] sm:px-8 sm:py-16">
          <img
            src={config.heroImage}
            alt="Arched wedding banquet entrance decorated with white jasmine flowers and warm brass lanterns"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(180deg, ${palette.heroOverlay} 0%, rgba(10, 16, 15, 0.87) 100%)`,
            }}
          />

          <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center">
            {/* Bismillah centered inside dark hero above kicker */}
            <div className="mb-6 flex flex-col items-center sm:mb-7">
              <p
                dir="rtl"
                lang="ar"
                className="font-calligraphy bismillah-glow animate-bismillah select-none text-[clamp(1.8rem,3.6vw,2.75rem)] font-normal leading-[1.65] text-[#E6CB8E]"
              >
                {config.bismillahArabic}
              </p>
              <GeometricBorderBand
                color="#D4AF6A"
                className="animate-slow-fade my-1.5 max-w-[260px]"
              />
              {showEn && (
                <p
                  className="animate-slow-fade mt-1 text-xs font-light tracking-wide text-[#EFE8DA]/80 sm:text-[13px]"
                  style={{ animationDelay: '220ms' }}
                >
                  {config.bismillahEn}
                </p>
              )}
              {showUr && (
                <p
                  dir="rtl"
                  lang="ur"
                  className="font-urdu animate-slow-fade mt-0.5 text-xs !leading-[1.85] text-[#E6CB8E]/85 sm:text-sm"
                  style={{ animationDelay: '320ms' }}
                >
                  {config.bismillahUr}
                </p>
              )}
            </div>

            <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#E6CB8E]">
              {copy.heroKicker}
            </p>

            <h1
              className={`font-display text-balance mt-3 text-[clamp(2.35rem,5vw,3.95rem)] font-medium leading-[1.06] text-[#FAF6EE] ${themeCls.headingTracking}`}
            >
              {config.title}
            </h1>

            <GeometricDivider color="#D4AF6A" className="my-5 w-full max-w-sm" />

            {/* Both couples side by side: Left = Naveed Ahmed, Right = Talha Aleem */}
            <div className="grid w-full max-w-4xl grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-10 lg:max-w-5xl lg:gap-14">
              <div className="flex flex-col items-center">
                <h2 className="font-display text-balance text-[clamp(1.5rem,2.6vw,2.15rem)] font-medium leading-tight text-[#FAF6EE]">
                  {config.couple1.groomName}
                </h2>
                {couple1Father && (
                  <p className="mt-0.5 text-xs font-light tracking-wide text-[#E7DFCE]/78 sm:text-[13px]">
                    {couple1Father}
                  </p>
                )}
                <span className="my-1.5 font-display text-base italic text-[#E6CB8E]">
                  {copy.weds}
                </span>
                <p className="font-display text-balance text-[clamp(1.5rem,2.6vw,2.15rem)] font-medium leading-tight text-[#FAF6EE]">
                  {couple1Bride}
                </p>
                {config.couple1.brideFatherLate && (
                  <p className="mt-0.5 text-xs font-light tracking-wide text-[#E7DFCE]/78 sm:text-[13px]">
                    (Late)
                  </p>
                )}
              </div>

              <div className="relative flex flex-col items-center border-t border-[#D4AF6A]/25 pt-7 sm:border-t-0 sm:pt-0 sm:before:absolute sm:before:-left-5 sm:before:top-2 sm:before:bottom-2 sm:before:w-px sm:before:bg-[#D4AF6A]/35 lg:before:-left-7">
                <h2 className="font-display text-balance text-[clamp(1.5rem,2.6vw,2.15rem)] font-medium leading-tight text-[#FAF6EE]">
                  {config.couple2.groomName}
                </h2>
                {couple2Father && (
                  <p className="mt-0.5 text-xs font-light tracking-wide text-[#E7DFCE]/78 sm:text-[13px]">
                    {couple2Father}
                  </p>
                )}
                <span className="my-1.5 font-display text-base italic text-[#E6CB8E]">
                  {copy.weds}
                </span>
                <p className="font-display text-balance text-[clamp(1.5rem,2.6vw,2.15rem)] font-medium leading-tight text-[#FAF6EE]">
                  {couple2Bride}
                </p>
                {config.couple2.brideFatherLate && (
                  <p className="mt-0.5 text-xs font-light tracking-wide text-[#E7DFCE]/78 sm:text-[13px]">
                    (Late)
                  </p>
                )}
              </div>
            </div>

            {showEn && (
              <p className="mt-6 max-w-xl text-sm leading-relaxed text-[#EFE8DA]/88">
                {UI_COPY.en.heroInviteLine}
              </p>
            )}
            {showUr && (
              <p
                dir="rtl"
                lang="ur"
                className="font-urdu mt-1.5 max-w-xl text-sm !leading-[1.9] text-[#F4E7C9]/95"
              >
                {UI_COPY.ur.heroInviteLine}
              </p>
            )}

            {/* Quiet unboxed date, time, venue metadata */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm font-medium text-[#F7F3EA]">
              <span>{formattedDateShortDay}</span>
              <span aria-hidden="true" className="text-[#D4AF6A]">·</span>
              <span>{formattedTime}</span>
              <span aria-hidden="true" className="text-[#D4AF6A]">·</span>
              <span>{config.venueName}</span>
            </div>

            {/* Live countdown timer (Asia/Karachi) */}
            {config.extras.countdownTimer && (
              <div className="mt-6 w-full max-w-lg" aria-live="off">
                {countdown.isPast ? (
                  <p className="font-display text-xl italic text-[#E6CB8E]">
                    {copy.countdownEnded}
                  </p>
                ) : (
                  <div className="grid grid-cols-4 gap-3 sm:gap-4">
                    {[
                      { value: countdown.days, label: copy.days },
                      { value: countdown.hours, label: copy.hours },
                      { value: countdown.minutes, label: copy.minutes },
                      { value: countdown.seconds, label: copy.seconds },
                    ].map((unit) => (
                      <div
                        key={unit.label}
                        className={`border border-[#D4AF6A]/35 bg-black/35 px-2 py-2.5 backdrop-blur-sm sm:py-3 ${themeCls.cardRadius}`}
                      >
                        <div className="font-display tabular-nums text-2xl font-semibold text-[#FAF6EE] sm:text-3xl">
                          {String(unit.value).padStart(2, '0')}
                        </div>
                        <div className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-[#E6CB8E]/90">
                          {unit.label}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Action buttons */}
            {(config.extras.addToCalendar ||
              (config.extras.liveStreamLink && config.liveStreamUrl.trim())) && (
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                {config.extras.addToCalendar && (
                  <button
                    type="button"
                    onClick={handleDownloadCalendar}
                    className={`inline-flex min-h-[44px] items-center gap-2 border border-[#D4AF6A] bg-[#D4AF6A] px-6 py-2.5 text-sm font-semibold text-[#0F1715] transition-colors hover:bg-[#E2C27E] whitespace-nowrap ${themeCls.buttonRadius}`}
                  >
                    <CalendarPlus className="h-4 w-4" />
                    <span>{copy.addToCalendar}</span>
                  </button>
                )}
                {config.extras.liveStreamLink && config.liveStreamUrl.trim() && (
                  <a
                    href={config.liveStreamUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-[44px] items-center gap-2 border border-[#FAF6EE]/45 bg-black/30 px-6 py-2.5 text-sm font-medium text-[#FAF6EE] backdrop-blur-sm transition-colors hover:border-[#E6CB8E] hover:text-[#E6CB8E] whitespace-nowrap ${themeCls.buttonRadius}`}
                  >
                    <Video className="h-4 w-4" />
                    <span>{copy.watchLive}</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </section>

        {/* 2. VENUE & GOOGLE MAP */}
        <section
          id="venue"
          className="reveal-section scroll-mt-16 mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24"
        >
          <div className="mx-auto max-w-2xl text-center">
            <h2
              className={`font-display text-balance text-3xl font-medium sm:text-4xl lg:text-5xl ${themeCls.headingTracking}`}
              style={{ color: palette.ink }}
            >
              {copy.venueHeading}
            </h2>
            <GeometricDivider color={palette.accent} className="mt-6" />
          </div>

          <div
            className={`mt-12 grid grid-cols-1 overflow-hidden border lg:grid-cols-12 items-stretch ${themeCls.cardRadius}`}
            style={{
              backgroundColor: palette.surface,
              borderColor: palette.border,
            }}
          >
            <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-5">
              <div>
                <p
                  className="text-xs font-medium uppercase tracking-[0.16em]"
                  style={{ color: palette.accent }}
                >
                  {formattedDateLong} · {formattedTime}
                </p>
                <h3
                  className="font-display mt-3 text-3xl font-semibold"
                  style={{ color: palette.ink }}
                >
                  {config.venueName}
                </h3>
                <p
                  className="mt-4 flex items-start gap-2.5 text-sm leading-relaxed"
                  style={{ color: palette.inkMuted }}
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: palette.accent }} />
                  <span>{config.fullAddress}</span>
                </p>

                <dl
                  className="mt-6 space-y-3 border-t pt-5 text-sm"
                  style={{ borderColor: palette.border }}
                >
                  <div className="flex items-center justify-between gap-4">
                    <dt style={{ color: palette.inkMuted }}>{copy.dressCodeLabel}</dt>
                    <dd className="font-medium" style={{ color: palette.ink }}>
                      {config.dressCode}
                    </dd>
                  </div>
                  {config.hostFamilyName.trim() && (
                    <div className="flex items-center justify-between gap-4">
                      <dt style={{ color: palette.inkMuted }}>{copy.hostedByLabel}</dt>
                      <dd className="font-medium text-right" style={{ color: palette.ink }}>
                        {config.hostFamilyName}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="mt-8">
                <a
                  href={config.googleMapsLink || `https://maps.google.com/?q=${config.defaultCoordinates.lat},${config.defaultCoordinates.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 sm:w-auto ${themeCls.buttonRadius}`}
                  style={{ backgroundColor: palette.accentSoft }}
                >
                  <span>{copy.getDirections}</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="min-h-[320px] lg:col-span-7 lg:min-h-[420px]">
              <iframe
                title={`Map of ${config.venueName}`}
                src={mapEmbedUrl}
                className="h-full min-h-[320px] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </section>

      </main>

      {/* 3. FOOTER */}
      <footer
        className="border-t px-5 py-16 text-center sm:px-8"
        style={{
          backgroundColor: isDarkPalette ? '#0A0E16' : palette.accentSoft,
          borderColor: palette.border,
          color: '#F4EFE4',
        }}
      >
        <div className="mx-auto max-w-4xl">
          {(config.contacts[0].name ||
            config.contacts[0].phone ||
            config.contacts[1].name ||
            config.contacts[1].phone) && (
            <div className="mb-10">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#E6CB8E]">
                {copy.contactsHeading}
              </p>
              <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
                {config.contacts.map((contact, idx) =>
                  contact.name || contact.phone ? (
                    <div key={idx} className="space-y-1">
                      <p className="text-xs text-[#DFD7C8]/75">{contact.label}</p>
                      {contact.name && (
                        <p className="font-display text-xl font-medium text-[#FAF6EE]">
                          {contact.name}
                        </p>
                      )}
                      {contact.phone && (
                        <a
                          href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-1.5 text-sm text-[#E6CB8E] hover:underline"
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

          <GeometricDivider color="#D4AF6A" className="mx-auto max-w-xs" />

          <p
            dir="rtl"
            lang="ar"
            className="font-calligraphy mt-8 text-2xl leading-[1.9] text-[#E6CB8E] sm:text-3xl"
          >
            {config.closingDuaArabic}
          </p>
          <p className="mt-2 font-display text-base italic text-[#EFE8DA]/90">
            {config.closingDuaTranslit}
          </p>
          {showEn && (
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#DFD7C8]/80">
              {config.closingDuaEn}
            </p>
          )}
          {showUr && (
            <p
              dir="rtl"
              lang="ur"
              className="font-urdu mx-auto mt-2 max-w-xl text-sm text-[#E6CB8E]/90"
            >
              {config.closingDuaUr}
            </p>
          )}

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-xs text-[#DFD7C8]/65">
            <span>{config.title}</span>
            {config.hostFamilyName.trim() && (
              <>
                <span aria-hidden="true">·</span>
                <span>{config.hostFamilyName}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{formattedDateLong}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
