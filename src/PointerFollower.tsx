import { useEffect, useRef } from 'react'

export default function PointerFollower({ enabled }: { enabled: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const ring = ref.current
    if (!enabled || !ring) return
    const fine = matchMedia('(any-hover: hover) and (any-pointer: fine)')
    let frame = 0
    let x = 0,
      y = 0
    function hide() {
      ring!.classList.remove('tracking')
    }
    function move(event: PointerEvent) {
      if (!fine.matches || event.pointerType !== 'mouse') {
        hide()
        return
      }
      x = event.clientX
      y = event.clientY
      const target = event.target
      ring!.classList.toggle(
        'over-control',
        target instanceof Element &&
          !!target.closest('a, button, summary, input')
      )
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        ring!.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
        ring!.classList.add('tracking')
      })
    }
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', hide)
    window.addEventListener('blur', hide)
    window.addEventListener('keydown', hide)
    return () => {
      cancelAnimationFrame(frame)
      hide()
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', hide)
      window.removeEventListener('blur', hide)
      window.removeEventListener('keydown', hide)
    }
  }, [enabled])
  return (
    <div className="pointer-follower" aria-hidden="true" ref={ref}>
      <i />
    </div>
  )
}
