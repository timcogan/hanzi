import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Square, Volume2 } from 'lucide-react'
import { audioSource, clipFor } from './library'
import type { Lang } from '../data/types'
import './audio.css'

// While recording a reading, keep all the examples on that page silent.
const Capture = createContext<[boolean, (busy: boolean) => void] | null>(null)

export function RecordingScope({ children }: { children: ReactNode }) {
  const state = useState(false)
  return <Capture.Provider value={state}>{children}</Capture.Provider>
}

export function useCapture() {
  const capture = useContext(Capture)
  if (!capture) throw new Error('Character readings require a recording scope')
  return capture
}

let stop: (() => void) | null = null
let localReplay: HTMLAudioElement | null = null
export function stopPlayback() {
  stop?.()
  localReplay?.pause()
  localReplay = null
}
export function setReplay(element: HTMLAudioElement | null) {
  if (element) stop?.()
  localReplay = element
}

interface Props {
  lang: Lang
  text: string
  pinyin?: string
  showLabel?: boolean
  hideText?: boolean
  className?: string
  disabled?: boolean
}

export function PlayButton({ lang, text, pinyin, hideText, className, showLabel, disabled }: Props) {
  const capture = useContext(Capture)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState(false)
  const cancel = useRef<(() => void) | null>(null)
  const source = audioSource(lang, text, pinyin)
  const clip = clipFor(text, pinyin)
  const es = lang === 'es'
  const action = playing ? (es ? 'Detener' : 'Stop') : es ? 'Escuchar' : 'Play'
  const label = [action, hideText ? '' : text, source, !showLabel && !clip?.native && 'TTS']
    .filter(Boolean)
    .join(' · ')
  const message = clip
    ? es
      ? 'No se pudo reproducir el audio. Vuelve a intentarlo.'
      : 'Audio could not play. Please try again.'
    : es
      ? 'No hay voz local en mandarín. Puedes seguir sin audio.'
      : 'Local Mandarin voice unavailable. You can continue without audio.'

  useEffect(() => {
    setError(false)
    return () => {
      cancel.current?.()
    }
  }, [text, pinyin])

  useEffect(() => {
    if (!error) return
    const t = window.setTimeout(() => setError(false), 4500)
    return () => window.clearTimeout(t)
  }, [error])

  function toggle() {
    stopPlayback()
    if (playing) return
    setError(false)
    setPlaying(true)
    let player: HTMLAudioElement | undefined
    let speech: SpeechSynthesisUtterance | undefined
    function finish(failed = false) {
      if (!cancel.current || cancel.current !== halt) return
      cancel.current = null
      stop = null
      setPlaying(false)
      setError(failed)
    }
    function halt() {
      finish()
      player?.pause()
      if (speech) window.speechSynthesis.cancel()
    }
    stop = cancel.current = halt
    try {
      if (clip) {
        player = new Audio('/audio/' + encodeURIComponent(clip.file))
        player.onended = () => finish()
        player.onerror = () => finish(true)
        void player.play().catch(() => finish(true))
        return
      }
      const voice = window.speechSynthesis
        ?.getVoices()
        .find(
          (v) =>
            v.localService &&
            /^(cmn(-.+)?|zh-(Hans-|Hant-)?(CN|TW|SG)|zh-Hans)$/i.test(v.lang.replaceAll('_', '-')),
        )
      if (!voice) return finish(true)
      speech = new SpeechSynthesisUtterance(text)
      speech.voice = voice
      speech.lang = voice.lang
      speech.onend = () => finish()
      speech.onerror = () => finish(true)
      window.speechSynthesis.speak(speech)
    } catch {
      finish(true)
    }
  }

  return (
    <>
      <button
        type="button"
        className={['audio-play', showLabel && 'audio-labeled', className].filter(Boolean).join(' ')}
        onClick={(e) => {
          e.stopPropagation()
          toggle()
        }}
        disabled={disabled || capture?.[0]}
        aria-label={label}
        title={label}
      >
        {playing ? <Square size={15} fill="currentColor" /> : <Volume2 size={19} />}
        {showLabel ? <span>{source}</span> : !clip?.native && <small aria-hidden="true">TTS</small>}
      </button>
      {error && (
        <span className="audio-error" role="alert">
          {message}
        </span>
      )}
    </>
  )
}
