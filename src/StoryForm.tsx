import { useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  Image,
  ScanSearch,
  Check,
  Copy,
  Download,
  ExternalLink,
  Link2,
  MessagesSquare,
  Newspaper,
  Share2,
} from 'lucide-react'
import { useApp } from './context'
import { downloadText } from './download'
import { formatCount } from './readingGoal'
import {
  assistantLinks,
  defaultTopic,
  storyRange,
  storyTopics,
  parseStory,
  storyHash,
  storyPrompt,
  type Story,
} from './story'

const topicIcons = { fiction: BookOpen, daily: MessagesSquare, news: Newspaper }

export default function StoryForm({ hash }: { hash?: string }) {
  const { p, s, local } = useApp()
  // Never fall back to the recipient's characters for an invalid shared link.
  const source =
    hash === undefined
      ? {
          ids: p.viewedCharacters,
          script: s.script,
          lang: s.lang,
          length: storyRange.min,
          topic: defaultTopic,
        }
      : parseStory(hash)
  if (!source)
    return (
      <p role="alert">
        {local(
          'This story link is invalid or incomplete.',
          'Este enlace está incompleto o no es válido.',
        )}
      </p>
    )
  if (!source.ids.length)
    return (
      <p>
        {local(
          'Open your first character lesson to prepare a story prompt.',
          'Abre la lección de un carácter para preparar el mensaje de tu primera historia.',
        )}
      </p>
    )
  return <Composer source={source} shared={hash !== undefined} />
}

function Composer({ source, shared }: { source: Story; shared: boolean }) {
  const { local, lang } = useApp()
  const [length, setLength] = useState(source.length)
  const [topic, setTopic] = useState(source.topic)
  const story = { ...source, length, topic }
  const value = formatCount(length, lang) + local(' characters', ' caracteres')
  const n = formatCount(source.ids.length, lang)
  return (
    <div className="stack story-form">
      <p className="muted">
        {shared
          ? local(
              `Shared characters · ${n}. Your progress stays unchanged.`,
              `Caracteres compartidos · ${n}. Tu progreso se mantiene intacto.`,
            )
          : local(
              `Characters learned · ${n}. Includes characters outside your review list.`,
              `Caracteres aprendidos · ${n}. También cuenta los que no están en repaso.`,
            )}
      </p>
      <fieldset className="story-topics">
        <legend>{local('Topic', 'Tema')}</legend>
        <div>
          {storyTopics.map((option) => {
            const Icon = topicIcons[option.id]
            return (
              <label key={option.id}>
                <input
                  type="radio"
                  name="story-topic"
                  value={option.id}
                  checked={topic === option.id}
                  onChange={() => setTopic(option.id)}
                />
                <Icon size={20} aria-hidden="true" />
                <span>{option[lang]}</span>
                {topic === option.id && <Check className="topic-check" size={14} aria-hidden="true" />}
              </label>
            )
          })}
        </div>
      </fieldset>
      <div className="story-length">
        <div className="between">
          <label htmlFor="story-size">{local('Story length', 'Extensión de la historia')}</label>
          <span>{value}</span>
        </div>
        <input
          id="story-size"
          type="range"
          {...storyRange}
          value={length}
          aria-valuetext={value}
          onChange={(e) => setLength(e.currentTarget.valueAsNumber)}
        />
        <small className="between muted" aria-hidden="true">
          <span>{storyRange.min}</span>
          <span>{formatCount(storyRange.max, lang)}</span>
        </small>
      </div>
      <Message
        key={topic + length}
        prompt={storyPrompt(story)}
        lang={story.lang}
        link={location.origin + '/review' + storyHash(story)}
      />
    </div>
  )
}

