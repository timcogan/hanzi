import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronLeft, Search } from 'lucide-react'
import { common, commonById, studyGloss, type CommonCharacter } from './data/common'
import { Link, useApp } from './context'
import { isInReview, viewLesson } from './engine'
import { art, compactTraditional, extra, han, lessonUrl, norm, pathPageSize, search, url } from './graph'
import { formatCount } from './readingGoal'
import { CatalogLink, RelatedCharacters, GuidedCard } from './study'
import { FinishLesson, LessonHeader, ReviewControl } from './ReviewControl'
import { matchesStructure } from './CharacterFilters'
import { CharacterExamples } from './CharacterExamples'
import { characterFacts } from './data/characterFacts'
import { ReviewFace } from './ReviewDeck'
import { ReviewContext } from './ReviewContext'
import { toneOf } from './data/pinyin'
import { CharacterReadings } from './audio/CharacterReadings'
import { RecordingScope } from './audio/PlayButton'
import { positionOf, studyOrder } from './data/commonIds'
import { CardRange, CharacterCard, NextPage, type CardProps } from './home'

// The course can supply a sense-specific gloss. Unihan's fields are independent
// character metadata, so the order of glosses doesn't imply a reading match.
function lookup(entry: CommonCharacter) {
  const { id, variants, definition } = entry
  const label = extra[id]
  const course = han[id]?.readings[0] ?? label
  const meaning = course?.meaning ?? studyGloss(id)
  const draft = !course && id !== '铝'
  const readings = [...new Set([course?.pinyin ?? entry.pinyin, ...entry.readings])]
  const pinyin = readings.join(' · ')
  const traditional = han[id]?.traditional ?? label?.traditional
  const forms = [...new Set([id, traditional ?? id, ...variants])]
  const sounds = readings.map((pinyin) => ({ character: id, pinyin, tone: toneOf(pinyin) }))
  const spanish = meaning?.es
  const terms = [...forms, definition, ...Object.values(meaning ?? {})].map(norm)
  return { id, forms, variants, traditional, meaning, spanish, draft, definition, pinyin, sounds, terms }
}

const entries = studyOrder.map((id) => lookup(commonById.get(id)!))
const knownForms = new Set(entries.flatMap((entry) => entry.forms))

function Gloss({ entry }: { entry: ReturnType<typeof lookup> }) {
  const { lang, local } = useApp()
  if (lang === 'es' && entry.spanish) return <>{entry.spanish}</>
  return entry.meaning ? (
    <>{entry.meaning[lang]}</>
  ) : (
    <>
      {local('', 'Inglés · ')}
      <span lang="en">{entry.definition}</span>
    </>
  )
}

function Forms({ forms }: { forms: string[] }) {
  const { t } = useApp()
  if (forms.length < 2) return null
  return (
    <small>
      {t('simplified')} <span lang="zh-Hans">{forms[0]}</span> · {t('traditional')}{' '}
      <span lang="zh-Hant">{forms.slice(1).join(' / ')}</span>
    </small>
  )
}

function shown(entry: ReturnType<typeof lookup>, traditional: boolean) {
  if (!traditional) return entry.id
  if (entry.traditional) return entry.traditional
  const alternatives = entry.forms.slice(1)
  if (!alternatives.length) return entry.id
  return alternatives.join(' ')
}

export function CommonCard(props: CardProps) {
  const { id } = props
  const { s, lang, local } = useApp()
  const entry = entries[positionOf(id) - 1]
  const { sounds, meaning, definition } = entry
  const translation = lang === 'es' ? entry.spanish : meaning?.en
  // A general dictionary gloss can belong to a different reading.
  const ambiguous = !meaning && sounds.length > 1
  return (
    <CharacterCard
      {...props}
      display={s.script === 'traditional' ? compactTraditional(id, entry.variants) : id}
      pinyin={sounds[0].pinyin}
      meaning={ambiguous ? local('Multiple readings', 'Varias lecturas') : (translation ?? definition)}
      english={!entry.spanish && !ambiguous && lang === 'es'}
    />
  )
}

export function DictionaryFlashcard({ id, revealed }: { id: string; revealed: boolean }) {
  const entry = entries[positionOf(id) - 1]
  return (
    <ReviewFace id={id} revealed={revealed}>
      <p>
        <strong>{entry.pinyin}</strong> · <Gloss entry={entry} />
      </p>
    </ReviewFace>
  )
}

