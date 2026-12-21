import type { LanguageOption, OpenRouterModel, ToneOption } from '../types/translation';

export const AUTO_DETECT_OPTION: LanguageOption = {
  code: 'auto',
  name: 'Auto-detect',
  nativeName: 'Detect language',
  speechCode: 'en-US',
  region: 'Popular',
};

export const LANGUAGES: LanguageOption[] = [
  // Popular
  { code: 'en', name: 'English', nativeName: 'English', speechCode: 'en-US', region: 'Popular' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', speechCode: 'hi-IN', region: 'Popular' },
  { code: 'hi-Latn', name: 'Hinglish', nativeName: 'Romanized Hindi', speechCode: 'hi-IN', region: 'Popular' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', speechCode: 'es-ES', region: 'Popular' },
  { code: 'fr', name: 'French', nativeName: 'Français', speechCode: 'fr-FR', region: 'Popular' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', speechCode: 'de-DE', region: 'Popular' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', speechCode: 'ja-JP', region: 'Popular' },
  { code: 'zh-CN', name: 'Chinese (Simplified)', nativeName: '简体中文', speechCode: 'zh-CN', region: 'Popular' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', speechCode: 'ar-SA', region: 'Popular', rtl: true },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', speechCode: 'pt-BR', region: 'Popular' },

  // South Asia
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', speechCode: 'bn-IN', region: 'South Asia' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', speechCode: 'ta-IN', region: 'South Asia' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', speechCode: 'te-IN', region: 'South Asia' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', speechCode: 'mr-IN', region: 'South Asia' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', speechCode: 'gu-IN', region: 'South Asia' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', speechCode: 'pa-IN', region: 'South Asia' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', speechCode: 'ur-PK', region: 'South Asia', rtl: true },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', speechCode: 'kn-IN', region: 'South Asia' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', speechCode: 'ml-IN', region: 'South Asia' },

  // Europe
  { code: 'it', name: 'Italian', nativeName: 'Italiano', speechCode: 'it-IT', region: 'Europe' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', speechCode: 'nl-NL', region: 'Europe' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', speechCode: 'ru-RU', region: 'Europe' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski', speechCode: 'pl-PL', region: 'Europe' },
  { code: 'sv', name: 'Swedish', nativeName: 'Svenska', speechCode: 'sv-SE', region: 'Europe' },
  { code: 'da', name: 'Danish', nativeName: 'Dansk', speechCode: 'da-DK', region: 'Europe' },
  { code: 'no', name: 'Norwegian', nativeName: 'Norsk', speechCode: 'nb-NO', region: 'Europe' },
  { code: 'fi', name: 'Finnish', nativeName: 'Suomi', speechCode: 'fi-FI', region: 'Europe' },
  { code: 'el', name: 'Greek', nativeName: 'Ελληνικά', speechCode: 'el-GR', region: 'Europe' },
  { code: 'uk', name: 'Ukrainian', nativeName: 'Українська', speechCode: 'uk-UA', region: 'Europe' },
  { code: 'cs', name: 'Czech', nativeName: 'Čeština', speechCode: 'cs-CZ', region: 'Europe' },
  { code: 'ro', name: 'Romanian', nativeName: 'Română', speechCode: 'ro-RO', region: 'Europe' },
  { code: 'hu', name: 'Hungarian', nativeName: 'Magyar', speechCode: 'hu-HU', region: 'Europe' },

  // East & Southeast Asia
  { code: 'zh-TW', name: 'Chinese (Traditional)', nativeName: '繁體中文', speechCode: 'zh-TW', region: 'East & Southeast Asia' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', speechCode: 'ko-KR', region: 'East & Southeast Asia' },
  { code: 'th', name: 'Thai', nativeName: 'ไทย', speechCode: 'th-TH', region: 'East & Southeast Asia' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', speechCode: 'vi-VN', region: 'East & Southeast Asia' },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', speechCode: 'id-ID', region: 'East & Southeast Asia' },
  { code: 'ms', name: 'Malay', nativeName: 'Bahasa Melayu', speechCode: 'ms-MY', region: 'East & Southeast Asia' },

  // Middle East & Africa
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', speechCode: 'tr-TR', region: 'Middle East & Africa' },
  { code: 'he', name: 'Hebrew', nativeName: 'עברית', speechCode: 'he-IL', region: 'Middle East & Africa', rtl: true },
  { code: 'fa', name: 'Persian', nativeName: 'فارسی', speechCode: 'fa-IR', region: 'Middle East & Africa', rtl: true },
  { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', speechCode: 'sw-KE', region: 'Middle East & Africa' },
];

export const LANGUAGE_BY_CODE: Record<string, LanguageOption> = Object.fromEntries(
  [AUTO_DETECT_OPTION, ...LANGUAGES].map((lang) => [lang.code, lang])
);

export function getLanguageName(code: string): string {
  return LANGUAGE_BY_CODE[code]?.name || code.toUpperCase();
}

export function isRtlLanguage(code: string): boolean {
  return Boolean(LANGUAGE_BY_CODE[code]?.rtl);
}

export const TONE_OPTIONS: ToneOption[] = [
  { id: 'natural', label: 'Natural', description: 'Idiomatic, everyday fluency' },
  { id: 'formal', label: 'Formal', description: 'Polite honorifics & structure' },
  { id: 'casual', label: 'Casual', description: 'Relaxed conversational tone' },
  { id: 'business', label: 'Business', description: 'Clear executive communication' },
  { id: 'technical', label: 'Technical', description: 'Preserves terms & syntax' },
  { id: 'literary', label: 'Literary', description: 'Expressive nuanced prose' },
];

export const DEFAULT_MODELS: OpenRouterModel[] = [
  { id: 'gemini-helium', label: 'Gemini Helium (Primary)', provider: 'Google Gemini', speed: 'Primary · Built-in', contextLength: 1_000_000 },
  { id: 'openrouter/free', label: 'Auto Free Router', provider: 'OpenRouter', speed: 'Fallback · Auto', contextLength: 200_000 },
  { id: 'nvidia/nemotron-3.5-super-vl:free', label: 'Nemotron 3.5 Super VL', provider: 'NVIDIA', speed: 'Free', contextLength: 1_000_000 },
  { id: 'meta/muse-ember-1.1:free', label: 'Muse Ember 1.1', provider: 'Meta', speed: 'Free', contextLength: 1_048_576 },
  { id: 'z-ai/glm-5.3:free', label: 'GLM 5.3', provider: 'Z.ai', speed: 'Free', contextLength: 1_048_576 },
  { id: 'google/gemma-4-31b-it:free', label: 'Gemma 4 31B', provider: 'Google', speed: 'Free', contextLength: 262_144 },
  { id: 'google/gemma-4-26b-a4b-it:free', label: 'Gemma 4 26B A4B', provider: 'Google', speed: 'Free', contextLength: 262_144 },
  { id: 'nvidia/nemotron-3.5-lightning:free', label: 'Nemotron 3.5 Lightning', provider: 'NVIDIA', speed: 'Free', contextLength: 1_000_000 },
  { id: 'nvidia/nemotron-3-ultra-550b-a55b:free', label: 'Nemotron 3 Ultra', provider: 'NVIDIA', speed: 'Free', contextLength: 1_000_000 },
  { id: 'recursive/flint-v1.1:free', label: 'Flint 1.1', provider: 'Recursive', speed: 'Free', contextLength: 262_144 },
];

export interface SamplePrompt {
  id: string;
  label: string;
  sourceLang: string;
  targetLang: string;
  tone: ToneOption['id'];
  text: string;
}

export const SAMPLE_PROMPTS: SamplePrompt[] = [
  {
    id: 'release-note',
    label: 'Product update (EN → HI)',
    sourceLang: 'en',
    targetLang: 'hi',
    tone: 'business',
    text: 'We have upgraded our workspace search to deliver sub-second results across shared documents, comments, and archived projects. No action is required from your team.',
  },
  {
    id: 'hindi-client',
    label: 'Client reply (HI → EN)',
    sourceLang: 'hi',
    targetLang: 'en',
    tone: 'formal',
    text: 'आपके त्वरित उत्तर के लिए धन्यवाद। हमने नए डिज़ाइन की समीक्षा कर ली है और कल दोपहर 3 बजे तक अंतिम प्रतिक्रिया साझा करेंगे।',
  },
  {
    id: 'api-docs',
    label: 'API reference (EN → JA)',
    sourceLang: 'en',
    targetLang: 'ja',
    tone: 'technical',
    text: 'Pass your bearer token in the Authorization header. Requests exceeding 40 calls per minute receive an HTTP 429 response with a Retry-After header.',
  },
  {
    id: 'launch-copy',
    label: 'Launch note (EN → ES)',
    sourceLang: 'en',
    targetLang: 'es',
    tone: 'natural',
    text: 'Good tools stay out of your way until the moment you need them. Start translating documents and product copy with consistent terminology across every market.',
  },
];
