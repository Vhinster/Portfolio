import { useEffect, useRef } from 'react'
import { MousePointer2 } from 'lucide-react'

/** The first copy stays in normal flow and is the only copy read aloud. */
export function EditField({ text, draft }: { text: string; draft: string }) {
  return (
    <span className="edit-field" data-draft={draft}>
      <span className="edit-original">{text}</span>
      <span className="edit-overlay" aria-hidden="true" />
    </span>
  )
}

export function LiveEdits({
  enabled,
  replay,
}: {
  enabled: boolean
  replay: number
}) {
  const pointer = useRef<HTMLDivElement>(null)
  const completed = useRef(new Set<HTMLElement>())
  const previousReplay = useRef(replay)
  useEffect(() => {
    if (!enabled || !pointer.current) return
    const cursor = pointer.current
    const fields = Array.from(
      document.querySelectorAll<HTMLElement>('.edit-field')
    )
    if (previousReplay.current !== replay) {
      fields
        .filter((el) => el.closest('.hero'))
        .forEach((el) => completed.current.delete(el))
      previousReplay.current = replay
    }
    let active: HTMLElement | undefined
    let caret: HTMLElement | undefined
    let timer = 0
    let frame = 0
    const visible = new Set<HTMLElement>()

    function placeCursor() {
      if (!caret) return
      const rect = caret.getBoundingClientRect()
      cursor.style.setProperty('--cursor-x', rect.left + 'px')
      cursor.style.setProperty('--cursor-y', rect.bottom - 2 + 'px')
      cursor.classList.toggle('face-left', rect.left > innerWidth - 75)
    }
    function resetField() {
      clearTimeout(timer)
      if (active) {
        active.classList.remove('is-editing')
        active.querySelector('.edit-overlay')?.replaceChildren()
      }
      active = undefined
      caret = undefined
    }
    function next() {
      if (active || document.hidden) return
      const field = fields.find(
        (el) => visible.has(el) && !completed.current.has(el)
      )
      if (!field) {
        cursor.classList.remove('shown')
        return
      }
      active = field
      completed.current.add(field)
      const full = field.querySelector('.edit-original')!.textContent || ''
      const draft = field.dataset.draft || ''
      let prefix = 0
      while (prefix < draft.length && draft[prefix] === full[prefix]) prefix++
      const overlay = field.querySelector('.edit-overlay')!
      const typed = document.createTextNode(draft.slice(0, prefix))
      const selected = document.createElement('span')
      selected.textContent = draft.slice(prefix)
      caret = document.createElement('i')
      caret.className = 'edit-caret'
      overlay.replaceChildren(typed, selected, caret)
      field.classList.add('is-editing')
      placeCursor()
      cursor.classList.add('shown')
      function type() {
        prefix++
        typed.data = full.slice(0, prefix)
        placeCursor()
        if (prefix < full.length) {
          const pause = /[,.]/.test(full[prefix - 1]) ? 90 : 0
          timer = window.setTimeout(type, 20 + Math.random() * 32 + pause)
        } else {
          timer = window.setTimeout(() => {
            resetField()
            next()
          }, 330)
        }
      }
      timer = window.setTimeout(() => {
        selected.className = 'edit-selection'
        timer = window.setTimeout(() => {
          selected.remove()
          type()
        }, 330)
      }, 350)
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement
          if (entry.isIntersecting) visible.add(el)
          else {
            visible.delete(el)
            if (active === el) resetField()
          }
        }
        next()
      },
      { rootMargin: '-65px 0px -6% 0px', threshold: 0.45 }
    )
    function reposition() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(placeCursor)
    }
    function visibility() {
      if (document.hidden) {
        resetField()
        cursor.classList.remove('shown')
      } else next()
    }
    fields.forEach((el) => observer.observe(el))
    window.addEventListener('scroll', reposition, { passive: true })
    window.addEventListener('resize', reposition)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      observer.disconnect()
      resetField()
      cursor.classList.remove('shown')
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', reposition)
      window.removeEventListener('resize', reposition)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [enabled, replay])
  return (
    <div ref={pointer} aria-hidden="true" className="editing-pointer">
      <MousePointer2 size={19} />
      <span>vince</span>
    </div>
  )
}
