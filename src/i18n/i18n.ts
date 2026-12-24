import { de } from './de'
import { en, type Messages } from './en'

/** Languages of the app, each with its own name for itself. */
export const LANGUAGES = { de: 'Deutsch', en: 'English' } as const

export type Language = keyof typeof LANGUAGES

export const DEFAULT_LANGUAGE: Language = 'de'

/** Everything that differs between languages: the texts, and how dates and times are written. */
export interface I18n {
  language: Language
  t: Messages
  formatTime(timestamp: number): string
  formatDateTime(timestamp: number): string
  /** Day and time, with the year only when it is not this year. */
  formatShortDateTime(timestamp: number, now?: number): string
  /** Names a session by when it started, so that one left over from another day stands out. */
  formatSessionName(startedAt: number, now?: number): string
}

function createI18n(language: Language, locale: string, t: Messages): I18n {
  const hourMinute = { hour: '2-digit', minute: '2-digit' } as const
  const time = new Intl.DateTimeFormat(locale, { ...hourMinute, second: '2-digit' })
  const startTime = new Intl.DateTimeFormat(locale, hourMinute)
  const shortDateTime = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', ...hourMinute })
  const dateTime = new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...hourMinute,
  })

  function formatShortDateTime(timestamp: number, now = Date.now()) {
    const sameYear = new Date(timestamp).getFullYear() === new Date(now).getFullYear()
    return sameYear ? shortDateTime.format(timestamp) : dateTime.format(timestamp)
  }

  return {
    language,
    t,
    formatTime: (timestamp) => time.format(timestamp),
    formatDateTime: (timestamp) => dateTime.format(timestamp),
    formatShortDateTime,
    formatSessionName(startedAt, now = Date.now()) {
      const isToday = new Date(startedAt).toDateString() === new Date(now).toDateString()
      return isToday ? t.tuning.today(startTime.format(startedAt)) : t.tuning.from(formatShortDateTime(startedAt, now))
    },
  }
}

export const I18N: Record<Language, I18n> = {
  de: createI18n('de', 'de-CH', de),
  en: createI18n('en', 'en-GB', en),
}