export function CommonFace({ id, reveal }: { id: string; reveal: boolean }) {
  const { s, local, path } = useApp()
  const entry = entries[positionOf(id) - 1]
  const renderGlyph = (display: string) => (
    <span className="brush common-glyph" lang="zh">
      {display}
    </span>
  )
  return (
    <>
      {path === 'review' ? (
        <ReviewContext id={id} revealed={reveal} renderGlyph={renderGlyph} />
      ) : (
        renderGlyph(shown(entry, s.script === 'traditional'))
      )}
      {reveal ? (
        <>
          {art(id) && <img alt="" src={art(id)} />}
          <h2>{entry.pinyin}</h2>
          <p>
            <Gloss entry={entry} />
          </p>
          <Forms forms={entry.forms} />
          {entry.pinyin.includes('·') && (
            <small>
              {local('The reading depends on the word.', 'La lectura depende de la palabra.')}
            </small>
          )}
          <small>
            {entry.draft
              ? local('Study gloss · pending review', 'Glosa orientativa · pendiente de revisión')
              : local('Dictionary reference', 'Referencia de diccionario') +
                ' · ' +
                (id === '氢' ? 'CC-CEDICT' : 'Unicode Unihan')}
          </small>
        </>
      ) : (
        <p>{local('What does this character mean?', '¿Qué significa este carácter?')}</p>
      )}
    </>
  )
}

function CharacterPage({ character }: { character: CommonCharacter }) {
  const { s, local, t, lang, p, set } = useApp()
  const entry = entries[positionOf(character.id) - 1]
  const { id, forms, sounds } = entry
  const form = shown(entry, s.script === 'traditional')
  // A list of traditional alternatives has no single stroke count.
  const glyph = characterFacts.has(form) ? form : id
  const facts = characterFacts.get(glyph)!
  const layout = {
    'left-right': local('Left to right', 'De izquierda a derecha'),
    'top-bottom': local('Top to bottom', 'De arriba abajo'),
    surround: local('Outside to inside', 'De fuera hacia dentro'),
  }
  useLayoutEffect(() => {
    set((p) => viewLesson(p, id))
  }, [id, set])
  return (
    <div className="stack">
      <LessonHeader id={id} form={form} readings={sounds.map((r) => r.pinyin)} />
      <RecordingScope>
        <div className="lesson-grid" key={id}>
          <div className="stack">
            <section className="panel pad stack dictionary-detail">
              <h1 className="eyebrow">
                {t('character')} {formatCount(positionOf(id), lang)} ·{' '}
                {id === '氢' ? 'CC-CEDICT' : 'Unicode Unihan'}
              </h1>
              <div className="character-top">
                <span lang="zh" className="brush">
                  {form}
                </span>
                {art(id) && <img alt="" src={art(id)} />}
              </div>
              <div>
                <p>
                  <Gloss entry={entry} />
                </p>
                {entry.draft && (
                  <small>
                    {local('Study gloss · pending review', 'Glosa orientativa · pendiente de revisión')}
                  </small>
                )}
              </div>
              <Forms forms={forms} />
              {sounds.length > 1 && (
                <small>
                  {local(
                    'The reading and meaning depend on the word.',
                    'La lectura y el significado dependen de la palabra.',
                  )}
                </small>
              )}
              {(entry.meaning || lang === 'es') && entry.definition && (
                <details>
                  <summary>{local('English dictionary entry', 'Definición en inglés')}</summary>
                  <p lang="en">{entry.definition}</p>
                </details>
              )}
              <CharacterReadings readings={sounds} />
              {form !== glyph && (
                <small>
                  {t('simplified')} · {glyph}
                </small>
              )}
              <div className="facts">
                <span>
                  {t('strokes')} <b>{facts.strokes}</b>
                </span>
                <span>
                  {t('radical')} <b lang="zh">{facts.radical}</b>
                </span>
              </div>
              <RelatedCharacters id={id} />
              {isInReview(p, id) && <ReviewControl id={id} />}
              {han[id] && (
                <Link className="link" to={lessonUrl(id)}>
                  {t('lesson')} <ArrowRight size={15} />
                </Link>
              )}
            </section>
            {facts.layout && (
              <section className="panel pad stack graphic-parts">
                <div className="between wrap">
                  <h2>
                    {t('components')} · {glyph}
                  </h2>
                  <small>{layout[facts.layout]}</small>
                </div>
                <div lang="zh" className="row wrap">
                  {facts.parts.map((part, i) => (
                    <span key={i}>{part}</span>
                  ))}
                </div>
                <small>
                  {local(
                    'Visual breakdown for remembering the shape.',
                    'División gráfica para recordar la forma.',
                  )}{' '}
                  · BabelStone
                </small>
              </section>
            )}
          </div>
          <CharacterExamples id={id} gloss={(c) => <Gloss entry={entries[positionOf(c) - 1]} />} />
        </div>
      </RecordingScope>
      <FinishLesson id={id} />
    </div>
  )
}

