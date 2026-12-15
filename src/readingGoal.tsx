import { useState } from 'react'
import { ArrowRight, ChevronRight, Pencil } from 'lucide-react'
import { commonIds } from './data/commonIds'
import { readingProgress } from './engine'
import { Link, useApp } from './context'

export const libraryUrl = '/hanzi?common'
export const formatCount = (value: number, lang: string) =>
  value.toLocaleString(lang === 'es' ? 'es-ES' : 'en-US', { useGrouping: 'always' })

function ProgressMeter() {
  const { lang, p, t, local } = useApp()
  const { learned, goal } = readingProgress(p)
  return (
    <div className="reading-meter">
      <strong>
        {formatCount(learned, lang)} <span>/ {formatCount(goal, lang)}</span>
      </strong>
      <progress value={Math.min(learned, goal)} max={goal} aria-label={t('learnedCharacters')} />
      <small>
        {local(
          'Each character counts once, when you open its lesson.',
          'Cada carácter cuenta una sola vez, al abrir su lección.',
        )}
      </small>
    </div>
  )
}

export function GoalLink() {
  const { t, local } = useApp()
  return (
    <Link to="/review#progress" className="panel reading-summary">
      <h2>{t('learnedCharacters')}</h2>
      <ProgressMeter />
      <span className="link">
        {local('View progress', 'Ver progreso')} <ChevronRight size={17} />
      </span>
    </Link>
  )
}

export function ReadingGoal({ settings = false }: { settings?: boolean }) {
  const { p, lang, change, local, t } = useApp()
  const [edit, setEdit] = useState(false)
  const { goal } = readingProgress(p)
  const number = (n: number) => formatCount(n, lang)
  const size = number(commonIds.size)
  const title = local('Edit character goal', 'Editar meta de caracteres')
  return (
    <section className="panel pad stack reading-goal">
      <div className="between">
        <h2>{t('learnedCharacters')}</h2>
        {!edit && (
          <button className="icon" aria-label={title} title={title} onClick={() => setEdit(true)}>
            <Pencil size={17} />
          </button>
        )}
      </div>
      {edit ? (
        <form
          className="stack"
          onSubmit={(event) => {
            event.preventDefault()
            const readingGoal = Number(new FormData(event.currentTarget).get('target'))
            if (Number.isInteger(readingGoal) && readingGoal >= 1 && readingGoal <= commonIds.size) {
              change({ readingGoal })
              setEdit(false)
            }
          }}
        >
          <label className="between wrap">
            {local('Characters to learn', 'Caracteres que quieres aprender')}
            <input
              name="target"
              autoFocus
              type="number"
              defaultValue={goal}
              min={1}
              max={commonIds.size}
              required
            />
          </label>
          <small>
            {local(
              `Pick a milestone up to ${size}. You can keep studying after reaching it.`,
              `Elige una meta de hasta ${size}. Puedes seguir estudiando después de alcanzarla.`,
            )}
          </small>
          <div className="row">
            <button className="btn">{t('save')}</button>
            <button type="button" className="link" onClick={() => setEdit(false)}>
              {t('cancel')}
            </button>
          </div>
        </form>
      ) : (
        <ProgressMeter />
      )}
      <details>
        <summary>{local(`Why ${size} characters?`, `¿Por qué ${size} caracteres?`)}</summary>
        <p>
          {local('The first tier of China’s ', 'El primer nivel de la ')}
          <a href="https://www.moe.gov.cn/srcsite/A19/s229/201310/t20131015_159487.html">
            {local('standard character list', 'lista oficial de caracteres de China')}
          </a>
          {local(
            ` contains ${size} common characters. You can read simple texts much earlier. Comprehension also depends on vocabulary, grammar and context.`,
            ` reúne ${size} caracteres de uso común. Puedes leer textos sencillos mucho antes. La comprensión también depende del vocabulario, la gramática y el contexto.`,
          )}
        </p>
      </details>
      {!settings && (
        <Link className="link" to={libraryUrl}>
          {t('library')} <ArrowRight size={17} />
        </Link>
      )}
    </section>
  )
}
