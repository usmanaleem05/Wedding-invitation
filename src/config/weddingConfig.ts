export type DressCode = 'Formal' | 'Traditional' | 'Semi-formal' | 'No preference';
export type RsvpMethod = 'Form on the site' | 'WhatsApp' | 'Both';
export type ThemeStyle = 'Traditional' | 'Modern' | 'Royal' | 'Floral' | 'Minimal';
export type LanguageOption = 'English' | 'Urdu' | 'Both';
export type PaletteId = 'emerald-gold' | 'burgundy-ivory' | 'midnight-champagne' | 'sage-bronze' | 'plum-pearl' | 'custom';

export interface CoupleInfo {
  id: 'couple1' | 'couple2';
  sectionLabel: string;
  groomName: string;
  groomFatherName: string;
  groomFatherLate: boolean;
  brideDisplay: string;
  brideFatherLate: boolean;
}

export interface ScheduleEvent {
  id: string;
  name: string;
  date: string;
  time: string;
  note: string;
}

export interface FamilyContact {
  label: string;
  name: string;
  phone: string;
}

export interface GalleryItem {
  id: string;
  src: string;
  captionEn: string;
  captionUr: string;
  alt: string;
}

export interface ExtrasConfig {
  countdownTimer: boolean;
  addToCalendar: boolean;
  liveStreamLink: boolean;
  passwordProtection: boolean;
}

export interface WeddingConfig {
  title: string;
  bismillahArabic: string;
  bismillahEn: string;
  bismillahUr: string;
  closingDuaArabic: string;
  closingDuaTranslit: string;
  closingDuaEn: string;
  closingDuaUr: string;
  couple1: CoupleInfo;
  couple2: CoupleInfo;
  weddingDate: string;
  weddingTime: string;
  venueName: string;
  fullAddress: string;
  googleMapsLink: string;
  defaultCoordinates: {
    lat: number;
    lng: number;
  };
  dressCode: DressCode;
  hostFamilyName: string;
  events: ScheduleEvent[];
  contacts: [FamilyContact, FamilyContact];
  rsvpDeadline: string;
  rsvpMethod: RsvpMethod;
  whatsappNumber: string;
  theme: ThemeStyle;
  paletteId: PaletteId;
  customAccentColor: string;
  language: LanguageOption;
  musicEnabled: boolean;
  defaultMusicPath: string;
  customMusicFileName: string;
  extras: ExtrasConfig;
  liveStreamUrl: string;
  password: string;
  heroImage: string;
  defaultCouple1Image: string;
  defaultCouple2Image: string;
  gallery: GalleryItem[];
}

export interface RsvpSubmission {
  id: string;
  attendingFor: 'Couple 1' | 'Couple 2' | 'Both';
  name: string;
  guests: number;
  message: string;
  submittedAt: string;
}

export interface PalettePreset {
  id: Exclude<PaletteId, 'custom'>;
  name: string;
  swatchPrimary: string;
  swatchAccent: string;
  bg: string;
  surface: string;
  surfaceAlt: string;
  ink: string;
  inkMuted: string;
  accent: string;
  accentSoft: string;
  border: string;
  heroOverlay: string;
  isDarkTheme?: boolean;
}

export const STORAGE_KEYS = {
  config: 'double_wedding_invitation_config_v3',
  rsvps: 'double_wedding_invitation_rsvps_v3',
  generated: 'double_wedding_invitation_generated_v3',
} as const;

