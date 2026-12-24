import { useI18n } from '../i18n/context'
import { routeHref } from './router'

export function NotFound({ what = 'instrument' }: { what?: 'instrument' | 'session' }) {
  const { t } = useI18n()
  return (
    <div className="page">
      <div className="empty">
        <p className="empty__title">{t.missing[what]}</p>
        <p className="empty__text">{t.missing.hint}</p>
        <a className="button button--primary" href={routeHref({ page: 'instruments' })}>
          {t.missing.toInstruments}
        </a>
      </div>
    </div>
  )
}
