import { SCALES, scaleNotes } from '../core/scales'
import { useI18n } from '../i18n/context'
import { formatNote } from './format'
import { MakerLink } from './MakerLink'

/**
 * Describes Pantune below the tool, for new visitors and search engines. Needs no stored
 * data, so that it also shows where the browser offers no storage.
 */
export function About() {
  const { t } = useI18n()
  return (
    <section className="about">
      <div className="about__inner">
        <h2 className="about__title">{t.about.title}</h2>
        <p>{t.about.lead}</p>

        <h3>{t.about.partialsTitle}</h3>
        <p>{t.about.partialsText}</p>
        <ul>
          {t.about.partials.map((partial) => (
            <li key={partial}>{partial}</li>
          ))}
        </ul>

        <h3>{t.about.stepsTitle}</h3>
        <ol>
          {t.about.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>

        <h3>{t.about.scalesTitle}</h3>
        <p>{t.about.scalesText}</p>
        <ul>
          {SCALES.map((scale) => (
            <li key={scale.id}>
              <strong>{formatNote(scale.name)}:</strong> {scaleNotes(scale).map(formatNote).join(' ')}
            </li>
          ))}
        </ul>

        <h3>{t.about.questionsTitle}</h3>
        <dl className="about__questions">
          {t.about.questions.map(({ question, answer }) => (
            <div key={question}>
              <dt>{question}</dt>
              <dd>{answer}</dd>
            </div>
          ))}
          {t.about.contactQuestions.map(({ question, answer }) => (
            <div key={question}>
              <dt>{question}</dt>
              <dd>
                {answer} {t.about.contact} <MakerLink />.
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