export const PALETTE_PRESETS: PalettePreset[] = [
  {
    id: 'emerald-gold',
    name: 'Emerald & Antique Gold',
    swatchPrimary: '#13312A',
    swatchAccent: '#B89246',
    bg: '#F7F4EE',
    surface: '#FFFFFF',
    surfaceAlt: '#EFEAE0',
    ink: '#17231F',
    inkMuted: '#4A5B54',
    accent: '#9E7B34',
    accentSoft: '#13312A',
    border: '#DCD3C2',
    heroOverlay: 'rgba(13, 29, 25, 0.72)',
  },
  {
    id: 'burgundy-ivory',
    name: 'Deep Rose & Ivory',
    swatchPrimary: '#4C1D24',
    swatchAccent: '#C09553',
    bg: '#FBF7F4',
    surface: '#FFFFFF',
    surfaceAlt: '#F3EAE5',
    ink: '#291519',
    inkMuted: '#63474C',
    accent: '#8E2F3C',
    accentSoft: '#4C1D24',
    border: '#E3D4CE',
    heroOverlay: 'rgba(44, 16, 21, 0.74)',
  },
  {
    id: 'midnight-champagne',
    name: 'Midnight & Champagne',
    swatchPrimary: '#131C2B',
    swatchAccent: '#D4B06A',
    bg: '#0E141E',
    surface: '#151E2C',
    surfaceAlt: '#1B2637',
    ink: '#F2EFE9',
    inkMuted: '#B3BAC6',
    accent: '#D4B06A',
    accentSoft: '#1F2C40',
    border: 'rgba(212, 176, 106, 0.22)',
    heroOverlay: 'rgba(9, 13, 20, 0.78)',
    isDarkTheme: true,
  },
  {
    id: 'sage-bronze',
    name: 'Sage & Warm Bronze',
    swatchPrimary: '#3A4A3E',
    swatchAccent: '#9A6F40',
    bg: '#F5F5F0',
    surface: '#FFFFFF',
    surfaceAlt: '#E9EBE3',
    ink: '#1F2721',
    inkMuted: '#535F56',
    accent: '#7D5A31',
    accentSoft: '#3A4A3E',
    border: '#D5D9CE',
    heroOverlay: 'rgba(31, 41, 34, 0.72)',
  },
  {
    id: 'plum-pearl',
    name: 'Royal Plum & Pearl',
    swatchPrimary: '#341E32',
    swatchAccent: '#B7935B',
    bg: '#F8F5F7',
    surface: '#FFFFFF',
    surfaceAlt: '#EFE9EE',
    ink: '#241723',
    inkMuted: '#5C4A5A',
    accent: '#6E3E68',
    accentSoft: '#341E32',
    border: '#DDD3DC',
    heroOverlay: 'rgba(32, 18, 31, 0.75)',
  },
];

export const DRESS_CODE_OPTIONS: DressCode[] = [
  'Formal',
  'Traditional',
  'Semi-formal',
  'No preference',
];

export const RSVP_METHOD_OPTIONS: RsvpMethod[] = [
  'Form on the site',
  'WhatsApp',
  'Both',
];

export const THEME_OPTIONS: ThemeStyle[] = [
  'Traditional',
  'Modern',
  'Royal',
  'Floral',
  'Minimal',
];

export const LANGUAGE_OPTIONS: LanguageOption[] = ['English', 'Urdu', 'Both'];

export const ASSET_IMAGES = {
  heroArch: '/src/assets/images/hero_arch_floral_1797752179663.jpg',
  coupleOne: '/src/assets/images/couple_detail_one_1797752180566.jpg',
  coupleTwo: '/src/assets/images/couple_detail_two_1797752179429.jpg',
  banquetHall: '/src/assets/images/gallery_banquet_hall_1797752182334.jpg',
  brassLanterns: '/src/assets/images/gallery_brass_lanterns_1797752182019.jpg',
} as const;

