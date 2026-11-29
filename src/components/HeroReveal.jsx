import { useEffect, useRef } from 'react'

const DESKTOP_RADIUS = 235
const MOBILE_RADIUS = 150
// Both images share this exact class string, so size, scale and position are identical.
const IMG = 'absolute inset-0 w-full h-full object-cover object-right select-none pointer-events-none'

// Full-bleed hero backdrop: base photo + aligned neural-interface layer revealed by a circular mask.
// `targetRef` is the element whose pointer events drive the reveal (the hero section).
export default function HeroReveal({ targetRef }) {
  const stage = useRef(null), reveal = useRef(null)
  const raw = useRef({ x: -999, y: -999 }), smooth = useRef({ x: -999, y: -999 })
  const radius = useRef(0), target = useRef(0), touch = useRef(false), frame = useRef(0)

  useEffect(() => {
    const host = targetRef.current, st = stage.current, rv = reveal.current
    if (!host) return
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const kPos = calm ? 1 : 0.14, kRad = calm ? 1 : 0.12
    const apply = () => {
      rv.style.setProperty('--reveal-x', `${smooth.current.x}px`)
      rv.style.setProperty('--reveal-y', `${smooth.current.y}px`)
      rv.style.setProperty('--reveal-radius', `${radius.current}px`)
    }
    const tick = () => {
      const s = smooth.current, r = raw.current
      s.x += (r.x - s.x) * kPos; s.y += (r.y - s.y) * kPos
      radius.current += (target.current - radius.current) * kRad
      const done = Math.abs(r.x - s.x) < 0.3 && Math.abs(r.y - s.y) < 0.3 && Math.abs(target.current - radius.current) < 0.3
      if (done) { s.x = r.x; s.y = r.y; radius.current = target.current; apply(); frame.current = 0; return }
      apply(); frame.current = requestAnimationFrame(tick)
    }
    const kick = () => { if (!frame.current) frame.current = requestAnimationFrame(tick) }
    const aim = e => {
      const b = st.getBoundingClientRect()
      raw.current.x = e.clientX - b.left; raw.current.y = e.clientY - b.top
      if (radius.current < 1) { smooth.current.x = raw.current.x; smooth.current.y = raw.current.y }
      touch.current = e.pointerType === 'touch'
      target.current = touch.current || innerWidth < 768 ? MOBILE_RADIUS : DESKTOP_RADIUS
      kick()
    }
    const hide = () => { target.current = 0; kick() }
    const events = [['pointerenter', aim], ['pointerdown', aim], ['pointermove', aim], ['pointerleave', hide], ['pointercancel', hide], ['pointerup', e => e.pointerType === 'touch' && hide()]]
    events.forEach(([n, f]) => host.addEventListener(n, f, { passive: true }))
    return () => { events.forEach(([n, f]) => host.removeEventListener(n, f)); cancelAnimationFrame(frame.current); frame.current = 0 }
  }, [targetRef])

  return (
    <div ref={stage} aria-hidden className="absolute inset-x-0 bottom-0 h-[62%] md:inset-0 md:h-full overflow-hidden">
      <img src={`${import.meta.env.BASE_URL}images/Base_image_desktop.png`} alt="" width="1672" height="941" fetchpriority="high" decoding="async" className={IMG} />
      <div ref={reveal} className="reveal-mask absolute inset-0">
        <img src={`${import.meta.env.BASE_URL}images/Reveal_image_desktop.png`} alt="" width="1672" height="941" decoding="async" className={IMG} />
      </div>
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-ink via-ink/30 to-transparent md:bg-gradient-to-r md:from-ink md:via-ink/55 md:via-45% md:to-transparent" />
    </div>
  )
}
