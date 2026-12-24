import { useSyncExternalStore } from 'react'

/** Pages of the app, addressed by the URL hash so that the back button works. */
export type Route =
  /** No page asked for: the app opens the last instrument, or the list. */
  | { page: 'start' }
  | { page: 'instruments' }
  /** A made-up session, for visitors. */
  | { page: 'example' }
  | { page: 'tune'; instrumentId: number }
  | { page: 'sessions'; instrumentId: number }
  | { page: 'session'; instrumentId: number; sessionId: number }

function id(value: string | undefined): number | null {
  if (!value || !/^\d+$/.test(value)) return null
  return Number(value)
}

export function parseRoute(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  if (parts.length === 0) return { page: 'start' }
  if (parts[0] === 'example' && parts.length === 1) return { page: 'example' }
  if (parts[0] !== 'instruments') return { page: 'instruments' }

  const instrumentId = id(parts[1])
  if (instrumentId === null) return { page: 'instruments' }
  if (parts.length === 2) return { page: 'tune', instrumentId }
  if (parts[2] !== 'sessions') return { page: 'instruments' }
  if (parts.length === 3) return { page: 'sessions', instrumentId }
  const sessionId = id(parts[3])
  if (sessionId === null || parts.length > 4) return { page: 'instruments' }
  return { page: 'session', instrumentId, sessionId }
}

export function routeHref(route: Route): string {
  switch (route.page) {
    case 'start':
      return '#/'
    case 'instruments':
      return '#/instruments'
    case 'example':
      return '#/example'
    case 'tune':
      return `#/instruments/${route.instrumentId}`
    case 'sessions':
      return `#/instruments/${route.instrumentId}/sessions`
    case 'session':
      return `#/instruments/${route.instrumentId}/sessions/${route.sessionId}`
  }
}

export function navigate(route: Route, options: { replace?: boolean } = {}): void {
  const href = routeHref(route)
  if (options.replace) location.replace(href)
  else location.hash = href
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => location.hash)
  return parseRoute(hash)
}
