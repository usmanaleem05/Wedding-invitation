import React, { useRef, useState } from 'react';
import {
  Upload,
  Music2,
  RotateCcw,
  Check,
  AlertCircle,
} from 'lucide-react';
import {
  DEFAULT_WEDDING_CONFIG,
  DRESS_CODE_OPTIONS,
  LANGUAGE_OPTIONS,
  PALETTE_PRESETS,
  THEME_OPTIONS,
  type DressCode,
  type ExtrasConfig,
  type LanguageOption,
  type ThemeStyle,
  type WeddingConfig,
} from '../config/weddingConfig';
import {
  formatWeddingDate,
  formatWeddingTime,
  validateWeddingConfig,
  type ValidationErrors,
} from '../utils/weddingLogic';
import { GeometricDivider } from './Ornaments';

interface DetailsFormProps {
  config: WeddingConfig;
  onChange: (next: WeddingConfig) => void;
  onGenerate: () => void;
  onCustomAudioSelect: (file: File) => void;
  customAudioActive: boolean;
  onClearCustomAudio: () => void;
}

const inputBaseClass =
  'w-full rounded-xl border border-white/12 bg-[#0D1217] px-4 py-2.5 text-sm text-[#F3F1ED] placeholder:text-[#6E7782] transition-colors focus:border-[#D4B06A] focus:bg-[#10161C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B06A]/30';

const labelBaseClass = 'mb-1.5 block text-xs font-medium text-[#CBD1D8]';

const sectionHeadingClass = 'text-xs font-bold tracking-[0.12em] uppercase text-[#E2C585]';

