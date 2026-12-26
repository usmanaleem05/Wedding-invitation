/**
 * Two Hearts, One Celebration — Standalone Invitation Script
 *
 * Works when opened directly by double-clicking index.html (file://)
 * as well as when hosted on Netlify Drop, GitHub Pages, or Vercel.
 * No server, API key, build step, or localStorage dependency required.
 */

(function () {
  "use strict";

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Active in-memory config initialized directly from config.js
  var state = {
    config: deepClone(window.WEDDING_CONFIG),
    showWelcome: true,
    welcomeExiting: false,
    welcomeStep: "bismillah",
    passwordInput: "",
    passwordError: "",
    editorOpen: false,
    isPlaying: false,
    audioError: false,
    showAudioHint: false,
    customAudioUrl: "",
    customAudioName: "",
  };

  var countdownTimerId = null;
  var audioEl = document.getElementById("bg-music");
  var invitationRoot = document.getElementById("invitation-root");
  var welcomeRoot = document.getElementById("welcome-root");
  var musicRoot = document.getElementById("music-control-root");
  var editorRoot = document.getElementById("editor-root");

  /* -------------------------------------------------------------------------- */
  /* Formatting & Logic Helpers                                                 */
  /* -------------------------------------------------------------------------- */

  function getPalette(cfg) {
    var presets = cfg.themeColors || {};
    var fallback = presets["emerald-gold"] || {
      name: "Emerald & Antique Gold",
      swatchPrimary: "#13312A",
      swatchAccent: "#B89246",
      bg: "#F7F4EE",
      surface: "#FFFFFF",
      surfaceAlt: "#EFEAE0",
      ink: "#17231F",
      inkMuted: "#4A5B54",
      accent: "#9E7B34",
      accentSoft: "#13312A",
      border: "#DCD3C2",
      heroOverlay: "rgba(13, 29, 25, 0.72)",
      isDarkTheme: false,
    };
    if (cfg.paletteId === "custom") {
      return Object.assign({}, fallback, {
        swatchAccent: cfg.customAccentColor || fallback.accent,
        accent: cfg.customAccentColor || fallback.accent,
      });
    }
    return presets[cfg.paletteId] || fallback;
  }

  function getThemeClasses(theme) {
    switch (theme) {
      case "Modern":
        return {
          cardRadius: "rounded-lg",
          buttonRadius: "rounded-md",
          headingTracking: "tracking-tight",
        };
      case "Royal":
        return {
          cardRadius: "rounded-2xl",
          buttonRadius: "rounded-full",
          headingTracking: "tracking-wide",
        };
      case "Floral":
        return {
          cardRadius: "rounded-3xl",
          buttonRadius: "rounded-full",
          headingTracking: "tracking-normal",
        };
      case "Minimal":
        return {
          cardRadius: "rounded-none",
          buttonRadius: "rounded-none",
          headingTracking: "tracking-tight",
        };
      case "Traditional":
      default:
        return {
          cardRadius: "rounded-xl",
          buttonRadius: "rounded-full",
          headingTracking: "tracking-normal",
        };
    }
  }

  function getCopy(cfg) {
    var copySet = window.UI_COPY || {};
    return cfg.language === "Urdu" ? copySet.ur : copySet.en;
  }

  function formatWeddingDate(dateStr, style) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || "").trim());
    if (!match) return dateStr || "";
    var year = Number(match[1]);
    var month = Number(match[2]);
    var day = Number(match[3]);
    var utcDate = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
    if (isNaN(utcDate.getTime())) return dateStr;

    var weekday = new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      timeZone: "UTC",
    }).format(utcDate);
    var monthName = new Intl.DateTimeFormat("en-US", {
      month: "long",
      timeZone: "UTC",
    }).format(utcDate);

    if (style === "short-with-day") {
      return (
        String(month).padStart(2, "0") +
        "/" +
        String(day).padStart(2, "0") +
        "/" +
        year +
        ", " +
        weekday
      );
    }
    return day + " " + monthName + " " + year;
  }

  function formatWeddingTime(timeStr) {
    var match = /^(\d{1,2}):(\d{2})$/.exec(String(timeStr || "").trim());
    if (!match) return timeStr || "";
    var hours = Number(match[1]);
    var minutes = match[2];
    if (hours < 0 || hours > 23) return timeStr;
    var period = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;
    return hours + ":" + minutes + " " + period;
  }

  function formatGroomFatherLine(fatherName, isLate) {
    var trimmed = String(fatherName || "").trim();
    if (!trimmed) return "";
    var cleaned = trimmed.replace(/^S\/O\s+/i, "").trim();
    if (!cleaned) return "";
    var hasLate = /\(late\)$/i.test(cleaned);
    if (isLate && !hasLate) {
      return "S/O " + cleaned + " (Late)";
    }
    return "S/O " + cleaned;
  }

  function formatBrideDisplay(raw) {
    var trimmed = String(raw || "")
      .trim()
      .replace(/\s*\(late\)\s*$/i, "")
      .trim();
    if (!trimmed) return "";
    if (/^daughter\s+of\b/i.test(trimmed)) return trimmed;
    if (/^بنتِ\s*/.test(trimmed)) return trimmed;
    return "Daughter of " + trimmed;
  }

  function extractCoordsFromMapsUrl(url, fallback) {
    var base = fallback || { lat: 24.910623, lng: 67.0354857 };
    if (!url) return base;
    var atMatch = /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(url);
    if (atMatch) {
      return { lat: Number(atMatch[1]), lng: Number(atMatch[2]) };
    }
    var qMatch = /[?&](?:q|ll)=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(url);
    if (qMatch) {
      return { lat: Number(qMatch[1]), lng: Number(qMatch[2]) };
    }
    return base;
  }

  function buildGoogleMapsEmbedUrl(googleMapsLink, fallback) {
    var coords = extractCoordsFromMapsUrl(googleMapsLink, fallback);
    return (
      "https://maps.google.com/maps?q=" +
      coords.lat +
      "," +
      coords.lng +
      "&z=16&output=embed"
    );
  }

  /**
   * Computes live countdown strictly in Asia/Karachi timezone (UTC+05:00).
   */
  function getKarachiCountdown(dateStr, timeStr) {
    var safeDate = /^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || "").trim())
      ? String(dateStr).trim()
      : "2027-01-21";
    var safeTime = /^\d{1,2}:\d{2}$/.test(String(timeStr || "").trim())
      ? String(timeStr).trim().padStart(5, "0")
      : "21:00";

    var targetTimestamp = Date.parse(safeDate + "T" + safeTime + ":00+05:00");
    if (isNaN(targetTimestamp)) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false };
    }
    var diff = targetTimestamp - Date.now();
    if (diff <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
    }
    var totalSeconds = Math.floor(diff / 1000);
    return {
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60,
      isPast: false,
    };
  }

  function escapeIcsText(value) {
    return String(value || "")
      .replace(/\\/g, "\\\\")
      .replace(/\r?\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
  }

  function toIcsUtcStamp(date) {
    return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  }

  function downloadCalendarInvite() {
    var cfg = state.config;
    var safeTime = /^\d{1,2}:\d{2}$/.test(String(cfg.weddingTime || "").trim())
      ? String(cfg.weddingTime).trim().padStart(5, "0")
      : "21:00";
    var startMs = Date.parse(cfg.weddingDate + "T" + safeTime + ":00+05:00");
    var startDate = isNaN(startMs)
      ? new Date("2027-01-21T16:00:00Z")
      : new Date(startMs);
    var endDate = new Date(startDate.getTime() + 4 * 60 * 60 * 1000);

    var c1Father = formatGroomFatherLine(
      cfg.couple1.groomFatherName,
      cfg.couple1.groomFatherLate
    );
    var c2Father = formatGroomFatherLine(
      cfg.couple2.groomFatherName,
      cfg.couple2.groomFatherLate
    );
    var c1Bride =
      formatBrideDisplay(cfg.couple1.brideDisplay) +
      (cfg.couple1.brideFatherLate ? " (Late)" : "");
    var c2Bride =
      formatBrideDisplay(cfg.couple2.brideDisplay) +
      (cfg.couple2.brideFatherLate ? " (Late)" : "");

    var summary =
      cfg.title + ": " + cfg.couple1.groomName + " & " + cfg.couple2.groomName;
    var descriptionLines = [
      cfg.bismillahEn,
      "",
      cfg.couple1.groomName +
        (c1Father ? " (" + c1Father + ")" : "") +
        " weds " +
        c1Bride,
      cfg.couple2.groomName +
        (c2Father ? " (" + c2Father + ")" : "") +
        " weds " +
        c2Bride,
      "",
      "Dress code: " + cfg.dressCode,
      cfg.hostFamilyName ? "Hosted by: " + cfg.hostFamilyName : "",
      cfg.googleMapsLink ? "Directions: " + cfg.googleMapsLink : "",
    ]
      .filter(Boolean)
      .join("\n");

    var ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Two Hearts One Celebration//Double Wedding//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      "UID:double-wedding-" +
        String(cfg.weddingDate).replace(/-/g, "") +
        "@twohearts",
      "DTSTAMP:" + toIcsUtcStamp(new Date()),
      "DTSTART:" + toIcsUtcStamp(startDate),
      "DTEND:" + toIcsUtcStamp(endDate),
      "SUMMARY:" + escapeIcsText(summary),
      "LOCATION:" + escapeIcsText(cfg.venueName + ", " + cfg.fullAddress),
      "DESCRIPTION:" + escapeIcsText(descriptionLines),
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    var blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var anchor = document.createElement("a");
    anchor.href = url;
    anchor.download =
      cfg.couple1.groomName.replace(/\s+/g, "-") +
      "-and-" +
      cfg.couple2.groomName.replace(/\s+/g, "-") +
      "-wedding.ics";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function downloadUpdatedConfigJs() {
    var content =
      "/**\n" +
      " * Two Hearts, One Celebration — Double Wedding Invitation Configuration\n" +
      " *\n" +
      " * Replace your existing config.js with this downloaded file.\n" +
      " */\n\n" +
      "window.WEDDING_CONFIG = " +
      JSON.stringify(state.config, null, 2) +
      ";\n\n" +
      "window.UI_COPY = " +
      JSON.stringify(window.UI_COPY, null, 2) +
      ";\n";

    var blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "config.js";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  /* -------------------------------------------------------------------------- */
  /* SVG Ornaments & Icons (matching Lucide / app geometry)                     */
  /* -------------------------------------------------------------------------- */

  function svgGeometricDivider(color, extraClass) {
    return (
      '<div class="flex items-center justify-center gap-4 ' +
      (extraClass || "") +
      '" aria-hidden="true">' +
      '<span class="h-px flex-1 max-w-[140px] opacity-40" style="background: linear-gradient(to right, transparent, ' +
      escapeHtml(color) +
      ');"></span>' +
      '<svg width="28" height="28" viewBox="0 0 32 32" fill="none" class="shrink-0 opacity-90">' +
      '<rect x="8" y="8" width="16" height="16" stroke="' +
      escapeHtml(color) +
      '" stroke-width="1.15" />' +
      '<rect x="8" y="8" width="16" height="16" transform="rotate(45 16 16)" stroke="' +
      escapeHtml(color) +
      '" stroke-width="1.15" />' +
      '<circle cx="16" cy="16" r="2.2" fill="' +
      escapeHtml(color) +
      '" />' +
      "</svg>" +
      '<span class="h-px flex-1 max-w-[140px] opacity-40" style="background: linear-gradient(to left, transparent, ' +
      escapeHtml(color) +
      ');"></span>' +
      "</div>"
    );
  }

  function svgGeometricBorderBand(color, extraClass) {
    return (
      '<svg viewBox="0 0 360 22" fill="none" class="w-full max-w-[340px] h-5 mx-auto opacity-80 ' +
      (extraClass || "") +
      '" aria-hidden="true">' +
      '<line x1="0" y1="11" x2="112" y2="11" stroke="' +
      escapeHtml(color) +
      '" stroke-width="0.75" opacity="0.55" />' +
      '<line x1="248" y1="11" x2="360" y2="11" stroke="' +
      escapeHtml(color) +
      '" stroke-width="0.75" opacity="0.55" />' +
      '<path d="M122 11 L130 5 L138 11 L130 17 Z" stroke="' +
      escapeHtml(color) +
      '" stroke-width="0.9" />' +
      '<path d="M222 11 L230 5 L238 11 L230 17 Z" stroke="' +
      escapeHtml(color) +
      '" stroke-width="0.9" />' +
      '<path d="M148 11 L160 2 L172 11 L160 20 Z" stroke="' +
      escapeHtml(color) +
      '" stroke-width="0.9" opacity="0.75" />' +
      '<path d="M188 11 L200 2 L212 11 L200 20 Z" stroke="' +
      escapeHtml(color) +
      '" stroke-width="0.9" opacity="0.75" />' +
      '<path d="M170 11 L180 1 L190 11 L180 21 Z" stroke="' +
      escapeHtml(color) +
      '" stroke-width="1.1" />' +
      '<circle cx="180" cy="11" r="2.2" fill="' +
      escapeHtml(color) +
      '" />' +
      '<circle cx="116" cy="11" r="1.3" fill="' +
      escapeHtml(color) +
      '" opacity="0.8" />' +
      '<circle cx="244" cy="11" r="1.3" fill="' +
      escapeHtml(color) +
      '" opacity="0.8" />' +
      "</svg>"
    );
  }

  var ICONS = {
    pencil:
      '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/></svg>',
    arrowRight:
      '<svg class="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    calendarPlus:
      '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><path d="M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8"/><path d="M3 10h18"/><path d="M16 19h6"/><path d="M19 16v6"/></svg>',
    video:
      '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/></svg>',
    mapPin: function (color) {
      return (
        '<svg class="mt-0.5 h-4 w-4 shrink-0" style="color:' +
        escapeHtml(color) +
        ';" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>'
      );
    },
    externalLink:
      '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
    phone:
      '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    lock:
      '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    play: function (color) {
      return (
        '<svg class="h-5 w-5 translate-x-0.5" style="color:' +
        escapeHtml(color) +
        ';" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg>'
      );
    },
    pause: function (color) {
      return (
        '<svg class="h-5 w-5" style="color:' +
        escapeHtml(color) +
        ';" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/></svg>'
      );
    },
    volumeX:
      '<svg class="h-5 w-5 text-white/75" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/></svg>',
    close:
      '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    download:
      '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>',
  };

  /* -------------------------------------------------------------------------- */
  /* Audio Controller                                                           */
  /* -------------------------------------------------------------------------- */

  function syncAudioSource() {
    if (!audioEl) return;
    var nextSrc = state.customAudioUrl || state.config.musicPath || "assets/nasheed.mp3";
    if (audioEl.getAttribute("data-src") !== nextSrc) {
      audioEl.src = nextSrc;
      audioEl.setAttribute("data-src", nextSrc);
    }
    var vol = typeof state.config.musicVolume === "number" ? state.config.musicVolume : 0.4;
    audioEl.volume = Math.max(0, Math.min(1, vol));
    audioEl.loop = true;
  }

  function tryPlayAudio() {
    if (!audioEl || !state.config.musicEnabled) return;
    syncAudioSource();
    state.audioError = false;
    var playPromise = audioEl.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(function () {
          state.isPlaying = true;
          state.audioError = false;
          renderMusicControl();
        })
        .catch(function () {
          state.isPlaying = false;
          if (audioEl.error || audioEl.readyState === 0) {
            state.audioError = true;
          }
          renderMusicControl();
        });
    }
  }

  function pauseAudio() {
    if (!audioEl) return;
    audioEl.pause();
    state.isPlaying = false;
    renderMusicControl();
  }

  if (audioEl) {
    audioEl.addEventListener("play", function () {
      state.isPlaying = true;
      state.audioError = false;
      renderMusicControl();
    });
    audioEl.addEventListener("pause", function () {
      state.isPlaying = false;
      renderMusicControl();
    });
    audioEl.addEventListener("error", function () {
      state.isPlaying = false;
      state.audioError = true;
      renderMusicControl();
    });
  }

  /* -------------------------------------------------------------------------- */
  /* Render Invitation Page                                                     */
  /* -------------------------------------------------------------------------- */

  function updateCountdownDisplay() {
    var container = document.getElementById("countdown-display");
    if (!container) return;
    var cfg = state.config;
    var copy = getCopy(cfg);
    var cd = getKarachiCountdown(cfg.weddingDate, cfg.weddingTime);
    if (cd.isPast) {
      container.innerHTML =
        '<p class="font-display text-xl italic text-[#E6CB8E]">' +
        escapeHtml(copy.countdownEnded) +
        "</p>";
      return;
    }
    var units = [
      { value: cd.days, label: copy.days },
      { value: cd.hours, label: copy.hours },
      { value: cd.minutes, label: copy.minutes },
      { value: cd.seconds, label: copy.seconds },
    ];
    var themeCls = getThemeClasses(cfg.theme);
    container.innerHTML =
      '<div class="grid grid-cols-4 gap-3 sm:gap-4">' +
      units
        .map(function (u) {
          return (
            '<div class="border border-[#D4AF6A]/35 bg-black/35 px-2 py-2.5 backdrop-blur-sm sm:py-3 ' +
            themeCls.cardRadius +
            '">' +
            '<div class="font-display tabular-nums text-2xl font-semibold text-[#FAF6EE] sm:text-3xl">' +
            String(u.value).padStart(2, "0") +
            "</div>" +
            '<div class="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-[#E6CB8E]/90">' +
            escapeHtml(u.label) +
            "</div></div>"
          );
        })
        .join("") +
      "</div>";
  }

  function startCountdownLoop() {
    if (countdownTimerId) {
      window.clearInterval(countdownTimerId);
      countdownTimerId = null;
    }
    if (!state.config.extras.countdownTimer) return;
    updateCountdownDisplay();
    countdownTimerId = window.setInterval(updateCountdownDisplay, 1000);
  }

  function initScrollReveal() {
    var sections = document.querySelectorAll(".reveal-section");
    if (!("IntersectionObserver" in window)) {
      sections.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    sections.forEach(function (el) {
      observer.observe(el);
    });
  }

  function renderInvitation() {
    var cfg = state.config;
    var palette = getPalette(cfg);
    var themeCls = getThemeClasses(cfg.theme);
    var copy = getCopy(cfg);
    var copyEn = window.UI_COPY.en;
    var copyUr = window.UI_COPY.ur;
    var showEn = cfg.language === "English" || cfg.language === "Both";
    var showUr = cfg.language === "Urdu" || cfg.language === "Both";
    var isPureUrdu = cfg.language === "Urdu";
    var isDarkPalette = Boolean(palette.isDarkTheme);

    document.documentElement.style.setProperty("--inv-accent", palette.accent);
    document.title = cfg.title + " — Double Wedding Invitation";

    var c1Father = formatGroomFatherLine(
      cfg.couple1.groomFatherName,
      cfg.couple1.groomFatherLate
    );
    var c2Father = formatGroomFatherLine(
      cfg.couple2.groomFatherName,
      cfg.couple2.groomFatherLate
    );
    var c1Bride = formatBrideDisplay(cfg.couple1.brideDisplay);
    var c2Bride = formatBrideDisplay(cfg.couple2.brideDisplay);
    var dateLong = formatWeddingDate(cfg.weddingDate, "long");
    var dateShortDay = formatWeddingDate(cfg.weddingDate, "short-with-day");
    var timeFormatted = formatWeddingTime(cfg.weddingTime);
    var mapEmbedUrl = buildGoogleMapsEmbedUrl(cfg.googleMapsLink, cfg.coordinates);
    var directionsUrl =
      cfg.googleMapsLink ||
      "https://maps.google.com/?q=" +
        cfg.coordinates.lat +
        "," +
        cfg.coordinates.lng;

    var hasContacts =
      (cfg.contacts[0] && (cfg.contacts[0].name || cfg.contacts[0].phone)) ||
      (cfg.contacts[1] && (cfg.contacts[1].name || cfg.contacts[1].phone));

    var contactsHtml = "";
    if (hasContacts) {
      contactsHtml =
        '<div class="mb-10">' +
        '<p class="text-xs font-medium uppercase tracking-[0.2em] text-[#E6CB8E]">' +
        escapeHtml(copy.contactsHeading) +
        "</p>" +
        '<div class="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">' +
        cfg.contacts
          .map(function (c) {
            if (!c || (!c.name && !c.phone)) return "";
            var tel = String(c.phone || "").replace(/\s+/g, "");
            return (
              '<div class="space-y-1">' +
              '<p class="text-xs text-[#DFD7C8]/75">' +
              escapeHtml(c.label) +
              "</p>" +
              (c.name
                ? '<p class="font-display text-xl font-medium text-[#FAF6EE]">' +
                  escapeHtml(c.name) +
                  "</p>"
                : "") +
              (c.phone
                ? '<a href="tel:' +
                  escapeHtml(tel) +
                  '" class="inline-flex items-center gap-1.5 text-sm text-[#E6CB8E] hover:underline">' +
                  ICONS.phone +
                  '<span class="tabular-nums">' +
                  escapeHtml(c.phone) +
                  "</span></a>"
                : "") +
              "</div>"
            );
          })
          .join("") +
        "</div></div>";
    }

    var actionButtonsHtml = "";
    if (
      cfg.extras.addToCalendar ||
      (cfg.extras.liveStreamLink && cfg.liveStreamUrl.trim())
    ) {
      actionButtonsHtml =
        '<div class="mt-6 flex flex-wrap items-center justify-center gap-3">' +
        (cfg.extras.addToCalendar
          ? '<button type="button" id="btn-add-calendar" class="inline-flex min-h-[44px] items-center gap-2 border border-[#D4AF6A] bg-[#D4AF6A] px-6 py-2.5 text-sm font-semibold text-[#0F1715] transition-colors hover:bg-[#E2C27E] whitespace-nowrap ' +
            themeCls.buttonRadius +
            '">' +
            ICONS.calendarPlus +
            "<span>" +
            escapeHtml(copy.addToCalendar) +
            "</span></button>"
          : "") +
        (cfg.extras.liveStreamLink && cfg.liveStreamUrl.trim()
          ? '<a href="' +
            escapeHtml(cfg.liveStreamUrl) +
            '" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-[44px] items-center gap-2 border border-[#FAF6EE]/45 bg-black/30 px-6 py-2.5 text-sm font-medium text-[#FAF6EE] backdrop-blur-sm transition-colors hover:border-[#E6CB8E] hover:text-[#E6CB8E] whitespace-nowrap ' +
            themeCls.buttonRadius +
            '">' +
            ICONS.video +
            "<span>" +
            escapeHtml(copy.watchLive) +
            "</span></a>"
          : "") +
        "</div>";
    }

    invitationRoot.innerHTML =
      '<div dir="' +
      (isPureUrdu ? "rtl" : "ltr") +
      '" class="min-h-screen overflow-x-clip transition-colors duration-300" style="background-color:' +
      escapeHtml(palette.bg) +
      ";color:" +
      escapeHtml(palette.ink) +
      ';">' +
      // Sticky top header
      '<header class="sticky top-0 z-30 border-b backdrop-blur-md" style="background-color:' +
      (isDarkPalette ? "rgba(14, 20, 30, 0.88)" : "rgba(247, 244, 238, 0.88)") +
      ";border-color:" +
      escapeHtml(palette.border) +
      ';">' +
      '<div class="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:h-16 sm:gap-8 sm:px-6 lg:px-8">' +
      '<a href="#top" class="font-display text-lg font-semibold whitespace-nowrap shrink-0 truncate max-w-[58vw] sm:text-xl" style="color:' +
      escapeHtml(palette.ink) +
      ';">' +
      escapeHtml(cfg.title) +
      "</a>" +
      '<nav class="hidden md:flex items-center gap-6 text-sm font-medium" aria-label="Invitation sections">' +
      '<a href="#venue" class="whitespace-nowrap shrink-0 underline-offset-4 transition-opacity hover:underline opacity-80 hover:opacity-100" style="color:' +
      escapeHtml(palette.ink) +
      ';">' +
      escapeHtml(copy.navVenue) +
      "</a></nav>" +
      '<button type="button" data-action="open-editor" class="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors hover:opacity-90 ' +
      themeCls.buttonRadius +
      '" style="border-color:' +
      escapeHtml(palette.accent) +
      ";color:" +
      escapeHtml(isDarkPalette ? palette.ink : palette.accentSoft) +
      ';background-color:transparent;">' +
      ICONS.pencil +
      "<span>" +
      escapeHtml(copy.editDetails) +
      "</span></button></div></header>" +
      // Main content
      '<main id="top">' +
      // 1. HERO SECTION
      '<section class="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-5 py-12 text-center text-[#F7F3EA] sm:px-8 sm:py-16">' +
      '<img src="' +
      escapeHtml(cfg.heroImage) +
      '" alt="Arched wedding banquet entrance decorated with white jasmine flowers and warm brass lanterns" class="absolute inset-0 h-full w-full object-cover" />' +
      '<div class="absolute inset-0" style="background: linear-gradient(180deg, ' +
      escapeHtml(palette.heroOverlay) +
      ' 0%, rgba(10, 16, 15, 0.87) 100%);"></div>' +
      '<div class="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center">' +
      // Bismillah inside dark hero
      '<div class="mb-6 flex flex-col items-center sm:mb-7">' +
      '<p dir="rtl" lang="ar" class="font-calligraphy bismillah-glow animate-bismillah select-none text-[clamp(1.8rem,3.6vw,2.75rem)] font-normal leading-[1.65] text-[#E6CB8E]">' +
      escapeHtml(cfg.bismillahArabic) +
      "</p>" +
      svgGeometricBorderBand("#D4AF6A", "animate-slow-fade my-1.5 max-w-[260px]") +
      (showEn
        ? '<p class="animate-slow-fade mt-1 text-xs font-light tracking-wide text-[#EFE8DA]/80 sm:text-[13px]" style="animation-delay:220ms;">' +
          escapeHtml(cfg.bismillahEn) +
          "</p>"
        : "") +
      (showUr
        ? '<p dir="rtl" lang="ur" class="font-urdu animate-slow-fade mt-0.5 text-xs !leading-[1.85] text-[#E6CB8E]/85 sm:text-sm" style="animation-delay:320ms;">' +
          escapeHtml(cfg.bismillahUr) +
          "</p>"
        : "") +
      "</div>" +
      '<p class="text-xs font-medium uppercase tracking-[0.22em] text-[#E6CB8E]">' +
      escapeHtml(copy.heroKicker) +
      "</p>" +
      '<h1 class="font-display text-balance mt-3 text-[clamp(2.35rem,5vw,3.95rem)] font-medium leading-[1.06] text-[#FAF6EE] ' +
      themeCls.headingTracking +
      '">' +
      escapeHtml(cfg.title) +
      "</h1>" +
      svgGeometricDivider("#D4AF6A", "my-5 w-full max-w-sm") +
      // Both couples side by side (Left = Naveed Ahmed, Right = Talha Aleem)
      '<div class="grid w-full max-w-4xl grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-10 lg:max-w-5xl lg:gap-14">' +
      // Couple 1
      '<div class="flex flex-col items-center">' +
      '<h2 class="font-display text-balance text-[clamp(1.5rem,2.6vw,2.15rem)] font-medium leading-tight text-[#FAF6EE]">' +
      escapeHtml(cfg.couple1.groomName) +
      "</h2>" +
      (c1Father
        ? '<p class="mt-0.5 text-xs font-light tracking-wide text-[#E7DFCE]/78 sm:text-[13px]">' +
          escapeHtml(c1Father) +
          "</p>"
        : "") +
      '<span class="my-1.5 font-display text-base italic text-[#E6CB8E]">' +
      escapeHtml(copy.weds) +
      "</span>" +
      '<p class="font-display text-balance text-[clamp(1.5rem,2.6vw,2.15rem)] font-medium leading-tight text-[#FAF6EE]">' +
      escapeHtml(c1Bride) +
      "</p>" +
      (cfg.couple1.brideFatherLate
        ? '<p class="mt-0.5 text-xs font-light tracking-wide text-[#E7DFCE]/78 sm:text-[13px]">(Late)</p>'
        : "") +
      "</div>" +
      // Couple 2
      '<div class="relative flex flex-col items-center border-t border-[#D4AF6A]/25 pt-7 sm:border-t-0 sm:pt-0 sm:before:absolute sm:before:-left-5 sm:before:top-2 sm:before:bottom-2 sm:before:w-px sm:before:bg-[#D4AF6A]/35 lg:before:-left-7">' +
      '<h2 class="font-display text-balance text-[clamp(1.5rem,2.6vw,2.15rem)] font-medium leading-tight text-[#FAF6EE]">' +
      escapeHtml(cfg.couple2.groomName) +
      "</h2>" +
      (c2Father
        ? '<p class="mt-0.5 text-xs font-light tracking-wide text-[#E7DFCE]/78 sm:text-[13px]">' +
          escapeHtml(c2Father) +
          "</p>"
        : "") +
      '<span class="my-1.5 font-display text-base italic text-[#E6CB8E]">' +
      escapeHtml(copy.weds) +
      "</span>" +
      '<p class="font-display text-balance text-[clamp(1.5rem,2.6vw,2.15rem)] font-medium leading-tight text-[#FAF6EE]">' +
      escapeHtml(c2Bride) +
      "</p>" +
      (cfg.couple2.brideFatherLate
        ? '<p class="mt-0.5 text-xs font-light tracking-wide text-[#E7DFCE]/78 sm:text-[13px]">(Late)</p>'
        : "") +
      "</div>" +
      "</div>" +
      (showEn
        ? '<p class="mt-6 max-w-xl text-sm leading-relaxed text-[#EFE8DA]/88">' +
          escapeHtml(copyEn.heroInviteLine) +
          "</p>"
        : "") +
      (showUr
        ? '<p dir="rtl" lang="ur" class="font-urdu mt-1.5 max-w-xl text-sm !leading-[1.9] text-[#F4E7C9]/95">' +
          escapeHtml(copyUr.heroInviteLine) +
          "</p>"
        : "") +
      '<div class="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm font-medium text-[#F7F3EA]">' +
      "<span>" +
      escapeHtml(dateShortDay) +
      "</span>" +
      '<span aria-hidden="true" class="text-[#D4AF6A]">·</span>' +
      "<span>" +
      escapeHtml(timeFormatted) +
      "</span>" +
      '<span aria-hidden="true" class="text-[#D4AF6A]">·</span>' +
      "<span>" +
      escapeHtml(cfg.venueName) +
      "</span>" +
      "</div>" +
      (cfg.extras.countdownTimer
        ? '<div id="countdown-display" class="mt-6 w-full max-w-lg" aria-live="off"></div>'
        : "") +
      actionButtonsHtml +
      "</div></section>" +
      // 2. VENUE SECTION
      '<section id="venue" class="reveal-section scroll-mt-16 mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">' +
      '<div class="mx-auto max-w-2xl text-center">' +
      '<h2 class="font-display text-balance text-3xl font-medium sm:text-4xl lg:text-5xl ' +
      themeCls.headingTracking +
      '" style="color:' +
      escapeHtml(palette.ink) +
      ';">' +
      escapeHtml(copy.venueHeading) +
      "</h2>" +
      svgGeometricDivider(palette.accent, "mt-6") +
      "</div>" +
      '<div class="mt-12 grid grid-cols-1 overflow-hidden border lg:grid-cols-12 items-stretch ' +
      themeCls.cardRadius +
      '" style="background-color:' +
      escapeHtml(palette.surface) +
      ";border-color:" +
      escapeHtml(palette.border) +
      ';">' +
      '<div class="flex flex-col justify-between p-7 sm:p-10 lg:col-span-5">' +
      "<div>" +
      '<p class="text-xs font-medium uppercase tracking-[0.16em]" style="color:' +
      escapeHtml(palette.accent) +
      ';">' +
      escapeHtml(dateLong) +
      " · " +
      escapeHtml(timeFormatted) +
      "</p>" +
      '<h3 class="font-display mt-3 text-3xl font-semibold" style="color:' +
      escapeHtml(palette.ink) +
      ';">' +
      escapeHtml(cfg.venueName) +
      "</h3>" +
      '<p class="mt-4 flex items-start gap-2.5 text-sm leading-relaxed" style="color:' +
      escapeHtml(palette.inkMuted) +
      ';">' +
      ICONS.mapPin(palette.accent) +
      "<span>" +
      escapeHtml(cfg.fullAddress) +
      "</span></p>" +
      '<dl class="mt-6 space-y-3 border-t pt-5 text-sm" style="border-color:' +
      escapeHtml(palette.border) +
      ';">' +
      '<div class="flex items-center justify-between gap-4">' +
      '<dt style="color:' +
      escapeHtml(palette.inkMuted) +
      ';">' +
      escapeHtml(copy.dressCodeLabel) +
      "</dt>" +
      '<dd class="font-medium" style="color:' +
      escapeHtml(palette.ink) +
      ';">' +
      escapeHtml(cfg.dressCode) +
      "</dd></div>" +
      (cfg.hostFamilyName && cfg.hostFamilyName.trim()
        ? '<div class="flex items-center justify-between gap-4">' +
          '<dt style="color:' +
          escapeHtml(palette.inkMuted) +
          ';">' +
          escapeHtml(copy.hostedByLabel) +
          "</dt>" +
          '<dd class="font-medium text-right" style="color:' +
          escapeHtml(palette.ink) +
          ';">' +
          escapeHtml(cfg.hostFamilyName) +
          "</dd></div>"
        : "") +
      "</dl></div>" +
      '<div class="mt-8">' +
      '<a href="' +
      escapeHtml(directionsUrl) +
      '" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-[46px] w-full items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 sm:w-auto ' +
      themeCls.buttonRadius +
      '" style="background-color:' +
      escapeHtml(palette.accentSoft) +
      ';">' +
      "<span>" +
      escapeHtml(copy.getDirections) +
      "</span>" +
      ICONS.externalLink +
      "</a></div></div>" +
      '<div class="min-h-[320px] lg:col-span-7 lg:min-h-[420px]">' +
      '<iframe title="Map of ' +
      escapeHtml(cfg.venueName) +
      '" src="' +
      escapeHtml(mapEmbedUrl) +
      '" class="h-full min-h-[320px] w-full border-0" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>' +
      "</div></div></section>" +
      "</main>" +
      // 3. FOOTER
      '<footer class="border-t px-5 py-16 text-center sm:px-8" style="background-color:' +
      escapeHtml(isDarkPalette ? "#0A0E16" : palette.accentSoft) +
      ";border-color:" +
      escapeHtml(palette.border) +
      ';color:#F4EFE4;">' +
      '<div class="mx-auto max-w-4xl">' +
      contactsHtml +
      svgGeometricDivider("#D4AF6A", "mx-auto max-w-xs") +
      '<p dir="rtl" lang="ar" class="font-calligraphy mt-8 text-2xl leading-[1.9] text-[#E6CB8E] sm:text-3xl">' +
      escapeHtml(cfg.closingDuaArabic) +
      "</p>" +
      '<p class="mt-2 font-display text-base italic text-[#EFE8DA]/90">' +
      escapeHtml(cfg.closingDuaTranslit) +
      "</p>" +
      (showEn
        ? '<p class="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#DFD7C8]/80">' +
          escapeHtml(cfg.closingDuaEn) +
          "</p>"
        : "") +
      (showUr
        ? '<p dir="rtl" lang="ur" class="font-urdu mx-auto mt-2 max-w-xl text-sm text-[#E6CB8E]/90">' +
          escapeHtml(cfg.closingDuaUr) +
          "</p>"
        : "") +
      '<div class="mt-10 flex flex-wrap items-center justify-center gap-3 text-xs text-[#DFD7C8]/65">' +
      "<span>" +
      escapeHtml(cfg.title) +
      "</span>" +
      (cfg.hostFamilyName && cfg.hostFamilyName.trim()
        ? '<span aria-hidden="true">·</span><span>' +
          escapeHtml(cfg.hostFamilyName) +
          "</span>"
        : "") +
      '<span aria-hidden="true">·</span>' +
      "<span>" +
      escapeHtml(dateLong) +
      "</span>" +
      "</div></div></footer></div>";

    var calBtn = document.getElementById("btn-add-calendar");
    if (calBtn) {
      calBtn.addEventListener("click", downloadCalendarInvite);
    }

    var editBtns = invitationRoot.querySelectorAll('[data-action="open-editor"]');
    editBtns.forEach(function (btn) {
      btn.addEventListener("click", openEditor);
    });

    startCountdownLoop();
    initScrollReveal();
  }

  /* -------------------------------------------------------------------------- */
  /* Render Welcome Screen                                                      */
  /* -------------------------------------------------------------------------- */

  function renderWelcome() {
    if (!state.showWelcome) {
      welcomeRoot.innerHTML = "";
      return;
    }

    var cfg = state.config;
    var showUr = cfg.language === "Urdu" || cfg.language === "Both";
    var showEn = cfg.language === "English" || cfg.language === "Both";
    var copyEn = window.UI_COPY.en;
    var copyUr = window.UI_COPY.ur;
    var useUr = showUr && !showEn;
    var needsPassword =
      cfg.extras.passwordProtection && Boolean(String(cfg.password || "").trim());

    var inner = "";
    if (state.welcomeStep === "bismillah") {
      inner =
        '<p dir="rtl" lang="ar" class="font-calligraphy bismillah-glow animate-bismillah select-none text-[clamp(2.35rem,7vw,4.6rem)] font-normal leading-[1.8] text-[#E6CB8E]">' +
        escapeHtml(cfg.bismillahArabic) +
        "</p>" +
        svgGeometricBorderBand("#D4AF6A", "animate-slow-fade my-3 sm:my-4") +
        (showEn
          ? '<p class="animate-slow-fade mt-3 max-w-lg font-display text-lg italic tracking-wide text-[#F3EDE0]/90 sm:text-xl" style="animation-delay:350ms;">' +
            escapeHtml(cfg.bismillahEn) +
            "</p>"
          : "") +
        (showUr
          ? '<p dir="rtl" lang="ur" class="font-urdu animate-slow-fade mt-2 max-w-lg text-base text-[#E6CB8E]/90 sm:text-lg" style="animation-delay:480ms;">' +
            escapeHtml(cfg.bismillahUr) +
            "</p>"
          : "") +
        '<div class="animate-slow-fade mt-10 flex flex-col items-center gap-3" style="animation-delay:650ms;">' +
        '<button type="button" id="btn-open-invitation" class="group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full border border-[#D4AF6A]/75 bg-[#D4AF6A] px-9 py-3 text-sm font-semibold tracking-wide text-[#0D1614] shadow-[0_12px_32px_rgba(0,0,0,0.45)] transition-all duration-200 hover:bg-[#E2C27E] hover:shadow-[0_14px_36px_rgba(212,175,106,0.22)] active:scale-[0.98] whitespace-nowrap">' +
        "<span>" +
        escapeHtml(useUr ? copyUr.openInvitation : copyEn.openInvitation) +
        "</span>" +
        ICONS.arrowRight +
        "</button>" +
        (cfg.musicEnabled
          ? '<p class="mt-1 text-xs text-[#E7DFCE]/65">' +
            escapeHtml(useUr ? copyUr.tapForAudio : copyEn.tapForAudio) +
            "</p>"
          : "") +
        "</div>";
    } else {
      inner =
        '<form id="welcome-password-form" class="animate-fade-in w-full max-w-md rounded-2xl border border-[#D4AF6A]/30 bg-[#101817]/90 p-8 shadow-2xl backdrop-blur-md">' +
        '<div class="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF6A]/40 text-[#E6CB8E]">' +
        ICONS.lock +
        "</div>" +
        '<h2 class="font-display text-2xl font-medium text-[#F7F3EA]">' +
        escapeHtml(useUr ? copyUr.passwordTitle : copyEn.passwordTitle) +
        "</h2>" +
        '<p class="mt-2 text-sm text-[#D9D1C0]/80">' +
        escapeHtml(useUr ? copyUr.passwordSub : copyEn.passwordSub) +
        "</p>" +
        '<div class="mt-6 text-left">' +
        '<label for="invite-password" class="mb-1.5 block text-xs font-medium text-[#E6CB8E]">Password</label>' +
        '<input id="invite-password" type="password" value="' +
        escapeHtml(state.passwordInput) +
        '" placeholder="' +
        escapeHtml(useUr ? copyUr.passwordPlaceholder : copyEn.passwordPlaceholder) +
        '" class="w-full rounded-xl border border-white/15 bg-[#0A100F] px-4 py-3 text-sm text-[#F7F3EA] placeholder:text-white/35 focus:border-[#D4AF6A] focus:outline-none" />' +
        (state.passwordError
          ? '<p role="alert" class="mt-2 text-xs text-rose-300">' +
            escapeHtml(state.passwordError) +
            "</p>"
          : "") +
        "</div>" +
        '<button type="submit" class="mt-5 w-full rounded-full bg-[#D4AF6A] px-6 py-3 text-sm font-semibold text-[#0D1614] transition-colors hover:bg-[#E2C27E]">' +
        escapeHtml(useUr ? copyUr.passwordUnlock : copyEn.passwordUnlock) +
        "</button></form>";
    }

    welcomeRoot.innerHTML =
      '<div id="welcome-overlay" class="fixed inset-0 z-40 flex items-center justify-center overflow-hidden bg-[#0A1110] px-6 py-10 text-[#F7F3EA] transition-opacity duration-700 ease-out ' +
      (state.welcomeExiting ? "welcome-exit" : "opacity-100") +
      '" role="dialog" aria-modal="true" aria-label="Wedding Invitation Welcome">' +
      '<img src="' +
      escapeHtml(cfg.heroImage) +
      '" alt="" class="absolute inset-0 h-full w-full object-cover opacity-40 scale-105" />' +
      '<div class="absolute inset-0" style="background: radial-gradient(circle at 50% 44%, rgba(18, 36, 31, 0.70) 0%, rgba(8, 13, 13, 0.94) 72%);"></div>' +
      '<div class="pointer-events-none absolute inset-4 rounded-xl border border-[#D4AF6A]/20 sm:inset-8"></div>' +
      '<div class="relative z-10 flex w-full max-w-2xl flex-col items-center text-center">' +
      inner +
      '<button type="button" id="btn-welcome-edit" class="mt-10 text-xs font-medium text-[#E6DFD0]/60 underline-offset-4 transition-colors hover:text-[#E6CB8E] hover:underline">' +
      escapeHtml(useUr ? copyUr.editDetails : copyEn.editDetails) +
      "</button></div></div>";

    var openBtn = document.getElementById("btn-open-invitation");
    if (openBtn) {
      openBtn.addEventListener("click", function () {
        if (needsPassword) {
          state.welcomeStep = "password";
          renderWelcome();
          var pwField = document.getElementById("invite-password");
          if (pwField) pwField.focus();
          return;
        }
        dismissWelcomeAndStartMusic();
      });
    }

    var pwForm = document.getElementById("welcome-password-form");
    if (pwForm) {
      var pwInput = document.getElementById("invite-password");
      pwForm.addEventListener("submit", function (e) {
        e.preventDefault();
        state.passwordInput = pwInput ? pwInput.value : "";
        if (state.passwordInput === cfg.password) {
          state.passwordError = "";
          dismissWelcomeAndStartMusic();
        } else {
          state.passwordError = useUr ? copyUr.passwordWrong : copyEn.passwordWrong;
          renderWelcome();
        }
      });
    }

    var editBtn = document.getElementById("btn-welcome-edit");
    if (editBtn) {
      editBtn.addEventListener("click", openEditor);
    }
  }

  function dismissWelcomeAndStartMusic() {
    if (state.config.musicEnabled) {
      tryPlayAudio();
    }
    state.welcomeExiting = true;
    var overlay = document.getElementById("welcome-overlay");
    if (overlay) {
      overlay.classList.add("welcome-exit");
    }
    window.setTimeout(function () {
      state.showWelcome = false;
      state.welcomeExiting = false;
      renderWelcome();
      renderMusicControl();
    }, 680);
  }

  /* -------------------------------------------------------------------------- */
  /* Render Floating Music Control                                              */
  /* -------------------------------------------------------------------------- */

  function renderMusicControl() {
    if (!state.config.musicEnabled || state.showWelcome) {
      musicRoot.innerHTML = "";
      return;
    }
    var palette = getPalette(state.config);
    var copy = getCopy(state.config);
    var accentColor = palette.isDarkTheme ? palette.accent : "#D4AF6A";
    var icon = state.audioError
      ? ICONS.volumeX
      : state.isPlaying
      ? ICONS.pause(accentColor)
      : ICONS.play(accentColor);
    var label = state.audioError
      ? "Audio file unavailable"
      : state.isPlaying
      ? copy.musicPause
      : copy.musicPlay;

    musicRoot.innerHTML =
      '<div class="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2">' +
      (state.showAudioHint && state.audioError
        ? '<div role="status" class="max-w-[260px] rounded-lg border border-white/15 bg-[#12171D]/95 px-3.5 py-2.5 text-xs leading-relaxed text-[#F3F1ED] shadow-xl backdrop-blur-md">' +
          escapeHtml(copy.musicMissingNotice) +
          "</div>"
        : "") +
      '<button type="button" id="btn-music-toggle" aria-label="' +
      escapeHtml(label) +
      '" title="' +
      escapeHtml(state.audioError ? copy.musicMissingNotice : label) +
      '" class="flex h-12 w-12 items-center justify-center rounded-full border text-white shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95" style="background-color:' +
      (state.audioError ? "rgba(30, 35, 42, 0.92)" : "rgba(15, 22, 24, 0.9)") +
      ";border-color:" +
      (state.audioError ? "rgba(255,255,255,0.22)" : escapeHtml(accentColor)) +
      ";box-shadow:" +
      (state.isPlaying
        ? "0 0 0 3px " + accentColor + "33, 0 8px 24px rgba(0,0,0,0.35)"
        : "0 8px 24px rgba(0,0,0,0.35)") +
      ';">' +
      icon +
      "</button></div>";

    var toggleBtn = document.getElementById("btn-music-toggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", function () {
        if (state.audioError) {
          state.showAudioHint = !state.showAudioHint;
          renderMusicControl();
          return;
        }
        state.showAudioHint = false;
        if (state.isPlaying) {
          pauseAudio();
        } else {
          tryPlayAudio();
        }
      });
    }
  }

  /* -------------------------------------------------------------------------- */
  /* Edit Details Panel (Live preview + Download updated config.js)             */
  /* -------------------------------------------------------------------------- */

  function openEditor() {
    state.editorOpen = true;
    renderEditor();
  }

  function closeEditor() {
    state.editorOpen = false;
    renderEditor();
  }

  function renderEditor() {
    if (!state.editorOpen) {
      editorRoot.innerHTML = "";
      return;
    }

    var cfg = state.config;
    var inputCls =
      "w-full rounded-xl border border-white/12 bg-[#0D1217] px-3.5 py-2 text-sm text-[#F3F1ED] placeholder:text-[#6E7782] focus:border-[#D4B06A] focus:outline-none";
    var labelCls = "mb-1 block text-xs font-medium text-[#CBD1D8]";
    var sectionCls =
      "text-xs font-bold tracking-[0.12em] uppercase text-[#E2C585]";

    var paletteKeys = Object.keys(cfg.themeColors || {});
    var paletteOptions = paletteKeys
      .map(function (key) {
        var p = cfg.themeColors[key];
        return (
          '<option value="' +
          escapeHtml(key) +
          '" ' +
          (cfg.paletteId === key ? "selected" : "") +
          ' class="bg-[#12181E] text-[#F3F1ED]">' +
          escapeHtml(p.name) +
          "</option>"
        );
      })
      .join("");

    editorRoot.innerHTML =
      '<div class="dark-form fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm animate-fade-in" role="dialog" aria-modal="true" aria-label="Edit invitation details">' +
      '<div class="relative flex h-full w-full max-w-xl flex-col border-l border-white/12 bg-[#12181E] text-[#F3F1ED] shadow-2xl">' +
      '<div class="flex items-center justify-between border-b border-white/10 px-6 py-4">' +
      "<div>" +
      '<h2 class="font-display text-2xl font-medium text-[#F6F1E6]">Edit details</h2>' +
      '<p class="text-xs text-[#8D97A3]">Updates preview live. Download config.js to keep changes permanently.</p>' +
      "</div>" +
      '<button type="button" id="btn-close-editor" aria-label="Close editor" class="rounded-lg p-2 text-[#CBD1D8] hover:bg-white/10 hover:text-white">' +
      ICONS.close +
      "</button></div>" +
      '<form id="editor-form" class="flex-1 overflow-y-auto px-6 py-6 space-y-6">' +
      // Couple 1
      '<div class="space-y-3">' +
      '<h3 class="' + sectionCls + '">Couple 1 (Left / First)</h3>' +
      '<div><label class="' + labelCls + '">Groom\'s full name</label>' +
      '<input name="c1Groom" type="text" class="' + inputCls + '" value="' + escapeHtml(cfg.couple1.groomName) + '" /></div>' +
      '<div class="grid grid-cols-3 gap-3 items-end">' +
      '<div class="col-span-2"><label class="' + labelCls + '">Groom\'s father\'s name</label>' +
      '<input name="c1Father" type="text" class="' + inputCls + '" value="' + escapeHtml(cfg.couple1.groomFatherName) + '" /></div>' +
      '<label class="flex min-h-[38px] cursor-pointer items-center gap-2 rounded-xl border border-white/12 bg-[#0D1217] px-3 text-xs">' +
      '<input name="c1FatherLate" type="checkbox" class="accent-[#D4B06A]" ' + (cfg.couple1.groomFatherLate ? "checked" : "") + ' /> Late</label></div>' +
      '<div class="grid grid-cols-3 gap-3 items-end">' +
      '<div class="col-span-2"><label class="' + labelCls + '">Bride shown as</label>' +
      '<input name="c1Bride" type="text" class="' + inputCls + '" value="' + escapeHtml(cfg.couple1.brideDisplay) + '" /></div>' +
      '<label class="flex min-h-[38px] cursor-pointer items-center gap-2 rounded-xl border border-white/12 bg-[#0D1217] px-3 text-xs">' +
      '<input name="c1BrideLate" type="checkbox" class="accent-[#D4B06A]" ' + (cfg.couple1.brideFatherLate ? "checked" : "") + ' /> Late</label></div>' +
      "</div>" +
      '<hr class="border-white/8" />' +
      // Couple 2
      '<div class="space-y-3">' +
      '<h3 class="' + sectionCls + '">Couple 2 (Right / Second)</h3>' +
      '<div><label class="' + labelCls + '">Groom\'s full name</label>' +
      '<input name="c2Groom" type="text" class="' + inputCls + '" value="' + escapeHtml(cfg.couple2.groomName) + '" /></div>' +
      '<div class="grid grid-cols-3 gap-3 items-end">' +
      '<div class="col-span-2"><label class="' + labelCls + '">Groom\'s father\'s name</label>' +
      '<input name="c2Father" type="text" class="' + inputCls + '" value="' + escapeHtml(cfg.couple2.groomFatherName) + '" /></div>' +
      '<label class="flex min-h-[38px] cursor-pointer items-center gap-2 rounded-xl border border-white/12 bg-[#0D1217] px-3 text-xs">' +
      '<input name="c2FatherLate" type="checkbox" class="accent-[#D4B06A]" ' + (cfg.couple2.groomFatherLate ? "checked" : "") + ' /> Late</label></div>' +
      '<div class="grid grid-cols-3 gap-3 items-end">' +
      '<div class="col-span-2"><label class="' + labelCls + '">Bride shown as</label>' +
      '<input name="c2Bride" type="text" class="' + inputCls + '" value="' + escapeHtml(cfg.couple2.brideDisplay) + '" /></div>' +
      '<label class="flex min-h-[38px] cursor-pointer items-center gap-2 rounded-xl border border-white/12 bg-[#0D1217] px-3 text-xs">' +
      '<input name="c2BrideLate" type="checkbox" class="accent-[#D4B06A]" ' + (cfg.couple2.brideFatherLate ? "checked" : "") + ' /> Late</label></div>' +
      "</div>" +
      '<hr class="border-white/8" />' +
      // Event & Venue
      '<div class="space-y-3">' +
      '<h3 class="' + sectionCls + '">Event & Venue</h3>' +
      '<div class="grid grid-cols-2 gap-3">' +
      '<div><label class="' + labelCls + '">Date</label><input name="weddingDate" type="date" class="' + inputCls + '" value="' + escapeHtml(cfg.weddingDate) + '" /></div>' +
      '<div><label class="' + labelCls + '">Time (Asia/Karachi)</label><input name="weddingTime" type="time" class="' + inputCls + '" value="' + escapeHtml(cfg.weddingTime) + '" /></div></div>' +
      '<div><label class="' + labelCls + '">Venue name</label><input name="venueName" type="text" class="' + inputCls + '" value="' + escapeHtml(cfg.venueName) + '" /></div>' +
      '<div><label class="' + labelCls + '">Full address</label><textarea name="fullAddress" rows="2" class="' + inputCls + '">' + escapeHtml(cfg.fullAddress) + "</textarea></div>" +
      '<div><label class="' + labelCls + '">Google Maps link</label><input name="googleMapsLink" type="url" class="' + inputCls + '" value="' + escapeHtml(cfg.googleMapsLink) + '" /></div>' +
      '<div class="grid grid-cols-2 gap-3">' +
      '<div><label class="' + labelCls + '">Dress code</label><select name="dressCode" class="' + inputCls + '">' +
      ["Formal", "Traditional", "Semi-formal", "No preference"]
        .map(function (opt) {
          return '<option value="' + opt + '" ' + (cfg.dressCode === opt ? "selected" : "") + ' class="bg-[#12181E]">' + opt + "</option>";
        })
        .join("") +
      "</select></div>" +
      '<div><label class="' + labelCls + '">Host family name</label><input name="hostFamilyName" type="text" class="' + inputCls + '" value="' + escapeHtml(cfg.hostFamilyName) + '" placeholder="Optional" /></div></div>' +
      "</div>" +
      '<hr class="border-white/8" />' +
      // Family Contacts
      '<div class="space-y-3">' +
      '<h3 class="' + sectionCls + '">Family Contacts (Footer)</h3>' +
      '<div class="grid grid-cols-2 gap-3">' +
      '<div><label class="' + labelCls + '">Contact 1 name</label><input name="contact0Name" type="text" class="' + inputCls + '" value="' + escapeHtml(cfg.contacts[0].name) + '" /></div>' +
      '<div><label class="' + labelCls + '">Contact 1 phone</label><input name="contact0Phone" type="tel" class="' + inputCls + '" value="' + escapeHtml(cfg.contacts[0].phone) + '" /></div>' +
      '<div><label class="' + labelCls + '">Contact 2 name</label><input name="contact1Name" type="text" class="' + inputCls + '" value="' + escapeHtml(cfg.contacts[1].name) + '" /></div>' +
      '<div><label class="' + labelCls + '">Contact 2 phone</label><input name="contact1Phone" type="tel" class="' + inputCls + '" value="' + escapeHtml(cfg.contacts[1].phone) + '" /></div>' +
      "</div></div>" +
      '<hr class="border-white/8" />' +
      // Style & Audio
      '<div class="space-y-3">' +
      '<h3 class="' + sectionCls + '">Style & Audio</h3>' +
      '<div class="grid grid-cols-2 gap-3">' +
      '<div><label class="' + labelCls + '">Palette</label><select name="paletteId" class="' + inputCls + '">' + paletteOptions + "</select></div>" +
      '<div><label class="' + labelCls + '">Language</label><select name="language" class="' + inputCls + '">' +
      ["English", "Urdu", "Both"]
        .map(function (opt) {
          return '<option value="' + opt + '" ' + (cfg.language === opt ? "selected" : "") + ' class="bg-[#12181E]">' + opt + "</option>";
        })
        .join("") +
      "</select></div></div>" +
      '<div class="flex flex-wrap items-center gap-4 pt-1 text-xs">' +
      '<label class="flex cursor-pointer items-center gap-2"><input name="countdownTimer" type="checkbox" class="accent-[#D4B06A]" ' + (cfg.extras.countdownTimer ? "checked" : "") + " /> Countdown</label>" +
      '<label class="flex cursor-pointer items-center gap-2"><input name="addToCalendar" type="checkbox" class="accent-[#D4B06A]" ' + (cfg.extras.addToCalendar ? "checked" : "") + " /> Add to Calendar</label>" +
      '<label class="flex cursor-pointer items-center gap-2"><input name="musicEnabled" type="checkbox" class="accent-[#D4B06A]" ' + (cfg.musicEnabled ? "checked" : "") + " /> Background music</label>" +
      "</div>" +
      '<div class="pt-1">' +
      '<label class="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-[#0D1217] px-3.5 py-2 text-xs text-[#E5E8EC] hover:border-[#D4B06A]/60">' +
      '<span>Preview another MP3 file</span>' +
      '<input id="editor-audio-file" type="file" accept="audio/mpeg,audio/mp3,audio/*" class="sr-only" />' +
      "</label>" +
      (state.customAudioName
        ? '<p class="mt-1.5 text-xs text-[#E2C585]">Previewing: ' + escapeHtml(state.customAudioName) + "</p>"
        : "") +
      "</div></div>" +
      "</form>" +
      '<div class="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0E1318] px-6 py-4">' +
      '<button type="button" id="btn-download-config" class="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#D4B06A]/60 px-4 py-2 text-xs font-medium text-[#E2C585] hover:bg-[#D4B06A]/10">' +
      ICONS.download +
      "<span>Download config.js</span></button>" +
      '<button type="submit" form="editor-form" class="inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#D4B06A] px-6 py-2 text-xs font-semibold text-[#0D1312] hover:bg-[#E2C27E]">Apply changes</button>' +
      "</div></div></div>";

    document.getElementById("btn-close-editor").addEventListener("click", closeEditor);

    var fileInput = document.getElementById("editor-audio-file");
    if (fileInput) {
      fileInput.addEventListener("change", function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        if (state.customAudioUrl) {
          URL.revokeObjectURL(state.customAudioUrl);
        }
        state.customAudioUrl = URL.createObjectURL(file);
        state.customAudioName = file.name;
        state.audioError = false;
        state.config.musicEnabled = true;
        syncAudioSource();
        renderEditor();
      });
    }

    var form = document.getElementById("editor-form");
    function readFormIntoConfig() {
      var fd = new FormData(form);
      state.config.couple1.groomName = String(fd.get("c1Groom") || "").trim();
      state.config.couple1.groomFatherName = String(fd.get("c1Father") || "").trim();
      state.config.couple1.groomFatherLate = form.elements.c1FatherLate.checked;
      state.config.couple1.brideDisplay = String(fd.get("c1Bride") || "").trim();
      state.config.couple1.brideFatherLate = form.elements.c1BrideLate.checked;

      state.config.couple2.groomName = String(fd.get("c2Groom") || "").trim();
      state.config.couple2.groomFatherName = String(fd.get("c2Father") || "").trim();
      state.config.couple2.groomFatherLate = form.elements.c2FatherLate.checked;
      state.config.couple2.brideDisplay = String(fd.get("c2Bride") || "").trim();
      state.config.couple2.brideFatherLate = form.elements.c2BrideLate.checked;

      state.config.weddingDate = String(fd.get("weddingDate") || "2027-01-21");
      state.config.weddingTime = String(fd.get("weddingTime") || "21:00");
      state.config.venueName = String(fd.get("venueName") || "").trim();
      state.config.fullAddress = String(fd.get("fullAddress") || "").trim();
      state.config.googleMapsLink = String(fd.get("googleMapsLink") || "").trim();
      state.config.dressCode = String(fd.get("dressCode") || "Traditional");
      state.config.hostFamilyName = String(fd.get("hostFamilyName") || "").trim();

      state.config.contacts[0].name = String(fd.get("contact0Name") || "").trim();
      state.config.contacts[0].phone = String(fd.get("contact0Phone") || "").trim();
      state.config.contacts[1].name = String(fd.get("contact1Name") || "").trim();
      state.config.contacts[1].phone = String(fd.get("contact1Phone") || "").trim();

      state.config.paletteId = String(fd.get("paletteId") || "emerald-gold");
      state.config.language = String(fd.get("language") || "English");
      state.config.extras.countdownTimer = form.elements.countdownTimer.checked;
      state.config.extras.addToCalendar = form.elements.addToCalendar.checked;
      state.config.musicEnabled = form.elements.musicEnabled.checked;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      readFormIntoConfig();
      if (!state.config.musicEnabled) {
        pauseAudio();
      }
      renderInvitation();
      renderWelcome();
      renderMusicControl();
      closeEditor();
    });

    document
      .getElementById("btn-download-config")
      .addEventListener("click", function () {
        readFormIntoConfig();
        renderInvitation();
        renderWelcome();
        renderMusicControl();
        downloadUpdatedConfigJs();
      });
  }

  /* -------------------------------------------------------------------------- */
  /* Initialize App                                                             */
  /* -------------------------------------------------------------------------- */

  syncAudioSource();
  renderInvitation();
  renderWelcome();
  renderMusicControl();
})();
