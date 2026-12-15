import { useCallback, useEffect, useRef, useState } from 'react'
import { Mic, Square } from 'lucide-react'
import type { Lang } from '../data/types'
import { setReplay, stopPlayback } from './PlayButton'
import { compare, measure, template, type Contour, type Feedback, type LexicalTone } from './pitch'

function chartPath(samples: Contour) {
  return samples
    .map((value, i) => {
      if (value === null) return ''
      const pen = samples[i - 1] == null ? 'M' : 'L'
      return (
        pen + (8 + (i / (samples.length - 1)) * 484) + ',' + Math.min(176, Math.max(4, 90 - value * 11))
      )
    })
    .join(' ')
}

function Chart({ lang, tone, track }: { lang: Lang; tone: LexicalTone; track: Contour }) {
  const es = lang === 'es'
  const name = es ? 'Altura relativa' : 'Relative pitch'
  const time = es ? 'Tiempo' : 'Time'
  const guide = Array.from({ length: 101 }, (_, i) => template(tone, i / 100))
  // Align medians only. Do not stretch flat attempts to match the target.
  const center = [...guide].sort((a, b) => a - b)[50]
  const measured = track.map((v) => (v === null ? null : v + center))
  return (
    <div className="tone-chart">
      <div className="row wrap">
        <span>{es ? 'Modelo ideal' : 'Tone template'}</span>
        <span>{es ? 'Tu voz' : 'Your voice'}</span>
      </div>
      <small>{name} ↑</small>
      <svg
        viewBox="0 0 500 180"
        preserveAspectRatio="none"
        role="img"
        aria-label={
          es
            ? 'Curva ideal y, tras grabar, tu voz'
            : 'Ideal tone contour with your pitch overlaid after recording'
        }
      >
        {[30, 60, 90, 120, 150].map((y) => (
          <path key={y} d={'M8 ' + y + 'h484'} stroke="var(--muted)" opacity=".2" />
        ))}
        <path d={chartPath(measured)} stroke="var(--accent)" strokeWidth="3" />
        <path d={chartPath(guide)} stroke="var(--green)" strokeWidth="3" strokeDasharray="7 8" />
      </svg>
      <small>{time} →</small>
    </div>
  )
}

const hints: Record<Feedback, [string, string]> = {
  unclear: [
    'No clear pitch detected. Try one sustained syllable in a quiet space.',
    'No se detectó un tono claro. Alarga una sola sílaba en un lugar tranquilo.',
  ],
  similar: [
    'The pitch shape looks close. Listen to both versions and compare.',
    'La curva se parece al modelo. Escucha y compara las dos versiones.',
  ],
  steady: [
    'Your pitch moved. Try keeping it high and steady.',
    'La altura varió. Intenta mantenerla alta y estable.',
  ],
  rise: [
    'Try finishing higher, with a clear upward glide.',
    'Intenta terminar más arriba, con una subida clara.',
  ],
  fall: [
    'Start high and drop your pitch more sharply.',
    'Empieza arriba y baja el tono con más decisión.',
  ],
  dip: [
    'Try dipping lower before coming back up.',
    'Intenta bajar un poco más antes de volver a subir.',
  ],
  flat: [
    'Your pitch stayed nearly flat. Exaggerate the movement as you practice.',
    'Tu tono apenas cambió. Exagera el movimiento al practicar.',
  ],
  uneven: [
    'The contour is uneven. Try one continuous sound.',
    'La curva es irregular. Intenta emitir un solo sonido continuo.',
  ],
}

function Replay({ clip, lang }: { clip: Blob; lang: Lang }) {
  const player = useRef<HTMLAudioElement>(null)
  useEffect(() => {
    const audio = player.current!
    const url = URL.createObjectURL(clip)
    audio.setAttribute('disableremoteplayback', '')
    audio.src = url
    const pauseWhenHidden = () => {
      if (document.hidden) audio.pause()
    }
    document.addEventListener('visibilitychange', pauseWhenHidden)
    return () => {
      document.removeEventListener('visibilitychange', pauseWhenHidden)
      audio.pause()
      setReplay(null)
      audio.removeAttribute('src')
      audio.load()
      URL.revokeObjectURL(url)
    }
  }, [clip])
  return (
    <audio
      ref={player}
      controls
      aria-label={lang === 'es' ? 'Tu grabación' : 'Your recording'}
      onPlay={(e) => setReplay(e.currentTarget)}
      onPause={() => setReplay(null)}
    />
  )
}