export const DetailsForm: React.FC<DetailsFormProps> = ({
  config,
  onChange,
  onGenerate,
  onCustomAudioSelect,
  customAudioActive,
  onClearCustomAudio,
}) => {
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [resetMessage, setResetMessage] = useState('');
  const formRef = useRef<HTMLFormElement>(null);

  const update = <K extends keyof WeddingConfig>(key: K, value: WeddingConfig[K]) => {
    const next = { ...config, [key]: value };
    onChange(next);
    if (attemptedSubmit) {
      setErrors(validateWeddingConfig(next));
    }
  };

  const updateCouple = (
    coupleKey: 'couple1' | 'couple2',
    patch: Partial<WeddingConfig['couple1']>,
  ) => {
    const next = {
      ...config,
      [coupleKey]: { ...config[coupleKey], ...patch },
    };
    onChange(next);
    if (attemptedSubmit) {
      setErrors(validateWeddingConfig(next));
    }
  };

  const updateContact = (index: 0 | 1, patch: Partial<WeddingConfig['contacts'][0]>) => {
    const contacts: WeddingConfig['contacts'] = [
      index === 0 ? { ...config.contacts[0], ...patch } : config.contacts[0],
      index === 1 ? { ...config.contacts[1], ...patch } : config.contacts[1],
    ];
    update('contacts', contacts);
  };

  const toggleExtra = (key: keyof ExtrasConfig) => {
    update('extras', {
      ...config.extras,
      [key]: !config.extras[key],
    });
  };

  const handleAudioUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    onCustomAudioSelect(file);
    event.target.value = '';
  };

  const handleReset = () => {
    onChange(DEFAULT_WEDDING_CONFIG);
    setErrors({});
    setAttemptedSubmit(false);
    onClearCustomAudio();
    setResetMessage('Restored default celebration details.');
    window.setTimeout(() => setResetMessage(''), 3000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAttemptedSubmit(true);
    const nextErrors = validateWeddingConfig(config);
    setErrors(nextErrors);

    const firstKey = Object.keys(nextErrors)[0];
    if (firstKey) {
      const target = formRef.current?.querySelector(`[data-field="${firstKey}"]`) as HTMLElement | null;
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.focus({ preventScroll: true });
      }
      return;
    }
    onGenerate();
  };

  const errorCount = Object.keys(errors).length;

  return (
    <div className="dark-form min-h-screen bg-[#0B0F13] text-[#F3F1ED]">
      {/* Subtle architectural header */}
      <header className="border-b border-white/8 bg-[#0E1318]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-medium tracking-tight text-[#F6F1E6] sm:text-3xl whitespace-nowrap truncate">
              {config.title}
            </h1>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-[#B8C0CA] transition-colors hover:border-white/25 hover:text-white whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset defaults</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-12">
        <div className="mb-8 text-center">
          <p
            dir="rtl"
            lang="ar"
            className="font-calligraphy text-2xl text-[#E2C585] sm:text-3xl"
          >
            {config.bismillahArabic}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#A5B0BC] max-w-2xl mx-auto text-balance">
            Review and personalize the details below for both couples. Everything saves automatically to your browser, and brides are displayed respectfully as &ldquo;Daughter of [father&apos;s name]&rdquo;.
          </p>
          {resetMessage && (
            <p role="status" className="mt-3 text-xs font-medium text-[#E2C585]">
              {resetMessage}
            </p>
          )}
        </div>

        <form
          ref={formRef}
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl border border-white/10 bg-[#12181E] shadow-2xl"
        >
          {attemptedSubmit && errorCount > 0 && (
            <div
              role="alert"
              className="m-6 mb-0 flex items-start gap-3 rounded-xl border border-rose-400/35 bg-rose-950/35 px-4 py-3 text-sm text-rose-100 sm:m-8 sm:mb-0"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
              <span>
                Please review the {errorCount} highlighted {errorCount === 1 ? 'field' : 'fields'} below before generating the invitation.
              </span>
            </div>
          )}

          {/* SECTION 1: Couple 1 (Left — Naveed Ahmed) */}
          <section className="p-6 sm:p-8" aria-labelledby="section-couple-1">
            <h2 id="section-couple-1" className={sectionHeadingClass}>
              {config.couple1.sectionLabel}
            </h2>
            <p className="mt-1 text-xs text-[#8D97A3]">
              Shown on the left on desktop and first on mobile.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="c1-groom" className={labelBaseClass}>
                  Groom&apos;s full name <span className="text-[#D4B06A]">*</span>
                </label>
                <input
                  id="c1-groom"
                  data-field="couple1.groomName"
                  type="text"
                  required
                  value={config.couple1.groomName}
                  onChange={(e) => updateCouple('couple1', { groomName: e.target.value })}
                  placeholder="Naveed Ahmed"
                  className={inputBaseClass}
                />
                {errors['couple1.groomName'] && (
                  <p className="mt-1.5 text-xs text-rose-300">{errors['couple1.groomName']}</p>
                )}
              </div>

              <div className="sm:col-span-2 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end">
                <div className="sm:col-span-2">
                  <label htmlFor="c1-father" className={labelBaseClass}>
                    Groom&apos;s father&apos;s name
                  </label>
                  <input
                    id="c1-father"
                    type="text"
                    value={config.couple1.groomFatherName}
                    onChange={(e) => updateCouple('couple1', { groomFatherName: e.target.value })}
                    placeholder="Muhammad Mehmood"
                    className={inputBaseClass}
                  />
                </div>
                <label
                  htmlFor="c1-father-late"
                  className="flex min-h-[42px] cursor-pointer items-center gap-2.5 rounded-xl border border-white/12 bg-[#0D1217] px-4 py-2 text-sm text-[#DCE1E7] transition-colors hover:border-[#D4B06A]/50"
                >
                  <input
                    id="c1-father-late"
                    type="checkbox"
                    checked={config.couple1.groomFatherLate}
                    onChange={(e) => updateCouple('couple1', { groomFatherLate: e.target.checked })}
                    className="h-4 w-4 shrink-0 rounded accent-[#D4B06A]"
                  />
                  <span>Late</span>
                </label>
              </div>

              <div className="sm:col-span-2 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end">
                <div className="sm:col-span-2">
                  <label htmlFor="c1-bride" className={labelBaseClass}>
                    Bride shown as <span className="text-[#D4B06A]">*</span>
                  </label>
                  <input
                    id="c1-bride"
                    data-field="couple1.brideDisplay"
                    type="text"
                    required
                    value={config.couple1.brideDisplay}
                    onChange={(e) => updateCouple('couple1', { brideDisplay: e.target.value })}
                    placeholder="Daughter of [father's name]"
                    className={inputBaseClass}
                  />
                  {errors['couple1.brideDisplay'] && (
                    <p className="mt-1.5 text-xs text-rose-300">{errors['couple1.brideDisplay']}</p>
                  )}
                </div>
                <label
                  htmlFor="c1-bride-late"
                  className="flex min-h-[42px] cursor-pointer items-center gap-2.5 rounded-xl border border-white/12 bg-[#0D1217] px-4 py-2 text-sm text-[#DCE1E7] transition-colors hover:border-[#D4B06A]/50"
                >
                  <input
                    id="c1-bride-late"
                    type="checkbox"
                    checked={config.couple1.brideFatherLate}
                    onChange={(e) => updateCouple('couple1', { brideFatherLate: e.target.checked })}
                    className="h-4 w-4 shrink-0 rounded accent-[#D4B06A]"
                  />
                  <span>Late</span>
                </label>
              </div>
            </div>
          </section>

          <hr className="border-white/8" />

          {/* SECTION 2: Couple 2 (Right — Talha Aleem) */}
          <section className="p-6 sm:p-8" aria-labelledby="section-couple-2">
            <h2 id="section-couple-2" className={sectionHeadingClass}>
              {config.couple2.sectionLabel}
            </h2>
            <p className="mt-1 text-xs text-[#8D97A3]">
              Shown on the right on desktop and second on mobile.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="c2-groom" className={labelBaseClass}>
                  Groom&apos;s full name <span className="text-[#D4B06A]">*</span>
                </label>
                <input
                  id="c2-groom"
                  data-field="couple2.groomName"
                  type="text"
                  required
                  value={config.couple2.groomName}
                  onChange={(e) => updateCouple('couple2', { groomName: e.target.value })}
                  placeholder="Talha Aleem"
                  className={inputBaseClass}
                />
                {errors['couple2.groomName'] && (
                  <p className="mt-1.5 text-xs text-rose-300">{errors['couple2.groomName']}</p>
                )}
              </div>

              <div className="sm:col-span-2 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end">
                <div className="sm:col-span-2">
                  <label htmlFor="c2-father" className={labelBaseClass}>
                    Groom&apos;s father&apos;s name
                  </label>
                  <input
                    id="c2-father"
                    type="text"
                    value={config.couple2.groomFatherName}
                    onChange={(e) => updateCouple('couple2', { groomFatherName: e.target.value })}
                    placeholder="Muhammad Aleem"
                    className={inputBaseClass}
                  />
                </div>
                <label
                  htmlFor="c2-father-late"
                  className="flex min-h-[42px] cursor-pointer items-center gap-2.5 rounded-xl border border-white/12 bg-[#0D1217] px-4 py-2 text-sm text-[#DCE1E7] transition-colors hover:border-[#D4B06A]/50"
                >
                  <input
                    id="c2-father-late"
                    type="checkbox"
                    checked={config.couple2.groomFatherLate}
                    onChange={(e) => updateCouple('couple2', { groomFatherLate: e.target.checked })}
                    className="h-4 w-4 shrink-0 rounded accent-[#D4B06A]"
                  />
                  <span>Late</span>
                </label>
              </div>

              <div className="sm:col-span-2 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end">
                <div className="sm:col-span-2">
                  <label htmlFor="c2-bride" className={labelBaseClass}>
                    Bride shown as <span className="text-[#D4B06A]">*</span>
                  </label>
                  <input
                    id="c2-bride"
                    data-field="couple2.brideDisplay"
                    type="text"
                    required
                    value={config.couple2.brideDisplay}
                    onChange={(e) => updateCouple('couple2', { brideDisplay: e.target.value })}
                    placeholder="Daughter of [father's name]"
                    className={inputBaseClass}
                  />
                  {errors['couple2.brideDisplay'] && (
                    <p className="mt-1.5 text-xs text-rose-300">{errors['couple2.brideDisplay']}</p>
                  )}
                </div>
                <label
                  htmlFor="c2-bride-late"
                  className="flex min-h-[42px] cursor-pointer items-center gap-2.5 rounded-xl border border-white/12 bg-[#0D1217] px-4 py-2 text-sm text-[#DCE1E7] transition-colors hover:border-[#D4B06A]/50"
                >
                  <input
                    id="c2-bride-late"
                    type="checkbox"
                    checked={config.couple2.brideFatherLate}
                    onChange={(e) => updateCouple('couple2', { brideFatherLate: e.target.checked })}
                    className="h-4 w-4 shrink-0 rounded accent-[#D4B06A]"
                  />
                  <span>Late</span>
                </label>
              </div>
            </div>
          </section>

          <hr className="border-white/8" />

          {/* SECTION 3: Event: Barat and Walima */}
          <section className="p-6 sm:p-8" aria-labelledby="section-event-main">
            <h2 id="section-event-main" className={sectionHeadingClass}>
              Event: Barat and Walima
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="wedding-date" className={labelBaseClass}>
                  Wedding date <span className="text-[#D4B06A]">*</span>
                </label>
                <input
                  id="wedding-date"
                  data-field="weddingDate"
                  type="date"
                  required
                  value={config.weddingDate}
                  onChange={(e) => update('weddingDate', e.target.value)}
                  className={inputBaseClass}
                />
                {config.weddingDate && (
                  <p className="mt-1 text-xs text-[#8D97A3]">
                    {formatWeddingDate(config.weddingDate, 'short-with-day')}
                  </p>
                )}
                {errors.weddingDate && (
                  <p className="mt-1 text-xs text-rose-300">{errors.weddingDate}</p>
                )}
              </div>

              <div>
                <label htmlFor="wedding-time" className={labelBaseClass}>
                  Time (Asia/Karachi) <span className="text-[#D4B06A]">*</span>
                </label>
                <input
                  id="wedding-time"
                  data-field="weddingTime"
                  type="time"
                  required
                  value={config.weddingTime}
                  onChange={(e) => update('weddingTime', e.target.value)}
                  className={inputBaseClass}
                />
                {config.weddingTime && (
                  <p className="mt-1 text-xs text-[#8D97A3]">
                    {formatWeddingTime(config.weddingTime)}
                  </p>
                )}
                {errors.weddingTime && (
                  <p className="mt-1 text-xs text-rose-300">{errors.weddingTime}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="venue-name" className={labelBaseClass}>
                  Venue name <span className="text-[#D4B06A]">*</span>
                </label>
                <input
                  id="venue-name"
                  data-field="venueName"
                  type="text"
                  required
                  value={config.venueName}
                  onChange={(e) => update('venueName', e.target.value)}
                  placeholder="Al Hammad Banquet"
                  className={inputBaseClass}
                />
                {errors.venueName && (
                  <p className="mt-1.5 text-xs text-rose-300">{errors.venueName}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="full-address" className={labelBaseClass}>
                  Full address <span className="text-[#D4B06A]">*</span>
                </label>
                <textarea
                  id="full-address"
                  data-field="fullAddress"
                  rows={2}
                  required
                  value={config.fullAddress}
                  onChange={(e) => update('fullAddress', e.target.value)}
                  className={inputBaseClass}
                />
                {errors.fullAddress && (
                  <p className="mt-1.5 text-xs text-rose-300">{errors.fullAddress}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="maps-link" className={labelBaseClass}>
                  Google Maps link
                </label>
                <input
                  id="maps-link"
                  data-field="googleMapsLink"
                  type="url"
                  value={config.googleMapsLink}
                  onChange={(e) => update('googleMapsLink', e.target.value)}
                  placeholder="https://www.google.com/maps/..."
                  className={inputBaseClass}
                />
                {errors.googleMapsLink && (
                  <p className="mt-1.5 text-xs text-rose-300">{errors.googleMapsLink}</p>
                )}
              </div>

              <div>
                <label htmlFor="dress-code" className={labelBaseClass}>
                  Dress code
                </label>
                <select
                  id="dress-code"
                  value={config.dressCode}
                  onChange={(e) => update('dressCode', e.target.value as DressCode)}
                  className={inputBaseClass}
                >
                  {DRESS_CODE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#12181E] text-[#F3F1ED]">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="host-family" className={labelBaseClass}>
                  Host family name
                </label>
                <input
                  id="host-family"
                  type="text"
                  value={config.hostFamilyName}
                  onChange={(e) => update('hostFamilyName', e.target.value)}
                  placeholder="e.g. The Aleem & Ahmed Families"
                  className={inputBaseClass}
                />
              </div>
            </div>
          </section>

          <hr className="border-white/8" />

          {/* SECTION 5: Family contacts */}
          <section className="p-6 sm:p-8" aria-labelledby="section-contact">
            <h2 id="section-contact" className={sectionHeadingClass}>
              Family contacts
            </h2>
            <p className="mt-1 text-xs text-[#8D97A3]">
              Shown in the invitation footer.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {([0, 1] as const).map((idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-white/10 bg-[#0E141A] p-4 space-y-3"
                >
                  <p className="text-xs font-semibold text-[#E2C585]">
                    {config.contacts[idx].label}
                  </p>
                  <div>
                    <label htmlFor={`contact-name-${idx}`} className={labelBaseClass}>
                      Contact person name
                    </label>
                    <input
                      id={`contact-name-${idx}`}
                      type="text"
                      value={config.contacts[idx].name}
                      onChange={(e) => updateContact(idx, { name: e.target.value })}
                      placeholder="Full name"
                      className={inputBaseClass}
                    />
                  </div>
                  <div>
                    <label htmlFor={`contact-phone-${idx}`} className={labelBaseClass}>
                      Phone number
                    </label>
                    <input
                      id={`contact-phone-${idx}`}
                      type="tel"
                      value={config.contacts[idx].phone}
                      onChange={(e) => updateContact(idx, { phone: e.target.value })}
                      placeholder="+92 300 0000000"
                      className={inputBaseClass}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <hr className="border-white/8" />

          {/* SECTION 6: Style */}
          <section className="p-6 sm:p-8" aria-labelledby="section-style">
            <h2 id="section-style" className={sectionHeadingClass}>
              Style
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="style-theme" className={labelBaseClass}>
                  Theme
                </label>
                <select
                  id="style-theme"
                  value={config.theme}
                  onChange={(e) => update('theme', e.target.value as ThemeStyle)}
                  className={inputBaseClass}
                >
                  {THEME_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#12181E] text-[#F3F1ED]">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="style-language" className={labelBaseClass}>
                  Language
                </label>
                <select
                  id="style-language"
                  value={config.language}
                  onChange={(e) => update('language', e.target.value as LanguageOption)}
                  className={inputBaseClass}
                >
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#12181E] text-[#F3F1ED]">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              {/* Color palette picker */}
              <div className="sm:col-span-2">
                <span className={labelBaseClass}>Color palette</span>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {PALETTE_PRESETS.map((preset) => {
                    const active = config.paletteId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => update('paletteId', preset.id)}
                        aria-pressed={active}
                        className={`flex min-h-[48px] items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                          active
                            ? 'border-[#D4B06A] bg-[#D4B06A]/12 text-white'
                            : 'border-white/10 bg-[#0D1217] text-[#CBD1D8] hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="flex shrink-0 -space-x-1.5" aria-hidden="true">
                            <span
                              className="h-5 w-5 rounded-full border border-white/20"
                              style={{ backgroundColor: preset.swatchPrimary }}
                            />
                            <span
                              className="h-5 w-5 rounded-full border border-white/20"
                              style={{ backgroundColor: preset.swatchAccent }}
                            />
                          </span>
                          <span className="truncate text-xs font-medium">{preset.name}</span>
                        </div>
                        {active && <Check className="h-4 w-4 shrink-0 text-[#D4B06A]" />}
                      </button>
                    );
                  })}

                  <label
                    className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${
                      config.paletteId === 'custom'
                        ? 'border-[#D4B06A] bg-[#D4B06A]/12 text-white'
                        : 'border-white/10 bg-[#0D1217] text-[#CBD1D8] hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="color"
                        value={config.customAccentColor}
                        onChange={(e) => {
                          onChange({
                            ...config,
                            paletteId: 'custom',
                            customAccentColor: e.target.value,
                          });
                        }}
                        aria-label="Pick custom accent color"
                        className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                      />
                      <span className="text-xs font-medium">Custom accent</span>
                    </div>
                    {config.paletteId === 'custom' && (
                      <Check className="h-4 w-4 shrink-0 text-[#D4B06A]" />
                    )}
                  </label>
                </div>
              </div>

              {/* Background music */}
              <div className="sm:col-span-2 rounded-xl border border-white/10 bg-[#0E141A] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Music2 className="h-4 w-4 text-[#D4B06A]" />
                    <div>
                      <p className="text-sm font-medium text-[#F3F1ED]">Background music</p>
                      <p className="text-xs text-[#8D97A3]">
                        {customAudioActive && config.customMusicFileName
                          ? `Using uploaded file: ${config.customMusicFileName} (loops softly at 40% volume)`
                          : 'Using /nasheed.mp3 (loops softly at 40% volume)'}
                      </p>
                    </div>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={config.musicEnabled}
                      onChange={(e) => update('musicEnabled', e.target.checked)}
                      className="h-4 w-4 rounded accent-[#D4B06A]"
                    />
                    <span className="text-xs font-medium text-[#CBD1D8]">
                      {config.musicEnabled ? 'On' : 'Off'}
                    </span>
                  </label>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-[#12181E] px-4 py-2 text-xs font-medium text-[#E5E8EC] transition-colors hover:border-[#D4B06A]/60">
                    <Upload className="h-3.5 w-3.5 text-[#D4B06A]" />
                    <span>Upload your own MP3</span>
                    <input
                      type="file"
                      accept="audio/mpeg,audio/mp3,audio/*"
                      onChange={handleAudioUpload}
                      className="sr-only"
                    />
                  </label>
                  {customAudioActive && (
                    <button
                      type="button"
                      onClick={onClearCustomAudio}
                      className="text-xs text-[#9CA6B2] underline underline-offset-4 hover:text-white"
                    >
                      Use /nasheed.mp3 instead
                    </button>
                  )}
                </div>
              </div>

              {/* Extras checkboxes */}
              <div className="sm:col-span-2">
                <span className={labelBaseClass}>Extras</span>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {(
                    [
                      ['countdownTimer', 'Countdown timer'],
                      ['addToCalendar', 'Add to Calendar button'],
                      ['liveStreamLink', 'Live stream link'],
                      ['passwordProtection', 'Password protection'],
                    ] as Array<[keyof ExtrasConfig, string]>
                  ).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex min-h-[46px] cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#0D1217] px-4 py-2.5 text-sm text-[#DCE1E7] transition-colors hover:border-white/25"
                    >
                      <input
                        type="checkbox"
                        checked={config.extras[key]}
                        onChange={() => toggleExtra(key)}
                        className="h-4 w-4 shrink-0 rounded accent-[#D4B06A]"
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>

                {config.extras.liveStreamLink && (
                  <div className="mt-4">
                    <label htmlFor="live-stream-url" className={labelBaseClass}>
                      Live stream URL
                    </label>
                    <input
                      id="live-stream-url"
                      data-field="liveStreamUrl"
                      type="url"
                      value={config.liveStreamUrl}
                      onChange={(e) => update('liveStreamUrl', e.target.value)}
                      placeholder="https://youtube.com/live/..."
                      className={inputBaseClass}
                    />
                    {errors.liveStreamUrl && (
                      <p className="mt-1.5 text-xs text-rose-300">{errors.liveStreamUrl}</p>
                    )}
                  </div>
                )}

                {config.extras.passwordProtection && (
                  <div className="mt-4">
                    <label htmlFor="invite-set-password" className={labelBaseClass}>
                      Invitation password <span className="text-[#D4B06A]">*</span>
                    </label>
                    <input
                      id="invite-set-password"
                      data-field="password"
                      type="text"
                      value={config.password}
                      onChange={(e) => update('password', e.target.value)}
                      placeholder="Set a shared family password"
                      className={inputBaseClass}
                    />
                    {errors.password && (
                      <p className="mt-1.5 text-xs text-rose-300">{errors.password}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>

          <hr className="border-white/8" />

          {/* Submit bar */}
          <div className="flex flex-col items-center gap-4 p-6 sm:p-8">
            <GeometricDivider color="#D4B06A" className="w-full max-w-xs" />
            <button
              type="submit"
              className="inline-flex min-h-[50px] w-full max-w-sm items-center justify-center rounded-full bg-[#D4B06A] px-8 py-3.5 text-sm font-semibold tracking-wide text-[#0D1312] shadow-lg transition-all duration-200 hover:bg-[#E2C27E] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2C27E]"
            >
              Generate my invitation
            </button>
            <p className="text-xs text-[#7E8995]">
              All details remain saved in your browser so you can edit them anytime.
            </p>
          </div>
        </form>
      </main>
    </div>
  );
};
