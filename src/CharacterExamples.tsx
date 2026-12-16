import { useState, type ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { hasAudio, hasRecording, PlayButton } from './audio'
import { Link, useApp } from './context'
import { sentences } from './data'
import { commonIds } from './data/commonIds'
import { lessonExamples, type Usage } from './data/lessonContexts'
import { lessonUrl, textOf } from './graph'
import { Example, Preferences } from './study'

type Props = { id: string; gloss: (character: string) => ReactNode }
const course = new Map(sentences.map((line) => [textOf(line), line]))

function UsageLine({ id, example, gloss }: Props & { example: Usage }) {
  const { lang, local, s, t } = useApp()
  const [selected, pick] = useState(-1)
  const ids = Array.from(example.simplified)
  const display = Array.from(s.script === 'traditional' ? example.traditional : example.simplified)
  const character = ids[selected]
  const sound = example.pinyin.split(' ')[selected]
  const inCourse = commonIds.has(character)
  return (
    <article className="example stack">
      <div className="between wrap">
        <div className="segmented" lang="zh">
          {ids.map((c, i) =>
            /\p{Script=Han}/u.test(c) ? (
              <button
                key={i}
                type="button"
                aria-pressed={i === selected}
                onClick={() => pick(i === selected ? -1 : i)}
              >
                {c === id ? <mark>{display[i]}</mark> : display[i]}
              </button>
            ) : (
              display[i]
            ),
          )}
        </div>
        {hasAudio(example.simplified, example.pinyin) && (
          <PlayButton lang={lang} text={example.simplified} pinyin={example.pinyin} showLabel />
        )}
      </div>
      {s.pinyin && (
        <span lang="zh-Latn" className="muted">
          {example.pinyin}
        </span>
      )}
      {s.translation && (
        <p>
          {example[lang] ?? (
            <>
              {local('', 'Inglés · ')}
              <span lang="en">{example.en}</span>
            </>
          )}
        </p>
      )}
      {character && (
        <div className="word-detail stack">
          <div className="row wrap">
            <b lang="zh">{display[selected]}</b> {sound}
            {hasRecording(sound, sound) && (
              <>
                <PlayButton lang={lang} text={sound} pinyin={sound} />
                <small>{local('Isolated syllable', 'Sílaba aislada')}</small>
              </>
            )}
          </div>
          {inCourse && (
            <p>
              <small>{local('General meaning', 'Significado general')} · </small>
              {gloss(character)}
            </p>
          )}
          {inCourse && character !== id && (
            <Link className="link" to={lessonUrl(character)}>
              {t('lesson')} · {display[selected]} <ChevronRight size={15} />
            </Link>
          )}
        </div>
      )}
    </article>
  )
}

export function CharacterExamples({ id, gloss }: Props) {
  const { local, t } = useApp()
  const examples = lessonExamples(id)
  return (
    <section className="panel pad stack character-examples">
      <div className="between wrap">
        <h2>{t('examples')}</h2>
        <Preferences />
      </div>
      <small>
        {local(
          'Select part of an example to explore its pronunciation.',
          'Elige una parte del ejemplo para explorar su pronunciación.',
        )}
      </small>
      {examples.map((example) => {
        const line = course.get(example.simplified)
        return line ? (
          <Example key={line.id} line={line} focus={id} />
        ) : (
          <UsageLine key={example.simplified} id={id} example={example} gloss={gloss} />
        )
      })}
      {examples.some((item) => !item.es) && (
        <small>{local('Dictionary examples', 'Ejemplos de diccionario')} · CC-CEDICT</small>
      )}
    </section>
  )
}
