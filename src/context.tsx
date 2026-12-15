import {
  createContext,
  useContext,
  type AnchorHTMLAttributes,
  type Dispatch,
  type SetStateAction,
} from 'react'
import type { Progress, Settings } from './engine'
import { traditional } from './graph'
import { translator, pair } from './messages'

export const AppState = createContext<{
  p: Progress
  set: Dispatch<SetStateAction<Progress>>
  path: string
  params: URLSearchParams
  reviewCard?: string
  go: (to: string, fromCard?: string) => void
} | null>(null)

export function useApp() {
  const state = useContext(AppState)!
  const s = state.p.settings
  const lang = s.lang
  const change = (patch: Partial<Settings>) =>
    state.set((p) => ({ ...p, settings: { ...p.settings, ...patch } }))
  return {
    ...state,
    s,
    lang,
    change,
    t: translator(lang),
    local: (en: string, es: string) => pair(en, es)[lang],
    glyph: (text: string) => (s.script === 'traditional' ? traditional(text) : text),
  }
}

export function Link({
  to,
  fromCard,
  children,
  ...attrs
}: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string; fromCard?: string }) {
  const { go } = useApp()
  return (
    <a
      {...attrs}
      href={to}
      onClick={(e) => {
        attrs.onClick?.(e)
        if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0)
          return
        e.preventDefault()
        go(to, fromCard)
      }}
    >
      {children}
    </a>
  )
}
