export type LanguageRegion = 'Indian' | 'International';

export interface LanguageOption {
  code: string;
  label: string;
  nativeName: string;
  region: LanguageRegion;
  rtl?: boolean;
}

export const GLOBAL_LANGUAGES: LanguageOption[] = [
  // Indian Languages (13)
  { code: 'english', label: 'English', nativeName: 'English', region: 'Indian' },
  { code: 'hinglish', label: 'Hinglish', nativeName: 'Hindi + English', region: 'Indian' },
  { code: 'hi', label: 'Hindi', nativeName: 'हिन्दी', region: 'Indian' },
  { code: 'or', label: 'Odia', nativeName: 'ଓଡ଼ିଆ', region: 'Indian' },
  { code: 'bn', label: 'Bengali', nativeName: 'বাংলা', region: 'Indian' },
  { code: 'ta', label: 'Tamil', nativeName: 'தமிழ்', region: 'Indian' },
  { code: 'te', label: 'Telugu', nativeName: 'తెలుగు', region: 'Indian' },
  { code: 'mr', label: 'Marathi', nativeName: 'मराठी', region: 'Indian' },
  { code: 'gu', label: 'Gujarati', nativeName: 'ગુજરાતી', region: 'Indian' },
  { code: 'kn', label: 'Kannada', nativeName: 'ಕನ್ನಡ', region: 'Indian' },
  { code: 'ml', label: 'Malayalam', nativeName: 'മലയാളം', region: 'Indian' },
  { code: 'pa', label: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', region: 'Indian' },
  { code: 'ur', label: 'Urdu', nativeName: 'اردو', region: 'Indian', rtl: true },

  // International Languages (10)
  { code: 'es', label: 'Spanish', nativeName: 'Español', region: 'International' },
  { code: 'fr', label: 'French', nativeName: 'Français', region: 'International' },
  { code: 'de', label: 'German', nativeName: 'Deutsch', region: 'International' },
  { code: 'ar', label: 'Arabic', nativeName: 'العربية', region: 'International', rtl: true },
  { code: 'pt', label: 'Portuguese', nativeName: 'Português', region: 'International' },
  { code: 'ja', label: 'Japanese', nativeName: '日本語', region: 'International' },
  { code: 'ko', label: 'Korean', nativeName: '한국어', region: 'International' },
  { code: 'zh-CN', label: 'Chinese (Simplified)', nativeName: '简体中文', region: 'International' },
  { code: 'ru', label: 'Russian', nativeName: 'Русский', region: 'International' },
  { code: 'id', label: 'Indonesian', nativeName: 'Bahasa Indonesia', region: 'International' },
];

const RTL_CODES = new Set(['ar', 'ur', 'arabic', 'urdu']);

export function findLanguageOption(value: string): LanguageOption | undefined {
  const normalized = value.trim().toLowerCase();
  if (!normalized) return undefined;
  return GLOBAL_LANGUAGES.find(
    (lang) =>
      lang.code.toLowerCase() === normalized ||
      lang.label.toLowerCase() === normalized ||
      lang.nativeName.toLowerCase() === normalized
  );
}

export function getLanguageDisplayName(value: string): string {
  const match = findLanguageOption(value);
  return match ? match.label : value.trim() || 'English';
}

export function getLanguageShortLabel(value: string): string {
  const match = findLanguageOption(value);
  if (!match) return (value.trim().slice(0, 10) || 'EN');
  if (match.code === 'english') return 'EN';
  if (match.code === 'hinglish') return 'Hinglish';
  return match.label;
}

export function isRtlLanguage(value: string): boolean {
  const normalized = value.trim().toLowerCase();
  if (RTL_CODES.has(normalized)) return true;
  const match = findLanguageOption(normalized);
  return Boolean(match?.rtl);
}

export function getHtmlLangCode(value: string): string {
  const match = findLanguageOption(value);
  if (!match) return 'en';
  if (match.code === 'english') return 'en';
  if (match.code === 'hinglish') return 'hi-Latn';
  return match.code;
}

export function isHinglishMode(value: string): boolean {
  return value.trim().toLowerCase() === 'hinglish';
}
