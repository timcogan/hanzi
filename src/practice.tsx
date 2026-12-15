import { lazy, useEffect, useRef, useState } from 'react'
import { DictionaryBoundary } from './dictionaryBoundary'
import { ArrowRight, ChevronLeft, Check, Undo2, ChevronDown, Sparkles, X } from 'lucide-react'
import { sentences, type Sentence } from './data'
import {
  due,
  getCard,
  readingProgress,
  reviewCharacterIds,
  restoreToReview,
  nextCharacters,
  nextUnpracticed,
  rate,
  ratings,
  skills,
  type Rating,
  type Skill,
} from './engine'
import { PlayButton } from './audio'
import { RecordAttempt } from './audio/Record'
import { useApp, Link } from './context'
import {
  textOf,
  vocab,
  rules,
  lines,
  han,
  art,
  url,
  lessonUrl,
  lessonTasks,
  pathPageSize,
  exercise,
  matches,
  mix,
  type Task,
} from './graph'
import { Example } from './study'
import { ReadingLine } from './audio/CharacterReadings'
import { commonIds } from './data/commonIds'
import { libraryUrl, ReadingGoal, formatCount } from './readingGoal'
import { ReviewContext } from './ReviewContext'
import { ReviewDeck } from './ReviewDeck'
import { CardRange, Tiles } from './home'
import type { Removed } from './ReviewControl'
import './review.css'

const CommonFace = lazy(() => import('./common').then((m) => ({ default: m.CommonFace })))
const StoryForm = lazy(() => import('./StoryForm'))

function Build({ line, score }: { line: Sentence; score: (correct: boolean) => void }) {
  const { glyph, t, local, lang } = useApp()
  const [bank] = useState(() => mix(line.words))
  const [placed, place] = useState<number[]>([])
  return (
    <>
      <p>{line.translation[lang]}</p>
      <div className="sentence-slot row wrap" aria-live="polite">
        {!placed.length && (
          <small>{local('Select words in order', 'Elige las palabras en orden')}</small>
        )}
        {placed.map((i) => (
          <button key={i} lang="zh" className="tag" onClick={() => place(placed.filter((n) => n !== i))}>
            {glyph(bank[i])}
          </button>
        ))}
        {!!placed.length && (
          <button className="icon" aria-label={t('clear')} onClick={() => place([])}>
            <Undo2 size={17} />
          </button>
        )}
      </div>
      <div className="row wrap bank">
        {bank.map((w, i) => (
          <button
            key={i}
            className="tag"
            lang="zh"
            disabled={placed.includes(i)}
            onClick={() => place([...placed, i])}
          >
            {glyph(w)}
          </button>
        ))}
      </div>
      <button
        className="btn"
        disabled={placed.length !== bank.length}
        onClick={() =>
          score(
            matches(
              line,
              placed.map((i) => bank[i]),
            ),
          )
        }
      >
        {t('check')}
      </button>
    </>
  )
}

