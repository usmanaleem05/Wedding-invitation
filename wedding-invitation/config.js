/**
 * Two Hearts, One Celebration — Double Wedding Invitation Configuration
 *
 * Edit any value below, save this file, and refresh index.html in your browser.
 * Naming rule: Brides appear only as "Daughter of [father's name]".
 */

window.WEDDING_CONFIG = {
  title: "Two Hearts, One Celebration",

  // Arabic calligraphy and translations
  bismillahArabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
  bismillahEn: "In the name of Allah, the Most Gracious, the Most Merciful",
  bismillahUr: "اللہ کے نام سے شروع جو نہایت مہربان رحم والا ہے",

  closingDuaArabic:
    "بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ",
  closingDuaTranslit:
    "Barakallahu lakuma wa baraka 'alaykuma wa jama'a baynakuma fi khayr",
  closingDuaEn:
    "May Allah bless both couples, shower His blessings upon them, and unite them in goodness, harmony, and peace.",
  closingDuaUr:
    "اللہ تعالیٰ دونوں جوڑوں کو برکت عطا فرمائے، ان پر اپنی رحمتیں نازل فرمائے اور انہیں خیر و عافیت کے ساتھ جمع فرمائے۔",

  // Left on desktop / First on mobile
  couple1: {
    id: "couple1",
    sectionLabel: "Couple 1: Your sister (Left)",
    groomName: "Naveed Ahmed",
    groomFatherName: "Muhammad Mehmood",
    groomFatherLate: true,
    brideDisplay: "Daughter of Muhammad Aleem",
    brideFatherLate: false,
  },

  // Right on desktop / Second on mobile
  couple2: {
    id: "couple2",
    sectionLabel: "Couple 2: Your brother (Right)",
    groomName: "Talha Aleem",
    groomFatherName: "Muhammad Aleem",
    groomFatherLate: false,
    brideDisplay: "Daughter of Muhammad Ajaz",
    brideFatherLate: true,
  },

  // Date & time anchored to Asia/Karachi (UTC+05:00)
  weddingDate: "2027-01-21", // YYYY-MM-DD (Thursday, 21 January 2027)
  weddingTime: "21:00",      // 24-hour format (9:00 PM PKT)
  timeZone: "Asia/Karachi",

  // Venue & map details
  venueName: "Al Hammad Banquet",
  fullAddress:
    "Plot 16, 4, Nazimabad No. 4, Block D, Nazimabad, Karachi, 74600, Pakistan",
  googleMapsLink:
    "https://www.google.com/maps/place/Al+Hammad+Banquet/@24.910623,67.0354857,17z",
  coordinates: {
    lat: 24.910623,
    lng: 67.0354857,
  },
  dressCode: "Traditional", // "Formal" | "Traditional" | "Semi-formal" | "No preference"
  hostFamilyName: "",       // Optional, e.g. "The Aleem & Ahmed Families"

  // Family contacts shown in the footer (leave blank to hide)
  contacts: [
    {
      label: "Family Contact 1 (Naveed Ahmed)",
      name: "",
      phone: "",
    },
    {
      label: "Family Contact 2 (Talha Aleem)",
      name: "",
      phone: "",
    },
  ],

  // Appearance & language
  theme: "Traditional",       // "Traditional" | "Modern" | "Royal" | "Floral" | "Minimal"
  paletteId: "emerald-gold",  // "emerald-gold" | "burgundy-ivory" | "midnight-champagne" | "sage-bronze" | "plum-pearl" | "custom"
  customAccentColor: "#9E7B34",
  language: "English",        // "English" | "Urdu" | "Both"

  // Active theme color overrides (used when editing directly or referencing presets)
  themeColors: {
    "emerald-gold": {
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
    },
    "burgundy-ivory": {
      name: "Deep Rose & Ivory",
      swatchPrimary: "#4C1D24",
      swatchAccent: "#C09553",
      bg: "#FBF7F4",
      surface: "#FFFFFF",
      surfaceAlt: "#F3EAE5",
      ink: "#291519",
      inkMuted: "#63474C",
      accent: "#8E2F3C",
      accentSoft: "#4C1D24",
      border: "#E3D4CE",
      heroOverlay: "rgba(44, 16, 21, 0.74)",
      isDarkTheme: false,
    },
    "midnight-champagne": {
      name: "Midnight & Champagne",
      swatchPrimary: "#131C2B",
      swatchAccent: "#D4B06A",
      bg: "#0E141E",
      surface: "#151E2C",
      surfaceAlt: "#1B2637",
      ink: "#F2EFE9",
      inkMuted: "#B3BAC6",
      accent: "#D4B06A",
      accentSoft: "#1F2C40",
      border: "rgba(212, 176, 106, 0.22)",
      heroOverlay: "rgba(9, 13, 20, 0.78)",
      isDarkTheme: true,
    },
    "sage-bronze": {
      name: "Sage & Warm Bronze",
      swatchPrimary: "#3A4A3E",
      swatchAccent: "#9A6F40",
      bg: "#F5F5F0",
      surface: "#FFFFFF",
      surfaceAlt: "#E9EBE3",
      ink: "#1F2721",
      inkMuted: "#535F56",
      accent: "#7D5A31",
      accentSoft: "#3A4A3E",
      border: "#D5D9CE",
      heroOverlay: "rgba(31, 41, 34, 0.72)",
      isDarkTheme: false,
    },
    "plum-pearl": {
      name: "Royal Plum & Pearl",
      swatchPrimary: "#341E32",
      swatchAccent: "#B7935B",
      bg: "#F8F5F7",
      surface: "#FFFFFF",
      surfaceAlt: "#EFE9EE",
      ink: "#241723",
      inkMuted: "#5C4A5A",
      accent: "#6E3E68",
      accentSoft: "#341E32",
      border: "#DDD3DC",
      heroOverlay: "rgba(32, 18, 31, 0.75)",
      isDarkTheme: false,
    },
  },

  // Relative asset paths (no leading slash so opening index.html directly works)
  heroImage: "assets/hero-arch.jpg",
  musicEnabled: true,
  musicPath: "assets/nasheed.mp3",
  musicVolume: 0.4,

  // Extras
  extras: {
    countdownTimer: true,
    addToCalendar: true,
    liveStreamLink: false,
    passwordProtection: false,
  },
  liveStreamUrl: "",
  password: "",
};