function Message({ prompt, lang, link }: { prompt: string; lang: Story['lang']; link?: string }) {
  const { local } = useApp()
  const links = assistantLinks(prompt)
  const direct = links.some((link) => link.prefill)
  const manual = useRef<HTMLTextAreaElement>(null)
  const [copied, setCopied] = useState<'prompt' | 'link' | null>(null)
  const [fallback, setFallback] = useState('')
  useEffect(() => {
    if (fallback) {
      manual.current?.focus()
      manual.current?.select()
    }
  }, [fallback])
  const copyPrompt = local('Copy prompt', 'Copiar mensaje')
  const copyLink = local('Copy link', 'Copiar enlace')

  async function copy(which: 'prompt' | 'link') {
    const text = which === 'prompt' ? prompt : link
    if (!text) return false
    setCopied(null)
    setFallback('')
    try {
      await navigator.clipboard.writeText(text)
      setCopied(which)
      return true
    } catch {
      setFallback(text)
      return false
    }
  }

  async function openAssistant(url: string, prefill: boolean) {
    // On clipboard denial, let the learner copy manually before opening the chat.
    if (!prefill && fallback !== prompt && !(await copy('prompt'))) return
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  async function sharePrompt() {
    try {
      await navigator.share({ text: prompt })
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      setCopied(null)
      setFallback(prompt)
    }
  }

  function statusMessage() {
    if (link && fallback === link)
      return local(
        'Copy the selected link manually to open it in a browser.',
        'Copia el enlace seleccionado para abrirlo en un navegador.',
      )
    if (fallback)
      return local(
        'Copy the selected text manually, then open a chat below.',
        'Copia el texto seleccionado y luego abre el chat de abajo.',
      )
    if (copied === 'prompt')
      return local(
        'Prompt copied. Paste it into your preferred assistant.',
        'Mensaje copiado. Pégalo en el asistente que prefieras.',
      )
    if (copied === 'link')
      return local(
        'Link copied. Open it in a browser to see the prompt. Use Copy prompt for an AI chat.',
        'Enlace copiado. Ábrelo en un navegador para ver el mensaje. Para un chat de IA, usa «Copiar mensaje».',
      )
    if (!link)
      return local(
        'Check the response against a dictionary. AI can make mistakes.',
        'Comprueba la respuesta con un diccionario. La IA puede equivocarse.',
      )
    return local(
      'Paste the prompt into a chat. Anyone with the link can open the list in Hanzi.',
      'Pega el mensaje en el chat. Quien tenga el enlace podrá ver la lista en Hanzi.',
    )
  }

  return (
    <>
      <label className="story-preview">
        {local('Prompt for any AI assistant', 'Mensaje para cualquier IA')}
        <textarea
          lang={lang}
          readOnly
          rows={5}
          value={prompt}
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
        />
      </label>
      <div className="story-actions">
        <button type="button" className="btn" onClick={() => copy('prompt')}>
          {copied === 'prompt' ? <Check size={17} /> : <Copy size={17} />} {copyPrompt}
        </button>
        {link && (
          <button type="button" className="btn secondary" onClick={() => copy('link')}>
            {copied === 'link' ? <Check size={17} /> : <Link2 size={17} />} {copyLink}
          </button>
        )}
      </div>
      <small role="status">{statusMessage()}</small>
      {fallback && (
        <textarea
          aria-label={local('Copy manually', 'Copiar manualmente')}
          rows={3}
          ref={manual}
          value={fallback}
          readOnly
          spellCheck={false}
          onFocus={(e) => e.currentTarget.select()}
        />
      )}
      {typeof navigator.share === 'function' && (
        <button type="button" className="link" onClick={sharePrompt}>
          <Share2 size={17} /> {local('Share prompt with another app', 'Compartir mensaje con otra app')}
        </button>
      )}
      <div className="story-providers">
        <small id="story-sharing">
          {direct
            ? local(
                'ChatGPT and Claude receive the prompt in the URL. It may be sent immediately and saved in history. For Gemini, we copy it for you to paste.',
                'ChatGPT y Claude reciben el mensaje en la URL. Puede enviarse al abrir el chat y quedar en el historial. Para Gemini, lo copiamos para que lo pegues.',
              )
            : local(
                'Choose an assistant to copy the full prompt and open the chat. Paste it there or attach the text file.',
                'Elige un asistente para copiar el mensaje completo y abrir el chat. Pégalo allí o adjunta el archivo de texto.',
              )}
        </small>
        <div className="story-chats">
          {links.map(({ name, url, prefill }) => (
            <button
              key={name}
              className="link"
              type="button"
              aria-describedby="story-sharing"
              aria-label={
                prefill || fallback === prompt
                  ? local('Open ', 'Abrir ') + name
                  : local('Copy prompt and open ', 'Copiar mensaje y abrir ') + name
              }
              onClick={() => openAssistant(url, prefill)}
            >
              {name} <ExternalLink aria-hidden="true" size={15} />
            </button>
          ))}
        </div>
        {!direct && (
          <button type="button" className="link" onClick={() => downloadText('hanzi.txt', prompt)}>
            <Download size={17} /> {local('Download prompt (.txt)', 'Descargar mensaje (.txt)')}
          </button>
        )}
      </div>
    </>
  )
}

const lessonTopics = [
  {
    icon: Image,
    en: 'Illustration',
    es: 'Ilustración',
    request: {
      en: 'Create an original visual mnemonic linking this character’s shape to a common meaning. Describe a simple scene I can draw if you cannot generate an image. Label the mnemonic as invented and keep it separate from historical etymology.',
      es: 'Crea una ilustración original que me ayude a recordar la forma del carácter y un significado común. Si no puedes generar una imagen, describe una escena sencilla para dibujar. Aclara que la asociación es inventada y sepárala de la etimología histórica.',
    },
  },
  {
    icon: BookOpen,
    en: 'Grammar',
    es: 'Gramática',
    request: {
      en: 'Give three natural sentences using this character, from easy to more complex. Highlight the word containing it. Explain one grammar pattern per sentence and finish with a gap-fill exercise. Put the answer at the end.',
      es: 'Dame tres oraciones naturales con este carácter, de menor a mayor dificultad. Destaca la palabra que lo contiene. Explica una estructura gramatical por oración y termina con un ejercicio de completar huecos. Pon la solución al final.',
    },
  },
  {
    icon: ScanSearch,
    en: 'Similar forms',
    es: 'Parecidos',
    request: {
      en: 'Compare it with two visually similar characters. Point out exactly where their shapes differ. Include a common word for each and a quick way to tell them apart.',
      es: 'Compáralo con dos caracteres visualmente parecidos. Señala en qué parte del dibujo se diferencian. Incluye una palabra común con cada uno y un truco para distinguirlos.',
    },
  },
]

export function LessonPrompt({ id, form, readings }: { id: string; form: string; readings: string[] }) {
  const { local, lang, s } = useApp()
  const [choice, choose] = useState(0)
  const target = form === id ? id : form + ' (' + id + ')'
  const prompt = [
    local('I’m learning Mandarin. Help me study', 'Estoy aprendiendo mandarín. Ayúdame a estudiar') +
      ' ' +
      target +
      ' · ' +
      readings.join(' / ') +
      '.',
    lessonTopics[choice].request[lang],
    local(
      'Explain in English. Use ' +
        s.script +
        ' characters, pinyin with tone marks and natural translations. Distinguish readings by context. Flag uncertainty.',
      'Explica en español. Usa caracteres ' +
        (s.script === 'traditional' ? 'tradicionales' : 'simplificados') +
        ', pinyin con tonos y traducciones naturales. Distingue las lecturas según el contexto. Indica si algo es incierto.',
    ),
  ].join('\n\n')
  return (
    <div className="stack story-form">
      <fieldset className="story-topics">
        <legend>{local('What would you like to explore?', '¿Qué quieres explorar?')}</legend>
        <div>
          {lessonTopics.map((topic, i) => (
            <label key={topic.en}>
              <input
                type="radio"
                name="lesson-topic"
                value={i}
                checked={choice === i}
                onChange={() => choose(i)}
              />
              <topic.icon size={20} aria-hidden="true" />
              <span>{topic[lang]}</span>
              {choice === i && <Check className="topic-check" size={14} aria-hidden="true" />}
            </label>
          ))}
        </div>
      </fieldset>
      <Message key={prompt} prompt={prompt} lang={lang} />
    </div>
  )
}
