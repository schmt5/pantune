import { updateSetting } from '../data/store'
import { useI18n } from '../i18n/context'
import { type Language, LANGUAGES } from '../i18n/i18n'

/** Icon button that opens the browser's own list of languages; the choice is remembered. */
export function LanguageSelect() {
  const { language, t } = useI18n()
  return (
    <span className="icon-button icon-select" title={t.topbar.language}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3Z" />
        </g>
      </svg>
      <select
        className="icon-select__input"
        aria-label={t.topbar.language}
        value={language}
        onChange={(event) => void updateSetting('language', event.target.value as Language)}
      >
        {Object.entries(LANGUAGES).map(([id, name]) => (
          <option key={id} value={id} lang={id}>
            {name}
          </option>
        ))}
      </select>
    </span>
  )
}