function Challenge({ task, onRate }: { task: Task; onRate: (r: Rating) => void }) {
  const { t, glyph, lang, local, path } = useApp()
  const { id, skill, entity } = task
  const [result, answer] = useState<'pending' | 'open' | 'correct' | 'wrong'>('pending')
  const [recording, busy] = useState(false)
  const c = han[id],
    w = vocab[id],
    g = rules[id],
    line = lines[id]
  const r = c?.readings[0]
  const dictionary = skill === 'recognition' && !c
  const face = (reveal: boolean) => <CommonFace id={id} reveal={reveal} />
  const score = (good: boolean) => answer(good ? 'correct' : 'wrong')
  function prompt() {
    switch (skill) {
      case 'recognition':
        if (dictionary) return face(false)
        return (
          <>
            <span lang="zh" className="brush">
              {glyph(id)}
            </span>
            <p>{local('What does this character mean?', '¿Qué significa este carácter?')}</p>
          </>
        )
      case 'meaning':
        return (
          <>
            {art(id) && <img src={art(id)} alt="" />}
            <h2>{r.meaning[lang]}</h2>
            <p>{local('Write the character from memory.', 'Escribe el carácter de memoria.')}</p>
          </>
        )
      case 'speaking':
        return (
          <>
            <span lang="zh" className="brush">
              {glyph(id)}
            </span>
            <p>
              {local(
                'Listen and repeat. Rate your own attempt after comparing.',
                'Escucha y repite. Compara y evalúa tu intento.',
              )}
            </p>
            <PlayButton text={id} pinyin={r.pinyin} lang={lang} showLabel disabled={recording} />
            {r.tone !== 5 && <RecordAttempt lang={lang} tone={r.tone} busy={busy} />}
          </>
        )
      case 'structure':
        return (
          <>
            <span lang="zh" className="brush">
              {id}
            </span>
            {c.parts.some((p) => p.role === 'phonetic') && c.parts.some((p) => p.role === 'semantic') ? (
              <>
                <p>
                  {local(
                    'Which part suggests the pronunciation?',
                    '¿Qué parte da una pista sobre la pronunciación?',
                  )}
                </p>
                <div className="row bank">
                  {c.parts.map(({ id, role }, i) => (
                    <button key={i} className="tag" lang="zh" onClick={() => score(role === 'phonetic')}>
                      {id}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <p>
                {local(
                  'Describe the shape or name the parts you recognize.',
                  'Describe la forma o nombra los componentes que reconoces.',
                )}
              </p>
            )}
          </>
        )
      case 'pronunciation':
        return (
          <>
            <span lang="zh" className="brush">
              {glyph(id)}
            </span>
            <p>
              {local(
                'Say the reading aloud, including the tone.',
                'Di la lectura en voz alta con su tono.',
              )}
            </p>
            {c.readings.length > 1 && <small>{r.meaning[lang]}</small>}
          </>
        )
      case 'tone':
        return (
          <>
            <PlayButton text={id} lang={lang} pinyin={r.pinyin} hideText showLabel />
            <div className="row wrap bank">
              {[1, 2, 3, 4, 5].map((tone) => (
                <button className="tag" key={tone} onClick={() => score(tone === r.tone)}>
                  {tone === 5 ? local('Neutral', 'Neutro') : tone}
                </button>
              ))}
            </div>
          </>
        )
      case 'hearWord':
        return (
          <>
            <PlayButton text={id} pinyin={w.pinyin} lang={lang} hideText showLabel />
            <p>
              {local(
                'Write the word and recall its meaning.',
                'Escribe la palabra y recuerda su significado.',
              )}
            </p>
          </>
        )
      case 'wordSound':
        return (
          <>
            <span lang="zh" className="word-prompt">
              {glyph(id)}
            </span>
            <p>
              {local(
                'Say the whole word, including the tones.',
                'Di la palabra completa con sus tonos.',
              )}
            </p>
          </>
        )
      case 'vocabulary':
        return (
          <>
            <span lang="zh" className="word-prompt">
              {glyph(id)}
            </span>
            <p>
              {local('Recall the meaning of this word.', 'Recuerda el significado de esta palabra.')}
            </p>
          </>
        )
      case 'recall':
        return (
          <>
            <h2>{w.meaning[lang]}</h2>
            <p>{local('Say or write the Mandarin word.', 'Di o escribe la palabra en mandarín.')}</p>
          </>
        )
      case 'construction':
        return <Build line={line} score={score} />
      case 'grammar':
        return (
          <>
            <h2>{g.title[lang]}</h2>
            <p>
              {local(
                'Explain this pattern and make an example.',
                'Explica esta estructura y crea un ejemplo.',
              )}
            </p>
          </>
        )
    }
  }
  const solved = result !== 'pending'
  const context = path === 'review' && skill === 'recognition' && !dictionary && (
    <ReviewContext id={id} revealed={solved} />
  )
  return (
    <div className="panel pad stack challenge">
      <div className="eyebrow">{t(skill)}</div>
      {!solved ? (
        <>
          {prompt()}
          {context}
          {skill !== 'construction' && (
            <button
              disabled={recording}
              className={skill === 'tone' ? 'link' : 'btn'}
              onClick={() => answer('open')}
            >
              {t('answer')}
            </button>
          )}
        </>
      ) : (
        <>
          {result !== 'open' && (
            <strong role="status">
              {result === 'correct'
                ? local('Correct!', '¡Correcto!')
                : local('Compare with the example below.', 'Compara tu respuesta con el ejemplo.')}
            </strong>
          )}
          {dictionary && face(true)}
          {entity === 'character' && !dictionary && (
            <>
              <span className="brush" lang="zh">
                {glyph(id)}
              </span>
              {skill === 'structure' && (
                <div className="row parts wrap">
                  {c.parts.map(({ id, role }, i) => (
                    <span className={'tag ' + role} key={i}>
                      <span lang="zh">{id}</span>
                      {t(role)}
                    </span>
                  ))}
                </div>
              )}
              <ReadingLine r={r} />
              <p>{c.mnemonic[lang]}</p>
            </>
          )}
          {context}
          {entity === 'word' && (
            <>
              <span className="word-prompt" lang="zh">
                {glyph(id)}
              </span>
              <h2>
                {w.pinyin} · {w.meaning[lang]}
              </h2>
              <PlayButton lang={lang} text={id} pinyin={w.pinyin} showLabel />
            </>
          )}
          {entity === 'sentence' && (
            <>
              <h2 lang="zh">{glyph(textOf(line))}</h2>
              <p>
                {line.pinyin}
                <br />
                {line.translation[lang]}
              </p>
              <PlayButton lang={lang} text={textOf(line)} showLabel />
              <p className="hint">{rules[line.grammar[0]].explanation[lang]}</p>
            </>
          )}
          {entity === 'grammar' && (
            <>
              <h2>{g.title[lang]}</h2>
              <p>{g.explanation[lang]}</p>
              <Example line={sentences.find((s) => s.grammar.includes(id))!} />
            </>
          )}
          {result === 'wrong' ? (
            <button className="btn" onClick={() => onRate('again')}>
              {local('Review in 10 min', 'Repasar en 10 min')} <ArrowRight size={16} />
            </button>
          ) : (
            <>
              <small>{local('How well did you remember?', '¿Cómo lo recordaste?')}</small>
              <div className="rates">
                {ratings.map((rating) => (
                  <button className="btn secondary" key={rating} onClick={() => onRate(rating)}>
                    {t(rating)}
                  </button>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}

function Session({ items, from }: { items: Task[]; from?: string }) {
  const { p, set, t, lang, local, path, params } = useApp()
  const [queue] = useState(items)
  const [index, advance] = useState(0)
  const current = queue[index]
  const single = queue.length === 1 && path === 'practice' ? queue[0] : undefined
  const library = path === 'practice' && params.has('common')
  const back = library
    ? params.has('path') && single
      ? lessonUrl(single.id)
      : libraryUrl
    : from
      ? lessonUrl(from)
      : single?.entity === 'word'
        ? url('words', single.id)
        : single?.entity === 'grammar'
          ? '/grammar'
          : '/review'
  const [next] = nextCharacters(p)
  useEffect(() => {
    window.scrollTo(0, 0)
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [index])
  return (
    <div className="stack narrow">
      <div className="between">
        <Link to={back} className="link">
          <ChevronLeft size={16} />
          {from ? t('lesson') : t('back')}
        </Link>
        <span>
          {Math.min(index + 1, queue.length)} / {queue.length}
        </span>
      </div>
      <progress max={queue.length} value={index} aria-label={t('progress')} />
      <h1>{path === 'practice' ? t('practice') : t('review')}</h1>
      {current ? (
        <DictionaryBoundary>
          <Challenge
            key={index}
            task={current}
            onRate={(rating) => {
              set((p) => rate(p, current.id, current.skill, rating))
              advance(index + 1)
            }}
          />
        </DictionaryBoundary>
      ) : (
        <div className="panel pad stack">
          <h2>
            <Check size={26} /> {local('Session complete', 'Sesión terminada')}
          </h2>
          <p>{local('Upcoming reviews', 'Próximos repasos')}</p>
          {queue.map(({ id, skill, key }) => (
            <div key={key} className="between wrap">
              <span>
                {skill === 'recognition' && <span lang="zh">{id} · </span>}
                {t(skill)}
              </span>
              <small>
                {skills[skill] === 'character' && p.removedCharacters.includes(id)
                  ? t('outsideReview')
                  : new Date(getCard(p, id, skill)!.due!).toLocaleString(lang, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
              </small>
            </div>
          ))}
          <div className="row wrap">
            {path === 'review' ? (
              <Link to="/review" className="btn">
                {local('Back to review', 'Volver al repaso')}
              </Link>
            ) : (
              next && (
                <Link to={lessonUrl(next)} className="btn">
                  {t('nextCharacter')} <ArrowRight size={18} />
                </Link>
              )
            )}
            {library && (
              <Link to={libraryUrl} className="btn secondary">
                {t('library')} <ArrowRight size={18} />
              </Link>
            )}
            <Link to="/" className="btn secondary">
              {t('learn')}
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

export function Practice() {
  const { params } = useApp()
  const id = params.get('id') || ''
  if (params.has('common')) return <LibrarySession id={id} />
  const skill = params.get('skill') as Skill
  if (skill && Object.hasOwn(skills, skill)) {
    const data = { character: han, word: vocab, sentence: lines, grammar: rules }
    if (Object.hasOwn(data[skills[skill]], id))
      return (
        <Session items={[exercise(id, skill)]} from={skills[skill] === 'character' ? id : undefined} />
      )
  }
  return han[id]?.readings ? <Session items={lessonTasks(han[id])} from={id} /> : <Review />
}

function LibrarySession({ id }: { id: string }) {
  const { p } = useApp()
  // Freeze the batch even when the learner finishes the last new character.
  const [batch] = useState(() => {
    if (id) return commonIds.has(id) ? [exercise(id, 'recognition')] : []
    return nextUnpracticed(p, 5).map((key) => exercise(key, 'recognition'))
  })
  return batch.length ? <Session items={batch} /> : <Review />
}

function ReviewList({ ids }: { ids: string[] }) {
  const { set, lang, local } = useApp()
  const [selectedPage, turn] = useState(1)
  const [removed, remember] = useState<Removed>()
  if (!ids.length && !removed) return null
  const page = Math.max(1, Math.min(selectedPage, Math.ceil(ids.length / pathPageSize)))
  return (
    <details className="review-list">
      <summary>
        {local('Characters in review', 'Caracteres en repaso')} · {formatCount(ids.length, lang)}
        <ChevronDown size={18} />
      </summary>
      <div className="stack">
        {removed && (
          <div className="between wrap review-notice" role="status">
            <span>
              {local('Removed from review', 'Fuera del repaso')} · <b lang="zh">{removed.display}</b>
            </span>
            <button
              type="button"
              className="link"
              onClick={() => {
                set((current) => restoreToReview(current, removed.id))
                remember(undefined)
              }}
            >
              <Undo2 size={16} />
              {local('Undo', 'Deshacer')}
            </button>
          </div>
        )}
        {ids.length > 0 && (
          <>
            <div className="between wrap">
              <Link to="/#path" className="link">
                {local('Add characters', 'Añadir caracteres')} <ArrowRight size={16} />
              </Link>
              {ids.length > pathPageSize && <CardRange total={ids.length} page={page} turn={turn} />}
            </div>
            <DictionaryBoundary>
              <Tiles ids={ids} start={(page - 1) * pathPageSize} onRemove={remember} />
            </DictionaryBoundary>
          </>
        )}
      </div>
    </details>
  )
}

function StoryDialog() {
  const { local, t } = useApp()
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        className="link create-story"
        aria-haspopup="dialog"
        aria-controls="story-dialog"
        onClick={() => {
          setOpen(true)
          dialog.current?.showModal()
        }}
      >
        <Sparkles size={18} aria-hidden="true" />{' '}
        {local('Create a story with AI', 'Crear historia con IA')}
      </button>
      <dialog
        id="story-dialog"
        className="story-dialog"
        aria-labelledby="story-title"
        ref={dialog}
        onClose={() => setOpen(false)}
      >
        <div className="between">
          <h2 id="story-title">{local('A story with your hanzi', 'Una historia con tus hanzi')}</h2>
          <button
            className="icon"
            type="button"
            aria-label={t('close')}
            onClick={() => dialog.current?.close()}
          >
            <X size={21} />
          </button>
        </div>
        {open && (
          <DictionaryBoundary>
            <StoryForm />
          </DictionaryBoundary>
        )}
      </dialog>
    </>
  )
}

export function Review() {
  const { p, t, params, local } = useApp()
  const waiting = due(p)
  const [session] = useState(() => (params.has('due') ? waiting : []))
  if (location.hash.startsWith('#story=')) {
    return (
      <div className="review-page stack">
        <Link className="link" to="/review">
          <ChevronLeft size={17} /> {t('review')}
        </Link>
        <h1>{local('Shared story prompt', 'Mensaje compartido')}</h1>
        <section className="panel pad">
          <DictionaryBoundary>
            <StoryForm hash={location.hash} />
          </DictionaryBoundary>
        </section>
      </div>
    )
  }
  if (session.length) return <Session items={session.map((c) => exercise(c.id, c.skill))} />
  const ids = reviewCharacterIds(p)
  const { learned, goal } = readingProgress(p)
  const number = (value: number) => formatCount(value, p.settings.lang)
  return (
    <div className="stack review-page">
      <div className="between wrap">
        <h1>{t('review')}</h1>
        <StoryDialog />
      </div>
      <details className="review-progress" open={location.hash === '#progress'}>
        <summary>
          {t('progress')}
          <small>
            {number(learned)} / {number(goal)} {local('learned', 'aprendidos')}
          </small>
          <ChevronDown size={18} />
        </summary>
        <div className="stack">
          <ReadingGoal />
          {waiting.length > 0 && (
            <div className="panel pad stack">
              <small>
                {local(
                  'Use self-assessment to schedule reviews. Flipping through your list leaves the schedule unchanged.',
                  'La autoevaluación programa tus repasos. Pasar de una ficha a otra conserva las fechas de repaso.',
                )}
              </small>
              <Link className="link" to="/review?due">
                {local('Start self-assessment', 'Empezar autoevaluación')} <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </div>
      </details>
      {ids.length ? (
        <ReviewDeck ids={ids} />
      ) : (
        <section className="panel pad stack review-empty">
          <h2>{local('Your list is empty', 'Tu lista está vacía')}</h2>
          <p>
            {local(
              'Select + or finish a character with Done to add it here.',
              'Pulsa + o termina una ficha con «Listo» para añadirla aquí.',
            )}
          </p>
          <Link className="btn" to="/#path">
            {local('Add characters', 'Añadir caracteres')} <ArrowRight size={16} />
          </Link>
        </section>
      )}
      <ReviewList ids={ids} />
    </div>
  )
}
