import { useI18n } from '../i18n/context'
import { routeHref } from './router'

/** What Pantune does and how to start, for visitors who have not measured anything yet. */
export function Intro() {
  const { t } = useI18n()
  return (
    <section className="intro">
      <h1 className="intro__title">{t.intro.title}</h1>
      <p className="intro__text">{t.intro.text}</p>
      <ol className="intro__steps">
        {t.intro.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <a className="button intro__example" href={routeHref({ page: 'example' })}>
        {t.intro.example}
      </a>
    </section>
  )
}
