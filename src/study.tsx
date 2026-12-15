import { lazy, useEffect, useState, type ReactNode } from 'react'
import { DictionaryBoundary } from './dictionaryBoundary'
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, Lightbulb, Search } from 'lucide-react'
import {
  characters,
  words,
  sentences,
  grammar,
  components,
  type Character,
  type Sentence,
  type Word,
} from './data'
import { getCard, encounter, isInReview, viewLesson, stage } from './engine'
import { useApp, Link } from './context'
import {
  art,
  han,
  extra,
  vocab,
  lines,
  rules,
  parts,
  norm,
  search,
  textOf,
  lessonUrl,
  url,
} from './graph'
import { PlayButton } from './audio'
import { RecordingScope } from './audio/PlayButton'
import { CharacterReadings } from './audio/CharacterReadings'
import { Home } from './home'
import { contextText } from './ReviewContext'
import { FinishLesson, LessonBackLink, ReviewControl } from './ReviewControl'
import { formatCount, libraryUrl } from './readingGoal'
import { commonIds, componentBase, positionOf } from './data/commonIds'
import { readingForWord } from './data/pinyin'

const CommonResults = lazy(() => import('./common').then((m) => ({ default: m.CommonResults })))
const CommonExplorer = lazy(() => import('./common').then((m) => ({ default: m.CommonExplorer })))

export function WordDetail({ w }: { w: Word }) {
  const { p, set, glyph, t, local, lang, path } = useApp()
  useEffect(() => set((p) => encounter(p, w.id, 'vocabulary')), [set, w.id])
  return (
    <div className="word-detail stack">
      <div className="row wrap">
        <b lang="zh">{glyph(w.id)}</b>
        {w.pinyin}
        <PlayButton lang={lang} text={w.id} pinyin={w.pinyin} showLabel />
        <strong>{w.meaning[lang]}</strong>
      </div>
      {w.id !== w.traditional && (
        <small>
          {t('simplified')} {w.id} · {t('traditional')} {w.traditional}
        </small>
      )}
      <div className="row wrap">
        {Array.from(w.id, (char, i) => {
          const c = han[char]
          const r = readingForWord(w.id, c) ?? extra[char]
          const body = (
            <>
              <span lang="zh">{glyph(char)}</span> {r.pinyin} · {r.meaning[lang]}
            </>
          )
          return c || commonIds.has(char) ? (
            <Link key={i} className="tag" to={c ? lessonUrl(char) : url('hanzi', char)}>
              {body}
              <ChevronRight size={14} />
            </Link>
          ) : (
            <span key={i} className="tag">
              {body}
            </span>
          )
        })}
      </div>
      {w.id.length > 1 && (
        <small>
          {local(
            'Learn the meaning and pronunciation of the whole word. Individual readings can change in compounds.',
            'Aprende el significado y la pronunciación de la palabra completa. Las lecturas pueden cambiar en las palabras compuestas.',
          )}
        </small>
      )}
      <div className="between wrap">
        {path !== 'learn' && <ReviewControl id={w.id} skill="vocabulary" />}
        <Link className="link" to={url('practice', w.id) + '&skill=recall'}>
          {t('recall')} <ArrowRight size={16} />
        </Link>
      </div>
      <div className="row wrap">
        {(['wordSound', 'hearWord'] as const).map((skill) => (
          <Link key={skill} className="tag" to={url('practice', w.id) + '&skill=' + skill}>
            {t(skill)} <ChevronRight size={15} />
          </Link>
        ))}
      </div>
      {getCard(p, w.id, 'vocabulary')?.count ? (
        <small>{t(stage(getCard(p, w.id, 'vocabulary')))}</small>
      ) : null}
    </div>
  )
}

export function Preferences() {
  const { s, change, t } = useApp()
  return (
    <div className="row wrap checks">
      <label>
        <input type="checkbox" checked={s.pinyin} onChange={() => change({ pinyin: !s.pinyin })} />
        Pinyin
      </label>
      <label>
        <input
          type="checkbox"
          checked={s.translation}
          onChange={() => change({ translation: !s.translation })}
        />
        {t('translation')}
      </label>
    </div>
  )
}

