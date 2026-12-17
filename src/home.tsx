import { lazy, useLayoutEffect } from 'react'
import { ArrowRight, ChevronRight, ChevronLeft, BookOpen, Check } from 'lucide-react'
import { studyOrder, positionOf } from './data/commonIds'
import { nextCharacters } from './engine'
import { Link, useApp } from './context'
import { hasRecording, PlayButton } from './audio'
import { GoalLink, formatCount } from './readingGoal'
import { art, han, lessonUrl, pathPageSize, pathPage } from './graph'
import { DictionaryBoundary } from './dictionaryBoundary'
import { ReviewControl, type Removed } from './ReviewControl'

const CommonCard = lazy(() => import('./common').then((m) => ({ default: m.CommonCard })))

export type CardProps = { id: string; featured?: boolean; onRemove?: (item: Removed) => void }

function PathItem(props: CardProps) {
  const { id } = props
  const { glyph, lang } = useApp()
  const reading = han[id]?.readings[0]
  if (!reading) return <CommonCard {...props} />
  return (
    <CharacterCard
      {...props}
      display={glyph(id)}
      pinyin={reading.pinyin}
      meaning={reading.meaning[lang]}
    />
  )
}

export function CharacterCard({
  id,
  featured,
  onRemove,
  display,
  pinyin,
  meaning,
  english,
}: CardProps & {
  display: string
  pinyin: string
  meaning: string
  english?: boolean
}) {
  const { s, p, lang, t } = useApp()
  const learned = p.viewedCharacters.includes(id)
  const rank = formatCount(positionOf(id), lang)
  const picture = art(id)
  const gloss = (english ? 'EN · ' : '') + (meaning.split(/[,;]/)[0].trim() || meaning)
  if (featured) {
    const sample = hasRecording(id, pinyin) ? id : pinyin
    const treeScene = id === '木'
    return (
      <section className={treeScene ? 'hero hero-tree' : 'hero'}>
        {!treeScene && picture && <img className="hero-art" src={picture} alt="" />}
        <div className="eyebrow">
          <BookOpen size={18} />
          {t('character')} {rank} / {formatCount(studyOrder.length, lang)}
        </div>
        <div className="feature">
          <span lang="zh" className="brush">
            {display}
          </span>
          <div>
            <div className="row">
              {s.pinyin && <strong>{pinyin}</strong>}
              {hasRecording(sample, pinyin) && <PlayButton lang={lang} text={sample} pinyin={pinyin} />}
            </div>
            <div className="definition" lang={english ? 'en' : lang}>
              {han[id] ? meaning : gloss}
            </div>
          </div>
        </div>
        <Link className="btn" to={lessonUrl(id)}>
          {t(learned ? 'resumeLesson' : han[id] ? 'start' : 'openCharacter')} <ArrowRight size={19} />
        </Link>
      </section>
    )
  }
  return (
    <div className="tile-wrap">
      <Link className="panel tile" to={lessonUrl(id)}>
        <span className="tile-position">
          {rank}
          {learned && (
            <span className="state" role="img" aria-label={t('learned')} title={t('learned')}>
              <Check size={14} />
            </span>
          )}
        </span>
        {picture ? (
          <img alt="" src={picture} />
        ) : (
          <span className="brush big" lang="zh">
            {display}
          </span>
        )}
        <span className="tile-legend">
          {picture && (
            <span className="brush" lang="zh">
              {display}
            </span>
          )}
          <span>
            {s.pinyin && <strong>{pinyin}</strong>}
            <span lang={english ? 'en' : lang}>{gloss}</span>
          </span>
        </span>
      </Link>
      <ReviewControl id={id} tileGlyph={display} onRemove={onRemove} />
    </div>
  )
}

export function Tiles({
  ids,
  start,
  onRemove,
}: {
  ids: string[]
  start: number
  onRemove?: CardProps['onRemove']
}) {
  // The page may be too short to scroll until the lazy dictionary has loaded.
  useLayoutEffect(() => {
    if (location.hash === '#path') document.getElementById('path')?.scrollIntoView()
  }, [start])
  return (
    <div className="tiles">
      {ids.slice(start, start + pathPageSize).map((id) => (
        <PathItem key={id} id={id} onRemove={onRemove} />
      ))}
    </div>
  )
}

export function CardRange({
  total,
  page,
  turn,
}: {
  total: number
  page: number
  turn: (page: number) => void
}) {
  const { local, lang } = useApp()
  const pages = Math.ceil(total / pathPageSize)
  const format = (n: number) => formatCount(n, lang)
  return (
    <div className="row path-range">
      <button
        className="icon"
        disabled={page === 1}
        aria-label={local('Previous characters', 'Caracteres anteriores')}
        onClick={() => turn(page - 1)}
      >
        <ChevronLeft size={19} />
      </button>
      <select
        aria-label={local('Character range', 'Intervalo de caracteres')}
        value={page}
        onChange={(e) => turn(Number(e.target.value))}
      >
        {Array.from({ length: pages }, (_, i) => {
          const first = i * pathPageSize + 1
          const last = Math.min((i + 1) * pathPageSize, total)
          return (
            <option key={i} value={i + 1}>
              {first === last ? format(first) : format(first) + '–' + format(last)}
            </option>
          )
        })}
      </select>
      <button
        className="icon"
        disabled={page === pages}
        aria-label={local('Next characters', 'Siguientes caracteres')}
        onClick={() => turn(page + 1)}
      >
        <ChevronRight size={19} />
      </button>
    </div>
  )
}

export function NextPage({ onClick }: { onClick: () => void }) {
  const { local } = useApp()
  return (
    <button className="link more-characters" onClick={onClick}>
      {local('Next page', 'Página siguiente')} <ArrowRight size={16} />
    </button>
  )
}

export function Home() {
  const { p, t, local, params, go } = useApp()
  const [next] = nextCharacters(p)
  const pages = Math.ceil(studyOrder.length / pathPageSize)
  const requested = Number(params.get('page'))
  const page =
    Number.isInteger(requested) && requested >= 1 && requested <= pages
      ? requested
      : next
        ? pathPage(next)
        : 1
  const start = (page - 1) * pathPageSize
  const turn = (n: number) => go('/?page=' + n + '#path')
  return (
    <>
      <h1 className="intro">{t('learn')}</h1>
      <div className="overview">
        {next ? (
          <DictionaryBoundary>
            <PathItem id={next} featured />
          </DictionaryBoundary>
        ) : (
          <section className="hero">
            <div className="eyebrow">{t('path')}</div>
            <h2>{local('Learning path complete', 'Has terminado el recorrido')}</h2>
            <Link className="btn" to="/review">
              {t('review')} <ArrowRight size={19} />
            </Link>
          </section>
        )}
        <GoalLink />
      </div>
      <section id="path" aria-labelledby="path-title" tabIndex={-1} className="block">
        <div className="between wrap section-head">
          <div>
            <h2 id="path-title">{t('path')}</h2>
            <small>
              {local(
                'Use + and − to choose which characters to review.',
                'Usa + y − para elegir qué caracteres repasar.',
              )}
            </small>
          </div>
          <CardRange total={studyOrder.length} page={page} turn={turn} />
        </div>
        <DictionaryBoundary>
          <Tiles ids={studyOrder} start={start} />
        </DictionaryBoundary>
        {page < pages && <NextPage onClick={() => turn(page + 1)} />}
      </section>
    </>
  )
}
