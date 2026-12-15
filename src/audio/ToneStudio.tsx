import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import type { Lang } from '../data/types'
import { bases, marked, syllables, tones } from './library'
import type { LexicalTone } from './pitch'
import { PlayButton } from './PlayButton'
import { RecordAttempt } from './Record'

const names = {
  en: ['Level', 'Rising', 'Dipping', 'Falling'],
  es: ['Llano', 'Sube', 'Baja y sube', 'Baja'],
}
export const tips = {
  en: [
    'Keep the sound steady, near the top of your comfortable range.',
    'Start near the middle of your range and glide up.',
    'Drop low, then rise again. Practice the full shape in isolation.',
    'Start high and drop sharply, keeping the sound short.',
  ],
  es: [
    'Mantén el sonido estable y alto, sin forzar la voz.',
    'Empieza a media altura y sube con suavidad.',
    'Baja y vuelve a subir. Practica la curva completa de forma aislada.',
    'Empieza arriba y baja de golpe con un sonido breve.',
  ],
}

function Quiz({ lang, disabled }: { lang: Lang; disabled: boolean }) {
  const es = lang === 'es'
  const [target, setTarget] = useState(() => Math.floor(Math.random() * syllables.length))
  const [answer, setAnswer] = useState<LexicalTone>()
  const { tone, pinyin } = syllables[target]
  return (
    <section className="panel stack">
      <h2>{es ? 'Entrena el oído' : 'Train your ear'}</h2>
      <p>{es ? 'Escucha e identifica el tono.' : 'Listen and identify the tone.'}</p>
      <div>
        <PlayButton lang={lang} text={pinyin} pinyin={pinyin} hideText showLabel disabled={disabled} />
      </div>
      <div className="tone-choices">
        {tones.map((n) => (
          <button
            key={n}
            disabled={!!answer || disabled}
            aria-label={(es ? 'Tono ' : 'Tone ') + n}
            data-result={!answer ? undefined : n === tone ? 'hit' : answer === n ? 'miss' : undefined}
            onClick={() => setAnswer(n)}
          >
            {n}
          </button>
        ))}
      </div>
      {answer && (
        <>
          <p role="status">
            {answer === tone
              ? es
                ? '¡Correcto! '
                : 'Correct! '
              : es
                ? 'Escucha de nuevo. '
                : 'Listen again. '}
            <b>{pinyin}</b> · {es ? 'Tono' : 'Tone'} {tone} · {names[lang][tone - 1]}.{' '}
            {tips[lang][tone - 1]}
          </p>
          <button
            className="link"
            onClick={() => {
              setTarget(
                (target + 1 + Math.floor(Math.random() * (syllables.length - 1))) % syllables.length,
              )
              setAnswer(undefined)
            }}
          >
            {es ? 'Otra sílaba' : 'Next sound'} <ArrowRight size={16} />
          </button>
        </>
      )}
    </section>
  )
}

function Notes({ lang }: { lang: Lang }) {
  const es = lang === 'es'
  return (
    <section className="panel stack">
      <h2>{es ? 'Guía de pinyin' : 'Pinyin guide'}</h2>
      <div>
        <details>
          <summary>{es ? 'Iniciales y finales' : 'Initials and finals'}</summary>
          <p>
            {es
              ? 'En shān, sh es la inicial, an es la final y el signo sobre la a indica el primer tono. Prueba ma y mu para comparar las vocales a y u.'
              : 'In shān, sh is the initial, an is the final, and the mark over a indicates tone 1. Try ma and mu to compare the vowels a and u.'}
          </p>
        </details>
        <details>
          <summary>{es ? 'Aire y posición de la lengua' : 'Airflow and tongue position'}</summary>
          <p>
            {es
              ? 'Compara bā con pā. La p produce un soplo de aire más fuerte. Prueba sī y shī. Para la sh retrofleja, lleva la punta de la lengua ligeramente hacia atrás.'
              : 'Compare bā with pā. The p has a stronger puff of air. Try sī and shī. For retroflex sh, draw the tip of your tongue slightly back.'}
          </p>
        </details>
        <details>
          <summary>{es ? 'Tono neutro y cambios de tono' : 'Neutral tone and tone changes'}</summary>
          <p>
            {es
              ? 'El tono neutro de ma en nǐ hǎo ma es breve y su altura depende del contexto. Al juntar dos terceros tonos, el primero suele subir. Por eso nǐ hǎo suena como ní hǎo. En el habla cotidiana, el tercer tono a menudo se queda bajo.'
              : 'The neutral ma in nǐ hǎo ma is short and its pitch depends on context. With two third tones together, the first usually rises. That makes nǐ hǎo sound like ní hǎo. In connected speech a third tone often stays low.'}
          </p>
        </details>
      </div>
    </section>
  )
}

export function ToneStudio({ lang, initialPinyin = 'mā' }: { lang: Lang; initialPinyin?: string }) {
  const es = lang === 'es'
  const initial = syllables.find((s) => s.pinyin === initialPinyin)
  const [tone, setTone] = useState<LexicalTone>(initial?.tone ?? 1)
  const [base, setBase] = useState(initial?.base ?? 'ma')
  const [busy, setBusy] = useState(false)
  const current = marked(base, tone)
  return (
    <div className="tone-studio">
      <section className="panel stack">
        {initialPinyin === 'ma' && (
          <div className="tone-message stack">
            <h3>{es ? 'Tono neutro' : 'Neutral tone'} · ma</h3>
            <p>
              {es
                ? 'Escucha el final breve de nǐ hǎo ma. El tono neutro depende del contexto. Compara los cuatro tonos léxicos abajo.'
                : 'Listen for the short ending in nǐ hǎo ma. Neutral tone depends on context. Compare the four lexical tones below.'}
            </p>
            <div>
              <PlayButton lang={lang} text="你好吗？" showLabel disabled={busy} />
            </div>
          </div>
        )}
        <div className="between wrap">
          <h2>{es ? 'Practica una sílaba' : 'Practice a syllable'}</h2>
          <label className="row">
            {es ? 'Sílaba' : 'Syllable'}
            <select disabled={busy} value={base} onChange={(e) => setBase(e.target.value)}>
              {bases.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="tone-choices">
          {tones.map((n) => (
            <button key={n} disabled={busy} aria-pressed={tone === n} onClick={() => setTone(n)}>
              <span>{marked(base, n)}</span>
              <small>
                {n} · {names[lang][n - 1]}
              </small>
            </button>
          ))}
        </div>
        <div className="between wrap">
          <h3>
            {current} · {es ? 'Tono' : 'Tone'} {tone}
          </h3>
          <PlayButton text={current} pinyin={current} lang={lang} showLabel disabled={busy} />
        </div>
        <p>{tips[lang][tone - 1]}</p>
        <RecordAttempt key={current} lang={lang} tone={tone} busy={setBusy} />
      </section>
      <div className="stack">
        <Quiz lang={lang} disabled={busy} />
        <Notes lang={lang} />
        <p className="tone-note">
          {es
            ? 'Son ejercicios de sonido. No todas estas combinaciones corresponden a palabras comunes.'
            : 'These are sound drills. Some of these combinations are rare in everyday words.'}
        </p>
      </div>
    </div>
  )
}