export function Example({
  line,
  focus,
  expanded = false,
}: {
  line: Sentence
  focus?: string
  expanded?: boolean
}) {
  const { lang, s, t, glyph, path } = useApp()
  const [selected, pick] = useState('')
  const [open, show] = useState(expanded)
  return (
    <article className="example stack">
      <div className="between wrap">
        <div className="segmented" lang="zh">
          {line.words.map((id, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={id === selected}
              onClick={() => pick(id === selected ? '' : id)}
            >
              {contextText(id, glyph(id), focus)}
            </button>
          ))}
          {line.punctuation}
        </div>
        <PlayButton showLabel lang={lang} text={textOf(line)} />
      </div>
      {s.pinyin && <span className="muted">{line.pinyin}</span>}
      {s.translation && <p>{line.translation[lang]}</p>}
      {selected && <WordDetail w={vocab[selected]} />}
      <button className="link" aria-expanded={open} onClick={() => show(!open)}>
        <BookOpen size={16} />
        {t('grammar')} {open ? '−' : '+'}
      </button>
      {open &&
        line.grammar.map((id) => (
          <div className="explain" key={id}>
            <strong>{rules[id].title[lang]}</strong>
            <p>{rules[id].explanation[lang]}</p>
            {path !== 'learn' && <ReviewControl id={id} skill="grammar" />}
          </div>
        ))}
    </article>
  )
}

// Links open other lessons. The breakdown itself is a read-only explanation.
export function RelatedCharacters({ id }: { id: string }) {
  const { glyph, t } = useApp()
  const components = han[id]?.parts ?? []
  const related = new Set<string>()
  const shared = new Set([id])
  for (const part of components) {
    const base = componentBase(part.id)
    if (base !== id && commonIds.has(base)) related.add(base)
    if (part.role !== 'graphic') shared.add(base)
  }
  for (const c of characters) {
    if (c.id !== id && c.parts.some((part) => shared.has(componentBase(part.id)))) related.add(c.id)
  }
  if (!related.size) return null
  const ordered = [...related].sort((a, b) => positionOf(a) - positionOf(b))
  return (
    <div className="related">
      <h3>{t('related')}</h3>
      <div className="row wrap">
        {ordered.map((key) => (
          <Link className="link" to={lessonUrl(key)} key={key}>
            <span lang="zh">{glyph(key)}</span>
            {han[key]?.readings[0].pinyin ?? extra[key]?.pinyin}
            <ChevronRight size={15} />
          </Link>
        ))}
      </div>
    </div>
  )
}

function Connections({ c }: { c: Character }) {
  const { t, local, lang, glyph } = useApp()
  if (!c.parts.length) return null
  const roles = {
    semantic: local('Meaning clue', 'Pista de significado'),
    phonetic: local('Sound clue', 'Pista de pronunciación'),
    graphic: local('Graphic form', 'Forma gráfica'),
  }
  // Keep repeated parts visible together, as in 木 + 木 in 林.
  const groups = c.parts.filter(
    ({ id, role }, i) => c.parts.findIndex((p) => p.id === id && p.role === role) === i,
  )
  const inFamily = c.id === '青' || c.parts.some((part) => part.id === '青')
  return (
    <section className="panel pad stack breakdown">
      <h2>{t('components')}</h2>
      <dl>
        {groups.map(({ id, role }) => (
          <div key={id + role} className={role}>
            <dt lang="zh">
              {c.parts
                .filter((p) => p.id === id && p.role === role)
                .map((p) => p.id)
                .join(' + ')}
            </dt>
            <dd>
              <b>{roles[role]}</b>
              <span>{parts[id].meaning[lang]}</span>
            </dd>
          </div>
        ))}
      </dl>
      {c.id !== c.traditional && (
        <small>
          {local(
            'Components and strokes refer to the simplified form.',
            'Los componentes y trazos corresponden a la forma simplificada.',
          )}
        </small>
      )}
      {inFamily && (
        <p>
          {local(
            `青 hints at the sound. Compare 清 (qīng), 晴 and 情 (qíng), ${glyph('请')} (qǐng) and 睛 (jīng).`,
            `青 da una pista de pronunciación. Compara 清 (qīng), 晴 y 情 (qíng), ${glyph('请')} (qǐng) y 睛 (jīng).`,
          )}
        </p>
      )}
      <RelatedCharacters id={c.id} />
    </section>
  )
}