export const DEFAULT_WEDDING_CONFIG: WeddingConfig = {
  title: 'Two Hearts, One Celebration',
  bismillahArabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
  bismillahEn: 'In the name of Allah, the Most Gracious, the Most Merciful',
  bismillahUr: 'اللہ کے نام سے شروع جو نہایت مہربان رحم والا ہے',
  closingDuaArabic: 'بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ',
  closingDuaTranslit: "Barakallahu lakuma wa baraka 'alaykuma wa jama'a baynakuma fi khayr",
  closingDuaEn:
    'May Allah bless both couples, shower His blessings upon them, and unite them in goodness, harmony, and peace.',
  closingDuaUr:
    'اللہ تعالیٰ دونوں جوڑوں کو برکت عطا فرمائے، ان پر اپنی رحمتیں نازل فرمائے اور انہیں خیر و عافیت کے ساتھ جمع فرمائے۔',
  couple1: {
    id: 'couple1',
    sectionLabel: 'Couple 1: Your sister (Left)',
    groomName: 'Naveed Ahmed',
    groomFatherName: 'Muhammad Mehmood',
    groomFatherLate: true,
    brideDisplay: 'Daughter of Muhammad Aleem',
    brideFatherLate: false,
  },
  couple2: {
    id: 'couple2',
    sectionLabel: 'Couple 2: Your brother (Right)',
    groomName: 'Talha Aleem',
    groomFatherName: 'Muhammad Aleem',
    groomFatherLate: false,
    brideDisplay: 'Daughter of Muhammad Ajaz',
    brideFatherLate: true,
  },
  weddingDate: '2027-01-21',
  weddingTime: '21:00',
  venueName: 'Al Hammad Banquet',
  fullAddress:
    'Plot 16, 4, Nazimabad No. 4, Block D, Nazimabad, Karachi, 74600, Pakistan',
  googleMapsLink:
    'https://www.google.com/maps/place/Al+Hammad+Banquet/@24.910623,67.0354857,17z',
  defaultCoordinates: {
    lat: 24.910623,
    lng: 67.0354857,
  },
  dressCode: 'Traditional',
  hostFamilyName: '',
  events: [
    {
      id: 'event-barat-walima',
      name: 'Barat and Walima',
      date: '2027-01-21',
      time: '21:00',
      note: '',
    },
  ],
  contacts: [
    {
      label: 'Family Contact 1 (Naveed Ahmed)',
      name: '',
      phone: '',
    },
    {
      label: 'Family Contact 2 (Talha Aleem)',
      name: '',
      phone: '',
    },
  ],
  rsvpDeadline: '',
  rsvpMethod: 'Both',
  whatsappNumber: '',
  theme: 'Traditional',
  paletteId: 'emerald-gold',
  customAccentColor: '#9E7B34',
  language: 'English',
  musicEnabled: true,
  defaultMusicPath: '/nasheed.mp3',
  customMusicFileName: '',
  extras: {
    countdownTimer: true,
    addToCalendar: true,
    liveStreamLink: false,
    passwordProtection: false,
  },
  liveStreamUrl: '',
  password: '',
  heroImage: ASSET_IMAGES.heroArch,
  defaultCouple1Image: ASSET_IMAGES.coupleOne,
  defaultCouple2Image: ASSET_IMAGES.coupleTwo,
  gallery: [
    {
      id: 'gal-1',
      src: ASSET_IMAGES.heroArch,
      captionEn: 'Grand jasmine-draped arch welcoming our beloved guests',
      captionUr: 'معزز مہمانوں کے استقبال کے لیے چنبیلی کے پھولوں سے سجا بابِ استقبال',
      alt: 'Arched banquet entrance framed with white jasmine and warm brass lanterns',
    },
    {
      id: 'gal-2',
      src: ASSET_IMAGES.banquetHall,
      captionEn: 'Candlelit banquet pavilion prepared for the joint celebration',
      captionUr: 'مشترکہ تقریبِ شادی کے لیے روشنیوں سے سجا مرکزی ہال',
      alt: 'Wedding banquet hall with warm chandeliers and ivory floral tables',
    },
    {
      id: 'gal-3',
      src: ASSET_IMAGES.coupleOne,
      captionEn: 'Ivory linen, mogra blossoms, and heirloom brass accents',
      captionUr: 'سفید موتیا کے پھول، نفیس آرائش اور سنہری شمعیں',
      alt: 'Ivory table setting with white jasmine flowers and brass candle holders',
    },
    {
      id: 'gal-4',
      src: ASSET_IMAGES.brassLanterns,
      captionEn: 'Evening lantern walk along rose-scattered steps',
      captionUr: 'شام کی تقریب کے لیے گلاب کی پتیوں اور فانوسوں سے سجی سیڑھیاں',
      alt: 'Pierced brass lanterns on dark walnut steps with white rose petals',
    },
    {
      id: 'gal-5',
      src: ASSET_IMAGES.coupleTwo,
      captionEn: 'Pearl-trimmed drapery and white orchids in golden light',
      captionUr: 'موتیوں سے مزین ریشمی پردے اور سفید آرکڈ پھولوں کی دلکشی',
      alt: 'Filigree brass lantern beside white orchids and ivory garden roses',
    },
  ],
};

