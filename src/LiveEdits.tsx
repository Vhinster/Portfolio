import { useEffect, useRef } from 'react'
import { useCursorSwarm, returnPauseMs } from './useCursorSwarm'
import { MousePointer2 } from 'lucide-react'

const editTargets = '.edit-field, [data-edit-object]'

export function ObjectHandles() {
  return (
    <span className="object-handles" aria-hidden="true">
      <i className="drag-handle" />
    </span>
  )
}

const swarmMembers = Array.from({ length: 10 }, (_, index) => index)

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
  section,
  inDialog = false,
}: {
  enabled: boolean
  section?: string
  inDialog?: boolean
  replay: number
}) {
  const pointer = useRef<HTMLDivElement>(null)
  useCursorSwarm(pointer, enabled)
  const completed = useRef(new WeakSet<HTMLElement>())
  const previousReplay = useRef(replay)
  const previousSection = useRef(section)
  useEffect(() => {
    if (!enabled || !pointer.current) return
    const root = inDialog
      ? pointer.current.closest('dialog')
      : document.getElementById('root')
    if (!root) return
    const visible = new Set<HTMLElement>()
    if (section && section !== previousSection.current) {
      document.getElementById(section)?.querySelectorAll<HTMLElement>(editTargets)
        .forEach(el => completed.current.delete(el))
      previousSection.current = section
    }
    if (previousReplay.current !== replay) {
      root
        .querySelectorAll<HTMLElement>(
          '.hero .edit-field, .hero [data-edit-object]'
        )
        .forEach((el) => completed.current.delete(el))
      previousReplay.current = replay
    }
    function createWriter(cursor: HTMLElement) {
      let active: HTMLElement | undefined
      let caret: HTMLElement | undefined
      let timer = 0
      let returning = false
      let dragFrame = 0

      function placeCursor() {
        if (!caret) return
        const rect = caret.getBoundingClientRect()
        cursor.style.setProperty('--cursor-x', rect.left + 'px')
        cursor.style.setProperty('--cursor-y', rect.bottom - 2 + 'px')
      }
      function resetField() {
        clearTimeout(timer)
        cancelAnimationFrame(dragFrame)
        if (active) {
          active.classList.remove('is-editing', 'object-editing')
          active.querySelector(':scope > .edit-overlay')?.replaceChildren()
        }
        cursor.classList.remove('shown')
        active = undefined
        caret = undefined
      }
      function finish() {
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
      function next() {
        if (active || returning || document.hidden) return
        const pending = Array.from(visible).filter(
          (el) =>
            !completed.current.has(el) &&
            !el.parentElement?.closest('.object-editing')
        )
        const field =
          pending.find((el) => el.hasAttribute('data-edit-object')) ??
          pending[0]
        if (!field) {
          cursor.classList.remove('shown')
          return
        }
        active = field
        completed.current.add(field)
        if (field.hasAttribute('data-edit-object')) {
          field.classList.add('object-editing')
          caret = field.querySelector<HTMLElement>(
            ':scope > .object-handles > .drag-handle'
          )!
          cursor.classList.add('shown')
          const trackHandle = () => {
            placeCursor()
            dragFrame = requestAnimationFrame(trackHandle)
          }
          trackHandle()
          timer = window.setTimeout(finish, 1580)
          return
        }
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
            timer = window.setTimeout(finish, 100)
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
          if (el === active) finish()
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
            completed.current.delete(el)
            writers.forEach((w) => w.offscreen(el))
          }
        }
        writers.forEach((w) => w.next())
      },
      { rootMargin: inDialog ? '0px' : '0px 0px -3% 0px', threshold: 0.25 }
    )
    function scan(node: Element) {
      if (!inDialog && node.closest('dialog')) return
      if (node.matches(editTargets)) observer.observe(node)
      node.querySelectorAll(editTargets).forEach((el) => {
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
  }, [enabled, replay, inDialog, section])
  return (
    <div ref={pointer} aria-hidden="true" className="swarm-layer">
      {swarmMembers.map((index) => (
        <div key={index} className="editing-pointer">
          <MousePointer2 size={16} />
        </div>
      ))}
      <svg className="flight-trails" width="100%" height="100%">
        {swarmMembers.map((index) => (
          <path key={index} />
        ))}
      </svg>
    </div>
  )
}