export function Lesson() {
  const { params, lang, glyph, local, t, p, set } = useApp()
  const id = params.get('id') ?? ''
  const c = han[id]
  useEffect(() => {
    if (c?.readings) set((p) => viewLesson(p, c.id))
  }, [c, set])
  if (!c?.readings)
    return commonIds.has(id) ? (
      <DictionaryBoundary>
        <CommonExplorer />
      </DictionaryBoundary>
    ) : (
      <Home />
    )
  return (
    <div className="stack">
      <LessonBackLink id={c.id} />
      <RecordingScope>
        <div className="lesson-grid">
          <div className="stack">
            <section className="panel pad stack">
              <h1 className="eyebrow">
                {t('character')} {formatCount(positionOf(c.id), lang)} · {glyph(c.id)}
              </h1>
              <div className="character-top">
                <span className="brush" lang="zh">
                  {glyph(c.id)}
                </span>
                {art(c.id) && <img src={art(c.id)} alt="" />}
              </div>
              <CharacterReadings readings={c.readings} />
              <div className="facts">
                <span>
                  {t('simplified')} <b>{c.id}</b>
                </span>
                <span>
                  {t('traditional')} <b>{c.traditional}</b>
                </span>
                <span>
                  {t('strokes')} <b>{c.strokes}</b>
                </span>
                <span>
                  {t('radical')} <b>{c.radical}</b>
                </span>
              </div>
              <aside className="hint">
                <strong>
                  <Lightbulb size={17} /> {t('mnemonic')}
                </strong>
                <p>{c.mnemonic[lang]}</p>
              </aside>
              {c.origin && (
                <details>
                  <summary>{t('history')}</summary>
                  <p>
                    {c.origin[lang]}{' '}
                    <a href={'https://www.dong-chinese.com/wiki/' + c.id}>Chinese Character Wiki</a>
                  </p>
                </details>
              )}
              {isInReview(p, c.id) && <ReviewControl id={c.id} />}
              {!c.parts.length && <RelatedCharacters id={c.id} />}
            </section>
            <Connections c={c} />
          </div>
          <section className="panel pad stack">
            <div className="between wrap">
              <h2>{t('examples')}</h2>
              <Preferences />
            </div>
            <small>
              {local('Select a word to see how it works.', 'Elige una palabra para ver cómo se usa.')}
            </small>
            {c.examples.map((id, i) => (
              <Example line={lines[id]} key={id} focus={c.id} expanded={i === 0} />
            ))}
          </section>
        </div>
      </RecordingScope>
      <FinishLesson id={id} />
    </div>
  )
}

export function Explorer() {
  const { t, lang, local, params } = useApp()
  const [query, filter] = useState('')
  const [tone, selectTone] = useState('')
  const [strokes, selectCount] = useState('')
  const [part, selectPart] = useState('')
  const id = params.get('id')
  if (params.has('common') || (id && commonIds.has(id)))
    return (
      <DictionaryBoundary>
        <CommonExplorer />
      </DictionaryBoundary>
    )
  const detailedResults =
    strokes || part
      ? characters
          .filter((c) => search(c, query, tone, strokes, part))
          .sort((a, b) => positionOf(a.id) - positionOf(b.id))
      : null
  return (
    <div className="stack">
      <div className="between wrap">
        <h1>{local('Character explorer', 'Explorador de caracteres')}</h1>
        <Link to={libraryUrl} className="link">
          {local('Filter by progress', 'Filtrar por progreso')} <ArrowRight size={16} />
        </Link>
      </div>
      <div className="row wrap filters">
        <label className="search">
          <Search size={18} />
          <input
            type="search"
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            aria-label={t('hanzi')}
            value={query}
            onChange={(e) => filter(e.target.value)}
            placeholder={local(
              'Character, pinyin, meaning, radical…',
              'Carácter, pinyin, significado, radical…',
            )}
          />
        </label>
        <select aria-label={t('tone')} value={tone} onChange={(e) => selectTone(e.target.value)}>
          <option value="">{local('All tones', 'Todos los tonos')}</option>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {n === 5 ? local('Neutral', 'Neutro') : n}
            </option>
          ))}
        </select>
        <select aria-label={t('strokes')} value={strokes} onChange={(e) => selectCount(e.target.value)}>
          <option value="">{t('strokes')}</option>
          {[...new Set(characters.map((c) => c.strokes))]
            .sort((a, b) => a - b)
            .map((n) => (
              <option key={n}>{n}</option>
            ))}
        </select>
        <select aria-label={t('components')} value={part} onChange={(e) => selectPart(e.target.value)}>
          <option value="">{t('components')}</option>
          {components.map((c) => (
            <option key={c.id} value={c.id}>
              {c.id} · {c.meaning[lang]}
            </option>
          ))}
        </select>
        <button
          className="link"
          onClick={() => {
            filter('')
            selectTone('')
            selectCount('')
            selectPart('')
          }}
        >
          {t('clear')}
        </button>
      </div>
      {detailedResults ? (
        <>
          <small role="status">
            {detailedResults.length}{' '}
            {detailedResults.length === 1
              ? local('result', 'resultado')
              : local('results', 'resultados')}
            {' · '}
            {local(
              `Stroke and component filters cover the ${characters.length} characters with detailed entries.`,
              `Los filtros de trazos y componentes solo se aplican a los ${characters.length} caracteres con fichas detalladas.`,
            )}
          </small>
          {!detailedResults.length && <p>{t('empty')}</p>}
          <div className="catalog">
            {detailedResults.map((c) => (
              <GuidedCard c={c} key={c.id} />
            ))}
          </div>
        </>
      ) : (
        <DictionaryBoundary>
          <CommonResults key={query + ':' + tone} query={query} tone={tone} showLessons />
        </DictionaryBoundary>
      )}
    </div>
  )
}