export const UI_COPY = {
  en: {
    openInvitation: 'Open Invitation',
    tapForAudio: 'Tapping will gently begin the wedding nasheed',
    editDetails: 'Edit details',
    navCouples: 'Couples',
    navSchedule: 'Schedule',
    navVenue: 'Venue',
    navGallery: 'Gallery',
    navRsvp: 'RSVP',
    heroKicker: 'Joint Double Wedding Celebration',
    heroInviteLine:
      'With the blessings of Allah Almighty and our families, we warmly invite you and your loved ones to celebrate two joyous unions on one blessed evening.',
    weds: 'weds',
    addToCalendar: 'Add to Calendar',
    watchLive: 'Watch Live Stream',
    days: 'Days',
    hours: 'Hours',
    minutes: 'Minutes',
    seconds: 'Seconds',
    countdownEnded: 'The celebration is here — welcome!',
    couplesHeading: 'Two Joyous Unions',
    couplesSub: 'Honoring both couples side by side in one shared celebration of love, family, and blessings.',
    coupleOneTag: 'First Union',
    coupleTwoTag: 'Second Union',
    scheduleHeading: 'Events & Schedule',
    scheduleSub: 'All timings are in Pakistan Standard Time (Asia/Karachi).',
    venueHeading: 'Venue & Directions',
    dressCodeLabel: 'Dress code',
    hostedByLabel: 'Hosted with warmth by',
    getDirections: 'Get Directions',
    galleryHeading: 'A Glimpse of the Celebration',
    gallerySub: 'Select any photograph to view it in full screen.',
    rsvpHeading: 'Kindly Confirm Your Presence',
    rsvpSub: 'Your prayers and presence mean the world to both families.',
    rsvpDeadlineLabel: 'Please respond by',
    attendingFor: 'Attending for',
    attendingBoth: 'Both Couples',
    guestName: 'Your full name',
    guestCount: 'Number of guests',
    guestMessage: 'Blessings or message (optional)',
    submitRsvp: 'Send RSVP',
    rsvpWhatsappBtn: 'Send via WhatsApp',
    rsvpThankYouTitle: 'JazakAllahu Khayran — RSVP Received',
    rsvpThankYouBody:
      'Thank you for confirming your attendance. Both families look forward to welcoming you with warmth and gratitude.',
    rsvpAnother: 'Submit another response',
    contactsHeading: 'Family Contacts',
    passwordTitle: 'Private Family Invitation',
    passwordSub: 'Please enter the invitation password to view the celebration details.',
    passwordPlaceholder: 'Enter password',
    passwordUnlock: 'View Invitation',
    passwordWrong: 'That password does not match. Please try again.',
    musicPlay: 'Play nasheed',
    musicPause: 'Pause nasheed',
    musicMissingNotice: 'Place your audio file at public/nasheed.mp3 or upload an MP3 in Edit details.',
  },
  ur: {
    openInvitation: 'دعوت نامہ کھولیں',
    tapForAudio: 'کلک کرنے پر شادی کا نشید دھیمی آواز میں چلے گا',
    editDetails: 'تفصیلات تبدیل کریں',
    navCouples: 'دلہا و دلہن',
    navSchedule: 'تقریبات',
    navVenue: 'مقام',
    navGallery: 'تصاویر',
    navRsvp: 'جوابِ دعوت',
    heroKicker: 'مشترکہ تقریبِ شادی',
    heroInviteLine:
      'اللہ تعالیٰ کے فضل و کرم اور دونوں خاندانوں کی دعاؤں کے ساتھ، آپ کو اہلِ خانہ سمیت اس بابرکت اور پرمسرت مشترکہ تقریب میں شرکت کی دلی دعوت دی جاتی ہے۔',
    weds: 'ہمراہ',
    addToCalendar: 'کیلنڈر میں شامل کریں',
    watchLive: 'براہِ راست نشریات',
    days: 'دن',
    hours: 'گھنٹے',
    minutes: 'منٹ',
    seconds: 'سیکنڈ',
    countdownEnded: 'خوشیوں بھرا دن آ پہنچا — خوش آمدید!',
    couplesHeading: 'دو مبارک جوڑے',
    couplesSub: 'ایک ہی بابرکت محفل میں دونوں خاندانوں کی مشترکہ خوشیوں کا جشن۔',
    coupleOneTag: 'پہلا جوڑا',
    coupleTwoTag: 'دوسرا جوڑا',
    scheduleHeading: 'پروگرام اور اوقات',
    scheduleSub: 'تمام اوقات پاکستان کے معیاری وقت کے مطابق ہیں۔',
    venueHeading: 'مقام اور راستہ',
    dressCodeLabel: 'لباس',
    hostedByLabel: 'منجانب',
    getDirections: 'راستہ دیکھیں',
    galleryHeading: 'تقریب کی جھلکیاں',
    gallerySub: 'بڑی تصویر دیکھنے کے لیے کسی بھی تصویر پر کلک کریں۔',
    rsvpHeading: 'تشریف آوری کی تصدیق فرمائیں',
    rsvpSub: 'آپ کی دعائیں اور شرکت ہمارے لیے باعثِ مسرت ہے۔',
    rsvpDeadlineLabel: 'براہِ کرم اس تاریخ تک اطلاع دیں',
    attendingFor: 'شرکت برائے',
    attendingBoth: 'دونوں جوڑے',
    guestName: 'آپ کا پورا نام',
    guestCount: 'مہمانوں کی تعداد',
    guestMessage: 'دعائیں یا پیغام (اختیاری)',
    submitRsvp: 'جواب ارسال کریں',
    rsvpWhatsappBtn: 'واٹس ایپ پر بھیجیں',
    rsvpThankYouTitle: 'جزاک اللہ خیراً — آپ کا جواب موصول ہو گیا',
    rsvpThankYouBody:
      'آپ کی تصدیق کا بے حد شکریہ۔ دونوں خاندان آپ کے استقبال کے منتظر ہیں۔',
    rsvpAnother: 'مزید جواب درج کریں',
    contactsHeading: 'خاندانی رابطے',
    passwordTitle: 'نجی خاندانی دعوت نامہ',
    passwordSub: 'تفصیلات دیکھنے کے لیے براہِ کرم پاس ورڈ درج کریں۔',
    passwordPlaceholder: 'پاس ورڈ درج کریں',
    passwordUnlock: 'دعوت نامہ دیکھیں',
    passwordWrong: 'پاس ورڈ درست نہیں۔ دوبارہ کوشش کریں۔',
    musicPlay: 'نشید چلائیں',
    musicPause: 'نشید روکیں',
    musicMissingNotice: 'اپنی آڈیو فائل public/nasheed.mp3 پر رکھیں یا تفصیلات میں MP3 اپلوڈ کریں۔',
  },
} as const;
