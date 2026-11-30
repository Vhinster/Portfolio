import { useEffect, useRef } from 'react'
import { useCursorSwarm, returnPauseMs } from './useCursorSwarm'
import { MousePointer2 } from 'lucide-react'

/** The first copy stays in normal flow and is the only copy read aloud. */
export function EditField({ text, draft }: { text: string; draft?: string }) {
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
  inDialog = false,
}: {
  enabled: boolean
  inDialog?: boolean
  replay: number
}) {
  const pointer = useRef<HTMLDivElement>(null)
  useCursorSwarm(pointer, enabled)
  const completed = useRef(new WeakSet<HTMLElement>())
  const previousReplay = useRef(replay)
  useEffect(() => {
    if (!enabled || !pointer.current) return
    const root = inDialog
      ? pointer.current.closest('dialog')
      : document.getElementById('root')
    if (!root) return
    const visible = new Set<HTMLElement>()
    if (previousReplay.current !== replay) {
      root
        .querySelectorAll<HTMLElement>('.hero .edit-field')
        .forEach((el) => completed.current.delete(el))
      previousReplay.current = replay
    }
    function createWriter(cursor: HTMLElement) {
      let active: HTMLElement | undefined
      let caret: HTMLElement | undefined
      let timer = 0
      let returning = false

      function placeCursor() {
        if (!caret) return
        const rect = caret.getBoundingClientRect()
        cursor.style.setProperty('--cursor-x', rect.left + 'px')
        cursor.style.setProperty('--cursor-y', rect.bottom - 2 + 'px')
      }
      function resetField() {
        clearTimeout(timer)
        if (active) {
          active.classList.remove('is-editing')
          active.querySelector('.edit-overlay')?.replaceChildren()
        }
        cursor.classList.remove('shown')
        active = undefined
        caret = undefined
      }
      function next() {
        if (active || returning || document.hidden) return
        const field = Array.from(visible).find(
          (el) => !completed.current.has(el)
        )
        if (!field) {
          cursor.classList.remove('shown')
          return
        }
        active = field
        completed.current.add(field)
        const full = field.querySelector('.edit-original')!.textContent || ''
        const draft =
          field.dataset.draft ||
          full.slice(0, Math.min(8, Math.floor(full.length / 4)))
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
          prefix += full.length > 85 ? 3 : 1
          typed.data = full.slice(0, prefix)
          placeCursor()
          if (prefix < full.length) {
            const pause = /[,.]/.test(full[prefix - 1]) ? 35 : 0
            timer = window.setTimeout(type, 9 + Math.random() * 15 + pause)
          } else {
            timer = window.setTimeout(() => {
              resetField()
              returning = !!pointer.current?.classList.contains('swarming')
              timer = window.setTimeout(
                () => {
                  returning = false
                  next()
                },
                returning ? returnPauseMs : 0
              )
            }, 100)
          }
        }
        timer = window.setTimeout(() => {
          selected.className = 'edit-selection'
          timer = window.setTimeout(() => {
            selected.remove()
            type()
          }, 125)
        }, 130)
      }
      return {
        next,
        placeCursor,
        offscreen(el: HTMLElement) {
          if (el === active) {
            resetField()
            returning = !!pointer.current?.classList.contains('swarming')
            timer = window.setTimeout(
              () => {
                returning = false
                next()
              },
              returning ? returnPauseMs : 0
            )
          }
        },
        stop() {
          returning = false
          resetField()
          cursor.classList.remove('shown')
        },
      }
    }
    const writers = Array.from(
      pointer.current.querySelectorAll('.editing-pointer:nth-child(-n+3)'),
      (el) => createWriter(el as HTMLElement)
    )
    let frame = 0
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement
          if (entry.isIntersecting) visible.add(el)
          else {
            visible.delete(el)
            writers.forEach((w) => w.offscreen(el))
          }
        }
        writers.forEach((w) => w.next())
      },
      { rootMargin: inDialog ? '0px' : '0px 0px -3% 0px', threshold: 0.25 }
    )
    function scan(node: Element) {
      if (!inDialog && node.closest('dialog')) return
      if (node.matches('.edit-field')) observer.observe(node)
      node.querySelectorAll('.edit-field').forEach((el) => {
        if (inDialog || !el.closest('dialog')) observer.observe(el)
      })
    }
    scan(root)
    const changes = new MutationObserver((records) => {
      for (const record of records) {
        if ((record.target as Element).closest?.('.edit-field')) continue
        record.addedNodes.forEach((node) => {
          if (node instanceof Element) scan(node)
        })
        record.removedNodes.forEach((node) => {
          if (!(node instanceof Element)) return
          for (const el of visible)
            if (node.contains(el)) {
              visible.delete(el)
              observer.unobserve(el)
              writers.forEach((w) => w.offscreen(el))
            }
        })
      }
      writers.forEach((w) => w.next())
    })
    changes.observe(root, { subtree: true, childList: true })
    function reposition() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() =>
        writers.forEach((w) => w.placeCursor())
      )
    }
    function visibility() {
      if (document.hidden) {
        writers.forEach((w) => w.stop())
      } else writers.forEach((w) => w.next())
    }

    window.addEventListener('scroll', reposition, { passive: true })
    window.addEventListener('resize', reposition)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      observer.disconnect()
      changes.disconnect()
      writers.forEach((w) => w.stop())
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', reposition)
      window.removeEventListener('resize', reposition)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [enabled, replay, inDialog])
  return (
    <div ref={pointer} aria-hidden="true" className="swarm-layer">
      {[0, 1, 2, 3, 4, 5].map((index) => (
        <div key={index} className="editing-pointer">
          <MousePointer2 size={16} />
        </div>
      ))}
      <svg className="flight-trails" width="100%" height="100%">
        <path />
        <path />
        <path />
        <path />
        <path />
        <path />
      </svg>
    </div>
  )
}
