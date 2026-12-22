import { routeHref } from './router'

export function NotFound({ what = 'instrument' }: { what?: string }) {
  return (
    <div className="page">
      <div className="empty">
        <p className="empty__title">This {what} does not exist</p>
        <p className="empty__text">It may have been deleted.</p>
        <a className="button button--primary" href={routeHref({ page: 'instruments' })}>
          Show instruments
        </a>
      </div>
    </div>
  )
}
