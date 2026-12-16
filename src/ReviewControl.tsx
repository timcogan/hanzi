import { lazy } from 'react'
import { PromptDialog } from './PromptDialog'
import { Check, ChevronLeft, Minus, Plus } from 'lucide-react'
import { Link, useApp } from './context'
import {
  completeCharacter,
  enqueue,
  getCard,
  isInReview,
  nextCharacters,
  removeFromReview,
} from './engine'
import { lessonUrl, pathUrl } from './graph'

export type Removed = { id: string; display: string }

type ReviewProps = {
  id: string
  skill?: 'recognition' | 'vocabulary' | 'grammar'
  tileGlyph?: string
  onRemove?: (item: Removed) => void
}

export function ReviewControl({ id, skill = 'recognition', tileGlyph, onRemove }: ReviewProps) {
  const { set, p, t, local } = useApp()
  const character = skill === 'recognition'
  const added = character ? isInReview(p, id) : getCard(p, id, skill)?.due != null
  const action = added ? t('remove') : t('add')
  const Icon = added ? Minus : Plus
  function toggle() {
    if (added && character) {
      set((current) => removeFromReview(current, id))
      if (tileGlyph) onRemove?.({ id, display: tileGlyph })
    } else {
      set((current) => enqueue(current, id, skill))
    }
  }
  if (tileGlyph) {
    return (
      <button
        className={'icon tile-toggle' + (added ? ' enrolled' : '')}
        type="button"
        aria-label={action + ' · ' + tileGlyph}
        title={action}
        onClick={toggle}
      >
        <Icon size={17} strokeWidth={2.2} />
      </button>
    )
  }
  if (!added)
    return (
      <button className="link" type="button" onClick={toggle}>
        <Plus size={16} />
        {t('add')}
      </button>
    )
  return (
    <div className="row wrap membership">
      <Link className="link" to="/review">
        <Check size={16} />
        {t('added')}
      </Link>
      {character && (
        <button
          className="link remove-review"
          type="button"
          title={action}
          aria-label={action}
          onClick={toggle}
        >
          <Minus size={16} /> {local('Remove', 'Quitar')}
        </button>
      )}
    </div>
  )
}

const LessonPrompt = lazy(() => import('./StoryForm').then((m) => ({ default: m.LessonPrompt })))

export function LessonHeader({ id, form, readings }: { id: string; form: string; readings: string[] }) {
  const { t, local, path, reviewCard } = useApp()
  const fromReview = path === 'learn' && reviewCard === id
  const fromExplore = path === 'hanzi'
  return (
    <div className="between wrap lesson-header">
      <Link className="link" to={fromReview ? '/review' : fromExplore ? '/hanzi' : pathUrl(id)}>
        <ChevronLeft size={16} />
        {fromReview ? local('Back to review', 'Volver al repaso') : t(fromExplore ? 'explore' : 'path')}
      </Link>
      <PromptDialog
        button={local('Ask AI', 'Preguntar a la IA')}
        title={local('Explore ', 'Explora ') + form}
      >
        <LessonPrompt id={id} form={form} readings={readings} />
      </PromptDialog>
    </div>
  )
}

export function FinishLesson({ id }: { id: string }) {
  const { p, set, go, local, t } = useApp()
  function finish() {
    const updated = completeCharacter(p, id)
    const [next] = nextCharacters(updated, 1, id)
    set(updated)
    go(next ? lessonUrl(next) : '/review')
  }

  return (
    <div className="row finish-lesson">
      <small id="finish-hint">
        {isInReview(p, id)
          ? local('Already in review.', 'Ya está en tu repaso.')
          : local('This character will be added to review.', 'Se añadirá este carácter al repaso.')}
      </small>
      <button type="button" className="btn" onClick={finish} aria-describedby="finish-hint">
        <Check size={18} /> {t('done')}
      </button>
    </div>
  )
}
