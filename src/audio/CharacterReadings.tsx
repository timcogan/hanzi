import { useId, useState } from 'react'
import { ArrowRight, AudioLines, ChevronDown } from 'lucide-react'
import type { Localized, Tone } from '../data/types'
import { Link, useApp } from '../context'
import { PlayButton, useCapture } from './PlayButton'
import { RecordAttempt } from './Record'
import { reviewExamples } from '../data/reviewExamples'
import { hasAudio, hasRecording } from './library'
import { tips } from './ToneStudio'

type Pronunciation = {
  character: string
  pinyin: string
  tone: Tone | null
  meaning?: Localized
}

function Contour({ tone }: { tone: Tone }) {
  const { local } = useApp()
  if (tone === 5)
    return (
      <span className="contour">
        {local('Neutral tone · Light and short', 'Tono neutro · Ligero y corto')}
      </span>
    )
  const description = [
    '',
    local('High and level', 'Alto y plano'),
    local('Rising', 'Ascendente'),
    local('Dipping in isolation', 'Baja y sube en aislamiento'),
    local('Falling', 'Descendente'),
  ][tone]
  return (
    <span className="contour">
      <svg viewBox="0 0 48 30" width={48} height={30} aria-hidden="true">
        <path
          d={['', 'M4 5H44', 'M4 22Q26 21 44 4', 'M4 15 Q23 40 44 6', 'M4 4L44 26'][tone]}
          stroke="currentColor"
          strokeWidth={3.5}
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      {local('Tone ', 'Tono ') + tone} · {description}
    </span>
  )
}

export function ReadingLine({ r }: { r: Pronunciation }) {
  const { lang, local } = useApp()
  // Dictionary characters may share a recorded syllable with a course reading.
  // Never ask a speech engine to guess which reading of a character was selected.
  const sample = hasRecording(r.character, r.pinyin) ? r.character : r.pinyin
  const native = hasRecording(sample, r.pinyin)
  // Only the original examples have one space-separated syllable per character.
  const example = reviewExamples[r.character]
  const context =
    example &&
    example.pinyin.split(' ')[Array.from(example.simplified).indexOf(r.character)] === r.pinyin
      ? example
      : undefined
  return (
    <div className="reading">
      <div className="row">
        <b>{r.pinyin}</b>
        {native ? (
          <PlayButton lang={lang} text={sample} pinyin={r.pinyin} />
        ) : (
          context &&
          hasAudio(context.simplified, context.pinyin) && (
            <>
              <PlayButton lang={lang} text={context.simplified} pinyin={context.pinyin} />
              <small>{local('In context', 'En contexto')}</small>
            </>
          )
        )}
      </div>
      {r.meaning && <p>{r.meaning[lang]}</p>}
      {r.tone && <Contour tone={r.tone} />}
    </div>
  )
}

function PracticeReading({ r }: { r: Pronunciation }) {
  const { lang, local } = useApp()
  const [, setBusy] = useCapture()
  const { character, pinyin, tone } = r
  if (!tone) return null
  if (tone === 5)
    return (
      <>
        <p>
          {local(
            'Keep the syllable short and light. Its pitch depends on the preceding tone.',
            'Pronuncia la sílaba de forma breve y ligera. Su altura depende del tono anterior.',
          )}
        </p>
        {character === '吗' && (
          <div className="between wrap">
            <span>{local('Listen to the last syllable', 'Escucha la última sílaba')} · nǐ hǎo ma</span>
            <PlayButton lang={lang} text="你好吗？" showLabel />
          </div>
        )}
      </>
    )
  const recorded = hasRecording(pinyin, pinyin)
  return (
    <>
      <p>{tips[lang][tone - 1]}</p>
      {!recorded && (
        <small>
          {local(
            'This syllable has no isolated recording. Use the tone template to guide your voice.',
            'No hay grabación aislada de esta sílaba. Usa la curva del tono para guiar tu voz.',
          )}
        </small>
      )}
      <RecordAttempt lang={lang} tone={tone} busy={setBusy} />
      {recorded && (
        <Link className="link" to={'/tones?syllable=' + encodeURIComponent(pinyin)}>
          {local('Compare all four tones', 'Comparar los cuatro tonos')} <ArrowRight size={16} />
        </Link>
      )}
    </>
  )
}

export function CharacterReadings({ readings }: { readings: Pronunciation[] }) {
  const { t } = useApp()
  const [open, setOpen] = useState('')
  const [, setBusy] = useCapture()
  const prefix = useId()
  return (
    <>
      {readings.map((r, index) => {
        const id = prefix + '-' + index
        const expanded = open === r.pinyin
        return (
          <div key={r.pinyin} className="character-reading">
            <ReadingLine r={r} />
            {r.tone && (
              <>
                <button
                  className="tone-toggle"
                  aria-expanded={expanded}
                  aria-controls={id}
                  aria-label={t('tones') + ' · ' + r.pinyin}
                  onClick={() => {
                    setBusy(false)
                    setOpen(expanded ? '' : r.pinyin)
                  }}
                >
                  <AudioLines size={19} />
                  {t('tones')}
                  <ChevronDown size={17} />
                </button>
                <div id={id} hidden={!expanded}>
                  {expanded && (
                    <div className="inline-tones stack">
                      <PracticeReading r={r} />
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )
      })}
    </>
  )
}
