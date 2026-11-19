import { getLanguage, type Language } from './i18n'

// Dates follow the interface language; the time zone is the user's.
const LOCALES: Record<Language, string> = { en: 'en-GB', uk: 'uk-UA' }

const formats = new Map<string, Intl.DateTimeFormat>()

function format(options: Intl.DateTimeFormatOptions, isoDate: string): string {
  const locale = LOCALES[getLanguage()]
  const key = `${locale}|${JSON.stringify(options)}`
  let formatter = formats.get(key)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, options)
    formats.set(key, formatter)
  }
  return formatter.format(new Date(isoDate))
}

/** "17 Nov 2026, 18:36" / "17 лист. 2026 р., 18:36". Components using it re-render on a language change through useTranslation. */
export function formatDateTime(isoDate: string): string {
  return format({ dateStyle: 'medium', timeStyle: 'short' }, isoDate)
}

/** "17/11/2026" / "17.11.26": for narrow columns. */
export function formatDateShort(isoDate: string): string {
  return format({ dateStyle: 'short' }, isoDate)
}

/** "19:16" */
export function formatTime(isoDate: string): string {
  return format({ timeStyle: 'short' }, isoDate)
}

/** "2026-11-17" in the user's time zone: games finished on the same local day share it. */
export function getLocalDayKey(isoDate: string | Date): string {
  const date = new Date(isoDate)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

/** "17 November" / "17 листопада"; the year only when it is not the current one. */
export function formatDayMonth(isoDate: string): string {
  const sameYear = new Date(isoDate).getFullYear() === new Date().getFullYear()
  return format(sameYear ? { day: 'numeric', month: 'long' } : { dateStyle: 'long' }, isoDate)
}

/** "17 November 2026" / "17 листопада 2026 р." */
export function formatDate(isoDate: string): string {
  return format({ dateStyle: 'long' }, isoDate)
}
