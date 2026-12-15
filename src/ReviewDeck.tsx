import { lazy, useState, type ReactNode } from 'react'
import { ArrowRight, BookOpen, RotateCcw } from 'lucide-react'
import { Link, useApp } from './context'
import { DictionaryBoundary } from './dictionaryBoundary'
import { positionOf } from './data/commonIds'
import { han, art, lessonUrl } from './graph'
import { ReviewContext } from './ReviewContext'
import { formatCount } from './readingGoal'

const DictionaryFlashcard = lazy(() =>
  import('./common').then((m) => ({ default: m.DictionaryFlashcard })),
)

export function ReviewFace({
  id,
  revealed,
  children,
}: {
  id: string
  revealed: boolean
  children: ReactNode
}) {
  const { local } = useApp()
  const picture = revealed && art(id)
  return (
    <div className="review-face">
      <ReviewContext
        id={id}
        revealed={revealed}
        renderGlyph={(display) => (
          <div className="row">
            <span className="brush" lang="zh">
              {display}
            </span>
            {picture && <img alt="" src={picture} />}
          </div>
        )}
      />
      {revealed && (
        <div className="review-definition">
          {children}
          <Link className="link" to={lessonUrl(id)} fromCard={id}>
            <BookOpen size={17} /> {local('Go to Lesson', 'Ir a la lección')}
          </Link>
        </div>
      )}
    </div>
  )
}

// Browsing the list never guesses how well someone remembered a character.
export function ReviewDeck({ ids }: { ids: string[] }) {
  const { t, local, lang, reviewCard } = useApp()
  const resume = reviewCard && ids.includes(reviewCard) ? reviewCard : undefined
  const [cursor, move] = useState<string | null>(resume ?? ids[0])
  const [answer, reveal] = useState<string | undefined>(resume)
  // Removing the current character should continue forward, even if the
  // learner has also removed cards earlier in the list.
  const index = cursor === null ? -1 : ids.findIndex((id) => positionOf(id) >= positionOf(cursor))
  const id = ids[index]
  function show(next: string | null) {
    reveal(undefined)
    move(next)
  }

  if (!id)
    return (
      <section className="panel pad stack review-card">
        <h2>
          <span role="status">{local('End of your list', 'Fin de la lista')}</span>
        </h2>
        <div className="review-actions">
          <button type="button" className="btn" onClick={() => show(ids[0])}>
            <RotateCcw size={17} /> {local('Start over', 'Volver a empezar')}
          </button>
          <Link to="/#path" className="btn secondary">
            {t('learn')}
          </Link>
        </div>
      </section>
    )

  const current = formatCount(index + 1, lang)
  const total = formatCount(ids.length, lang)
  const revealed = answer === id
  const c = han[id]
  return (
    <section className="panel pad stack review-card">
      <div aria-live="polite" aria-atomic="true" className="stack">
        <div className="eyebrow">
          {local(`Character ${current} of ${total}`, `Carácter ${current} de ${total}`)}
        </div>
        <DictionaryBoundary key={id}>
          {c ? (
            <ReviewFace id={id} revealed={revealed}>
              {c.readings.map((r) => (
                <p key={r.id}>
                  <strong>{r.pinyin}</strong> · {r.meaning[lang]}
                </p>
              ))}
            </ReviewFace>
          ) : (
            <DictionaryFlashcard id={id} revealed={revealed} />
          )}
        </DictionaryBoundary>
      </div>
      <div className="review-actions">
        <button
          type="button"
          className={revealed ? 'btn secondary' : 'btn'}
          aria-expanded={revealed}
          onClick={() => reveal(revealed ? undefined : id)}
        >
          {revealed
            ? local('Hide definition', 'Ocultar definición')
            : local('Show definition', 'Ver definición')}
        </button>
        <button
          type="button"
          className={revealed ? 'btn' : 'btn secondary'}
          onClick={() => show(ids[index + 1] ?? null)}
        >
          {t('nextCharacter')} <ArrowRight size={17} />
        </button>
      </div>
    </section>
  )
}
