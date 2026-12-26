export type DressCode = 'Formal' | 'Traditional' | 'Semi-formal' | 'No preference';
export type ThemeStyle = 'Traditional' | 'Modern' | 'Royal' | 'Floral' | 'Minimal';
export type LanguageOption = 'English' | 'Urdu' | 'Both';
export type PaletteId = 'emerald-gold' | 'burgundy-ivory' | 'midnight-champagne' | 'sage-bronze' | 'plum-pearl';

export interface CoupleInfo {
  id: 'couple1' | 'couple2';
  groomName: string;
  groomFatherName: string;
  groomFatherLate: boolean;
  brideDisplay: string;
  brideFatherLate: boolean;
}

export interface FamilyContact {
  label: string;
  name: string;
  phone: string;
}

export interface WeddingConfig {
  title: string;
  subtitle: string;
  eventName: string;
  bismillahArabic: string;
  bismillahEn: string;
  closingDuaArabic: string;
  closingDuaTranslit: string;
  closingDuaEn: string;
  closingLine: string;
  couple1: CoupleInfo;
  couple2: CoupleInfo;
  weddingDate: string;
  weddingTime: string;
  timeZone: string;
  venueName: string;
  fullAddress: string;
  googleMapsLink: string;
  defaultCoordinates: {
    lat: number;
    lng: number;
  };
  dressCode: DressCode;
  hostFamilyName: string;
  contacts: [FamilyContact, FamilyContact];
  theme: ThemeStyle;
  paletteId: PaletteId;
  language: LanguageOption;
  musicPath: string;
  musicVolume: number;
  heroImage: string;
}

export interface PalettePreset {
  id: PaletteId;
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

export const PALETTE_PRESETS: PalettePreset[] = [
  {
    id: 'emerald-gold',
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
    bg: '#120B0E',
    surface: 'rgba(20, 12, 15, 0.55)',
    surfaceAlt: '#1C1015',
    ink: '#F6EEE3',
    inkMuted: '#D8CDBF',
    accent: '#D9B76A',
    accentSoft: '#2A1220',
    border: 'rgba(217, 183, 106, 0.35)',
    heroOverlay: 'rgba(18, 11, 14, 0.80)',
    isDarkTheme: true,
  },
];

/**
 * Single permanently hardcoded configuration for the public double wedding invitation.
 * Naming rule: Brides appear only as "Daughter of [father's name]".
 */
export const WEDDING_CONFIG: WeddingConfig = {
  title: 'Two Hearts, One Celebration',
  subtitle: 'Joint Double Wedding Celebration',
  eventName: 'Barat and Walima',
  bismillahArabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
  bismillahEn: 'In the name of Allah, the Most Gracious, the Most Merciful',
  closingDuaArabic: 'بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ',
  closingDuaTranslit: "Barakallahu lakuma wa baraka 'alaykuma wa jama'a baynakuma fi khayr",
  closingDuaEn:
    'May Allah bless both couples, shower His blessings upon them, and unite them in goodness, harmony, and peace.',
  closingLine: 'Your presence and duas will make our day complete.',

  // LEFT couple on desktop / FIRST on mobile
  couple1: {
    id: 'couple1',
    groomName: 'Naveed Ahmed',
    groomFatherName: 'Mehmood Ahmed',
    groomFatherLate: true,
    brideDisplay: 'Daughter of Muhammad Aleem',
    brideFatherLate: false,
  },

  // RIGHT couple on desktop / SECOND on mobile
  couple2: {
    id: 'couple2',
    groomName: 'Talha Aleem',
    groomFatherName: 'Muhammad Aleem',
    groomFatherLate: false,
    brideDisplay: 'Daughter of Muhammad Ajaz',
    brideFatherLate: true,
  },

  weddingDate: '2027-01-21',
  weddingTime: '21:00',
  timeZone: 'Asia/Karachi',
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

  // Add real family contact names and phone numbers here when ready (blank entries stay hidden)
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

  theme: 'Traditional',
  paletteId: 'plum-pearl',
  language: 'English',
  musicPath: '/nasheed.mp3',
  musicVolume: 0.4,
  heroImage: '/hero-arch.jpg',
};

export const UI_COPY = {
  openInvitation: 'Open Invitation',
  navVenue: 'Venue',
  heroInviteLine:
    'With the blessings of Allah Almighty and our families, we warmly invite you and your loved ones to celebrate two joyous unions on one blessed evening.',
  weds: 'weds',
  addToCalendar: 'Add to Calendar',
  days: 'Days',
  hours: 'Hours',
  minutes: 'Minutes',
  seconds: 'Seconds',
  countdownEnded: 'The celebration is here — welcome!',
  venueHeading: 'Venue & Directions',
  dressCodeLabel: 'Dress code',
  hostedByLabel: 'Hosted with warmth by',
  getDirections: 'Get Directions',
  contactsHeading: 'Family Contacts',
  muteMusic: 'Mute background music',
  unmuteMusic: 'Unmute background music',
} as const;