type State = 'idle' | 'waiting' | 'recording' | 'processing' | 'unavailable' | 'done'
export function RecordAttempt({
  lang,
  tone,
  busy,
}: {
  lang: Lang
  tone: LexicalTone
  busy: (value: boolean) => void
}) {
  const es = lang === 'es'
  const supported =
    window.isSecureContext &&
    !!navigator.mediaDevices?.getUserMedia &&
    typeof MediaRecorder !== 'undefined' &&
    typeof AudioContext !== 'undefined'
  const [state, setState] = useState<State>('idle')
  const [track, setTrack] = useState<Contour>([])
  const [clip, setClip] = useState<Blob>()
  const finish = useRef<(() => void) | null>(null)
  const cancel = useRef<(() => void) | null>(null)
  const discard = useCallback(() => {
    cancel.current?.()
    setClip(undefined)
    setTrack([])
    setState('idle')
    busy(false)
  }, [busy])
  useEffect(() => {
    const stopWhenHidden = () => {
      if (!document.hidden) return
      if (finish.current) finish.current()
      // A permission prompt may outlive this tab's foreground session.
      else if (cancel.current) discard()
    }
    document.addEventListener('visibilitychange', stopWhenHidden)
    window.addEventListener('pagehide', discard)
    return () => {
      document.removeEventListener('visibilitychange', stopWhenHidden)
      window.removeEventListener('pagehide', discard)
      cancel.current?.()
    }
  }, [discard])

  async function record() {
    if (document.hidden || cancel.current) return
    stopPlayback()
    setState('waiting')
    setClip(undefined)
    setTrack([])
    busy(true)
    let stream: MediaStream | undefined
    let context: AudioContext | undefined
    let timer: number | undefined
    let canceled = false
    function cleanup() {
      canceled = true
      window.clearTimeout(timer)
      stream?.getTracks().forEach((track) => track.stop())
      if (context) void context.close().catch(() => {})
      cancel.current = finish.current = null
    }
    function fail() {
      if (!canceled) {
        cleanup()
        busy(false)
        setState('unavailable')
      }
    }
    cancel.current = cleanup
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (canceled) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      if (document.hidden) return fail()
      const recorder = new MediaRecorder(stream)
      const chunks: Blob[] = []
      let bytes = 0
      recorder.ondataavailable = (e) => {
        if (canceled) return
        bytes += e.data.size
        if (bytes > 2 * 1024 * 1024) return fail()
        chunks.push(e.data)
      }
      recorder.onerror = fail
      const start = performance.now()
      recorder.onstop = async () => {
        if (canceled) return
        stream?.getTracks().forEach((t) => t.stop())
        window.clearTimeout(timer)
        // Browser timers can be delayed by suspension. Discard overruns before replay or decoding.
        if (!bytes || performance.now() - start > 5000) return fail()
        setState('processing')
        const blob = new Blob(chunks, { type: recorder.mimeType })
        setClip(blob)
        try {
          const data = await blob.arrayBuffer()
          if (canceled) return
          context = new AudioContext()
          const buffer = await context.decodeAudioData(data)
          if (!canceled) setTrack(measure(buffer.getChannelData(0), buffer.sampleRate))
        } catch {
          // Keep the user's playback available even if decoding failed.
        }
        if (!canceled) {
          cleanup()
          busy(false)
          setState('done')
        }
      }
      recorder.start()
      setState('recording')
      finish.current = () => {
        try {
          if (recorder.state === 'recording') recorder.stop()
        } catch {
          fail()
        } finally {
          stream?.getTracks().forEach((t) => t.stop())
        }
      }
      timer = window.setTimeout(finish.current, 3000)
    } catch {
      fail()
    }
  }

  return (
    <>
      <Chart lang={lang} tone={tone} track={track} />
      <p className="tone-note">
        {es
          ? 'Práctica experimental de una sílaba. Solo se compara el movimiento del tono. Tu grabación se queda en este dispositivo y se detiene tras unos 3 segundos.'
          : 'Experimental single-syllable practice. Only pitch movement is compared. Your recording stays on this device and stops after about 3 seconds.'}
      </p>
      {supported && (
        <div className="row wrap">
          {state === 'waiting' ? (
            <button className="btn secondary" onClick={discard}>
              {es ? 'Cancelar' : 'Cancel'}
            </button>
          ) : state === 'recording' ? (
            <button className="btn" onClick={() => finish.current?.()}>
              <Square size={16} />
              {es ? 'Detener grabación' : 'Stop recording'}
            </button>
          ) : (
            <button className="btn" onClick={record} disabled={state === 'processing'}>
              <Mic size={18} />
              {es ? 'Grabar mi voz' : 'Record my voice'}
            </button>
          )}
        </div>
      )}
      <div role="status">
        {(!supported || state === 'unavailable') && (
          <p>
            {es
              ? 'Micrófono no disponible. Puedes seguir practicando de oído.'
              : 'Microphone unavailable. You can still listen and practice by ear.'}
          </p>
        )}
        {state === 'waiting' && (
          <p>{es ? 'Esperando permiso para usar el micrófono…' : 'Waiting for microphone access…'}</p>
        )}
        {state === 'recording' && <p>{es ? 'Grabando. Habla ahora.' : 'Recording. Speak now.'}</p>}
        {state === 'processing' && <p>{es ? 'Analizando…' : 'Analyzing…'}</p>}
        {state === 'done' && <p className="tone-message">{hints[compare(track, tone)][es ? 1 : 0]}</p>}
      </div>
      {clip && (
        <>
          <Replay clip={clip} lang={lang} />
          <button className="link" onClick={discard}>
            {es ? 'Descartar grabación' : 'Discard recording'}
          </button>
        </>
      )}
    </>
  )
}
