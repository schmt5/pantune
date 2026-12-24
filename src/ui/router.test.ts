import { describe, expect, it } from 'vitest'
import { parseRoute, type Route, routeHref } from './router'

describe('router', () => {
  const routes: Route[] = [
    { page: 'start' },
    { page: 'instruments' },
    { page: 'example' },
    { page: 'tune', instrumentId: 3 },
    { page: 'sessions', instrumentId: 3 },
    { page: 'session', instrumentId: 3, sessionId: 12 },
  ]

  it.each(routes)('reads back what it writes: $page', (route) => {
    expect(parseRoute(routeHref(route))).toEqual(route)
  })

  it('opens the start page without a hash', () => {
    expect(parseRoute('')).toEqual({ page: 'start' })
    expect(parseRoute('#')).toEqual({ page: 'start' })
  })

  it.each(['#/nope', '#/instruments/abc', '#/instruments/1/x', '#/instruments/1/sessions/2/3', '#/instruments/-1'])(
    'falls back to the instrument list for %s',
    (hash) => {
      expect(parseRoute(hash)).toEqual({ page: 'instruments' })
    },
  )
})