export function CatalogLink({
  id,
  to,
  display,
  children,
}: {
  id: string
  to: string
  display: string
  children: ReactNode
}) {
  const picture = art(id)
  return (
    <Link className="row word-link" to={to}>
      <span className="brush" lang="zh">
        {display}
      </span>
      <div>{children}</div>
      {picture && <img alt="" src={picture} width={92} height={92} loading="lazy" />}
      <ChevronRight size={16} />
    </Link>
  )
}

export function GuidedCard({ c }: { c: Character }) {
  const { glyph, lang } = useApp()
  return (
    <article className="panel pad stack">
      <CatalogLink id={c.id} to={lessonUrl(c.id)} display={glyph(c.id)}>
        <strong>{c.readings.map((r) => r.pinyin).join(' · ')}</strong>
        <small>{c.readings.map((r) => r.meaning[lang]).join(' / ')}</small>
      </CatalogLink>
      <div className="between wrap">
        <ReviewControl id={c.id} />
        <PlayButton lang={lang} text={c.id} pinyin={c.readings[0].pinyin} />
      </div>
    </article>
  )
}

export function Vocabulary() {
  const { t, lang, params, glyph, local } = useApp()
  const [query, filter] = useState('')
  const selected = vocab[params.get('id') || '']
  const results = words.filter((w) =>
    [w.id, w.traditional, w.pinyin, ...Object.values(w.meaning)].some((v) =>
      norm(v).includes(norm(query)),
    ),
  )
  return (
    <div className="stack narrow">
      <h1>{t('words')}</h1>
      {selected?.meaning ? (
        <>
          <Link className="link" to="/words">
            <ChevronLeft size={16} />
            {t('all')}
          </Link>
          <div className="panel pad">
            <WordDetail w={selected} />
          </div>
          <Preferences />
          {sentences
            .filter((s) => s.words.includes(selected.id))
            .map((s) => (
              <div className="panel pad" key={s.id}>
                <Example line={s} focus={selected.id} />
              </div>
            ))}
        </>
      ) : (
        <>
          <input
            type="search"
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            aria-label={t('words')}
            placeholder={local('Find a word…', 'Busca una palabra…')}
            value={query}
            onChange={(e) => filter(e.target.value)}
          />
          {!results.length && <p>{t('empty')}</p>}
          {results.map((w) => (
            <div className="panel pad between" key={w.id}>
              <Link className="word-link row" to={url('words', w.id)}>
                <b lang="zh">{glyph(w.id)}</b>
                <span>
                  {w.pinyin}
                  <small>{w.meaning[lang]}</small>
                </span>
                <ChevronRight size={16} />
              </Link>
              <PlayButton lang={lang} text={w.id} pinyin={w.pinyin} />
            </div>
          ))}
        </>
      )}
    </div>
  )
}

export function Grammar() {
  const { t, lang } = useApp()
  return (
    <div className="stack narrow">
      <h1>{t('grammar')}</h1>
      <Preferences />
      {grammar.map((g, i) => (
        <details className="panel pad" key={g.id} open={i === 0}>
          <summary>
            {i + 1}. {g.title[lang]}
          </summary>
          <div className="stack">
            <p>{g.explanation[lang]}</p>
            <ReviewControl skill="grammar" id={g.id} />
            {sentences
              .filter((s) => s.grammar.includes(g.id))
              .map((s) => (
                <Example key={s.id} line={s} />
              ))}
          </div>
        </details>
      ))}
    </div>
  )
}