export function CommonExplorer() {
  const { t, local, lang, params } = useApp()
  const [query, setQuery] = useState('')
  const [status, change] = useState('')
  const character = commonById.get(params.get('id') || '')
  if (character) return <CharacterPage character={character} />
  const size = formatCount(common.length, lang)
  return (
    <div className="stack">
      <div className="between wrap">
        <h1>{t('common')}</h1>
        <Link to="/hanzi" className="link">
          <ChevronLeft size={16} />
          {t('explore')}
        </Link>
      </div>
      <div className="panel pad between wrap common-intro">
        <div>
          <h2>
            {size} {t('hanzi').toLowerCase()}
          </h2>
          <p>
            {local(
              'Explore the first tier of China’s standard character list. Readings and meanings can change from word to word.',
              'Explora el primer nivel de la lista oficial de China. La lectura y el significado pueden cambiar según la palabra.',
            )}
          </p>
          <small>
            Unicode Unihan · {local('English definitions', 'Glosas en español pendientes de revisión')}
          </small>
        </div>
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
            aria-label={t('common')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={local('Character, pinyin or meaning…', 'Carácter, pinyin o significado…')}
          />
        </label>
        <select aria-label={t('progress')} value={status} onChange={(e) => change(e.target.value)}>
          <option value="">{local('All stages', 'Todos los estados')}</option>
          <option value="new">{local('New', 'Nuevos')}</option>
          <option value="learned">{t('learnedCharacters')}</option>
        </select>
        <button
          className="link"
          onClick={() => {
            change('')
            setQuery('')
          }}
        >
          {t('clear')}
        </button>
      </div>
      <CommonResults key={query + ':' + status} query={query} status={status} />
    </div>
  )
}

export function CommonResults({
  query,
  tone = '',
  status = '',
  strokes = '',
  part = '',
  showLessons = false,
}: {
  query: string
  tone?: string
  status?: string
  strokes?: string
  part?: string
  showLessons?: boolean
}) {
  const { p, t, s, local, lang } = useApp()
  const [page, turn] = useState(1)
  const range = useRef<HTMLDivElement>(null)
  const q = norm(query)
  const viewed = new Set(p.viewedCharacters)
  const lessons = new Set(
    showLessons
      ? Object.values(han)
          .filter((c) => search(c, query, tone))
          .map((c) => c.id)
      : [],
  )
  // Filter one list to keep lessons and dictionary cards in study order.
  const results = entries.filter((entry) => {
    const { id, terms, sounds } = entry
    const form = shown(entry, s.script === 'traditional')
    if ((part || strokes) && !matchesStructure(id, form, part, strokes)) return false
    if (!lessons.has(id)) {
      const matchesText =
        !q ||
        terms.some((term) => term.includes(q)) ||
        (showLessons &&
          !knownForms.has(q) &&
          /^\p{Script=Han}$/u.test(q) &&
          matchesStructure(id, form, q, ''))
      if (
        !sounds.some(
          (sound) =>
            (!tone || sound.tone === Number(tone)) &&
            (matchesText || (norm(sound.pinyin) + (sound.tone ?? '')).includes(q)),
        )
      )
        return false
    }
    if (!status) return true
    return status === 'learned' ? viewed.has(id) : !viewed.has(id)
  })
  const pages = Math.ceil(results.length / pathPageSize)
  const current = Math.max(1, Math.min(page, pages))
  const start = (current - 1) * pathPageSize
  const size = formatCount(common.length, lang)
  const count = formatCount(results.length, lang)
  const total = size + ' ' + t('hanzi').toLowerCase()
  const resultLabel =
    results.length === 1 ? local('result', 'resultado') : local('results', 'resultados')
  const summary = q || tone || status || strokes || part ? count + ' ' + resultLabel : total
  return (
    <>
      <div className="between wrap catalog-range" ref={range} tabIndex={-1}>
        <small role="status">{summary}</small>
        {pages > 1 && <CardRange total={results.length} page={current} turn={turn} />}
      </div>
      {!results.length && <p>{t('empty')}</p>}
      <div className="catalog">
        {results.slice(start, start + pathPageSize).map((entry) => {
          const { id, forms, pinyin } = entry
          if (lessons.has(id)) return <GuidedCard key={id} c={han[id]} />
          return (
            <article className="panel pad stack common-entry" key={id}>
              <div className="between">
                <small>
                  {formatCount(positionOf(id), lang)} · {t(viewed.has(id) ? 'learned' : 'new')}
                </small>
                {han[id] && (
                  <Link className="link" to={lessonUrl(id)}>
                    {t('lesson')} <ArrowRight size={15} />
                  </Link>
                )}
              </div>
              <CatalogLink
                id={id}
                to={url('hanzi', id)}
                display={shown(entry, s.script === 'traditional')}
              >
                <strong>{pinyin}</strong>
                <p>
                  <Gloss entry={entry} />
                </p>
              </CatalogLink>
              <Forms forms={forms} />
              <ReviewControl id={id} />
            </article>
          )
        })}
      </div>
      {current < pages && (
        <NextPage
          onClick={() => {
            turn(current + 1)
            range.current?.focus({ preventScroll: true })
            range.current?.scrollIntoView()
          }}
        />
      )}
    </>
  )
}
