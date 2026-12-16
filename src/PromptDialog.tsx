import { useId, useRef, useState, type ReactNode } from 'react'
import { Sparkles, X } from 'lucide-react'
import { useApp } from './context'
import { DictionaryBoundary } from './dictionaryBoundary'

export function PromptDialog({
  button,
  title,
  children,
}: {
  button: string
  title: string
  children: ReactNode
}) {
  const { t } = useApp()
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <>
      <button
        type="button"
        className="link create-story"
        aria-haspopup="dialog"
        aria-controls={id}
        onClick={() => {
          setOpen(true)
          dialog.current?.showModal()
        }}
      >
        <Sparkles size={18} aria-hidden="true" /> {button}
      </button>
      <dialog
        id={id}
        className="story-dialog"
        aria-labelledby={id + '-title'}
        ref={dialog}
        onClose={() => setOpen(false)}
      >
        <div className="between">
          <h2 id={id + '-title'}>{title}</h2>
          <button
            className="icon"
            type="button"
            aria-label={t('close')}
            onClick={() => dialog.current?.close()}
          >
            <X size={21} />
          </button>
        </div>
        {open && <DictionaryBoundary>{children}</DictionaryBoundary>}
      </dialog>
    </>
  )
}
