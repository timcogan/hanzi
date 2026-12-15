import { lazy, type ReactNode } from 'react'
import { useApp } from './context'
import { bilingualExample } from './data/contexts'
import { DictionaryBoundary } from './dictionaryBoundary'

type Props = { id: string; revealed: boolean; renderGlyph?: (glyph: string) => ReactNode }
type Example = { simplified: string; traditional: string; pinyin: string; en: string; es?: string }

// The displayed characters may use traditional forms. Use simplified IDs for matching.
export function contextText(source: string, display: string, target?: string) {
  if (!target || !source.includes(target)) return display
  if (target === source) return <mark>{display}</mark>
  const ids = Array.from(source)
  return Array.from(display, (c, i) => (ids[i] === target ? <mark key={i}>{c}</mark> : c))
}

function ContextLine({ id, revealed, example, renderGlyph }: Props & { example: Example }) {
  const { lang, s, local } = useApp()
  const traditional = s.script === 'traditional'
  const text = traditional ? example.traditional : example.simplified
  const translation = example[lang]
  return (
    <>
      {renderGlyph?.(Array.from(text)[Array.from(example.simplified).indexOf(id)])}
      <div className="review-context">
        <p lang={traditional ? 'zh-Hant' : 'zh-Hans'}>{contextText(example.simplified, text, id)}</p>
        {revealed && (
          <>
            <p lang="zh-Latn">{example.pinyin}</p>
            <p>
              {translation ?? (
                <>
                  {local('', 'Inglés · ')}
                  <span lang="en">{example.en}</span>
                </>
              )}
            </p>
          </>
        )}
      </div>
    </>
  )
}

// Keep the word list out of both the initial page and the guided lessons.
const DictionaryExample = lazy(async () => {
  const { default: rows } = await import('./data/word-context.json')
  const words = new Map(
    rows.map(([id, simplified, traditional, pinyin, en]) => [
      id,
      { simplified, traditional, pinyin, en },
    ]),
  )
  function Word(props: Props) {
    const example = words.get(props.id)
    return example ? <ContextLine {...props} example={example} /> : null
  }
  return { default: Word }
})

export function ReviewContext(props: Props) {
  const example = bilingualExample(props.id)
  return example ? (
    <ContextLine {...props} example={example} />
  ) : (
    <DictionaryBoundary fallbackContent={props.renderGlyph?.(props.id)}>
      <DictionaryExample {...props} />
    </DictionaryBoundary>
  )
}
