import { useEffect, type RefObject } from 'react'

type Point = { x: number; y: number }
const flightMs = 275
export const returnPauseMs = flightMs + 70

// Writers own their destinations. This hook moves the same arrows between the
// live caret coordinates and slots around the visitor's current mouse position.
export function useCursorSwarm(
  layer: RefObject<HTMLDivElement>,
  enabled: boolean
) {
  useEffect(() => {
    const root = layer.current
    if (!root || !enabled) return
    const fine = matchMedia('(any-hover: hover) and (any-pointer: fine)')
    const trails = root.querySelectorAll<SVGPathElement>('.flight-trails path')
    const members = Array.from(
      root.querySelectorAll<HTMLElement>('.editing-pointer'),
      (el, i) => ({
        el,
        trail: trails[i],
        editing: false,
        initialized: false,
        start: -flightMs,
        from: { x: 0, y: 0 },
        point: { x: 0, y: 0 },
        history: [] as Point[],
      })
    )
    const mouse = { x: 0, y: 0 }
    let frame = 0,
      center = { ...mouse },
      previousTime = 0
    function draw(time: number) {
      const delta = Math.min(64, time - previousTime)
      previousTime = time
      const smoothing = 1 - Math.exp(-delta / 48)
      center.x += (mouse.x - center.x) * smoothing
      center.y += (mouse.y - center.y) * smoothing
      members.forEach((m, i) => {
        const angle = time * 0.00145 + (i * 2 * Math.PI) / members.length
        const radius = 26 + (i % 2) * 6
        const home = {
          x: center.x + Math.cos(angle) * radius,
          y: center.y + Math.sin(angle) * radius * 0.78,
        }
        const editing = m.el.classList.contains('shown')
        if (!m.initialized) {
          m.point = home
          m.initialized = true
        }
        if (editing !== m.editing) {
          m.editing = editing
          m.from = { ...m.point }
          m.start = time
          m.history = []
        }
        const target = editing
          ? {
              x: parseFloat(m.el.style.getPropertyValue('--cursor-x')),
              y: parseFloat(m.el.style.getPropertyValue('--cursor-y')),
            }
          : home
        const progress = Math.min(1, (time - m.start) / flightMs)
        const eased = progress * progress * (3 - 2 * progress)
        const dx = target.x - m.from.x,
          dy = target.y - m.from.y
        const length = Math.max(1, Math.hypot(dx, dy))
        const bow =
          Math.sin(progress * Math.PI) *
          Math.min(52, length * 0.16) *
          (i % 2 ? 1 : -1)
        m.point = {
          x: m.from.x + dx * eased - (dy / length) * bow,
          y: m.from.y + dy * eased + (dx / length) * bow,
        }
        const phase =
          progress < 1
            ? editing
              ? 'departing'
              : 'returning'
            : editing
            ? 'editing'
            : 'orbit'
        if (m.el.dataset.phase !== phase) m.el.dataset.phase = phase
        const turn = editing ? 0 : Math.sin(angle) * 22
        m.el.style.transform =
          'translate3d(' +
          m.point.x +
          'px,' +
          m.point.y +
          'px,0) rotate(' +
          turn +
          'deg) scale(' +
          (editing ? 1 : 0.62) +
          ')'
        if (progress < 1) {
          m.history.push(m.point)
          if (m.history.length > 7) m.history.shift()
          m.trail.setAttribute(
            'd',
            m.history
              .map(
                (p, j) =>
                  (j ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)
              )
              .join(' ')
          )
        } else if (m.history.length) {
          m.history = []
          m.trail.removeAttribute('d')
        }
      })
      frame = requestAnimationFrame(draw)
    }
    function stop() {
      cancelAnimationFrame(frame)
      frame = 0
      root!.classList.remove('swarming')
      for (const m of members) {
        m.el.style.removeProperty('transform')
        delete m.el.dataset.phase
        m.trail.removeAttribute('d')
        m.history = []
        m.initialized = false
        m.editing = false
        m.start = -flightMs
      }
    }
    function move(e: PointerEvent) {
      if (e.pointerType !== 'mouse' || !fine.matches || document.hidden) {
        stop()
        return
      }
      mouse.x = e.clientX
      mouse.y = e.clientY
      if (frame) return
      center = { ...mouse }
      previousTime = performance.now()
      root!.classList.add('swarming')
      frame = requestAnimationFrame(draw)
    }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('blur', stop)
    window.addEventListener('keydown', stop)
    document.addEventListener('visibilitychange', stop)
    document.documentElement.addEventListener('pointerleave', stop)
    return () => {
      stop()
      window.removeEventListener('pointermove', move)
      window.removeEventListener('blur', stop)
      window.removeEventListener('keydown', stop)
      document.removeEventListener('visibilitychange', stop)
      document.documentElement.removeEventListener('pointerleave', stop)
    }
  }, [enabled, layer])
}
