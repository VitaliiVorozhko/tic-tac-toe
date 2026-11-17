// The UI is in English, so dates are too; the time zone is the user's.
const LOCALE = 'en-GB'
const dateTimeFormat = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium', timeStyle: 'short' })
const dateFormat = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'long' })

export function formatDateTime(isoDate: string): string {
  return dateTimeFormat.format(new Date(isoDate))
}

export function formatDate(isoDate: string): string {
  return dateFormat.format(new Date(isoDate))
}