window.UI_COPY = {
  en: {
    openInvitation: "Open Invitation",
    tapForAudio: "Tapping will gently begin the wedding nasheed",
    editDetails: "Edit details",
    navVenue: "Venue",
    heroKicker: "Joint Double Wedding Celebration",
    heroInviteLine:
      "With the blessings of Allah Almighty and our families, we warmly invite you and your loved ones to celebrate two joyous unions on one blessed evening.",
    weds: "weds",
    addToCalendar: "Add to Calendar",
    watchLive: "Watch Live Stream",
    days: "Days",
    hours: "Hours",
    minutes: "Minutes",
    seconds: "Seconds",
    countdownEnded: "The celebration is here — welcome!",
    venueHeading: "Venue & Directions",
    dressCodeLabel: "Dress code",
    hostedByLabel: "Hosted with warmth by",
    getDirections: "Get Directions",
    contactsHeading: "Family Contacts",
    passwordTitle: "Private Family Invitation",
    passwordSub: "Please enter the invitation password to view the celebration details.",
    passwordPlaceholder: "Enter password",
    passwordUnlock: "View Invitation",
    passwordWrong: "That password does not match. Please try again.",
    musicPlay: "Play nasheed",
    musicPause: "Pause nasheed",
    musicMissingNotice:
      "Place your audio file at assets/nasheed.mp3 or upload an MP3 inside Edit details.",
  },
  ur: {
    openInvitation: "دعوت نامہ کھولیں",
    tapForAudio: "کلک کرنے پر شادی کا نشید دھیمی آواز میں چلے گا",
    editDetails: "تفصیلات تبدیل کریں",
    navVenue: "مقام",
    heroKicker: "مشترکہ تقریبِ شادی",
    heroInviteLine:
      "اللہ تعالیٰ کے فضل و کرم اور دونوں خاندانوں کی دعاؤں کے ساتھ، آپ کو اہلِ خانہ سمیت اس بابرکت اور پرمسرت مشترکہ تقریب میں شرکت کی دلی دعوت دی جاتی ہے۔",
    weds: "ہمراہ",
    addToCalendar: "کیلنڈر میں شامل کریں",
    watchLive: "براہِ راست نشریات",
    days: "دن",
    hours: "گھنٹے",
    minutes: "منٹ",
    seconds: "سیکنڈ",
    countdownEnded: "خوشیوں بھرا دن آ پہنچا — خوش آمدید!",
    venueHeading: "مقام اور راستہ",
    dressCodeLabel: "لباس",
    hostedByLabel: "منجانب",
    getDirections: "راستہ دیکھیں",
    contactsHeading: "خاندانی رابطے",
    passwordTitle: "نجی خاندانی دعوت نامہ",
    passwordSub: "تفصیلات دیکھنے کے لیے براہِ کرم پاس ورڈ درج کریں۔",
    passwordPlaceholder: "پاس ورڈ درج کریں",
    passwordUnlock: "دعوت نامہ دیکھیں",
    passwordWrong: "پاس ورڈ درست نہیں۔ دوبارہ کوشش کریں۔",
    musicPlay: "نشید چلائیں",
    musicPause: "نشید روکیں",
    musicMissingNotice:
      "اپنی آڈیو فائل assets/nasheed.mp3 پر رکھیں یا تفصیلات میں MP3 منتخب کریں۔",
  },
};
