import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next, useTranslation } from 'react-i18next'
import { en } from './locales/en'
import { uk } from './locales/uk'

export const LANGUAGES = ['en', 'uk'] as const
export type Language = (typeof LANGUAGES)[number]

/**
 * Each language is named in itself ("Українська" stays "Українська" in the English UI),
 * so these names are deliberately not in the translation files.
 */
export const LANGUAGE_NAMES: Record<Language, string> = { en: 'English', uk: 'Українська' }

/** Short names for the header button. */
export const LANGUAGE_SHORT_NAMES: Record<Language, string> = { en: 'EN', uk: 'УК' }

// Only an explicit choice is saved. A language merely detected from the browser is not,
// so if the browser language changes later, the app follows it.
const STORAGE_KEY = 'tictactoe.language'

export const resources = {
  en: { translation: en },
  uk: { translation: uk },
} as const

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    supportedLngs: LANGUAGES,
    fallbackLng: 'en',
    // Texts are bundled, so the first render already has them: no loading state, no flash of keys.
    initAsync: false,
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: STORAGE_KEY,
      caches: [],
      // "uk-UA" from the browser is just "uk" here.
      convertDetectedLanguage: (language) => language.split('-')[0],
    },
    // React already escapes text it renders.
    interpolation: { escapeValue: false },
  })

/** Screen readers and the browser (hyphenation, spell check) need to know the page language. */
function syncDocument() {
  document.documentElement.lang = getLanguage()
  document.title = i18n.t('app.title')
}
syncDocument()
i18n.on('languageChanged', syncDocument)

/** The language actually in use: always one of LANGUAGES, even for a "de-DE" browser. */
export function getLanguage(): Language {
  return i18n.resolvedLanguage === 'uk' ? 'uk' : 'en'
}

export function setLanguage(language: Language) {
  try {
    localStorage.setItem(STORAGE_KEY, language)
  } catch {
    // The choice just will not survive a reload.
  }
  void i18n.changeLanguage(language)
}

/** The current language, re-rendering the component when it changes. */
export function useLanguage(): Language {
  useTranslation()
  return getLanguage()
}

export { i18n }
